"""A light group split into color sets: each set shows a different color of a
multi-color event, and everything else still treats the group as one light."""

from __future__ import annotations

import asyncio
from datetime import timedelta

import homeassistant.util.dt as dt_util
import pytest
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import HomeAssistantError
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.chromacal.const import DOMAIN, LIGHT_SUBENTRY_TYPE
from custom_components.chromacal.diagnostics import async_get_config_entry_diagnostics
from custom_components.chromacal.groups import current_color_sets, group_members

GROUP = "light.front"
LEFTS = ["light.a_left", "light.b_left"]
RIGHTS = ["light.a_right", "light.b_right"]
BULBS = [*LEFTS, *RIGHTS]
SENSOR = "sensor.front_schedule"
RED, WHITE, BLUE = [220, 20, 60], [255, 255, 255], [0, 50, 210]

LIGHT = {
    "name": "Front",
    "zone": "",
    "entity": GROUP,
    "start_type": "sunset",
    "start_time": "19:00",
    "end_type": "time",
    "end_time": "23:00",
    "fade_in": 30,
    "fade_out": 120,
    "warmwhite_time": "22:00",
    "warmwhite_enabled": True,
}


def _add_group(hass, members=BULBS, attribute="group_entities") -> None:
    for bulb in BULBS:
        hass.states.async_set(
            bulb, "on", {"friendly_name": bulb.split(".")[1].replace("_", " ").title()}
        )
    hass.states.async_set(GROUP, "on", {attribute: list(members)})


async def _setup(hass, freezer, entry_id: str, at="2026-07-04 21:00:30-05:00", **light):
    freezer.move_to(at)
    await hass.config.async_set_time_zone("America/Chicago")
    hass.states.async_set("sun.sun", "below_horizon", {"next_setting": "2026-07-05T01:00:00+00:00"})
    _add_group(hass)
    on = async_mock_service(hass, "light", "turn_on")
    off = async_mock_service(hass, "light", "turn_off")
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={"region": "us", "categories": {"federal": True}},
        entry_id=entry_id,
        version=2,
        subentries_data=[
            {
                "subentry_type": LIGHT_SUBENTRY_TYPE,
                "title": "Front",
                "unique_id": None,
                "data": {**LIGHT, **light},
            }
        ],
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done()
    return entry, on, off


def _colors(calls) -> dict[str, list[int]]:
    """Each bulb's last color, from the calls that named it."""
    shown = {}
    for call in calls:
        ids = call.data["entity_id"]
        for e in ids if isinstance(ids, list) else [ids]:
            shown[e] = list(call.data["rgb_color"])
    return shown


async def _advance(hass, freezer, seconds: float) -> None:
    freezer.tick(timedelta(seconds=seconds))
    async_fire_time_changed(hass, dt_util.utcnow())
    await hass.async_block_till_done()


async def test_sets_show_different_colors_and_trade_places(hass, freezer):
    entry, on, _ = await _setup(hass, freezer, "sets_trade", color_sets=[LEFTS, RIGHTS])
    first = _colors(on)
    assert GROUP not in first
    assert [first[b] for b in BULBS] == [RED, RED, WHITE, WHITE]
    assert hass.states.get(SENSOR).attributes["active_color_indexes"] == [0, 1]

    on.clear()
    freezer.move_to("2026-07-04 21:01:30-05:00")
    await entry.runtime_data.async_recheck_color_cycle(dt_util.now())
    await hass.async_block_till_done()
    assert len(on) == 2
    assert [_colors(on)[b] for b in BULBS] == [WHITE, WHITE, BLUE, BLUE]
    assert all(call.data["transition"] == 5 for call in on)

    on.clear()  # same minute: nothing to send
    await entry.runtime_data.async_recheck_color_cycle(dt_util.now())
    assert not on


async def test_without_sets_the_group_gets_one_command(hass, freezer):
    _, on, _ = await _setup(hass, freezer, "sets_none")
    assert _colors(on) == {GROUP: RED}
    assert hass.states.get(SENSOR).attributes["active_color_indexes"] == [0]


async def test_starting_color_works_for_any_light(hass, freezer):
    _, on, _ = await _setup(hass, freezer, "sets_start", color_start=2)
    assert _colors(on) == {GROUP: WHITE}
    assert hass.states.get(SENSOR).attributes["active_color_index"] == 1


