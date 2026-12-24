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
