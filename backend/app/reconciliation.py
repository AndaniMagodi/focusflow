import re
from datetime import date

from pydantic import BaseModel, Field

from .dates import resolve_deadline
from .models import ActionItem, Analysis


class ExtractedAction(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    owner: str | None = None
    deadline_text: str | None = None
    source_quote: str | None = None


class ExtractedAnalysis(BaseModel):
    summary: str
    actions: list[ExtractedAction]


def supports_title(title: str, quote: str) -> bool:
    words = [word.casefold() for word in re.findall(r'\w+', title) if len(word) > 3]
    quoted = {word.casefold() for word in re.findall(r'\w+', quote)}
    if not words:
        return False
    return words[0] in quoted or len({word for word in words if word in quoted}) >= 2


def resolve_analysis(raw: ExtractedAnalysis, text: str, today: date) -> Analysis:
    actions = []
    for item in raw.actions:
        quote = (item.source_quote or '').strip()
        supported = (
            bool(quote)
            and quote.casefold() in text.casefold()
            and not re.search(r'[.!?]\s+\S|\n', quote)
            and supports_title(item.title, quote)
        )
        phrase = item.deadline_text if supported else None
        owner = item.owner if supported else None
        if phrase and (not phrase.strip() or not re.search(r'(?<!\w)' + re.escape(phrase.strip()) + r'(?!\w)', quote, re.IGNORECASE)):
            phrase = None
        if owner and owner.casefold() not in quote.casefold():
            owner = None
        actions.append(ActionItem(title=item.title, owner=owner, due_date=resolve_deadline(phrase, today),
                                  source_quote=quote if supported else None, verified=supported))
    return Analysis(summary=raw.summary, actions=actions)
