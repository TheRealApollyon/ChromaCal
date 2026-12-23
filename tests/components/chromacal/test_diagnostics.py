"""Download diagnostics: useful for a bug report, with nothing personal in it."""

from __future__ import annotations

from dataclasses import replace
import json
from datetime import datetime

from homeassistant.helpers.json import JSONEncoder
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.chromacal.const import DOMAIN
from custom_components.chromacal.coordinator import ManualOverride, VerifyState
from custom_components.chromacal.diagnostics import async_get_config_entry_diagnostics

PERSONAL = (
    "Grandmas Porch",
    "Back Yard Zone",
    "light.grandmas_porch",
    "notify.mobile_app_grandmas_phone",
    "Grandmas Birthday",
)

ENTRY_DATA = {
    "region": "us",
    "categories": {"federal": True, "personal": True},
    "lights": [
        {
            "name": "Grandmas Porch",
            "zone": "Back Yard Zone",
            "entity": "light.grandmas_porch",
            "start_type": "sunset",
            "start_time": "19:00",
            "end_type": "time",
            "end_time": "23:00",
            "fade_in": 30,
            "fade_out": 120,
            "warmwhite_time": "22:00",
            "warmwhite_enabled": True,
            "verify_off_enabled": True,
            "verify_off_notify_service": "notify.mobile_app_grandmas_phone",
        }
    ],
}


