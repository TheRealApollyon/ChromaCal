"""Holidays on lunar calendars land on their real date every year."""

from __future__ import annotations

from datetime import date, datetime, timedelta

import pytest

from scheduling.calendars import GLOBAL_FLOATING, REGION_CALENDARS
from scheduling.engine import (
    ScheduleConfig,
    get_candidates_for_date,
    get_enabled_holidays,
    get_upcoming_events,
)
from scheduling.moving import LAST_YEAR, MOVING_HOLIDAYS

CATEGORIES = {
    key: True
    for key in (
        "federal", "military", "heritage", "cultural", "religious", "awareness", "pride", "pagan"
    )
}


def _evenings(name: str, year: int, region: str = "us") -> list[date]:
    """Every evening in `year` that `name` runs, through the real engine."""
    holidays = get_enabled_holidays(ScheduleConfig(region=region, categories=CATEGORIES), year)
    days = (date(year, 1, 1) + timedelta(days=i) for i in range(366))
    return [
        day
        for day in days
        if day.year == year
        and name in {h.name for h in get_candidates_for_date(holidays, day.month, day.day)}
    ]


@pytest.mark.parametrize(
    ("name", "first", "last"),
    [
        ("Lunar New Year", date(2027, 2, 6), date(2027, 2, 8)),
        ("Ramadan", date(2027, 2, 7), date(2027, 3, 7)),
        ("Eid al-Fitr", date(2027, 3, 8), date(2027, 3, 9)),
        ("Passover (Pesach)", date(2027, 4, 21), date(2027, 4, 28)),
        ("Eid al-Adha", date(2027, 5, 15), date(2027, 5, 16)),
        ("Rosh Hashanah", date(2027, 10, 1), date(2027, 10, 2)),
        ("Yom Kippur", date(2027, 10, 10), date(2027, 10, 10)),
        ("Sukkot", date(2027, 10, 15), date(2027, 10, 21)),
        ("Diwali", date(2027, 10, 27), date(2027, 10, 31)),
        ("Hanukkah", date(2026, 12, 4), date(2026, 12, 11)),
        ("Hanukkah", date(2028, 12, 12), date(2028, 12, 19)),
    ],
)
def test_moving_holiday_runs_on_its_real_evenings(name, first, last):
    evenings = _evenings(name, first.year)
    assert evenings == [first + timedelta(days=i) for i in range((last - first).days + 1)]


def test_hanukkah_can_cross_into_january():
    assert _evenings("Hanukkah", 2027) == [date(2027, 12, d) for d in range(24, 32)]
    # Eight nights from December 24 end on the 31st; 2035's start on the 25th.
    assert _evenings("Hanukkah", 2036) == [date(2036, 1, 1)]


def test_2030_has_two_ramadans():
    evenings = _evenings("Ramadan", 2030)
    assert evenings[0] == date(2030, 1, 4)
    assert evenings[-1] == date(2030, 12, 31)
    assert date(2030, 7, 1) not in evenings


@pytest.mark.parametrize("name", sorted(MOVING_HOLIDAYS))
def test_every_moving_holiday_really_moves_and_covers_every_year(name):
    starts = {first.year: (first.month, first.day) for first, _ in MOVING_HOLIDAYS[name]}
    assert set(range(2026, LAST_YEAR + 1)) <= set(starts)
    assert len(set(starts.values())) > 5


def test_jewish_holidays_keep_the_calendars_own_rules():
    # Passover's first day is never Monday, Wednesday or Friday; Rosh
    # Hashanah is never Sunday, Wednesday or Friday, and always 163 days
    # after Passover's. A typo in either table would break this.
    one = timedelta(days=1)
    for (passover, _), (rosh, _) in zip(
        MOVING_HOLIDAYS["Passover (Pesach)"], MOVING_HOLIDAYS["Rosh Hashanah"], strict=True
    ):
        assert (passover + one).weekday() not in (0, 2, 4)
        assert (rosh + one).weekday() not in (6, 2, 4)
        assert (rosh - passover).days == 163


def test_islamic_and_lunar_dates_are_whole_moons_apart():
    for name, months in (("Ramadan", (12,)), ("Eid al-Fitr", (12,)), ("Eid al-Adha", (12,)),
                         ("Lunar New Year", (12, 13)), ("Diwali", (12, 13))):
        firsts = [first for first, _ in MOVING_HOLIDAYS[name]]
        for before, after in zip(firsts, firsts[1:]):
            gap = (after - before).days
            assert any(abs(gap - count * 29.5306) < 2 for count in months), (name, after)
    for first, last in MOVING_HOLIDAYS["Ramadan"]:
        assert (last - first).days + 1 in (29, 30)


def test_moving_names_match_the_calendar_and_no_region_keeps_a_fixed_copy():
    assert set(MOVING_HOLIDAYS) <= {h.name for h in GLOBAL_FLOATING}
    for region, events in REGION_CALENDARS.items():
        if region != "global":
            assert not set(MOVING_HOLIDAYS) & {h.name for h in events or ()}


def test_past_the_table_nothing_runs_on_a_guessed_date():
    assert _evenings("Ramadan", LAST_YEAR + 2) == []


def test_the_table_has_years_left():
    # Fails three years early on purpose: time to add more years.
    assert date.today().year <= LAST_YEAR - 3


def test_upcoming_uses_next_years_dates_in_december():
    config = ScheduleConfig(region="us", categories=CATEGORIES)
    upcoming = get_upcoming_events(
        datetime(2026, 12, 19, 12),
        get_enabled_holidays(config, 2026),
        next_year_holidays=get_enabled_holidays(config, 2027),
    )
    dates = {event.name: event.date for event in upcoming}
    assert dates["MLK Day"] == date(2027, 1, 18)
    assert "Lunar New Year" not in dates  # February 6 is past the 45 days


@pytest.mark.parametrize(
    ("region", "name", "day"),
    [
        ("latam", "Holy Thursday", date(2027, 3, 25)),
        ("latam", "Good Friday", date(2027, 3, 26)),
        ("latam", "Constitution Day (Mexico)", date(2027, 2, 1)),
        ("latam", "Benito Juárez Birthday", date(2027, 3, 15)),
        ("latam", "Revolution Day (Mexico)", date(2027, 11, 15)),
        ("au", "King's Birthday", date(2027, 6, 14)),
    ],
)
def test_regional_holidays_that_never_moved_before(region, name, day):
    assert _evenings(name, 2027, region) == [day]
