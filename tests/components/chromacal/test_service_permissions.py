"""Who may call which service: configuration-changing services are
admin-only; momentary controls (Force White especially) stay open to every
user; automations (no user on the context) are never blocked."""

from __future__ import annotations

import pytest
from homeassistant.core import Context
from homeassistant.exceptions import Unauthorized
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

from custom_components.chromacal import ADMIN_SERVICES
from custom_components.chromacal.const import DOMAIN

LIGHT_ENTITY = "light.front_porch"

GAME_NIGHT = {
    "name": "Game Night",
    "colors": ["#123456"],
    "start_month": 11,
    "start_day": 10,
    "end_month": 11,
    "end_day": 10,
}

# One valid call per admin-only service. Each one would pass validation for
# an admin; the test only cares that a non-admin is refused before that.
ADMIN_CALLS = {
    "set_color_override": {"event_name": "Veterans Day", "colors": ["#FF0000"]},
    "reset_color_override": {"event_name": "Veterans Day"},
    "set_event_effect": {"event_name": "Veterans Day", "light_entity": LIGHT_ENTITY},
    "set_house_view": {"mode": "2d", "path": "/local/house.png"},
    "add_house_marker": {"mode": "2d", "x": 0.5, "y": 0.5},
    "assign_house_marker": {"marker_id": "m1", "light_entity": LIGHT_ENTITY},
    "remove_house_marker": {"marker_id": "m1"},
    "update_house_marker": {"marker_id": "m1", "size": 1.5},
    "set_house_marker_sizes": {"mode": "2d", "size": 1.5},
    "create_custom_event": GAME_NIGHT,
    "update_custom_event": {"event_id": "abc", "name": "Renamed"},
    "delete_custom_event": {"event_id": "abc"},
    "move_light": {"light_entity": LIGHT_ENTITY, "direction": "up"},
}


def _light() -> dict:
    return {
        "name": "Front Porch",
        "zone": "",
        "entity": LIGHT_ENTITY,
        "start_type": "time",
        "start_time": "18:00",
        "end_type": "time",
        "end_time": "23:00",
        "fade_in": 30,
        "fade_out": 120,
        "warmwhite_time": "22:00",
        "warmwhite_enabled": True,
    }


@pytest.fixture
async def entry(hass, freezer):
    freezer.move_to("2026-11-10 21:00:00-06:00")
    await hass.config.async_set_time_zone("America/Chicago")
    hass.states.async_set("sun.sun", "below_horizon", {"next_setting": "2026-11-10T23:00:00+00:00"})
    hass.states.async_set(LIGHT_ENTITY, "on")
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={"region": "us", "categories": {"federal": True, "personal": True}, "lights": [_light()]},
        entry_id="perm_entry",
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def test_admin_call_table_covers_every_admin_service():
    assert set(ADMIN_CALLS) == ADMIN_SERVICES


@pytest.mark.parametrize("service", sorted(ADMIN_SERVICES))
async def test_read_only_user_is_refused(hass, entry, hass_read_only_user, service):
    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            DOMAIN,
            service,
            ADMIN_CALLS[service],
            blocking=True,
            context=Context(user_id=hass_read_only_user.id),
            return_response=service == "create_custom_event",
        )


async def test_admin_user_can_create_custom_event(hass, entry, hass_admin_user):
    response = await hass.services.async_call(
        DOMAIN,
        "create_custom_event",
        GAME_NIGHT,
        blocking=True,
        context=Context(user_id=hass_admin_user.id),
        return_response=True,
    )
    assert response["event_id"]


async def test_automation_without_user_can_create_custom_event(hass, entry):
    response = await hass.services.async_call(
        DOMAIN, "create_custom_event", GAME_NIGHT, blocking=True, return_response=True
    )
    assert response["event_id"]


async def test_read_only_user_can_still_force_white(hass, entry, hass_read_only_user):
    calls = async_mock_service(hass, "light", "turn_on")
    await hass.services.async_call(
        DOMAIN,
        "force_white",
        {"light_entity": LIGHT_ENTITY, "duration_minutes": 0},
        blocking=True,
        context=Context(user_id=hass_read_only_user.id),
    )
    await hass.async_block_till_done()
    assert any(c.data.get("entity_id") == LIGHT_ENTITY for c in calls)


# Saved settings that are switches rather than services. Skip Tonight and
# Emergency Mode are deliberately missing: everyone may use those.
ADMIN_SWITCHES = ("permanent", "custom", "notes")


@pytest.fixture
async def regular_user(hass, hass_admin_user):
    """A normal "Users" account: may control every entity, but isn't an admin.

    Needs hass_admin_user first: Home Assistant makes the first account the
    owner, which would quietly turn this one into an admin.
    """
    user = await hass.auth.async_create_user("Regular", group_ids=["system-users"])
    assert not user.is_admin
    return user


async def _admin_switch(hass, entry, which: str) -> str:
    if which == "custom":
        await entry.runtime_data.async_create_custom_event(dict(GAME_NIGHT))
        await hass.async_block_till_done()
    wanted = {
        "permanent": {"role": "skip", "scope": "permanent", "event_name": "Christmas Day"},
        "custom": {"role": "skip", "scope": "permanent", "event_name": "Game Night"},
        "notes": {"role": "notes"},
    }[which]
    (entity_id,) = [
        state.entity_id
        for state in hass.states.async_all("switch")
        if wanted.items() <= state.attributes.items()
    ]
    return entity_id


@pytest.mark.parametrize("which", ADMIN_SWITCHES)
@pytest.mark.parametrize(
    ("domain", "service"),
    [("switch", "turn_on"), ("switch", "toggle"), ("homeassistant", "turn_on")],
)
async def test_regular_user_cannot_flip_a_saved_setting_on(
    hass, entry, regular_user, which, domain, service
):
    assert await async_setup_component(hass, "homeassistant", {})
    entity_id = await _admin_switch(hass, entry, which)
    before = dict(entry.options)

    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            domain, service, {"entity_id": entity_id}, blocking=True, context=Context(user_id=regular_user.id)
        )

    assert hass.states.get(entity_id).state == "off"
    assert dict(entry.options) == before


@pytest.mark.parametrize("which", ADMIN_SWITCHES)
async def test_admin_and_automations_flip_saved_settings_and_users_cannot_undo_it(
    hass, entry, hass_admin_user, regular_user, which
):
    entity_id = await _admin_switch(hass, entry, which)

    async def flip(service: str, context: Context) -> str:
        await hass.services.async_call(
            "switch", service, {"entity_id": entity_id}, blocking=True, context=context
        )
        await hass.async_block_till_done()
        return hass.states.get(entity_id).state

    assert await flip("turn_on", Context(user_id=hass_admin_user.id)) == "on"
    with pytest.raises(Unauthorized):
        await flip("turn_off", Context(user_id=regular_user.id))
    assert hass.states.get(entity_id).state == "on"
    assert await flip("turn_off", Context()) == "off"


async def test_regular_user_can_still_skip_tonight(hass, entry, regular_user):
    await entry.runtime_data.async_create_custom_event(dict(GAME_NIGHT))
    await hass.async_block_till_done()
    (entity_id, *_) = [
        state.entity_id
        for state in hass.states.async_all("switch")
        if state.attributes.get("scope") == "tonight"
    ]
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": entity_id}, blocking=True, context=Context(user_id=regular_user.id)
    )
    assert hass.states.get(entity_id).state == "on"
