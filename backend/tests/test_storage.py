import sqlite3

from app import storage
from app.models import ActionItem, Analysis


def test_save_and_complete_task(tmp_path, monkeypatch):
    monkeypatch.setattr(storage, "DB", tmp_path / "test.db")
    analysis = Analysis(summary="Plan the release", actions=[ActionItem(title="Review draft", owner="Aisha")])
    note_id = storage.save_note("Review the draft with Aisha", analysis)
    task = storage.list_items("tasks")[0]
    assert task["note_id"] == note_id
    assert task["due_date"] is None
    assert storage.set_done(task["id"], True)
    assert storage.list_items("tasks")[0]["done"] == 1
    assert not storage.set_done(9999, True)


def test_source_quote_is_stored(tmp_path, monkeypatch):
    monkeypatch.setattr(storage, "DB", tmp_path / "quote.db")
    analysis = Analysis(summary="Plan", actions=[ActionItem(
        title="Send the guide", owner="Aisha", due_date="2027-01-06",
        source_quote="Aisha will send the guide by 2027-01-06.", verified=True)])
    storage.save_note("Aisha will send the guide by 2027-01-06.", analysis)
    task = storage.list_items("tasks")[0]
    assert task["source_quote"] == "Aisha will send the guide by 2027-01-06."
    assert task["verified"] == 1


def test_database_without_quote_columns_is_upgraded(tmp_path, monkeypatch):
    path = tmp_path / "old.db"
    connection = sqlite3.connect(path)
    connection.executescript("""
        CREATE TABLE notes (id INTEGER PRIMARY KEY, text TEXT NOT NULL, summary TEXT NOT NULL);
        CREATE TABLE tasks (id INTEGER PRIMARY KEY, note_id INTEGER NOT NULL REFERENCES notes(id),
            title TEXT NOT NULL, owner TEXT, due_date TEXT, done INTEGER NOT NULL DEFAULT 0);
    """)
    connection.commit()
    connection.close()
    monkeypatch.setattr(storage, "DB", path)
    analysis = Analysis(summary="Plan", actions=[ActionItem(title="Send it", source_quote="Send it by Friday.")])
    storage.save_note("Send it by Friday.", analysis)
    assert storage.list_items("tasks")[0]["source_quote"] == "Send it by Friday."
