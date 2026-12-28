import asyncio
from datetime import date

import httpx
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app import storage
from app.ai import AIServiceError, analyse_notes, build_prompt
from app.reconciliation import ExtractedAnalysis, resolve_analysis
from app.dates import resolve_deadline
from app.main import app
from app.models import ActionItem, Analysis


def test_reference_date_is_in_prompt():
    prompt = build_prompt(date(2026, 12, 24))
    assert "2026-12-24 (Thursday)" in prompt
    assert "Do not calculate dates" in prompt


@pytest.mark.parametrize("value", ["2027-02-30", "20270106", "Monday"])
def test_invalid_dates_are_rejected(value):
    with pytest.raises(ValidationError):
        ActionItem(title="Review", due_date=value)


def test_note_and_task_api(tmp_path, monkeypatch):
    monkeypatch.setattr(storage, "DB", tmp_path / "api.db")
    with TestClient(app) as client:
        result = client.post("/notes", json={"text": "Review the draft", "analysis": {
            "summary": "Review draft", "actions": [{"title": "Review", "owner": None, "due_date": None}]}})
        assert result.status_code == 201
        task = client.get("/tasks").json()[0]
        assert task["note_id"] == result.json()["id"]
        assert client.patch(f"/tasks/{task['id']}", json={"done": True}).status_code == 200
        assert client.get("/tasks").json()[0]["done"] == 1
        assert client.patch("/tasks/9999", json={"done": True}).status_code == 404
        assert len(client.get("/notes").json()) == 1


def test_analysis_error_is_reported(monkeypatch):
    async def unavailable(text):
        raise AIServiceError(503, "The AI service is busy. Please try again later.")

    monkeypatch.setattr("app.main.analyse_notes", unavailable)
    with TestClient(app) as client:
        response = client.post("/analyse", json={"text": "Review the draft"})
        assert response.status_code == 503
        assert "busy" in response.json()["detail"]


def test_analysis_response(monkeypatch):
    async def analyse(text):
        return Analysis(summary="Review draft", actions=[ActionItem(title="Review")])

    monkeypatch.setattr("app.main.analyse_notes", analyse)
    with TestClient(app) as client:
        response = client.post("/analyse", json={"text": "Review the draft"})
        assert response.status_code == 200
        assert response.json()["actions"][0]["due_date"] is None


@pytest.mark.parametrize("status, expected", [(429, 503), (404, 503), (500, 502)])
def test_provider_errors(monkeypatch, status, expected):
    monkeypatch.setenv("GROQ_API_KEY", "test-key")
    transport = httpx.MockTransport(lambda request: httpx.Response(status, request=request))
    client_type = httpx.AsyncClient
    monkeypatch.setattr(httpx, "AsyncClient", lambda **kwargs: client_type(transport=transport, **kwargs))
    with pytest.raises(AIServiceError) as error:
        asyncio.run(analyse_notes("Review the draft", date(2026, 12, 24)))
    assert error.value.status_code == expected


def test_invalid_model_response_is_reported(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "test-key")
    body = {"choices": [{"message": {"content": '{"summary":"Review", "actions":[{"title":"Review", "deadline_text":42}]}'}}]}
    transport = httpx.MockTransport(lambda request: httpx.Response(200, json=body, request=request))
    client_type = httpx.AsyncClient
    monkeypatch.setattr(httpx, "AsyncClient", lambda **kwargs: client_type(transport=transport, **kwargs))
    with pytest.raises(AIServiceError) as error:
        asyncio.run(analyse_notes("Review the draft"))
    assert error.value.status_code == 502


@pytest.mark.parametrize("phrase, expected", [
    ("by Monday", "2026-12-28"), ("by Tuesday", "2026-12-29"),
    ("tomorrow", "2026-12-26"), ("next week", None), (None, None),
    ("2027-01-06", "2027-01-06"), ("2027-02-30", None),
    ("by Friday", "2026-12-25"), ("by Thursday", "2026-12-31"),
])
def test_deadline_resolution(phrase, expected):
    assert resolve_deadline(phrase, date(2026, 12, 25)) == expected


def test_only_deadlines_present_in_notes_are_resolved():
    raw = ExtractedAnalysis(summary="Review", actions=[
        {"title": "Review API", "owner": "Sarah", "deadline_text": "by Tuesday", "source_quote": "Sarah will review the API by Tuesday."},
        {"title": "Finish dashboard", "owner": "Andani", "deadline_text": "by Tuesday", "source_quote": "Andani will finish the dashboard by Monday."},
    ])
    result = resolve_analysis(raw, "Sarah will review the API by Tuesday. Andani will finish the dashboard by Monday.", date(2026, 12, 25))
    assert result.actions[0].due_date == "2026-12-29"
    assert result.actions[1].due_date is None


@pytest.mark.parametrize("quote", [None, "Invented passage", "Andani will finish Monday. Sarah will review Tuesday."])
def test_unsupported_or_combined_quotes_leave_date_blank(quote):
    raw = ExtractedAnalysis(summary="Review", actions=[{
        "title": "Finish", "owner": "Andani", "deadline_text": "Monday", "source_quote": quote,
    }])
    result = resolve_analysis(raw, "Andani will finish Monday. Sarah will review Tuesday.", date(2026, 12, 25))
    assert result.actions[0].due_date is None


def test_deadline_from_different_task_is_not_used():
    raw = ExtractedAnalysis(summary="Review", actions=[{
        "title": "Finish dashboard", "owner": "Andani", "deadline_text": "Tuesday",
        "source_quote": "Andani will review the API by Tuesday.",
    }])
    result = resolve_analysis(raw, "Andani will review the API by Tuesday.", date(2026, 12, 25))
    assert result.actions[0].due_date is None


def test_event_date_is_not_used_as_a_task_deadline():
    raw = ExtractedAnalysis(summary="Weekend", actions=[{
        "title": "Prepare for the course", "owner": None, "deadline_text": "2027-01-15",
        "source_quote": "The course starts on 2027-01-15.",
    }])
    result = resolve_analysis(raw, "I should ask Sam to share the course notes. The course starts on 2027-01-15.", date(2026, 12, 25))
    assert result.actions[0].due_date is None
    assert result.actions[0].verified is False
    assert result.actions[0].source_quote is None


def test_contradicted_owner_is_blanked():
    raw = ExtractedAnalysis(summary="Review", actions=[{
        "title": "Send the onboarding guide", "owner": "Ben", "deadline_text": "2027-01-06",
        "source_quote": "Aisha will send the revised onboarding guide by 2027-01-06.",
    }])
    result = resolve_analysis(raw, "Aisha will send the revised onboarding guide by 2027-01-06.", date(2026, 12, 25))
    assert result.actions[0].owner is None
    assert result.actions[0].due_date == "2027-01-06"
    assert result.actions[0].source_quote == "Aisha will send the revised onboarding guide by 2027-01-06."


def test_action_without_a_quote_is_kept_unverified():
    raw = ExtractedAnalysis(summary="Review", actions=[{
        "title": "Book the venue", "owner": "Sam", "deadline_text": "Friday", "source_quote": None,
    }])
    result = resolve_analysis(raw, "Someone should book the venue.", date(2026, 12, 25))
    assert result.actions[0].verified is False
    assert result.actions[0].due_date is None
    assert result.actions[0].owner is None
    assert result.actions[0].source_quote is None