async def test_warm_white_goes_to_the_whole_group(hass, freezer):
    _, on, _ = await _setup(
        hass, freezer, "sets_warm", at="2026-07-04 22:15:00-05:00", color_sets=[LEFTS, RIGHTS]
    )
    assert on
    assert {call.data["entity_id"] if isinstance(call.data["entity_id"], str)
            else call.data["entity_id"][0] for call in on} == {GROUP}
    assert all("rgb_color" not in call.data for call in on)


async def test_test_tonight_shows_the_sets(hass, freezer):
    entry, on, _ = await _setup(hass, freezer, "sets_test", color_sets=[LEFTS, RIGHTS])
    on.clear()
    await entry.runtime_data.async_toggle_test_tonight(GROUP)
    assert [_colors(on)[b] for b in BULBS] == [RED, RED, WHITE, WHITE]


async def test_one_set_failing_still_sends_the_other_and_resends(hass, freezer):
    entry, _, _ = await _setup(hass, freezer, "sets_fail", color_sets=[LEFTS, RIGHTS])
    calls = []
    fail = {"left": 1}

    async def _turn_on(call):
        calls.append(call)
        if LEFTS[0] in call.data["entity_id"] and fail["left"]:
            fail["left"] -= 1
            raise HomeAssistantError("BUSY")

    hass.services.async_register("light", "turn_on", _turn_on)
    await entry.runtime_data.async_force_fire([GROUP])
    assert set(_colors(calls)) == set(BULBS)
    calls.clear()
    await _advance(hass, freezer, 3)
    assert set(_colors(calls)) == set(BULBS)


# ── Force White ─────────────────────────────────────────────────────────


@pytest.mark.parametrize("sets", [[], [LEFTS, RIGHTS]])
async def test_force_white_goes_to_the_group_then_every_bulb(hass, freezer, sets):
    entry, on, _ = await _setup(hass, freezer, f"white_{len(sets)}", color_sets=sets)
    on.clear()
    await entry.runtime_data.async_fire_force_white(GROUP, 4000, duration_minutes=0)
    assert [call.data["entity_id"] for call in on] in ([GROUP], [[GROUP]])  # at once

    on.clear()
    await _advance(hass, freezer, 6)
    targets = [e for call in on for e in _as_list(call.data["entity_id"])]
    assert sorted(targets) == sorted(BULBS)
    assert all(call.data["color_temp_kelvin"] == 4000 for call in on)


def _as_list(value):
    return value if isinstance(value, list) else [value]


async def test_second_pass_stops_when_white_is_over(hass, freezer):
    entry, on, _ = await _setup(hass, freezer, "white_over", color_sets=[LEFTS, RIGHTS])
    await entry.runtime_data.async_fire_force_white(GROUP, duration_minutes=0)
    await entry.runtime_data.async_turn_off_now(GROUP)
    on.clear()
    await _advance(hass, freezer, 6)
    assert not on


async def test_a_bulb_that_never_confirms_is_named(hass, freezer):
    entry, _, _ = await _setup(hass, freezer, "white_dead")
    tries = []

    async def _turn_on(call):
        if RIGHTS[1] in _as_list(call.data["entity_id"]):
            tries.append(call)
            raise HomeAssistantError("no answer")

    hass.services.async_register("light", "turn_on", _turn_on)
    await entry.runtime_data.async_fire_force_white(GROUP, duration_minutes=0)
    await _advance(hass, freezer, 6)
    await _advance(hass, freezer, 16)
    assert len(tries) == 2
    notes = hass.data["persistent_notification"]
    note = notes[f"{DOMAIN}_group_followup_{GROUP}"]
    assert "B Right" in note["message"]
    assert "A Left" not in note["message"]


async def test_unavailable_bulbs_are_skipped_in_the_second_pass(hass, freezer):
    entry, on, _ = await _setup(hass, freezer, "white_unavailable")
    hass.states.async_set(RIGHTS[1], "unavailable")
    await entry.runtime_data.async_fire_force_white(GROUP, duration_minutes=0)
    on.clear()
    await _advance(hass, freezer, 6)
    assert RIGHTS[1] not in [e for call in on for e in _as_list(call.data["entity_id"])]
    assert len(on) == 3


# ── Who is in the group ─────────────────────────────────────────────────


