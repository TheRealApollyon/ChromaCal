"""ChromaCal's log lines are safe to paste into a public bug report."""

from __future__ import annotations

import ast
from datetime import timedelta
import logging
from pathlib import Path

import pytest

import homeassistant.util.dt as dt_util
from homeassistant.exceptions import HomeAssistantError
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)

import custom_components.chromacal as chromacal
from custom_components.chromacal.const import DOMAIN
from custom_components.chromacal.coordinator import SEND_RETRY_DELAYS_SECONDS

ENTITY = "light.grandmas_porch"
PHONE = "notify.mobile_app_grandmas_phone"
PERSONAL = ("Grandma", "grandma", "Independence", "Birthday", "personal", "rgb_color")

ENTRY_DATA = {
    "region": "us",
    "categories": {"federal": True, "personal": True},
    "lights": [
        {
            "name": "Grandmas Porch", "zone": "", "entity": ENTITY,
            "start_type": "sunset", "start_time": "19:00",
            "end_type": "time", "end_time": "23:00",
            "fade_in": 30, "fade_out": 120,
            "warmwhite_time": "22:00", "warmwhite_enabled": True,
            "verify_enabled": True, "verify_retry_count": 2, "verify_check_delay": 60,
            "verify_off_enabled": True, "verify_off_notify_service": PHONE,
        }
    ],
}

# Every value a log line may contain. Adding one? It must not say who or
# where someone is: no names, entity ids, event names, colors or times.
ALLOWED_LOG_VALUES = {
    "'custom' if current.is_custom else 'built in'",
    "'going to Force White' if then_white_kelvin is not None else 'resuming schedule'",
    "'on' if command.service == 'turn_on' else 'off'",
    "_key_kind(key)",
    "actual_state",
    "attempt + 1",
    "attempts_left",
    "command.domain",
    "command.service",
    "domain",
    "len(SEND_RETRY_DELAYS_SECONDS)",
    "len(failed)",
    "len(lights_by_entity)",
    "len(reachable)",
    "pattern",
    "self._error_for_log(err)",
    "self._log_id(light_entity)",
}


def test_log_lines_only_use_values_known_to_be_safe():
    found = 0
    for path in Path(chromacal.__file__).parent.rglob("*.py"):
        for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
            if not (
                isinstance(node, ast.Call)
                and isinstance(node.func, ast.Attribute)
                and ast.unparse(node.func.value) == "_LOGGER"
            ):
                continue
            found += 1
            where = f"{path.name}:{node.lineno}"
            assert isinstance(node.args[0], ast.Constant), f"{where}: use %s, not an f-string"
            for value in node.args[1:]:
                assert ast.unparse(value) in ALLOWED_LOG_VALUES, f"{where}: {ast.unparse(value)}"
    assert found > 10


async def test_a_night_with_failures_logs_nothing_personal(hass, freezer, caplog):
    """Debug logging on, a custom event, and everything going wrong."""
    caplog.set_level(logging.DEBUG, logger="custom_components.chromacal")
    freezer.move_to("2026-07-04 12:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")

    async def refuse(call):
        raise HomeAssistantError(f"Grandmas Porch ({ENTITY}) is busy, so is light.grandmas_lamp")

    hass.services.async_register("light", "turn_on", refuse)
    hass.services.async_register("light", "turn_off", refuse)
    # The phone's notify service is missing, like after removing the app.
    hass.states.async_set(ENTITY, "on", {"color_mode": "rgb"})
    hass.states.async_set(
        "sun.sun", "above_horizon", {"next_setting": "2026-07-05T01:30:00+00:00"}
    )
    entry = MockConfigEntry(domain=DOMAIN, data=ENTRY_DATA, entry_id="log_privacy")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    coordinator = entry.runtime_data
    await coordinator.async_create_custom_event(
        {"name": "Grandmas Birthday", "mode": "override", "colors": ["#123456"], "start_month": 7,
         "start_day": 4, "end_month": 7, "end_day": 4}
    )

    async def advance(**kwargs):
        freezer.tick(timedelta(**kwargs))
        async_fire_time_changed(hass, dt_util.utcnow())
        await hass.async_block_till_done()

    for _ in range(26):  # noon until after the lights should be off
        await advance(minutes=30)
        for delay in SEND_RETRY_DELAYS_SECONDS:
            await advance(seconds=delay + 1)

    records = [r for r in caplog.records if r.name.startswith("custom_components.chromacal")]
    lines = [r.getMessage() for r in records]
    text = "\n".join(lines)
    # The interesting lines really were written...
    assert "ChromaCal: auto-fire error for light 1: HomeAssistantError" in text
    assert "resending event to light 1" in text
    assert "light 1 has an event now (custom)" in text
    assert "Verify Off notify service failed for light 1" in text
    # ...and say nothing personal.
    for detail in PERSONAL:
        assert detail not in text, detail
    sunset = coordinator.sunset_hour
    assert sunset is not None
    for line in lines:
        assert f"{sunset:.2f}" not in line


async def test_error_text_keeps_the_useful_part(hass):
    entry = MockConfigEntry(domain=DOMAIN, data=ENTRY_DATA, entry_id="log_error")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    safe = entry.runtime_data._error_for_log(
        HomeAssistantError(f"{ENTITY}: Failed to enqueue message: BUSY, see {PHONE}")
    )
    assert safe == "HomeAssistantError: light 1: Failed to enqueue message: BUSY, see <entity>"
