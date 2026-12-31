"""A light someone takes over during Emergency Mode is left alone: the
5-second alert colors must not paint over a Force White, and Emergency Mode
ends once no light is left showing it (seen on real lights, Dec 25, 2026).
"""

from __future__ import annotations

import asyncio
from datetime import timedelta

import pytest
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.chromacal.const import CONF_EMERGENCY_WAS_ACTIVE, DOMAIN

PORCH = "light.front_porch"
GARAGE = "light.garage"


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


async def _start(hass, freezer, lights):
    freezer.move_to("2026-07-04 12:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    calls = async_mock_service(hass, "light", "turn_on")
    async_mock_service(hass, "light", "turn_off")
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={"region": "us", "categories": {"federal": True}, "lights": lights},
        entry_id="test_emergency_takeover",
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await entry.runtime_data.async_start_emergency()
    await hass.async_block_till_done()
    return entry, entry.runtime_data, calls


async def _ticks(hass, freezer, count: int = 3) -> None:
    for _ in range(count):
        freezer.tick(timedelta(seconds=5, milliseconds=600))
        async_fire_time_changed(hass, dt_util.utcnow())
        await hass.async_block_till_done()


def _alerts(calls, light: str) -> list:
    """Alert colors sent to this light."""
    return [
        call
        for call in calls
        if "rgb_color" in call.data and light in str(call.data.get("entity_id"))
    ]


async def _press_white(hass, light: str, minutes: int = 0) -> None:
    await hass.services.async_call(
        DOMAIN,
        "force_white",
        {"light_entity": light, "duration_minutes": minutes},
        blocking=True,
    )
    await hass.async_block_till_done()


async def test_force_white_during_emergency_holds_and_ends_it(hass, freezer):
    entry, coordinator, calls = await _start(hass, freezer, [_light("Porch", PORCH)])
    assert coordinator.emergency_active is True

    await _press_white(hass, PORCH)
    calls.clear()
    await _ticks(hass, freezer)

    assert _alerts(calls, PORCH) == []
    assert coordinator.override_for(PORCH).source == "force_white"
    assert coordinator.emergency_active is False
    assert entry.options[CONF_EMERGENCY_WAS_ACTIVE] is False  # no false alarm after a restart


async def test_emergency_keeps_going_on_the_other_lights(hass, freezer):
    _, coordinator, calls = await _start(
        hass, freezer, [_light("Porch", PORCH), _light("Garage", GARAGE)]
    )
    await _press_white(hass, PORCH)
    calls.clear()
    await _ticks(hass, freezer)
    assert _alerts(calls, PORCH) == []
    assert _alerts(calls, GARAGE)
    assert coordinator.emergency_active is True

    await _press_white(hass, GARAGE)
    calls.clear()
    await _ticks(hass, freezer)
    assert _alerts(calls, GARAGE) == []
    assert coordinator.emergency_active is False


async def test_a_light_given_back_rejoins_a_running_emergency(hass, freezer):
    _, coordinator, calls = await _start(
        hass, freezer, [_light("Porch", PORCH), _light("Garage", GARAGE)]
    )
    await _press_white(hass, PORCH)
    await coordinator.async_resume_light(PORCH)
    calls.clear()
    await _ticks(hass, freezer)
    assert _alerts(calls, PORCH)
    assert coordinator.override_for(PORCH).source == "emergency"

    await coordinator.async_stop_emergency()
    await hass.async_block_till_done()
    assert coordinator.override_for(PORCH) is None


@pytest.mark.parametrize("action", ["color_override", "test_tonight"])
async def test_other_takeovers_are_left_alone_too(hass, freezer, action):
    _, coordinator, calls = await _start(hass, freezer, [_light("Porch", PORCH)])
    if action == "color_override":
        await coordinator.async_fire_color_override(PORCH, "#00ff00", 0)
    else:
        await coordinator.async_toggle_test_tonight(PORCH)
    await hass.async_block_till_done()
    assert coordinator.emergency_active is False
    assert coordinator.override_for(PORCH).source == action


async def test_emergency_can_start_again_after_force_white(hass, freezer):
    _, coordinator, calls = await _start(hass, freezer, [_light("Porch", PORCH)])
    await _press_white(hass, PORCH)
    await coordinator.async_start_emergency()
    calls.clear()
    await _ticks(hass, freezer)
    assert _alerts(calls, PORCH)
    assert coordinator.emergency_active is True
    await coordinator.async_stop_emergency()
    await hass.async_block_till_done()


async def test_stop_emergency_into_white_still_works(hass, freezer):
    _, coordinator, calls = await _start(
        hass, freezer, [_light("Porch", PORCH), _light("Garage", GARAGE)]
    )
    await coordinator.async_stop_emergency(then_white_kelvin=6500)
    calls.clear()
    await _ticks(hass, freezer)
    assert _alerts(calls, PORCH) == _alerts(calls, GARAGE) == []
    assert {coordinator.override_for(e).source for e in (PORCH, GARAGE)} == {"force_white"}


# ── Stopped while the first command is still on its way ─────────────────
# The 5-second timer used to start only after that command came back, so a
# stop before then had nothing to cancel and the lights flashed on, with the
# switch saying off (found in review, Dec 27, 2026).


async def _start_slowly(hass, freezer, start):
    """`start(coordinator)` with a light that takes its time to answer."""
    _, coordinator, _ = await _start(hass, freezer, [_light("Porch", PORCH)])
    await coordinator.async_stop_emergency()
    await hass.async_block_till_done()
    answer = asyncio.Event()
    calls = []

    async def _slow(call):
        calls.append(call)
        await answer.wait()

    hass.services.async_register("light", "turn_on", _slow)
    hass.services.async_register("light", "turn_off", _slow)
    starting = hass.async_create_task(start(coordinator))
    while not calls:
        await asyncio.sleep(0)
    return coordinator, starting, answer, calls


@pytest.mark.parametrize("stop", ["stop", "stop_all", "force_white"])
async def test_stopping_emergency_while_it_starts_really_stops_it(hass, freezer, stop):
    coordinator, starting, answer, calls = await _start_slowly(
        hass, freezer, lambda c: c.async_start_emergency()
    )
    assert coordinator.emergency_active is True
    stopping = hass.async_create_task(
        {
            "stop": coordinator.async_stop_emergency,
            "stop_all": coordinator.async_stop_all_overrides,
            "force_white": lambda: _press_white(hass, PORCH),
        }[stop]()
    )
    for _ in range(10):
        await asyncio.sleep(0)
    answer.set()
    await starting
    await stopping
    await hass.async_block_till_done()

    calls.clear()
    await _ticks(hass, freezer)
    assert _alerts(calls, PORCH) == []
    assert coordinator.emergency_active is False

    if stop == "force_white":  # and it doesn't come back afterward
        await coordinator.async_resume_light(PORCH)
        calls.clear()
        await _ticks(hass, freezer)
        assert _alerts(calls, PORCH) == []


async def test_stopping_a_color_test_while_it_starts_really_stops_it(hass, freezer):
    coordinator, starting, answer, _ = await _start_slowly(
        hass, freezer, lambda c: c.async_toggle_test_tonight(PORCH)
    )
    stopping = hass.async_create_task(coordinator.async_resume_light(PORCH))
    for _ in range(10):
        await asyncio.sleep(0)
    answer.set()
    await starting
    await stopping
    await hass.async_block_till_done()
    assert coordinator.override_for(PORCH) is None
    assert coordinator._test_tonight_unsub == {}
