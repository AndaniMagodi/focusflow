import sqlite3
from contextlib import closing
from pathlib import Path

from .models import Analysis

DB = Path(__file__).resolve().parent.parent / "focusflow.db"

SCHEMA = """
CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, text TEXT NOT NULL, summary TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY, note_id INTEGER NOT NULL REFERENCES notes(id),
    title TEXT NOT NULL, owner TEXT, due_date TEXT, done INTEGER NOT NULL DEFAULT 0,
    source_quote TEXT, verified INTEGER NOT NULL DEFAULT 1);
"""


def connect():
    connection = sqlite3.connect(DB)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.executescript(SCHEMA)
    # Databases created before the quote columns existed are upgraded in place.
    columns = {row["name"] for row in connection.execute("PRAGMA table_info(tasks)")}
    if "source_quote" not in columns:
        connection.execute("ALTER TABLE tasks ADD COLUMN source_quote TEXT")
    if "verified" not in columns:
        connection.execute("ALTER TABLE tasks ADD COLUMN verified INTEGER NOT NULL DEFAULT 1")
    return connection


def save_note(text: str, analysis: Analysis):
    with closing(connect()) as db, db:
        note_id = db.execute("INSERT INTO notes(text, summary) VALUES (?, ?)", (text, analysis.summary)).lastrowid
        db.executemany("INSERT INTO tasks(note_id, title, owner, due_date, source_quote, verified) VALUES (?, ?, ?, ?, ?, ?)",
                       [(note_id, a.title, a.owner, a.due_date, a.source_quote, int(a.verified)) for a in analysis.actions])
    return note_id


def list_items(table: str):
    if table not in {"notes", "tasks"}:
        raise ValueError("Unknown table")
    with closing(connect()) as db:
        return [dict(row) for row in db.execute(f"SELECT * FROM {table} ORDER BY id DESC")]


def set_done(task_id: int, done: bool):
    with closing(connect()) as db, db:
        return db.execute("UPDATE tasks SET done = ? WHERE id = ?", (done, task_id)).rowcount > 0
