"""Light effects: an event can run one of a light's own effects."""

from __future__ import annotations

import homeassistant.util.dt as dt_util
import pytest
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

from custom_components.chromacal.const import CONF_EVENT_EFFECTS, DOMAIN, LIGHT_SUBENTRY_TYPE
from custom_components.chromacal.diagnostics import async_get_config_entry_diagnostics
from custom_components.chromacal.scheduling.fire import FireCommand
from custom_components.chromacal.scheduling.verify import state_matches

EVENT = "Independence Day"
DIY = "DIY: red white blue"


async def _setup(hass, freezer, *, platform="govee", effects=(DIY, "Rainbow"), saved=None, own=None, at="21:00:30", **config):
    freezer.move_to(f"2026-07-04 {at}-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    hass.states.async_set("sun.sun", "below_horizon", {"next_setting": "2026-07-05T01:00:00+00:00"})
    light = er.async_get(hass).async_get_or_create("light", platform, "strip").entity_id
    _show(hass, light, effects, own)
    on = async_mock_service(hass, "light", "turn_on")
    async_mock_service(hass, "light", "turn_off")
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={"region": "us", "categories": {"federal": True, "personal": True}},
        options={CONF_EVENT_EFFECTS: {EVENT: {light: saved}}} if saved else {},
        entry_id=f"fx_{platform}",
        version=2,
        subentries_data=[
            {
                "subentry_type": LIGHT_SUBENTRY_TYPE,
                "title": "Strip",
                "unique_id": None,
                "data": {
                    "name": "Strip", "zone": "", "entity": light,
                    "start_type": "sunset", "start_time": "19:00",
                    "end_type": "time", "end_time": "23:00",
                    "fade_in": 30, "fade_out": 120,
                    "warmwhite_time": "22:00", "warmwhite_enabled": True,
                    **config,
                },
            }
        ],
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    coordinator = entry.runtime_data
    await coordinator.async_force_fire()
    return entry, coordinator, light, on


def _show(hass, light, effects, running=None) -> None:
    hass.states.async_set(light, "on", {"effect_list": list(effects), "effect": running})


async def _minute(freezer, coordinator) -> None:
    freezer.tick(60)
    await coordinator.async_recheck_color_cycle(dt_util.now())


async def test_effect_runs_once_and_is_not_resent_every_minute(hass, freezer):
    _, coordinator, light, on = await _setup(hass, freezer, saved=DIY)
    assert [dict(c.data) for c in on] == [{"entity_id": light, "effect": DIY, "brightness": 255}]
    await _minute(freezer, coordinator)
    await _minute(freezer, coordinator)
    assert len(on) == 1


async def test_missing_effect_falls_back_to_colors_and_comes_back(hass, freezer):
    _, coordinator, light, on = await _setup(hass, freezer, saved=DIY)
    _show(hass, light, ["Rainbow"])
    await _minute(freezer, coordinator)
    assert "rgb_color" in on[-1].data and "effect" not in on[-1].data
    count = len(on)
    await _minute(freezer, coordinator)
    assert len(on) == count + 1  # the colors keep stepping
    _show(hass, light, [DIY])
    await _minute(freezer, coordinator)
    assert on[-1].data["effect"] == DIY


async def test_choosing_and_clearing_change_the_light_at_once(hass, freezer):
    entry, coordinator, light, on = await _setup(hass, freezer)
    assert "rgb_color" in on[-1].data
    call = {"event_name": EVENT, "light_entity": light}
    await hass.services.async_call(DOMAIN, "set_event_effect", {**call, "effect": DIY}, blocking=True)
    assert on[-1].data["effect"] == DIY
    assert entry.options[CONF_EVENT_EFFECTS] == {EVENT: {light: DIY}}
    assert hass.states.get("sensor.strip_schedule").attributes["effects"] == {EVENT: DIY}
    await hass.services.async_call(DOMAIN, "set_event_effect", call, blocking=True)
    assert "rgb_color" in on[-1].data
    assert entry.options[CONF_EVENT_EFFECTS] == {}


async def test_unknown_effect_or_light_is_refused(hass, freezer):
    _, coordinator, light, _ = await _setup(hass, freezer)
    with pytest.raises(ServiceValidationError):
        await coordinator.async_set_event_effect(EVENT, light, "Nope")
    with pytest.raises(ServiceValidationError):
        await coordinator.async_set_event_effect(EVENT, "light.other", DIY)
    with pytest.raises(ServiceValidationError):
        await coordinator.async_play_effect(light, "Nope", 1)
    assert coordinator.event_effects == {}


@pytest.mark.parametrize(
    ("platform", "stop"), [("wled", "Solid"), ("esphome", "None"), ("hue", "off"), ("govee", None)]
)
async def test_force_white_ends_a_running_effect(hass, freezer, platform, stop):
    effects = [e for e in (stop, "Twinkle") if e]
    _, coordinator, light, on = await _setup(
        hass, freezer, platform=platform, effects=effects, saved="Twinkle"
    )
    _show(hass, light, effects, "Twinkle")
    await coordinator.async_fire_force_white(light, duration_minutes=0)
    assert on[-1].data["color_temp_kelvin"]
    assert on[-1].data.get("effect") == stop
    # A retry while white is held must not bring the effect back.
    await coordinator._call_fire_command(
        light, coordinator.light_config_for(light), "verify_retry",
        FireCommand("light", "turn_on", {"color_temp_kelvin": 2700}),
    )
    assert on[-1].data.get("effect") == stop
    await coordinator.async_resume_light(light)
    assert on[-1].data["effect"] == "Twinkle" and "color_temp_kelvin" not in on[-1].data


async def test_the_users_own_wled_effect_is_left_alone_except_for_force_white(hass, freezer):
    effects = ["Solid", "Twinkle"]
    _, coordinator, light, on = await _setup(
        hass, freezer, platform="wled", effects=effects, own="Twinkle"
    )
    assert "rgb_color" in on[-1].data and "effect" not in on[-1].data
    await coordinator.async_fire_force_white(light, duration_minutes=0)
    assert on[-1].data["effect"] == "Solid"
    _show(hass, light, effects, "Solid")
    await coordinator.async_fire_force_white(light, duration_minutes=0)
    assert on[-1].data["effect"] == "Solid"
    await coordinator.async_resume_light(light)
    assert on[-1].data["effect"] == "Twinkle" and "rgb_color" in on[-1].data


async def test_try_it_plays_the_effect_then_the_schedule_returns(hass, freezer):
    _, coordinator, light, on = await _setup(hass, freezer, platform="wled", effects=["Solid", "Fire"])
    await hass.services.async_call(
        DOMAIN, "play_effect",
        {"light_entity": light, "effect": "Fire", "duration_minutes": 1}, blocking=True,
    )
    assert on[-1].data["effect"] == "Fire"
    assert coordinator.override_for(light) is not None
    await coordinator.async_resume_light(light)
    assert on[-1].data["effect"] == "Solid" and "rgb_color" in on[-1].data


async def test_test_tonight_plays_the_effect(hass, freezer):
    _, coordinator, light, on = await _setup(hass, freezer, saved=DIY)
    await coordinator.async_toggle_test_tonight(light)
    assert on[-1].data["effect"] == DIY
    await coordinator.async_cancel_test_tonight(light)


async def test_custom_event_rename_and_delete_carry_the_effect(hass, freezer):
    entry, coordinator, light, _ = await _setup(hass, freezer)
    event_id = await coordinator.async_create_custom_event(
        {
            "name": "Game Night", "colors": ("#FF0000",), "event_type": "personal",
            "start_month": 8, "start_day": 1, "end_month": 8, "end_day": 1,
        }
    )
    await coordinator.async_set_event_effect("Game Night", light, DIY)
    await coordinator.async_update_custom_event(event_id, {"name": "Movie Night"})
    assert entry.options[CONF_EVENT_EFFECTS] == {"Movie Night": {light: DIY}}
    await coordinator.async_delete_custom_event(event_id)
    assert entry.options[CONF_EVENT_EFFECTS] == {}


async def test_an_unavailable_light_keeps_its_effect(hass, freezer):
    _, coordinator, light, _ = await _setup(hass, freezer, saved=DIY)
    hass.states.async_set(light, "unavailable")
    assert coordinator.effects_for(light) == {EVENT: DIY}


async def test_diagnostics_count_effects_without_naming_them(hass, freezer):
    entry, _, _, _ = await _setup(hass, freezer, saved=DIY)
    report = await async_get_config_entry_diagnostics(hass, entry)
    assert report["event_effects_count"] == 1
    assert DIY not in str(report)


def test_an_effect_is_checked_by_on_or_off_only():
    command = FireCommand("light", "turn_on", {"effect": DIY, "brightness": 255})
    assert state_matches(command, "on", 40)
    assert not state_matches(command, "off", None)


async def test_zha_color_loop_starts_from_a_color_not_from_white(hass, freezer):
    _, coordinator, light, on = await _setup(
        hass, freezer, platform="zha", effects=["off", "colorloop"], saved="colorloop"
    )
    await coordinator.async_fire_force_white(light, duration_minutes=0)
    assert "effect" not in on[-1].data and on[-1].data["color_temp_kelvin"]
    await coordinator.async_resume_light(light)
    assert on[-1].data["effect"] == "colorloop"
    assert on[-1].data["rgb_color"] == (255, 0, 0) or on[-1].data["rgb_color"] == [255, 0, 0]
    count = len(on)
    await _minute(freezer, coordinator)
    assert len(on) == count  # and it isn't restarted every minute


@pytest.mark.parametrize(
    ("at", "service"),
    [("17:00:00", "turn_off"), ("19:45:00", "turn_on")],  # sunset is 20:00
)
async def test_stop_white_follows_the_schedule_with_an_effect_chosen(hass, freezer, at, service):
    """Off in the daytime; warm white once the sunset fade has begun."""
    _, coordinator, light, on = await _setup(
        hass, freezer, platform="zha", effects=["off", "colorloop"], saved="colorloop",
        at=at, sunset_fade_enabled=True, sunset_fade_offset_min=30,
    )
    calls = []
    for name in ("turn_on", "turn_off"):
        hass.services.async_register("light", name, lambda call: calls.append(call))
    await coordinator.async_play_effect(light, "colorloop", 1)
    await coordinator.async_fire_force_white(light, duration_minutes=0)
    await coordinator.async_resume_light(light)
    assert calls[-1].service == service
    assert "effect" not in calls[-1].data


async def test_removing_an_effect_clears_it_from_the_event_list(hass, freezer):
    """The panel's sparkle button is lit from this attribute."""
    _, _, light, _ = await _setup(hass, freezer, saved=DIY)

    def _listed():
        return next(
            s.attributes["event_effects"]
            for s in hass.states.async_all("sensor")
            if s.attributes.get("role") == "upcoming_events"
        )

    assert _listed() == {EVENT: {light: DIY}}
    await hass.services.async_call(
        DOMAIN, "set_event_effect", {"event_name": EVENT, "light_entity": light}, blocking=True
    )
    assert _listed() == {}


async def test_picking_a_season_shows_it_on_a_holidays_night(hass, freezer):
    """The star on Advent has to work on Christmas Eve too."""
    entry, coordinator, light, _ = await _setup(hass, freezer)
    hass.config_entries.async_update_entry(
        entry, data={**entry.data, "categories": {"federal": True, "religious": True}}
    )
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    coordinator = entry.runtime_data
    freezer.move_to("2026-12-24 18:00:00-06:00")
    await coordinator.async_refresh()

    def _tonight():
        return [s.event.name for s in coordinator.data[light].segments]

    assert _tonight() == ["Christmas Eve"]
    await coordinator.async_set_tonight_pick("Advent / Christmas Season")
    assert _tonight() == ["Advent / Christmas Season"]
    await coordinator.async_set_tonight_pick("Advent / Christmas Season")
    assert _tonight() == ["Christmas Eve"]
