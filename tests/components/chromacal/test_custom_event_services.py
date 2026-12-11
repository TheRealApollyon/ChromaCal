"""Custom events through the coordinator, services, switches and sensors:
persistence, name rules, skip migration, dynamic switches, validation."""

from __future__ import annotations

import re

import pytest
import voluptuous as vol
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

from custom_components.chromacal.const import CONF_CUSTOM_EVENTS, DOMAIN

LIGHT_ENTITY = "light.front_porch"
OTHER_LIGHT = "light.back_yard"


def _light(name: str, entity: str) -> dict:
    return {
        "name": name,
        "zone": "",
        "entity": entity,
        "start_type": "sunset",
        "start_time": "19:00",
        "end_type": "time",
        "end_time": "23:00",
        "fade_in": 30,
        "fade_out": 120,
        "warmwhite_time": "22:00",
        "warmwhite_enabled": True,
    }


def _entry_data(personal: bool = True) -> dict:
    return {
        "region": "us",
        "categories": {"federal": True, "personal": personal},
        "lights": [_light("Front Porch", LIGHT_ENTITY), _light("Back Yard", OTHER_LIGHT)],
    }


GAME_NIGHT = {
    "name": "Game Night",
    "colors": ["#123456"],
    "start_month": 11,
    "start_day": 10,
    "end_month": 11,
    "end_day": 10,
}


@pytest.fixture
async def tonight(hass, freezer):
    """Nov 10, 21:00 local, sunset 17:00 -- a plain night for federal-only."""
    freezer.move_to("2026-11-10 21:00:00-06:00")
    await hass.config.async_set_time_zone("America/Chicago")
    hass.states.async_set("sun.sun", "below_horizon", {"next_setting": "2026-11-10T23:00:00+00:00"})


async def _setup(hass, entry_id: str, personal: bool = True) -> MockConfigEntry:
    entry = MockConfigEntry(domain=DOMAIN, data=_entry_data(personal), entry_id=entry_id)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _create(hass, **overrides) -> str:
    response = await hass.services.async_call(
        DOMAIN, "create_custom_event", {**GAME_NIGHT, **overrides},
        blocking=True, return_response=True,
    )
    await hass.async_block_till_done()
    return response["event_id"]


def _custom_skip_id(hass, entry_id: str, event_id: str) -> str | None:
    return er.async_get(hass).async_get_entity_id("switch", DOMAIN, f"{entry_id}_customskip_{event_id}")


def _tonight_skip_id(hass, entry_id: str, name: str) -> str | None:
    return er.async_get(hass).async_get_entity_id("switch", DOMAIN, f"{entry_id}_skip_tonight_{name}")


def _segment_names(coordinator, light_entity=LIGHT_ENTITY) -> list[str]:
    return [s.event.name for s in coordinator.data[light_entity].segments]


async def test_create_persists_and_refreshes(hass, tonight):
    entry = await _setup(hass, "ce_create")
    event_id = await _create(hass)
    stored = entry.options[CONF_CUSTOM_EVENTS]
    assert [e["id"] for e in stored] == [event_id]
    assert stored[0]["name"] == "Game Night"
    assert "Game Night" in _segment_names(entry.runtime_data)


async def test_create_fires_the_event_color_when_it_takes_over(hass, tonight):
    turn_on = async_mock_service(hass, "light", "turn_on")
    await _setup(hass, "ce_fire")
    await _create(hass, mode="override", all_lights=False, lights=[LIGHT_ENTITY])
    fired = {c.data["entity_id"]: c.data for c in turn_on}
    assert fired[LIGHT_ENTITY]["rgb_color"] == [0x12, 0x34, 0x56]
    assert fired[OTHER_LIGHT]["rgb_color"] != [0x12, 0x34, 0x56]


async def test_color_edit_refires_immediately(hass, tonight):
    turn_on = async_mock_service(hass, "light", "turn_on")
    await _setup(hass, "ce_recolor")
    event_id = await _create(hass, mode="override")
    await hass.services.async_call(
        DOMAIN, "update_custom_event", {"event_id": event_id, "colors": ["#00FF00"]}, blocking=True
    )
    await hass.async_block_till_done()
    assert turn_on[-1].data["rgb_color"] == [0, 255, 0]


