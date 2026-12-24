from pydantic import BaseModel, Field


class ActionItem(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    owner: str | None = None
    due_date: str | None = None


class Analysis(BaseModel):
    summary: str
    actions: list[ActionItem]


class NoteInput(BaseModel):
    text: str = Field(min_length=10, max_length=20000)


class SaveNote(NoteInput):
    analysis: Analysis
