"""Tests for Quick Controls: Force White's explicit-kelvin
dropdown, the new timed Color Override mechanism, Turn Off Now, and Test
Tonight's Color's start/stop loop -- plus the two new chromacal.* services
that carry the parameters buttons can't.

Real color used throughout for Test Tonight/Color Override assertions:
Independence Day's own real colors (#DC143C, #FFFFFF, #0032D2), the same
fixture date test_coordinator.py's own event-color tests already use.
"""

from __future__ import annotations

from datetime import timedelta
from unittest.mock import patch

import homeassistant.util.dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.chromacal.coordinator import ManualOverride
from custom_components.chromacal.const import (
    ATTR_COLOR,
    ATTR_DURATION_MINUTES,
    ATTR_KELVIN,
    ATTR_LIGHT_ENTITY,
    DOMAIN,
    SERVICE_FIRE_COLOR_OVERRIDE,
    SERVICE_FORCE_WHITE,
    SERVICE_RESUME_LIGHT,
)

LIGHT_ENTITY = "light.front_porch"

ENTRY_DATA = {
    "region": "us",
    "categories": {"federal": True},
    "lights": [
        {
            "name": "Front Porch",
            "zone": "",
            "entity": LIGHT_ENTITY,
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


async def _setup_entry(hass, entry_id: str) -> MockConfigEntry:
    entry = MockConfigEntry(domain=DOMAIN, data=ENTRY_DATA, entry_id=entry_id)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _establish_schedule(hass, coordinator) -> None:
    """Pins sun.sun and runs one real refresh so coordinator.data holds
    tonight's real segments -- same derivation test_coordinator.py's own
    event-color test hand-verifies (sunset_hour = 20.0 exactly)."""
    hass.states.async_set(
        "sun.sun", "below_horizon", {"next_setting": "2026-07-06T01:00:00+00:00"}
    )
    coordinator.sunset_hour = None
    coordinator.sunset_date = None
    await coordinator.async_refresh()
    await hass.async_block_till_done()


# ── Force White with an explicit kelvin ──────────────────────────────────


async def test_force_white_uses_explicit_kelvin_when_given(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_force_white_kelvin")
    coordinator = entry.runtime_data

    await coordinator.async_fire_force_white(LIGHT_ENTITY, kelvin=6500)
    await hass.async_block_till_done()

    assert len(turn_on_calls) == 1
    assert turn_on_calls[0].data["color_temp_kelvin"] == 6500
    assert coordinator.override_for(LIGHT_ENTITY).source == "force_white"


async def test_force_white_without_kelvin_still_uses_configured_mireds(hass, freezer):
    """Regression guard: the per-light button's own existing call site
    (no kelvin arg) must behave exactly as before this change."""
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_force_white_default")
    coordinator = entry.runtime_data

    await coordinator.async_fire_force_white(LIGHT_ENTITY)
    await hass.async_block_till_done()

    assert len(turn_on_calls) == 1
    assert turn_on_calls[0].data["color_temp_kelvin"] == 4000  # 250 mireds, the real default


async def test_force_white_service_is_registered_and_dispatches(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    await _setup_entry(hass, "test_force_white_service")
    assert hass.services.has_service(DOMAIN, SERVICE_FORCE_WHITE)

    await hass.services.async_call(
        DOMAIN,
        SERVICE_FORCE_WHITE,
        {ATTR_LIGHT_ENTITY: LIGHT_ENTITY, ATTR_KELVIN: 1800},
        blocking=True,
    )
    await hass.async_block_till_done()

    assert turn_on_calls[-1].data["color_temp_kelvin"] == 1800


async def test_force_white_default_hold_is_30_minutes(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_force_white_default_hold")
    coordinator = entry.runtime_data

    await coordinator.async_fire_force_white(LIGHT_ENTITY, kelvin=2700)
    await hass.async_block_till_done()

    override = coordinator.override_for(LIGHT_ENTITY)
    assert override.expires_at == dt_util.now() + timedelta(minutes=30)


async def test_force_white_until_stopped_holds_through_rechecks_and_refreshes(hass, freezer):
    """duration_minutes=0: white must hold -- no resume timer, and neither
    the 60s color recheck nor the 5-minute refresh may put the event's
    colors back. The real-world failure this guards: lights snapping back
    to colors while someone still needed them white."""
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_force_white_indefinite")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    with patch("custom_components.chromacal.coordinator.async_call_later") as call_later:
        await coordinator.async_fire_force_white(LIGHT_ENTITY, kelvin=2700, duration_minutes=0)
        await hass.async_block_till_done()
    # Only the verify-and-retry check is scheduled -- no resume timer.
    assert not [c for c in call_later.call_args_list if c.args[2].__name__ == "_resume"]
    assert coordinator.override_for(LIGHT_ENTITY).expires_at is None
    turn_on_calls.clear()

    for _ in range(9):  # 45 minutes -- past the old fixed 30, before 22:00 Warm White
        freezer.tick(timedelta(minutes=5))
        async_fire_time_changed(hass)
        await hass.async_block_till_done()

    assert coordinator.override_for(LIGHT_ENTITY).source == "force_white"
    assert not [c for c in turn_on_calls if "rgb_color" in c.data]

    await coordinator.async_stop_all_overrides()
    await hass.async_block_till_done()
    assert coordinator.override_for(LIGHT_ENTITY) is None
    assert turn_on_calls[-1].data["rgb_color"] == [220, 20, 60]


async def test_force_white_stale_timer_does_not_end_a_newer_hold(hass, freezer):
    """Press Force White (30 min), then press it again as "until I turn it
    off": the first press's resume timer must not clear the second hold."""
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_force_white_stale_timer")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    callbacks = []

    def _capture_call_later(hass_, delay, cb):
        if cb.__name__ == "_resume":  # skip the verify-and-retry check's own timer
            callbacks.append(cb)
        return lambda: None

    with patch(
        "custom_components.chromacal.coordinator.async_call_later", side_effect=_capture_call_later
    ):
        await coordinator.async_fire_force_white(LIGHT_ENTITY, kelvin=2700)
        await coordinator.async_fire_force_white(LIGHT_ENTITY, kelvin=2700, duration_minutes=0)
        await hass.async_block_till_done()

    assert len(callbacks) == 1
    turn_on_calls.clear()

    await callbacks[0](dt_util.now())
    await hass.async_block_till_done()

    override = coordinator.override_for(LIGHT_ENTITY)
    assert override.source == "force_white"
    assert override.expires_at is None
    assert turn_on_calls == []


async def test_force_white_service_passes_hold_time(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_force_white_service_hold")
    coordinator = entry.runtime_data

    await hass.services.async_call(
        DOMAIN,
        SERVICE_FORCE_WHITE,
        {ATTR_LIGHT_ENTITY: LIGHT_ENTITY, ATTR_KELVIN: 2700, ATTR_DURATION_MINUTES: 0},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert coordinator.override_for(LIGHT_ENTITY).expires_at is None

    await hass.services.async_call(
        DOMAIN,
        SERVICE_FORCE_WHITE,
        {ATTR_LIGHT_ENTITY: LIGHT_ENTITY, ATTR_KELVIN: 2700, ATTR_DURATION_MINUTES: 120},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert coordinator.override_for(LIGHT_ENTITY).expires_at == dt_util.now() + timedelta(minutes=120)


# ── Color Override (timed) ───────────────────────────────────────────────


async def test_color_override_fires_and_registers_a_timed_override(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_color_override_timed")
    coordinator = entry.runtime_data

    await coordinator.async_fire_color_override(LIGHT_ENTITY, "#FF5000", 30)
    await hass.async_block_till_done()

    assert len(turn_on_calls) == 1
    assert turn_on_calls[0].data["rgb_color"] == [255, 80, 0]
    assert turn_on_calls[0].data["brightness_pct"] == 100
    override = coordinator.override_for(LIGHT_ENTITY)
    assert override.source == "color_override"
    # Time is frozen -- an exact match is deterministic, not flaky.
    assert override.expires_at == dt_util.now() + timedelta(minutes=30)


async def test_color_override_zero_duration_is_indefinite(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_color_override_indefinite")
    coordinator = entry.runtime_data

    await coordinator.async_fire_color_override(LIGHT_ENTITY, "#00FF00", 0)
    await hass.async_block_till_done()

    override = coordinator.override_for(LIGHT_ENTITY)
    assert override.source == "color_override"
    assert override.expires_at is None


async def test_color_override_auto_resumes_schedule_after_duration(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_color_override_resumes")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)  # real event:Independence Day established
    turn_on_calls.clear()

    resume_cb = None

    def _capture_call_later(hass_, delay, cb):
        nonlocal resume_cb
        resume_cb = cb
        return lambda: None

    with patch(
        "custom_components.chromacal.coordinator.async_call_later", side_effect=_capture_call_later
    ):
        await coordinator.async_fire_color_override(LIGHT_ENTITY, "#FF5000", 30)
        await hass.async_block_till_done()

    assert coordinator.override_for(LIGHT_ENTITY) is not None
    assert resume_cb is not None

    await resume_cb(dt_util.now())
    await hass.async_block_till_done()

    assert coordinator.override_for(LIGHT_ENTITY) is None
    # Resumed the real schedule -- back to Independence Day's own color.
    assert turn_on_calls[-1].data["rgb_color"] == [220, 20, 60]


async def test_color_override_stale_timer_does_not_end_a_newer_override(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_color_override_stale_timer")
    coordinator = entry.runtime_data

    callbacks = []

    def _capture_call_later(hass_, delay, cb):
        if cb.__name__ == "_resume":  # skip the verify-and-retry check's own timer
            callbacks.append(cb)
        return lambda: None

    with patch(
        "custom_components.chromacal.coordinator.async_call_later", side_effect=_capture_call_later
    ):
        await coordinator.async_fire_color_override(LIGHT_ENTITY, "#FF5000", 15)
        await coordinator.async_fire_color_override(LIGHT_ENTITY, "#00FF00", 0)
        await hass.async_block_till_done()

    await callbacks[0](dt_util.now())
    await hass.async_block_till_done()

    override = coordinator.override_for(LIGHT_ENTITY)
    assert override.source == "color_override"
    assert override.expires_at is None


async def test_fire_color_override_service_is_registered_and_dispatches(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    await _setup_entry(hass, "test_color_override_service")
    assert hass.services.has_service(DOMAIN, SERVICE_FIRE_COLOR_OVERRIDE)

    await hass.services.async_call(
        DOMAIN,
        SERVICE_FIRE_COLOR_OVERRIDE,
        {ATTR_LIGHT_ENTITY: LIGHT_ENTITY, ATTR_COLOR: "#123456", ATTR_DURATION_MINUTES: 15},
        blocking=True,
    )
    await hass.async_block_till_done()

    assert turn_on_calls[-1].data["rgb_color"] == [18, 52, 86]


# ── Turn Off Now ──────────────────────────────────────────────────────────


async def test_turn_off_now_fires_without_registering_an_override(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_off_calls = async_mock_service(hass, "light", "turn_off")

    entry = await _setup_entry(hass, "test_turn_off_now")
    coordinator = entry.runtime_data

    await coordinator.async_turn_off_now(LIGHT_ENTITY)
    await hass.async_block_till_done()

    assert len(turn_off_calls) == 1
    assert turn_off_calls[0].data["transition"] == 5
    # Matches v1's forceLightsOff() exactly -- no override, unlike Force
    # White/Color Override/Test Tonight's Color.
    assert coordinator.override_for(LIGHT_ENTITY) is None


# ── Test Tonight's Color ──────────────────────────────────────────────────


async def test_test_tonight_fires_the_first_color_immediately(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_test_tonight_start")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)
    turn_on_calls.clear()

    await coordinator.async_toggle_test_tonight(LIGHT_ENTITY)
    await hass.async_block_till_done()

    assert coordinator.override_for(LIGHT_ENTITY).source == "test_tonight"
    assert len(turn_on_calls) == 1
    assert turn_on_calls[0].data["rgb_color"] == [220, 20, 60]  # Independence Day's first color
    assert turn_on_calls[0].data["transition"] == 0
    assert LIGHT_ENTITY in coordinator._test_tonight_unsub

    # Clean up the running interval before the test ends.
    await coordinator.async_toggle_test_tonight(LIGHT_ENTITY)
    await hass.async_block_till_done()


async def test_test_tonight_second_press_cancels_and_resumes_schedule(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_test_tonight_stop")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    await coordinator.async_toggle_test_tonight(LIGHT_ENTITY)
    await hass.async_block_till_done()
    assert LIGHT_ENTITY in coordinator._test_tonight_unsub

    turn_on_calls.clear()
    await coordinator.async_toggle_test_tonight(LIGHT_ENTITY)
    await hass.async_block_till_done()

    assert LIGHT_ENTITY not in coordinator._test_tonight_unsub
    assert coordinator.override_for(LIGHT_ENTITY) is None
    # Resumed the real schedule -- back to Independence Day's own color.
    assert turn_on_calls[-1].data["rgb_color"] == [220, 20, 60]


async def test_test_tonight_with_no_segments_tonight_is_a_no_op(hass, freezer):
    """A light with nothing scheduled still falls back to the 'Default'
    segment (#FFC97A) in this codebase, so this specifically exercises a
    light that isn't part of the refreshed schedule at all -- light_config_for
    returning a real config but coordinator.data having no entry yet (pre
    first-refresh), the actual "nothing to cycle" case."""
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_test_tonight_empty")
    coordinator = entry.runtime_data
    coordinator.data = {}  # simulate no resolved schedule yet for this light

    await coordinator.async_toggle_test_tonight(LIGHT_ENTITY)
    await hass.async_block_till_done()

    assert LIGHT_ENTITY not in coordinator._test_tonight_unsub
    assert coordinator.override_for(LIGHT_ENTITY) is None


async def test_stop_all_overrides_cancels_a_running_test_tonight_loop(hass, freezer):
    """Real gap closed alongside this feature: async_stop_all_overrides()
    used to only clear _manual_override directly, which would have left a
    running Test Tonight interval firing a new color every 30s forever --
    clearing the dict entry doesn't stop the asyncio/HA-tracked interval
    itself."""
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_stop_all_cancels_test_tonight")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    await coordinator.async_toggle_test_tonight(LIGHT_ENTITY)
    await hass.async_block_till_done()
    assert LIGHT_ENTITY in coordinator._test_tonight_unsub

    turn_on_calls.clear()
    await coordinator.async_stop_all_overrides()
    await hass.async_block_till_done()

    assert LIGHT_ENTITY not in coordinator._test_tonight_unsub
    assert coordinator.override_for(LIGHT_ENTITY) is None
    assert turn_on_calls[-1].data["rgb_color"] == [220, 20, 60]


# ── Resume one light (the Quick Controls buttons' own stop) ────────────────


async def test_resume_light_ends_a_color_override_and_resumes_schedule(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_resume_light_color_override")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    await coordinator.async_fire_color_override(LIGHT_ENTITY, "#00FF00", 0)
    await hass.async_block_till_done()
    assert coordinator.override_for(LIGHT_ENTITY).source == "color_override"

    turn_on_calls.clear()
    await hass.services.async_call(
        DOMAIN, SERVICE_RESUME_LIGHT, {ATTR_LIGHT_ENTITY: LIGHT_ENTITY}, blocking=True
    )
    await hass.async_block_till_done()

    assert coordinator.override_for(LIGHT_ENTITY) is None
    assert turn_on_calls[-1].data["rgb_color"] == [220, 20, 60]


async def test_resume_light_ends_force_white(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_resume_light_force_white")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    await coordinator.async_fire_force_white(LIGHT_ENTITY, 2700, 0)
    await hass.async_block_till_done()
    assert coordinator.override_for(LIGHT_ENTITY).source == "force_white"

    await coordinator.async_resume_light(LIGHT_ENTITY)
    await hass.async_block_till_done()
    assert coordinator.override_for(LIGHT_ENTITY) is None


async def test_resume_light_stops_a_running_test_tonight_loop(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_resume_light_test_tonight")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    await coordinator.async_toggle_test_tonight(LIGHT_ENTITY)
    await hass.async_block_till_done()
    assert LIGHT_ENTITY in coordinator._test_tonight_unsub

    await coordinator.async_resume_light(LIGHT_ENTITY)
    await hass.async_block_till_done()
    assert LIGHT_ENTITY not in coordinator._test_tonight_unsub
    assert coordinator.override_for(LIGHT_ENTITY) is None


async def test_resume_light_leaves_house_wide_overrides_and_idle_lights_alone(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")

    entry = await _setup_entry(hass, "test_resume_light_noop")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    turn_on_calls.clear()
    await coordinator.async_resume_light(LIGHT_ENTITY)  # nothing running
    await hass.async_block_till_done()
    assert turn_on_calls == []

    # A house-wide Salute owns the light. Set directly: running a real
    # Salute uses wall-clock sleeps this test doesn't need.
    salute_override = ManualOverride(source="salute")
    coordinator._manual_override[LIGHT_ENTITY] = salute_override

    await coordinator.async_resume_light(LIGHT_ENTITY)
    await hass.async_block_till_done()
    assert coordinator.override_for(LIGHT_ENTITY) is salute_override
    assert turn_on_calls == []


# ── Ending an override when the schedule has nothing to send ───────────────


async def test_stopping_test_tonight_in_the_daytime_turns_the_light_back_off(hass, freezer):
    """Found on a real install: stopping Test Tonight's Color at 8 AM left
    the light on in the last test colour, because the schedule sends
    nothing in the daytime. The light goes back to how it was: off."""
    freezer.move_to("2026-07-04 08:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")
    turn_off_calls = async_mock_service(hass, "light", "turn_off")
    hass.states.async_set(LIGHT_ENTITY, "off")

    entry = await _setup_entry(hass, "test_daytime_test_tonight_stop")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    await coordinator.async_toggle_test_tonight(LIGHT_ENTITY)
    await hass.async_block_till_done()
    assert LIGHT_ENTITY in coordinator._test_tonight_unsub

    await coordinator.async_toggle_test_tonight(LIGHT_ENTITY)  # press again: stop
    await hass.async_block_till_done()

    assert LIGHT_ENTITY not in coordinator._test_tonight_unsub
    assert len(turn_off_calls) == 1
    assert turn_off_calls[0].data["entity_id"] == LIGHT_ENTITY


async def test_ending_a_daytime_override_turns_the_light_off_even_if_it_was_on(hass, freezer):
    """The light goes where the schedule says it should be, not back to a
    remembered earlier state: found on a real install, restoring the
    state from before Force White brought back an old colour."""
    freezer.move_to("2026-07-04 08:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")
    turn_off_calls = async_mock_service(hass, "light", "turn_off")
    hass.states.async_set(LIGHT_ENTITY, "on", {"color_mode": "rgb", "rgb_color": (10, 20, 30)})

    entry = await _setup_entry(hass, "test_daytime_override_off")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    await coordinator.async_fire_color_override(LIGHT_ENTITY, "#FF0000", 0)
    await hass.async_block_till_done()
    await coordinator.async_resume_light(LIGHT_ENTITY)
    await hass.async_block_till_done()

    assert len(turn_off_calls) == 1
    assert turn_off_calls[0].data["transition"] == 5


async def test_daytime_catch_up_without_an_override_still_sends_nothing(hass, freezer):
    freezer.move_to("2026-07-04 08:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")
    turn_off_calls = async_mock_service(hass, "light", "turn_off")
    hass.states.async_set(LIGHT_ENTITY, "on")

    entry = await _setup_entry(hass, "test_daytime_catch_up_noop")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)
    turn_on_calls.clear()

    await coordinator.async_force_fire([LIGHT_ENTITY])
    await hass.async_block_till_done()

    assert turn_on_calls == []
    assert turn_off_calls == []


async def test_stopping_force_white_in_the_daytime_turns_the_light_back_off(hass, freezer):
    freezer.move_to("2026-07-04 08:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")
    turn_off_calls = async_mock_service(hass, "light", "turn_off")
    hass.states.async_set(LIGHT_ENTITY, "off")

    entry = await _setup_entry(hass, "test_daytime_force_white_stop")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    await coordinator.async_fire_force_white(LIGHT_ENTITY, 2700, 0)
    await hass.async_block_till_done()
    await coordinator.async_resume_light(LIGHT_ENTITY)  # the Stop White button
    await hass.async_block_till_done()

    assert coordinator.override_for(LIGHT_ENTITY) is None
    assert len(turn_off_calls) == 1


# ── Turn Off Now outranks the light's own Quick Controls ───────────────────


async def test_turn_off_now_ends_a_running_test_tonight(hass, freezer):
    """Found on a real install: Turn Off Now turned the light off but the
    card still showed Stop Test, and the loop could relight it."""
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")
    turn_off_calls = async_mock_service(hass, "light", "turn_off")

    entry = await _setup_entry(hass, "test_turn_off_now_ends_test")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    await coordinator.async_toggle_test_tonight(LIGHT_ENTITY)
    await hass.async_block_till_done()
    turn_on_calls.clear()

    await coordinator.async_turn_off_now(LIGHT_ENTITY)
    await hass.async_block_till_done()

    assert LIGHT_ENTITY not in coordinator._test_tonight_unsub
    assert coordinator.override_for(LIGHT_ENTITY) is None
    assert len(turn_off_calls) == 1
    assert turn_on_calls == []  # not turned straight back on by the schedule


async def test_turn_off_now_ends_force_white_and_color_override(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")
    async_mock_service(hass, "light", "turn_off")

    entry = await _setup_entry(hass, "test_turn_off_now_ends_overrides")
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    await coordinator.async_fire_force_white(LIGHT_ENTITY, 2700, 0)
    await hass.async_block_till_done()
    await coordinator.async_turn_off_now(LIGHT_ENTITY)
    await hass.async_block_till_done()
    assert coordinator.override_for(LIGHT_ENTITY) is None

    await coordinator.async_fire_color_override(LIGHT_ENTITY, "#00FF00", 0)
    await hass.async_block_till_done()
    await coordinator.async_turn_off_now(LIGHT_ENTITY)
    await hass.async_block_till_done()
    assert coordinator.override_for(LIGHT_ENTITY) is None


async def test_turn_off_now_leaves_a_house_wide_salute_alone(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_off")

    entry = await _setup_entry(hass, "test_turn_off_now_salute")
    coordinator = entry.runtime_data
    salute_override = ManualOverride(source="salute")
    coordinator._manual_override[LIGHT_ENTITY] = salute_override

    await coordinator.async_turn_off_now(LIGHT_ENTITY)
    await hass.async_block_till_done()
    assert coordinator.override_for(LIGHT_ENTITY) is salute_override


# ── Another override takes over from a running test ────────────────────────


async def _run_test_then(hass, freezer, entry_id, take_over):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on_calls = async_mock_service(hass, "light", "turn_on")
    async_mock_service(hass, "light", "turn_off")
    entry = await _setup_entry(hass, entry_id)
    coordinator = entry.runtime_data
    await _establish_schedule(hass, coordinator)

    await coordinator.async_toggle_test_tonight(LIGHT_ENTITY)
    await hass.async_block_till_done()
    await take_over(coordinator)
    await hass.async_block_till_done()
    calls_after_takeover = len(turn_on_calls)

    for _ in range(3):  # several test steps' worth of time
        freezer.tick(timedelta(seconds=31))
        async_fire_time_changed(hass)
        await hass.async_block_till_done()
    return coordinator, turn_on_calls, calls_after_takeover


async def test_force_white_stops_a_running_test_tonight(hass, freezer):
    """Found on a real install: Force White during a test went back to
    the test colors, because the test loop kept firing over it."""
    coordinator, turn_on_calls, n = await _run_test_then(
        hass, freezer, "test_force_white_over_test",
        lambda c: c.async_fire_force_white(LIGHT_ENTITY, 2700, 0),
    )
    assert LIGHT_ENTITY not in coordinator._test_tonight_unsub
    assert coordinator.override_for(LIGHT_ENTITY).source == "force_white"
    assert len(turn_on_calls) == n  # no test color sent over the white


async def test_color_override_stops_a_running_test_tonight(hass, freezer):
    coordinator, turn_on_calls, n = await _run_test_then(
        hass, freezer, "test_color_override_over_test",
        lambda c: c.async_fire_color_override(LIGHT_ENTITY, "#00FF00", 0),
    )
    assert LIGHT_ENTITY not in coordinator._test_tonight_unsub
    assert len(turn_on_calls) == n


async def test_test_loop_stops_itself_when_salute_takes_the_light(hass, freezer):
    async def salute_takes_over(c):
        c._manual_override[LIGHT_ENTITY] = ManualOverride(source="salute")

    coordinator, turn_on_calls, n = await _run_test_then(
        hass, freezer, "test_salute_over_test", salute_takes_over
    )
    assert LIGHT_ENTITY not in coordinator._test_tonight_unsub
    assert len(turn_on_calls) == n
