import re
from datetime import date, timedelta

WEEKDAYS = {name: index for index, name in enumerate(
    ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'))}


def resolve_deadline(phrase: str | None, today: date) -> str | None:
    if not phrase:
        return None
    value = re.sub(r'^(?:by|on|due(?: on)?)\s+', '', phrase.strip().lower())
    if value == 'tomorrow':
        return (today + timedelta(days=1)).isoformat()
    if value == 'today':
        return today.isoformat()
    if value in WEEKDAYS:
        # "By Friday" said on a Friday means today: a deadline is never pushed
        # a week out just because it names the current weekday.
        days = (WEEKDAYS[value] - today.weekday()) % 7
        return (today + timedelta(days=days)).isoformat()
    try:
        parsed = date.fromisoformat(value)
        return value if parsed.isoformat() == value else None
    except ValueError:
        return None