async def test_update_and_delete_persist(hass, tonight):
    entry = await _setup(hass, "ce_update_delete")
    event_id = await _create(hass)
    await hass.services.async_call(
        DOMAIN, "update_custom_event", {"event_id": event_id, "priority": 2}, blocking=True
    )
    assert entry.options[CONF_CUSTOM_EVENTS][0]["priority"] == 2
    await hass.services.async_call(DOMAIN, "delete_custom_event", {"event_id": event_id}, blocking=True)
    await hass.async_block_till_done()
    assert entry.options[CONF_CUSTOM_EVENTS] == []
    assert "Game Night" not in _segment_names(entry.runtime_data)


@pytest.mark.parametrize(
    ("name", "message"),
    [
        ("halloween", "built-in event (Halloween)"),
        ("Canada Day", "built-in event (Canada Day)"),  # region not enabled
        ("game night", "another custom event (Game Night)"),
        ("default", "reserved"),
    ],
)
async def test_name_collisions_are_rejected(hass, tonight, name, message):
    await _setup(hass, "ce_names")
    await _create(hass)
    with pytest.raises(ServiceValidationError, match=re.escape(message)):
        await _create(hass, name=name)


async def test_rename_migrates_skips_and_keeps_the_switch(hass, tonight):
    entry = await _setup(hass, "ce_rename")
    coordinator = entry.runtime_data
    event_id = await _create(hass)
    switch_id = _custom_skip_id(hass, entry.entry_id, event_id)
    assert switch_id is not None

    await hass.services.async_call("switch", "turn_on", {"entity_id": switch_id}, blocking=True)
    await coordinator.async_set_tonight_skip("Game Night", True)

    await hass.services.async_call(
        DOMAIN, "update_custom_event", {"event_id": event_id, "name": "Card Night"}, blocking=True
    )
    await hass.async_block_till_done()

    assert "Card Night" in coordinator.skipped_events and "Game Night" not in coordinator.skipped_events
    assert "Card Night" in coordinator.tonight_skips and "Game Night" not in coordinator.tonight_skips
    assert entry.options["skipped_events"] == ["Card Night"]
    assert _custom_skip_id(hass, entry.entry_id, event_id) == switch_id
    state = hass.states.get(switch_id)
    assert state.state == "on"
    assert state.attributes["event_name"] == "Card Night"


async def test_delete_cleans_skips_and_removes_the_switch(hass, tonight):
    entry = await _setup(hass, "ce_delete_switch")
    coordinator = entry.runtime_data
    event_id = await _create(hass)
    switch_id = _custom_skip_id(hass, entry.entry_id, event_id)
    await hass.services.async_call("switch", "turn_on", {"entity_id": switch_id}, blocking=True)
    await coordinator.async_set_tonight_skip("Game Night", True)

    await hass.services.async_call(DOMAIN, "delete_custom_event", {"event_id": event_id}, blocking=True)
    await hass.async_block_till_done()

    assert "Game Night" not in coordinator.skipped_events
    assert "Game Night" not in coordinator.tonight_skips
    assert _custom_skip_id(hass, entry.entry_id, event_id) is None
    assert hass.states.get(switch_id) is None
    assert _tonight_skip_id(hass, entry.entry_id, "Game Night") is None


async def test_tonight_skip_switch_appears_immediately_for_today(hass, tonight):
    entry = await _setup(hass, "ce_tonight_switch")
    await _create(hass)
    entity_id = _tonight_skip_id(hass, entry.entry_id, "Game Night")
    assert entity_id is not None

    await hass.services.async_call("switch", "turn_on", {"entity_id": entity_id}, blocking=True)
    await hass.async_block_till_done()
    assert "Game Night" not in _segment_names(entry.runtime_data)


async def test_creating_does_not_reset_tonight_skips_or_pick(hass, tonight):
    entry = await _setup(hass, "ce_no_reset")
    coordinator = entry.runtime_data
    coordinator.tonight_skips.add("Something Else")
    coordinator.tonight_pick = "Something Else"
    await _create(hass)
    assert "Something Else" in coordinator.tonight_skips
    assert coordinator.tonight_pick == "Something Else"