async def test_diagnostics_explain_the_setup_without_personal_details(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    hass.states.async_set("light.grandmas_porch", "on", {"color_mode": "rgb", "rgb_color": [255, 0, 0]})
    hass.states.async_set(
        "sun.sun", "below_horizon", {"next_setting": "2026-07-06T01:30:00+00:00"}
    )
    entry = MockConfigEntry(domain=DOMAIN, data=ENTRY_DATA, entry_id="test_diag")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await entry.runtime_data.async_create_custom_event(
        {"name": "Grandmas Birthday", "mode": "override", "colors": ["#123456"], "start_month": 7,
         "start_day": 4, "end_month": 7, "end_day": 4}
    )
    await hass.services.async_call(
        DOMAIN, "set_tonight_pick", {"event_name": "Grandmas Birthday"}, blocking=True
    )

    await entry.runtime_data.async_refresh()
    result = await async_get_config_entry_diagnostics(hass, entry)
    text = json.dumps(result, cls=JSONEncoder)

    for detail in PERSONAL:
        assert detail not in text, detail
    light = result["lights"][0]
    assert light["id"] == "light_1"
    assert light["light"]["rgb_color"] == [255, 0, 0]
    assert light["notify_service_set"] is True
    assert light["settings"]["end_time"] == "23:00"
    assert result["region"] == "us"
    assert "event_type" not in text  # a type alone can say memorial or a religion
    assert any(s["is_custom"] for s in light["tonight"]["segments"])
    assert result["custom_events"][0]["lights"] == []
    assert result["tonight_pick_set"] is True
    assert result["upcoming_events_count"] > 0


async def _setup(hass, light_extra=None, attributes=None):
    await hass.config.async_set_time_zone("America/Chicago")
    hass.states.async_set("light.grandmas_porch", "on", attributes or {"color_mode": "rgb"})
    light = {**ENTRY_DATA["lights"][0], **(light_extra or {})}
    entry = MockConfigEntry(
        domain=DOMAIN, data={**ENTRY_DATA, "lights": [light]}, entry_id="test_diag"
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _all_keys_and_values(value):
    if isinstance(value, dict):
        for key, item in value.items():
            yield key, item
            yield from _all_keys_and_values(item)
    elif isinstance(value, (list, tuple)):
        for item in value:
            yield from _all_keys_and_values(item)


async def test_diagnostics_never_give_away_sunset(hass, freezer):
    # Sunset plus the date narrows down where a home is, and it shows up
    # under other names: a window's start, when a light was last checked.
    freezer.move_to("2026-07-04 21:00:00-05:00")
    entry = await _setup(hass)
    coordinator = entry.runtime_data
    entity = "light.grandmas_porch"
    schedule = coordinator.data[entity]
    assert schedule.sunset_hour is not None and schedule.segments
    now = dt_util.utcnow()
    coordinator._manual_override[entity] = ManualOverride("force_white", now)
    coordinator._verify_state[entity] = VerifyState("ok", now, 1)

    result = await async_get_config_entry_diagnostics(hass, entry)

    light = result["lights"][0]
    assert light["tonight"]["sunset_known"] is True
    assert any(segment["is_current"] for segment in light["tonight"]["segments"])
    assert light["override"] == {"source": "force_white", "indefinite": False}
    assert light["verify"] == {"result": "ok", "attempts_used": 1}
    # No schedule number, and no timestamp, anywhere in the file.
    for key, value in _all_keys_and_values(result):
        assert not key.endswith(("_hour", "_at")), key
        assert not isinstance(value, datetime), key
    hours = {schedule.sunset_hour, schedule.schedule_end_hour}
    for segment in schedule.segments:
        hours |= {segment.start_hour, segment.end_hour}
    assert not any(value in hours for _, value in _all_keys_and_values(light["tonight"])
                   if isinstance(value, float))


async def test_diagnostics_never_give_away_a_custom_event_date(hass, freezer):
    name = "Grandmas Birthday"
    freezer.move_to("2026-07-01 12:00:00-05:00")
    entry = await _setup(hass)
    await entry.runtime_data.async_create_custom_event(
        {"name": name, "colors": ["#123456"], "start_month": 7,
         "start_day": 9, "end_month": 7, "end_day": 9}
    )
    await hass.async_block_till_done()
    assert any(
        event.date.isoformat() == "2026-07-09" and event.name == name
        for event in entry.runtime_data.upcoming_events
    )

    result = await async_get_config_entry_diagnostics(hass, entry)

    assert "2026-07-09" not in json.dumps(result, cls=JSONEncoder)
    (custom,) = result["custom_events"]
    assert not {"name", "id", "start_month", "start_day", "end_month", "end_day", "year",
                "start_time", "end_time"} & set(custom)


async def test_diagnostics_leave_out_settings_nobody_approved(hass, freezer):
    # Allow list, not block list: forgetting to update it must be safe.
    freezer.move_to("2026-07-04 21:00:00-05:00")
    entry = await _setup(
        hass,
        {"street_address": "1 Example Street"},
        {"color_mode": "rgb", "effect": "Grandmas Sparkle"},
    )
    assert entry.runtime_data.lights[0]["street_address"] == "1 Example Street"

    text = json.dumps(await async_get_config_entry_diagnostics(hass, entry), cls=JSONEncoder)

    assert "street_address" not in text and "Example Street" not in text
    assert "Grandmas Sparkle" not in text


async def test_diagnostics_never_give_away_religion(hass, freezer):
    # Category names, and any holiday's name, can show what someone believes.
    freezer.move_to("2026-12-18 21:00:00-06:00")
    await hass.config.async_set_time_zone("America/Chicago")
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={**ENTRY_DATA, "categories": {"federal": True, "religious": True, "personal": False}},
        entry_id="test_diag",
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    coordinator = entry.runtime_data
    names = set(coordinator.get_all_event_names())
    skipped = next(event.name for event in coordinator.upcoming_events)
    coordinator.skipped_events.add(skipped)
    coordinator.tonight_skips.add(skipped)

    result = await async_get_config_entry_diagnostics(hass, entry)
    text = json.dumps(result, cls=JSONEncoder)

    assert "religious" not in text
    assert [name for name in names if name in text] == []
    assert result["categories_on"] == sum(map(bool, coordinator.categories.values()))
    assert result["skipped_events_count"] == 1
    assert result["tonight_skips_count"] == 1


async def test_diagnostics_never_say_what_kind_of_event_it_is(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    entry = await _setup(hass)
    coordinator = entry.runtime_data
    schedule = coordinator.data["light.grandmas_porch"]
    for kind in ("vigil", "sacred", "pagan_solstice", "memorial"):
        segment = schedule.segments[0]
        changed = replace(segment, event=replace(segment.event, event_type=kind))
        coordinator.data["light.grandmas_porch"] = replace(schedule, segments=[changed])
        text = json.dumps(await async_get_config_entry_diagnostics(hass, entry), cls=JSONEncoder)
        assert kind not in text