async def test_group_members_reads_both_kinds_of_group(hass):
    for attribute in ("group_entities", "entity_id"):
        _add_group(hass, attribute=attribute)
        assert group_members(hass, GROUP) == BULBS
    assert group_members(hass, LEFTS[0]) == []
    assert group_members(hass, "light.missing") == []


def test_sets_follow_changes_to_the_group():
    sets = (("light.a",), ("light.b",))
    assert current_color_sets(sets, ["light.a", "light.b", "light.new"]) == (
        ("light.a", "light.new"),
        ("light.b",),
    )
    assert current_color_sets(sets, ["light.a"]) == ()  # only one set left
    assert current_color_sets(sets, []) == ()  # group offline
    # An emptied first set keeps its place, so the others keep their color.
    assert current_color_sets((*sets, ("light.c",)), ["light.b", "light.c"]) == (
        (),
        ("light.b",),
        ("light.c",),
    )


# ── Setup questions ─────────────────────────────────────────────────────


def _form(**changes):
    form = {k: v for k, v in LIGHT.items() if k != "end_type"}
    return {**form, "fade_in": "30", "fade_out": "120", **changes}


async def _start_edit(hass, entry):
    subentry_id = next(iter(entry.subentries))
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, LIGHT_SUBENTRY_TYPE),
        context={"source": config_entries.SOURCE_RECONFIGURE, "subentry_id": subentry_id},
    )
    schema = result["data_schema"]
    values = schema({k.schema: k.default() for k in schema.schema if callable(k.default)})
    return await hass.config_entries.subentries.async_configure(result["flow_id"], values)


def _data(entry):
    return next(iter(entry.subentries.values())).data


async def test_editing_a_group_asks_and_saves_the_sets(hass, freezer):
    entry, _, _ = await _setup(hass, freezer, "flow_edit")
    configure = hass.config_entries.subentries.async_configure
    result = await _start_edit(hass, entry)
    assert result["step_id"] == "color_split"
    assert result["description_placeholders"]["count"] == "4"

    result = await configure(result["flow_id"], {"split": "2"})
    assert result["step_id"] == "color_sets"
    suggested = next(iter(result["data_schema"].schema)).default()
    assert sorted(suggested) == sorted(LEFTS)  # sorted out by name

    result = await configure(result["flow_id"], {"set_1": []})
    assert result["errors"] == {"base": "empty_set"}
    result = await configure(result["flow_id"], {"set_1": LEFTS})
    assert result["type"] is FlowResultType.ABORT
    await hass.async_block_till_done()
    assert [sorted(s) for s in _data(entry)["color_sets"]] == [LEFTS, RIGHTS]


async def test_a_light_cannot_be_in_two_sets(hass, freezer):
    entry, _, _ = await _setup(hass, freezer, "flow_twice")
    configure = hass.config_entries.subentries.async_configure
    result = await _start_edit(hass, entry)
    result = await configure(result["flow_id"], {"split": "3"})
    result = await configure(result["flow_id"], {"set_1": LEFTS, "set_2": LEFTS[:1]})
    assert result["errors"] == {"base": "light_in_two_sets"}


async def test_every_light_on_its_own_and_back_together(hass, freezer):
    entry, _, _ = await _setup(hass, freezer, "flow_each")
    configure = hass.config_entries.subentries.async_configure
    result = await _start_edit(hass, entry)
    await configure(result["flow_id"], {"split": "each"})
    await hass.async_block_till_done()
    assert sorted(_data(entry)["color_sets"]) == sorted([b] for b in BULBS)

    result = await _start_edit(hass, entry)
    assert next(iter(result["data_schema"].schema)).default() == "each"
    await configure(result["flow_id"], {"split": "together"})
    await hass.async_block_till_done()
    assert _data(entry)["color_sets"] == []


async def test_editing_while_the_group_is_offline_keeps_the_sets(hass, freezer):
    entry, _, _ = await _setup(hass, freezer, "flow_offline", color_sets=[LEFTS, RIGHTS])
    hass.states.async_set(GROUP, "unavailable")
    result = await _start_edit(hass, entry)
    assert result["type"] is FlowResultType.ABORT
    await hass.async_block_till_done()
    assert _data(entry)["color_sets"] == [LEFTS, RIGHTS]


