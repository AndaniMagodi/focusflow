from datetime import date

from pydantic import BaseModel, Field, field_validator


class ActionItem(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    owner: str | None = None
    due_date: str | None = None
    source_quote: str | None = None
    verified: bool = True

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Task title cannot be blank")
        return value

    @field_validator("due_date")
    @classmethod
    def validate_due_date(cls, value: str | None) -> str | None:
        if value is not None:
            try:
                parsed = date.fromisoformat(value)
            except ValueError as exc:
                raise ValueError("Due date must be a valid YYYY-MM-DD date") from exc
            if parsed.isoformat() != value:
                raise ValueError("Due date must use YYYY-MM-DD")
        return value


class Analysis(BaseModel):
    summary: str
    actions: list[ActionItem]


class NoteInput(BaseModel):
    text: str = Field(min_length=10, max_length=20000)


class SaveNote(NoteInput):
    analysis: Analysis
