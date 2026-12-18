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
        "Epiphany comes 12 days after Christmas. In Western churches it remembers "
        "the wise men who followed a star to the infant Jesus. In Spain and much "
        "of Latin America it's Three Kings' Day, with gifts for children and a "
        "ring-shaped cake."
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
        "20. Families clean house beforehand to sweep out last year's bad luck, "
        "gather for a big meal, and give red envelopes of money, because red "
        "stands for good luck."
    ),
    "Advent / Christmas Season": (
        "Advent is the season of waiting before Christmas, starting four Sundays "
        "before December 25. Many families light one more candle on an Advent "
        "wreath each week, and Advent calendars with a little door for each day "
        "go back to 1800s Germany."
    ),
    "Hanukkah": (
        "Hanukkah lasts eight nights and remembers the rededication of the Temple "
        "in Jerusalem. Tradition holds that one day's worth of oil kept the lamp "
        "lit for eight days, so one more candle is lit on the menorah each night."
    ),
    "Yule (Winter Solstice)": (
        "In the Northern Hemisphere the winter solstice is the longest night of "
        "the year (south of the equator, it's the longest day). From here the "
        "nights shorten, so many cultures marked it with fires, candles and "
        "evergreens: the light comes back."
    ),
    "Christmas Eve": (
        "On Christmas Eve 1914, during World War I, soldiers along parts of the "
        "Western Front stopped fighting and sang carols across the trenches. In "
        "some places they met in no man's land to trade small gifts. It became "
        "known as the Christmas Truce."
    ),
    "Christmas Day": (
        "Christmas celebrates the birth of Jesus. Holiday lights began as "
        "candles on trees, until 1882, when Edward Johnson, who worked with "
        "Thomas Edison, lit a tree with 80 electric bulbs he wired by hand in red, "
        "white and blue."
    ),
    "Kwanzaa": (
        "Kwanzaa was created in 1966 by Dr. Maulana Karenga to celebrate African "
        "American culture and family. It runs December 26 to January 1, and each "
        "night a candle is lit for one of seven principles, starting with "
        "Umoja, unity."
    ),
    "Boxing Day": (
        "Boxing Day, the day after Christmas, is often traced to the old British "
        "custom of giving servants and tradespeople a Christmas box of money or "
        "gifts. Today in the UK, Canada and Australia it's a day for family, "
        "sports and sales."
    ),
    "New Year's Eve": (
        "On New Year's Eve 1907, a lighted ball was lowered from the flagpole of "
        "One Times Square in New York for the first time. A ball has marked "
        "midnight there almost every year since."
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
