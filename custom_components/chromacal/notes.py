"""On This Day: a short note about today's holiday or observance.

Off by default (the On This Day Notes switch). Every note is written for
ChromaCal, kept short enough to be a sensor state (HA caps states at 255
characters), and checked against a solid source before it ships. No
outside service: the text is bundled, like the rest of ChromaCal.

Notes are keyed by the event's name exactly as the calendars spell it
(tests check every key still matches a real event). A month-long
observance can also have one note per day in DAILY_NOTES; a day without
its own note falls back to the observance's EVENT_NOTES entry.
"""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import date

from .scheduling.models import HolidayEvent

# HA rejects a state longer than this.
MAX_NOTE_LENGTH = 255


@dataclass(frozen=True)
class DayNote:
    event: str
    icon: str
    text: str


EVENT_NOTES: dict[str, str] = {
    "New Year's Day": (
        "January is named for Janus, the Roman god of doorways and beginnings. "
        "He had two faces, one looking back at the old year and one looking "
        "ahead to the new. The Romans started their year on January 1 more "
        "than 2,000 years ago."
    ),
    "Epiphany / Three Kings' Day": (
        "Epiphany comes 12 days after Christmas and remembers the wise men who "
        "followed a star to the infant Jesus. In Mexico, Spain and Puerto Rico "
        "it's Three Kings' Day, with gifts for children and a ring-shaped cake "
        "hiding a tiny figure."
    ),
    "MLK Day": (
        "Dr. Martin Luther King Jr. was born on January 15, 1929. His holiday "
        "was signed into law in 1983 and first observed in 1986, on the third "
        "Monday of January. It's also a national day of service: a day on, "
        "not a day off."
    ),
    "Australia Day": (
        "Australia Day marks January 26, 1788, when the First Fleet of British "
        "ships arrived at Sydney Cove. For many First Nations people it's a day "
        "of mourning, and some call it Survival Day, so it's a day to reflect "
        "as well as celebrate."
    ),
    "Lunar New Year": (
        "Lunar New Year begins on a new moon between January 21 and February "
        "20. Families clean house to sweep out last year's bad luck, gather for "
        "a big meal, and give red envelopes of money, because red stands for "
        "good luck."
    ),
    "Black History Month": (
        "Historian Carter G. Woodson started Negro History Week in 1926, in the "
        "week of Abraham Lincoln's and Frederick Douglass's February birthdays. "
        "It grew into Black History Month, recognized nationally in 1976."
    ),
}

# Observance name -> one note per day of its range, first day first.
DAILY_NOTES: dict[str, tuple[str, ...]] = {}


def notes_for_date(
    today: date, holidays: Iterable[HolidayEvent], skipped: Iterable[str] = ()
) -> list[DayNote]:
    """Today's notes, one per event that has one, in calendar order.

    A holiday the user turned off (permanent skip) gets no note: the note
    belongs to the holiday, so it follows the holiday's own switch.
    """
    skipped_names = set(skipped)
    notes: list[DayNote] = []
    seen: set[str] = set()
    for event in holidays:
        if event.name in seen or event.name in skipped_names:
            continue
        if event.month != today.month or not event.day_start <= today.day <= event.day_end:
            continue
        daily = DAILY_NOTES.get(event.name, ())
        offset = today.day - event.day_start
        text = daily[offset] if offset < len(daily) else EVENT_NOTES.get(event.name)
        if not text:
            continue
        seen.add(event.name)
        notes.append(DayNote(event=event.name, icon=event.icon, text=text))
    return notes