async def test_adding_a_group_asks_too(hass, freezer):
    entry, _, _ = await _setup(hass, freezer, "flow_add")
    flow = hass.config_entries.subentries
    result = await flow.async_init(
        (entry.entry_id, LIGHT_SUBENTRY_TYPE), context={"source": config_entries.SOURCE_USER}
    )
    result = await flow.async_configure(result["flow_id"], _form(name="Second"))
    assert result["step_id"] == "color_split"
    result = await flow.async_configure(result["flow_id"], {"split": "together"})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert len(entry.subentries) == 2


async def test_problem_report_counts_the_sets_without_naming_them(hass, freezer):
    entry, _, _ = await _setup(hass, freezer, "sets_report", color_sets=[LEFTS, RIGHTS])
    report = str(await async_get_config_entry_diagnostics(hass, entry))
    assert "'color_set_sizes': [2, 2]" in report
    assert "'is_group': True" in report
    assert "a_left" not in report


async def test_an_old_check_cannot_recolor_over_a_slow_force_white(hass, freezer):
    """The check for the red command comes due while Force White is still
    being sent. It must not send red again."""
    entry, _, _ = await _setup(hass, freezer, "white_slow")
    hass.states.async_set(GROUP, "off", {"group_entities": BULBS})  # the check would retry
    calls = []

    async def _turn_on(call):
        calls.append(call)
        if len(calls) == 1:  # Force White itself: slow, past the check's time
            freezer.tick(timedelta(seconds=200))
            async_fire_time_changed(hass, dt_util.utcnow())
            for _ in range(5):
                await asyncio.sleep(0)

    hass.services.async_register("light", "turn_on", _turn_on)
    await entry.runtime_data.async_fire_force_white(GROUP, duration_minutes=0)
    await hass.async_block_till_done()
    assert calls
    assert all("rgb_color" not in call.data for call in calls)


# ── Ending Force White ──────────────────────────────────────────────────


async def _morning_with_real_bulbs(hass, freezer, entry_id, *, deaf=()):
    """A 9 AM group whose bulbs keep state. A group command reaches every
    bulb except the `deaf` ones."""
    entry, _, _ = await _setup(hass, freezer, entry_id, at="2026-07-04 09:00:00-05:00")
    hook = {}

    async def _handle(call):
        ids = _as_list(call.data["entity_id"])
        if ids[0] in BULBS and "single" in hook:
            await hook.pop("single")()
        targets = [b for b in BULBS if b not in deaf] if GROUP in ids else ids
        for bulb in targets:
            hass.states.async_set(bulb, call.service.removeprefix("turn_"))

    hass.services.async_register("light", "turn_on", _handle)
    hass.services.async_register("light", "turn_off", _handle)
    return entry.runtime_data, hook


def _lit(hass) -> list[str]:
    return [b for b in BULBS if hass.states.get(b).state == "on"]


async def test_stop_white_wins_over_bulb_commands_still_being_sent(hass, freezer):
    coordinator, hook = await _morning_with_real_bulbs(hass, freezer, "stop_race")
    await coordinator.async_fire_force_white(GROUP, duration_minutes=0)

    async def _press_stop():
        await coordinator.async_resume_light(GROUP)

    hook["single"] = _press_stop
    await _advance(hass, freezer, 6)
    assert "single" not in hook  # it really happened mid-send
    assert _lit(hass) == []


async def test_stop_white_turns_off_a_bulb_that_missed_the_group_command(hass, freezer):
    coordinator, _ = await _morning_with_real_bulbs(hass, freezer, "stop_deaf", deaf=RIGHTS[:1])
    await coordinator.async_fire_force_white(GROUP, duration_minutes=0)
    await _advance(hass, freezer, 6)
    assert _lit(hass) == BULBS
    await coordinator.async_resume_light(GROUP)
    await _advance(hass, freezer, 12)
    assert _lit(hass) == []


async def test_a_late_off_cannot_beat_a_new_force_white(hass, freezer):
    coordinator, hook = await _morning_with_real_bulbs(hass, freezer, "off_race", deaf=RIGHTS[:1])
    await coordinator.async_fire_force_white(GROUP, duration_minutes=0)
    await _advance(hass, freezer, 6)
    await coordinator.async_turn_off_now(GROUP)

    async def _press_white():
        await coordinator.async_fire_force_white(GROUP, duration_minutes=0)

    hook["single"] = _press_white
    await _advance(hass, freezer, 12)
    assert "single" not in hook
    await _advance(hass, freezer, 6)
    assert _lit(hass) == BULBS
