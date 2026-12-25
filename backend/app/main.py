import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ValidationError

from . import storage
from .ai import analyse_notes
from .models import NoteInput, SaveNote

load_dotenv()
app = FastAPI(title="FocusFlow")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_methods=["GET", "POST", "PATCH"], allow_headers=["Content-Type"])


class TaskUpdate(BaseModel):
    done: bool


@app.post("/analyse")
async def analyse(note: NoteInput):
    try:
        analysis = await analyse_notes(note.text)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except (httpx.HTTPError, ValueError, KeyError, IndexError, ValidationError) as exc:
        raise HTTPException(status_code=502, detail="The AI response could not be processed. Try again.") from exc
    return analysis


@app.post("/notes", status_code=201)
def create_note(note: SaveNote):
    return {"id": storage.save_note(note.text, note.analysis)}


@app.get("/notes")
def notes():
    return storage.list_items("notes")


@app.get("/tasks")
def tasks():
    return storage.list_items("tasks")


@app.patch("/tasks/{task_id}")
def update_task(task_id: int, update: TaskUpdate):
    if not storage.set_done(task_id, update.done):
        raise HTTPException(status_code=404, detail="Task not found")
    return {"id": task_id, "done": update.done}
