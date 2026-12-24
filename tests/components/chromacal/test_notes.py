"""On This Day notes: the bundled text, picking today's note, and the
switch + Today's Note sensor that show it."""

from __future__ import annotations

import re
from datetime import date

from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.chromacal.const import DOMAIN
from custom_components.chromacal.notes import (
    DAILY_NOTE_SOURCES,
    DAILY_NOTES,
    EVENT_NOTES,
    MAX_NOTE_LENGTH,
    NOTE_SOURCES,
    notes_for_date,
)
from custom_components.chromacal.scheduling import calendars
from custom_components.chromacal.scheduling.dates import get_pagan_solstice_events
from custom_components.chromacal.scheduling.models import HolidayEvent

ENTRY_DATA = {
    "region": "us",
    "categories": {"federal": True, "heritage": True},
    "lights": [
        {
            "name": "Front Porch",
            "zone": "",
            "entity": "light.front_porch",
            "start_type": "sunset",
            "start_time": "19:00",
            "end_type": "time",
            "end_time": "23:00",
            "fade_in": 30,
            "fade_out": 120,
            "warmwhite_time": "22:00",
            "warmwhite_enabled": True,
        }
    ],
}


def _all_event_names() -> set[str]:
    names: set[str] = set()
    for calendar in calendars.REGION_CALENDARS.values():
        names.update(event.name for event in calendar or ())
    names.update(event.name for event in calendars.GLOBAL_FLOATING)
    names.update(event.name for event in calendars.US_HOLIDAYS)  # the default region
    names.update(event.name for event in get_pagan_solstice_events(2027))  # calculated
    return names


def _all_texts() -> list[str]:
    texts = list(EVENT_NOTES.values())
    for daily in DAILY_NOTES.values():
        texts.extend(daily)
    return texts


def test_every_note_belongs_to_a_real_event():
    # A renamed event would otherwise lose its note without anyone noticing.
    names = _all_event_names()
    assert set(EVENT_NOTES) <= names
    assert set(DAILY_NOTES) <= names


def test_every_note_has_a_source():
    assert set(NOTE_SOURCES) == set(EVENT_NOTES) | set(DAILY_NOTES)
    for sources in NOTE_SOURCES.values():
        assert sources and all(url.startswith("https://") for url in sources)


def test_every_daily_note_has_its_own_source():
    assert set(DAILY_NOTE_SOURCES) == set(DAILY_NOTES)
    for name, daily in DAILY_NOTES.items():
        sources = DAILY_NOTE_SOURCES[name]
        assert len(sources) == len(daily) == len(set(daily)) == len(set(sources))
        assert all(url.startswith("https://") for url in sources)


def test_black_history_month_has_a_note_for_each_day():
    (event,) = (e for e in calendars.US_HOLIDAYS if e.name == "Black History Month")

    def note(year: int, day: int) -> str:
        return notes_for_date(date(year, 2, day), [event])[0].text

    assert len({note(2027, day) for day in range(1, 29)}) == 28
    # Notes written for a date in February have to land on it.
    for day, words in {1: "Greensboro", 3: "15th Amendment", 4: "Rosa Parks", 12: "NAACP",
                       14: "Frederick Douglass", 18: "Toni Morrison", 22: "Lewis Latimer",
                       23: "Du Bois", 25: "Hiram Revels", 27: "Marian Anderson"}.items():
        assert words in note(2027, day)


def test_every_february_event_has_a_note():
    events = [e for cal in calendars.REGION_CALENDARS.values() for e in cal or ()]
    february = {e.name for e in [*events, *calendars.US_HOLIDAYS, *calendars.GLOBAL_FLOATING] if e.month == 2}
    assert february <= set(EVENT_NOTES)


def test_every_note_fits_in_a_sensor_state():
    for text in _all_texts():
        assert 0 < len(text) <= MAX_NOTE_LENGTH, text
        assert text == text.strip()
        assert "colour" not in text.lower()
        assert "  " not in text and not re.search(r"\w- ", text), text  # a line break gone wrong


def test_daily_notes_never_run_past_their_observance():
    events = {event.name: event for event in calendars.US_HOLIDAYS}
    for name, daily in DAILY_NOTES.items():
        event = events.get(name)
        if event is not None:
            assert len(daily) <= event.day_end - event.day_start + 1, name


def _event(name: str, month: int, start: int, end: int) -> HolidayEvent:
    return HolidayEvent(month, start, end, name, "heritage", "✊", ("#FFFFFF",), "awareness")