async def test_per_light_assignment(hass, tonight):
    entry = await _setup(hass, "ce_per_light")
    coordinator = entry.runtime_data
    event_id = await _create(hass, all_lights=False, lights=[OTHER_LIGHT])
    assert "Game Night" in _segment_names(coordinator, OTHER_LIGHT)
    assert "Game Night" not in _segment_names(coordinator, LIGHT_ENTITY)

    await hass.services.async_call(
        DOMAIN, "update_custom_event", {"event_id": event_id, "all_lights": True}, blocking=True
    )
    assert "Game Night" in _segment_names(coordinator, LIGHT_ENTITY)


async def test_listed_light_removed_runs_nowhere(hass, tonight):
    entry = await _setup(hass, "ce_removed_light")
    coordinator = entry.runtime_data
    await _create(hass, all_lights=False, lights=[OTHER_LIGHT])
    subentry_id = next(
        sid for sid, sub in entry.subentries.items() if sub.data["entity"] == OTHER_LIGHT
    )
    hass.config_entries.async_remove_subentry(entry, subentry_id)
    await coordinator.async_refresh()
    assert "Game Night" not in _segment_names(coordinator, LIGHT_ENTITY)


async def test_category_off_ignores_custom_events(hass, tonight):
    entry = await _setup(hass, "ce_category_off", personal=False)
    await _create(hass, mode="override")
    coordinator = entry.runtime_data
    assert "Game Night" not in _segment_names(coordinator)
    assert not any(e.name == "Game Night" for e in coordinator.upcoming_events)
    assert _tonight_skip_id(hass, entry.entry_id, "Game Night") is None


async def test_upcoming_events_sensor_includes_custom_fields(hass, tonight):
    await _setup(hass, "ce_upcoming")
    event_id = await _create(
        hass, mode="override", override_fill="normal", priority=3,
        all_lights=False, lights=[LIGHT_ENTITY], start_time="19:00:00", end_time="20:30",
        end_day=12,
    )
    state = next(
        s for s in hass.states.async_all("sensor") if s.attributes.get("role") == "upcoming_events"
    )
    rows = [e for e in state.attributes["events"] if e["custom_id"] == event_id]
    assert [r["date"] for r in rows] == ["2026-11-10", "2026-11-11", "2026-11-12"]
    row = rows[0]
    assert (row["mode"], row["override_fill"], row["priority"]) == ("override", "normal", 3)
    assert (row["all_lights"], row["lights"]) == (False, [LIGHT_ENTITY])
    assert (row["start_time"], row["end_time"]) == ("19:00", "20:30")
    stored = state.attributes["custom_events"]
    assert [e["id"] for e in stored] == [event_id]
    assert stored[0]["expired"] is False


async def test_expired_one_time_event_is_listed_as_expired(hass, tonight):
    await _setup(hass, "ce_expired")
    await _create(hass, repeat="once", year=2025)
    state = next(
        s for s in hass.states.async_all("sensor") if s.attributes.get("role") == "upcoming_events"
    )
    assert state.attributes["custom_events"][0]["expired"] is True


@pytest.mark.parametrize(
    ("overrides", "error"),
    [
        ({"colors": ["#111111"] * 7}, (vol.Invalid, ServiceValidationError)),
        ({"end_month": 2, "end_day": 30, "start_month": 2, "start_day": 1}, ServiceValidationError),
        ({"repeat": "once"}, ServiceValidationError),
        ({"start_time": "20:00", "end_time": "19:30"}, ServiceValidationError),
        ({"start_time": "20:00", "end_time": "20:00"}, ServiceValidationError),
        ({"all_lights": False, "lights": ["light.not_configured"]}, ServiceValidationError),
        ({"start_time": "25:00"}, ServiceValidationError),
    ],
)
async def test_validation_rejections(hass, tonight, overrides, error):
    entry = await _setup(hass, "ce_validation")
    with pytest.raises(error):
        await _create(hass, **overrides)
    assert entry.options.get(CONF_CUSTOM_EVENTS, []) == []


async def test_update_validates_the_merged_event(hass, tonight):
    await _setup(hass, "ce_merged")
    event_id = await _create(hass, start_time="19:00")
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "update_custom_event", {"event_id": event_id, "end_time": "18:30"}, blocking=True
        )


async def test_feb_29_is_a_valid_date(hass, tonight):
    await _setup(hass, "ce_feb29")
    await _create(hass, start_month=2, start_day=29, end_month=2, end_day=29)
