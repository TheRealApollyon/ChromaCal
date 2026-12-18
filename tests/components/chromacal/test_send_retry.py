"""Tests for resending a command that never left Home Assistant.

Seen on a real Pi: ZHA answered "Failed to enqueue message: BUSY" to a
Force White sent right after Emergency Mode stopped. ChromaCal recorded the
override anyway, so the panel said white while the bulbs never changed.
Verify-and-retry can't catch that (it checks on/off and brightness, three
minutes later), so a failed send is now resent a few seconds later.
"""

from __future__ import annotations

from datetime import timedelta
from unittest.mock import patch

import homeassistant.util.dt as dt_util
from homeassistant.core import ServiceCall
from homeassistant.exceptions import HomeAssistantError
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)

from custom_components.chromacal.const import DOMAIN
from custom_components.chromacal.coordinator import SEND_RETRY_DELAYS_SECONDS

FRONT_ENTITY = "light.front_porch"

ENTRY_DATA = {
    "region": "us",
    "categories": {"federal": True},
    "lights": [
        {
            "name": "Front Porch",
            "zone": "",
            "entity": FRONT_ENTITY,
            "start_type": "sunset",
            "start_time": "19:00",
            "end_type": "time",
            "end_time": "23:00",
            "fade_in": 30,
            "fade_out": 120,
            "warmwhite_time": "22:00",
            "warmwhite_enabled": True,
        },
    ],
}


class _FlakyLight:
    """A light service that refuses the first `failures` calls like a busy
    Zigbee coordinator does, then accepts everything."""

    def __init__(self, failures: int) -> None:
        self.failures = failures
        self.calls: list[dict] = []

    async def handle(self, call: ServiceCall) -> None:
        self.calls.append(dict(call.data))
        if self.failures > 0:
            self.failures -= 1
            raise HomeAssistantError("Failed to enqueue message: <sl_Status.BUSY: 4>")


async def _setup(hass, freezer, entry_id: str, failures: int):
    freezer.move_to("2026-07-04 12:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    light = _FlakyLight(failures)
    hass.services.async_register("light", "turn_on", light.handle)
    hass.services.async_register("light", "turn_off", light.handle)
    entry = MockConfigEntry(domain=DOMAIN, data=ENTRY_DATA, entry_id=entry_id)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    light.calls.clear()
    return entry.runtime_data, light


async def _advance(hass, freezer, seconds: float) -> None:
    freezer.tick(timedelta(seconds=seconds))
    async_fire_time_changed(hass, dt_util.utcnow())
    await hass.async_block_till_done()


async def test_refused_force_white_is_resent_and_lands(hass, freezer):
    coordinator, light = await _setup(hass, freezer, "send_retry_lands", failures=1)

    await coordinator.async_fire_force_white(FRONT_ENTITY, kelvin=6500, duration_minutes=0)

    assert len(light.calls) == 1
    assert FRONT_ENTITY in coordinator._send_retry_unsub
    # The override is still recorded: the panel is right to say Force White,
    # and the resend is what makes the bulbs match it.
    assert coordinator.override_for(FRONT_ENTITY).source == "force_white"

    await _advance(hass, freezer, SEND_RETRY_DELAYS_SECONDS[0] + 0.5)

    assert len(light.calls) == 2
    assert light.calls[1]["color_temp_kelvin"] == 6500
    assert FRONT_ENTITY not in coordinator._send_retry_unsub


async def test_a_newer_command_cancels_the_pending_resend(hass, freezer):
    coordinator, light = await _setup(hass, freezer, "send_retry_cancel", failures=1)

    await coordinator.async_fire_force_white(FRONT_ENTITY, kelvin=6500, duration_minutes=0)
    assert FRONT_ENTITY in coordinator._send_retry_unsub

    await coordinator.async_fire_color_override(FRONT_ENTITY, "#FF0000", 0)
    assert FRONT_ENTITY not in coordinator._send_retry_unsub

    await _advance(hass, freezer, sum(SEND_RETRY_DELAYS_SECONDS) + 5)

    # Force White (refused) then the color override, and no stale Force
    # White resend on top of it.
    assert len(light.calls) == 2
    assert light.calls[-1]["rgb_color"] == [255, 0, 0]


async def test_gives_up_with_a_notification_after_every_try(hass, freezer):
    coordinator, light = await _setup(hass, freezer, "send_retry_gives_up", failures=99)

    with patch(
        "custom_components.chromacal.coordinator.persistent_notification.async_create"
    ) as create:
        await coordinator.async_fire_force_white(FRONT_ENTITY, kelvin=6500, duration_minutes=0)
        for delay in SEND_RETRY_DELAYS_SECONDS:
            await _advance(hass, freezer, delay + 0.5)

    assert len(light.calls) == 1 + len(SEND_RETRY_DELAYS_SECONDS)
    assert FRONT_ENTITY not in coordinator._send_retry_unsub
    create.assert_called_once()
    assert create.call_args.kwargs["notification_id"] == f"{DOMAIN}_send_failed_{FRONT_ENTITY}"


async def test_turn_off_now_is_resent_too(hass, freezer):
    coordinator, light = await _setup(hass, freezer, "send_retry_off_now", failures=1)

    await coordinator.async_turn_off_now(FRONT_ENTITY)
    await _advance(hass, freezer, SEND_RETRY_DELAYS_SECONDS[0] + 0.5)

    assert len(light.calls) == 2
    assert FRONT_ENTITY not in coordinator._send_retry_unsub


async def test_a_command_that_goes_through_schedules_no_resend(hass, freezer):
    coordinator, light = await _setup(hass, freezer, "send_retry_none", failures=0)

    await coordinator.async_fire_force_white(FRONT_ENTITY, kelvin=6500, duration_minutes=0)

    assert len(light.calls) == 1
    assert FRONT_ENTITY not in coordinator._send_retry_unsub