def test_a_daily_note_wins_and_a_missing_day_falls_back(monkeypatch):
    monkeypatch.setitem(EVENT_NOTES, "Test Month", "The month's note.")
    monkeypatch.setitem(DAILY_NOTES, "Test Month", ("Day one.", "Day two."))
    month = [_event("Test Month", 2, 1, 28)]

    assert [n.text for n in notes_for_date(date(2027, 2, 2), month)] == ["Day two."]
    assert [n.text for n in notes_for_date(date(2027, 2, 3), month)] == ["The month's note."]


def test_a_turned_off_holiday_has_no_note():
    events = [_event("New Year's Day", 1, 1, 1)]
    assert notes_for_date(date(2027, 1, 1), events)
    assert notes_for_date(date(2027, 1, 1), events, skipped={"New Year's Day"}) == []


def test_an_event_without_a_note_is_left_out():
    assert notes_for_date(date(2027, 3, 3), [_event("No Note Day", 3, 3, 3)]) == []


async def _setup(hass, freezer, when: str) -> tuple[MockConfigEntry, str, str]:
    freezer.move_to(when)
    await hass.config.async_set_time_zone("America/Chicago")
    entry = MockConfigEntry(domain=DOMAIN, data=ENTRY_DATA, entry_id="test_notes")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    registry = er.async_get(hass)
    switch_id = registry.async_get_entity_id("switch", DOMAIN, "test_notes_notes_enabled")
    sensor_id = registry.async_get_entity_id("sensor", DOMAIN, "test_notes_today_note")
    assert switch_id and sensor_id
    return entry, switch_id, sensor_id


async def test_notes_are_off_until_switched_on(hass, freezer):
    entry, switch_id, sensor_id = await _setup(hass, freezer, "2027-01-18 12:00:00-06:00")

    assert hass.states.get(switch_id).state == "off"
    assert hass.states.get(sensor_id).state == "unknown"
    assert hass.states.get(sensor_id).attributes["notes"] == []

    await hass.services.async_call("switch", "turn_on", {"entity_id": switch_id}, blocking=True)
    await hass.async_block_till_done()

    # The third Monday of January 2027 is MLK Day.
    state = hass.states.get(sensor_id)
    assert state.state == EVENT_NOTES["MLK Day"]
    assert state.attributes["notes"][0]["event"] == "MLK Day"
    assert entry.options["notes_enabled"] is True

    await hass.services.async_call("switch", "turn_off", {"entity_id": switch_id}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(sensor_id).state == "unknown"


async def test_the_switch_is_remembered_after_a_reload(hass, freezer):
    entry, switch_id, sensor_id = await _setup(hass, freezer, "2027-01-01 12:00:00-06:00")
    await hass.services.async_call("switch", "turn_on", {"entity_id": switch_id}, blocking=True)
    await hass.async_block_till_done()

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()

    assert hass.states.get(switch_id).state == "on"
    assert hass.states.get(sensor_id).state == EVENT_NOTES["New Year's Day"]


async def test_a_month_long_observance_has_a_note_every_day(hass, freezer):
    _entry, switch_id, sensor_id = await _setup(hass, freezer, "2027-02-17 12:00:00-06:00")
    await hass.services.async_call("switch", "turn_on", {"entity_id": switch_id}, blocking=True)
    await hass.async_block_till_done()

    events = [note["event"] for note in hass.states.get(sensor_id).attributes["notes"]]
    assert "Black History Month" in events


async def test_skipping_a_holiday_tonight_hides_its_note(hass, freezer):
    _entry, switch_id, sensor_id = await _setup(hass, freezer, "2027-01-18 12:00:00-06:00")
    await hass.services.async_call("switch", "turn_on", {"entity_id": switch_id}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(sensor_id).state == EVENT_NOTES["MLK Day"]

    skip_id = er.async_get(hass).async_get_entity_id(
        "switch", DOMAIN, "test_notes_skip_tonight_MLK Day"
    )
    assert skip_id
    await hass.services.async_call("switch", "turn_on", {"entity_id": skip_id}, blocking=True)
    await hass.async_block_till_done()

    assert hass.states.get(sensor_id).state == "unknown"


async def test_a_category_that_is_off_has_no_notes(hass, freezer):
    # The test entry turns on federal and heritage only, so Epiphany (a
    # religious event) never gets a note, even with notes on.
    _entry, switch_id, sensor_id = await _setup(hass, freezer, "2027-01-06 12:00:00-06:00")
    await hass.services.async_call("switch", "turn_on", {"entity_id": switch_id}, blocking=True)
    await hass.async_block_till_done()

    assert hass.states.get(sensor_id).attributes["notes"] == []
