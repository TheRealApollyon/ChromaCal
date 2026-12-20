"""Holidays that follow a lunar calendar, so their date moves every year.

A table rather than math: the Islamic, Chinese and Hindu calendars have no
short exact formula. Every date was worked out two independent ways (and
Diwali's also checked against published calendars), and the table stops
where they stopped agreeing. Past LAST_YEAR these holidays simply don't
run: no lights is better than lights on the wrong day.

Dates are the daytime date. ChromaCal lights evenings, and Jewish and
Islamic days begin at sundown, so those start on the evening before.
Islamic dates are estimates: a local moon sighting can move them by a day.
"""

from __future__ import annotations

from datetime import date, timedelta

LAST_YEAR = 2035


def _dates(*days: str) -> tuple[date, ...]:
    return tuple(date.fromisoformat(day) for day in days)


_LUNAR_NEW_YEAR = _dates(
    "2026-02-17", "2027-02-06", "2028-01-26", "2029-02-13", "2030-02-03",
    "2031-01-23", "2032-02-11", "2033-01-31", "2034-02-19", "2035-02-08",
)
# First day of fasting. 2030 has two Ramadans; the next Eid ends each one.
_RAMADAN = _dates(
    "2026-02-18", "2027-02-08", "2028-01-28", "2029-01-16", "2030-01-05", "2030-12-26",
    "2031-12-15", "2032-12-04", "2033-11-23", "2034-11-12", "2035-11-01",
)
_EID_AL_FITR = _dates(
    "2026-03-20", "2027-03-09", "2028-02-26", "2029-02-14", "2030-02-04", "2031-01-24",
    "2032-01-14", "2033-01-02", "2033-12-23", "2034-12-12", "2035-12-01",
)
_EID_AL_ADHA = _dates(
    "2026-05-27", "2027-05-16", "2028-05-05", "2029-04-24", "2030-04-13",
    "2031-04-02", "2032-03-22", "2033-03-11", "2034-03-01", "2035-02-18",
)
_PASSOVER = _dates(
    "2026-04-02", "2027-04-22", "2028-04-11", "2029-03-31", "2030-04-18",
    "2031-04-08", "2032-03-27", "2033-04-14", "2034-04-04", "2035-04-24",
)
_ROSH_HASHANAH = _dates(
    "2026-09-12", "2027-10-02", "2028-09-21", "2029-09-10", "2030-09-28",
    "2031-09-18", "2032-09-06", "2033-09-24", "2034-09-14", "2035-10-04",
)
_HANUKKAH = _dates(
    "2026-12-05", "2027-12-25", "2028-12-13", "2029-12-02", "2030-12-21",
    "2031-12-10", "2032-11-28", "2033-12-17", "2034-12-07", "2035-12-26",
)
# The main day (Lakshmi Puja) in India.
_DIWALI = _dates(
    "2026-11-08", "2027-10-29", "2028-10-17", "2029-11-05", "2030-10-26",
    "2031-11-14", "2032-11-02", "2033-10-22", "2034-11-10", "2035-10-30",
)


def _evenings(days: tuple[date, ...], offset: int, count: int) -> tuple[tuple[date, date], ...]:
    """(first, last) evening for each date: `count` evenings from `offset` days after it."""
    return tuple(
        (day + timedelta(days=offset), day + timedelta(days=offset + count - 1)) for day in days
    )


# Event name -> (first evening, last evening) of every occurrence.
MOVING_HOLIDAYS: dict[str, tuple[tuple[date, date], ...]] = {
    "Lunar New Year": _evenings(_LUNAR_NEW_YEAR, 0, 3),
    "Eid al-Fitr": _evenings(_EID_AL_FITR, -1, 2),
    # From the evening before the first fast until Eid's own evening.
    "Ramadan": tuple(
        (start - timedelta(days=1), eid - timedelta(days=2))
        for start, eid in zip(_RAMADAN, _EID_AL_FITR, strict=True)
    ),
    "Eid al-Adha": _evenings(_EID_AL_ADHA, -1, 2),
    "Rosh Hashanah": _evenings(_ROSH_HASHANAH, -1, 2),
    "Yom Kippur": _evenings(_ROSH_HASHANAH, 8, 1),
    "Sukkot": _evenings(_ROSH_HASHANAH, 13, 7),
    "Passover (Pesach)": _evenings(_PASSOVER, -1, 8),
    "Diwali": _evenings(_DIWALI, -2, 5),
    "Hanukkah": _evenings(_HANUKKAH, -1, 8),
}


def moving_ranges(name: str, year: int) -> list[tuple[int, int, int]]:
    """`name`'s evenings in `year` as (month, first day, last day), one per
    month touched -- a calendar entry can't cross a month, but Ramadan does,
    and Hanukkah can cross into January."""
    ranges: list[tuple[int, int, int]] = []
    for first, last in MOVING_HOLIDAYS[name]:
        day = first
        while day <= last:
            next_month = (day.replace(day=1) + timedelta(days=32)).replace(day=1)
            end = min(last, next_month - timedelta(days=1))
            if day.year == year:
                ranges.append((day.month, day.day, end.day))
            day = next_month
    return ranges
