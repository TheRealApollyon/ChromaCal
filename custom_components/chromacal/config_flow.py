"""Config flow for ChromaCal — ports the v1 HTML wizard's setup steps.

The v1 wizard's Connect (HA URL + long-lived token) and Theme steps are
dropped here: this integration runs in-process, so there's no token to
paste and no page to theme. Region -> Categories -> First Light is what's
left, matching v1's setup wizard. Advanced per-light fields
(startOffset, fadeInKelvin, intensityOverride, salute/emergency-broadcast
flags) stay out of first-run setup, same as v1 kept them in the "edit
light" modal rather than the wizard.

Post-setup editing is split the way HA's own current docs
draw the line (confirmed against the actual frontend source, not just
docs -- ha-config-entry-row.ts renders a "Reconfigure" dropdown item when
supports_reconfigure and a separate gear-icon "Configure" button when
supports_options): region/categories are core setup data living in
entry.data, so they're edited via a Reconfigure Flow
(async_step_reconfigure), not an OptionsFlow. This integration has no
genuinely optional settings yet, so there's no OptionsFlow at all.

Lights are Config Subentries (ConfigSubentryFlow), not a list inside
entry.data -- each light is independently addable/editable/removable
from its own native HA UI, and gets an HA-generated stable subentry_id
(a ULID) for free, which is what sensor.py/button.py now key unique_ids
on instead of a light's `entity` string. See __init__.py's
async_migrate_entry for how already-configured lights move from the old
CONF_LIGHTS list into real subentries without disturbing their existing
entities' entity_ids.
"""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import selector

from .const import (
    CATEGORIES,
    CONF_CATEGORIES,
    CONF_COLOR_SETS,
    CONF_COLOR_START,
    CONF_END_TIME,
    CONF_END_TYPE,
    CONF_ENTITY,
    CONF_FADE_IN,
    CONF_FADE_OUT,
    CONF_NAME,
    CONF_POSITION,
    CONF_REGION,
    CONF_START_TIME,
    CONF_START_TYPE,
    CONF_SUNSET_FADE_DURATION_SEC,
    CONF_SUNSET_FADE_ENABLED,
    CONF_SUNSET_FADE_OFFSET_MIN,
    CONF_VERIFY_CHECK_DELAY,
    CONF_VERIFY_ENABLED,
    CONF_VERIFY_OFF_ENABLED,
    CONF_VERIFY_OFF_NOTIFY_ON_SUCCESS,
    CONF_VERIFY_OFF_NOTIFY_SERVICE,
    CONF_VERIFY_RETRY_COUNT,
    CONF_WARMWHITE_BRIGHTNESS,
    CONF_WARMWHITE_ENABLED,
    CONF_WARMWHITE_KELVIN,
    CONF_WARMWHITE_TIME,
    CONF_ZONE,
    DEFAULT_WARMWHITE_BRIGHTNESS,
    DEFAULT_WARMWHITE_KELVIN,
    WARMWHITE_BRIGHTNESS_MAX,
    WARMWHITE_BRIGHTNESS_MIN,
    WARMWHITE_KELVIN_OPTIONS,
    DEFAULT_END_TIME,
    DEFAULT_FADE_IN,
    DEFAULT_FADE_OUT,
    DEFAULT_START_TIME,
    DEFAULT_SUNSET_FADE_DURATION_SEC,
    DEFAULT_SUNSET_FADE_OFFSET_MIN,
    DEFAULT_VERIFY_CHECK_DELAY,
    DEFAULT_VERIFY_RETRY_COUNT,
    DEFAULT_WARMWHITE_TIME,
    DOMAIN,
    MAX_COLOR_SETS,
    MAX_COLOR_START,
    FADE_IN_OPTIONS,
    FADE_OUT_OPTIONS,
    LIGHT_SUBENTRY_TYPE,
    REGIONS,
    START_TYPES,
    SUNSET_FADE_DURATION_OPTIONS,
    SUNSET_FADE_OFFSET_OPTIONS,
    VERIFY_CHECK_DELAY_OPTIONS,
    VERIFY_RETRY_COUNT_OPTIONS,
)
from .groups import group_members, light_name
from .light_order import next_light_position
from .validation import is_valid_notify_service
from .scheduling.engine import normalize_hhmm


def _region_schema(*, default: str = "us") -> vol.Schema:
    return vol.Schema(
        {
            vol.Required(CONF_REGION, default=default): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=[
                        selector.SelectOptionDict(value=key, label=label)
                        for key, label in REGIONS.items()
                    ],
                    mode=selector.SelectSelectorMode.LIST,
                )
            ),
        }
    )


def _categories_schema(*, default: list[str] | None = None) -> vol.Schema:
    return vol.Schema(
        {
            vol.Required(
                CONF_CATEGORIES, default=default if default is not None else list(CATEGORIES)
            ): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=[
                        selector.SelectOptionDict(value=key, label=label)
                        for key, label in CATEGORIES.items()
                    ],
                    mode=selector.SelectSelectorMode.LIST,
                    multiple=True,
                )
            ),
        }
    )


_COLOR_START_LABELS = {1: "1st color (normal)", 2: "2nd color", 3: "3rd color"} | {
    n: f"{n}th color" for n in range(4, MAX_COLOR_START + 1)
}
_TOGETHER = "together"
_EACH = "each"
_SPLIT_CHOICE = "split"


def _light_schema(light: dict[str, Any] | None = None) -> vol.Schema:
    """Schema for adding a light (light=None) or editing one (pre-filled
    from its current subentry data). Name/entity get no default when
    adding -- vol.UNDEFINED means "no default", forcing a real choice,
    same as the original add-light form always required.
    """
    light = light or {}
    return vol.Schema(
        {
            vol.Required(CONF_NAME, default=light.get(CONF_NAME, vol.UNDEFINED)): selector.TextSelector(),
            vol.Optional(CONF_ZONE, default=light.get(CONF_ZONE, "")): selector.TextSelector(),
            vol.Required(
                CONF_ENTITY, default=light.get(CONF_ENTITY, vol.UNDEFINED)
            ): selector.EntitySelector(selector.EntitySelectorConfig(domain="light")),
            vol.Required(
                CONF_START_TYPE,
                default=(
                    light.get(CONF_START_TYPE)
                    if light.get(CONF_START_TYPE) in START_TYPES
                    else "sunset"
                ),
            ): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=START_TYPES, mode=selector.SelectSelectorMode.DROPDOWN
                )
            ),
            vol.Optional(
                CONF_START_TIME, default=light.get(CONF_START_TIME, DEFAULT_START_TIME)
            ): selector.TimeSelector(),
            vol.Optional(
                CONF_END_TIME, default=light.get(CONF_END_TIME, DEFAULT_END_TIME)
            ): selector.TimeSelector(),
            vol.Required(
                CONF_COLOR_START, default=str(light.get(CONF_COLOR_START, 1))
            ): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=[
                        selector.SelectOptionDict(value=str(n), label=label)
                        for n, label in _COLOR_START_LABELS.items()
                    ],
                    mode=selector.SelectSelectorMode.DROPDOWN,
                )
            ),
            vol.Required(
                CONF_FADE_IN, default=str(light.get(CONF_FADE_IN, DEFAULT_FADE_IN))
            ): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=[str(v) for v in FADE_IN_OPTIONS],
                    mode=selector.SelectSelectorMode.DROPDOWN,
                )
            ),
            vol.Required(
                CONF_FADE_OUT, default=str(light.get(CONF_FADE_OUT, DEFAULT_FADE_OUT))
            ): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=[str(v) for v in FADE_OUT_OPTIONS],
                    mode=selector.SelectSelectorMode.DROPDOWN,
                )
            ),
            vol.Required(
                CONF_SUNSET_FADE_ENABLED, default=light.get(CONF_SUNSET_FADE_ENABLED, False)
            ): selector.BooleanSelector(),
            vol.Required(
                CONF_SUNSET_FADE_OFFSET_MIN,
                default=str(light.get(CONF_SUNSET_FADE_OFFSET_MIN, DEFAULT_SUNSET_FADE_OFFSET_MIN)),
            ): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=[str(v) for v in SUNSET_FADE_OFFSET_OPTIONS],
                    mode=selector.SelectSelectorMode.DROPDOWN,
                )
            ),
            vol.Required(
                CONF_SUNSET_FADE_DURATION_SEC,
                default=str(
                    light.get(CONF_SUNSET_FADE_DURATION_SEC, DEFAULT_SUNSET_FADE_DURATION_SEC)
                ),
            ): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=[str(v) for v in SUNSET_FADE_DURATION_OPTIONS],
                    mode=selector.SelectSelectorMode.DROPDOWN,
                )
            ),
            vol.Optional(
                CONF_WARMWHITE_TIME, default=light.get(CONF_WARMWHITE_TIME, DEFAULT_WARMWHITE_TIME)
            ): selector.TimeSelector(),
            vol.Required(
                CONF_WARMWHITE_ENABLED, default=light.get(CONF_WARMWHITE_ENABLED, True)
            ): selector.BooleanSelector(),
            vol.Required(
                CONF_WARMWHITE_KELVIN,
                default=str(light.get(CONF_WARMWHITE_KELVIN, DEFAULT_WARMWHITE_KELVIN)),
            ): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=[str(v) for v in WARMWHITE_KELVIN_OPTIONS],
                    mode=selector.SelectSelectorMode.DROPDOWN,
                    translation_key="warmwhite_kelvin",
                )
            ),
            vol.Required(
                CONF_WARMWHITE_BRIGHTNESS,
                default=light.get(CONF_WARMWHITE_BRIGHTNESS, DEFAULT_WARMWHITE_BRIGHTNESS),
            ): selector.NumberSelector(
                selector.NumberSelectorConfig(
                    min=WARMWHITE_BRIGHTNESS_MIN,
                    max=WARMWHITE_BRIGHTNESS_MAX,
                    step=5,
                    unit_of_measurement="%",
                    mode=selector.NumberSelectorMode.SLIDER,
                )
            ),
            vol.Required(
                CONF_VERIFY_ENABLED, default=light.get(CONF_VERIFY_ENABLED, True)
            ): selector.BooleanSelector(),
            vol.Required(
                CONF_VERIFY_RETRY_COUNT,
                default=str(light.get(CONF_VERIFY_RETRY_COUNT, DEFAULT_VERIFY_RETRY_COUNT)),
            ): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=[str(v) for v in VERIFY_RETRY_COUNT_OPTIONS],
                    mode=selector.SelectSelectorMode.DROPDOWN,
                )
            ),
            vol.Required(
                CONF_VERIFY_CHECK_DELAY,
                default=str(light.get(CONF_VERIFY_CHECK_DELAY, DEFAULT_VERIFY_CHECK_DELAY)),
            ): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=[str(v) for v in VERIFY_CHECK_DELAY_OPTIONS],
                    mode=selector.SelectSelectorMode.DROPDOWN,
                )
            ),
            vol.Required(
                CONF_VERIFY_OFF_ENABLED, default=light.get(CONF_VERIFY_OFF_ENABLED, False)
            ): selector.BooleanSelector(),
            vol.Optional(
                CONF_VERIFY_OFF_NOTIFY_SERVICE,
                default=light.get(CONF_VERIFY_OFF_NOTIFY_SERVICE, ""),
            ): selector.TextSelector(),
            vol.Required(
                CONF_VERIFY_OFF_NOTIFY_ON_SUCCESS,
                default=light.get(CONF_VERIFY_OFF_NOTIFY_ON_SUCCESS, True),
            ): selector.BooleanSelector(),
        }
    )


def _light_dict_from_input(user_input: dict[str, Any]) -> dict[str, Any]:
    """Same field set _light_schema() collects, as the plain dict shape
    stored in a subentry's `data` (mirrors v1's saveLight() object)."""
    return {
        CONF_NAME: user_input[CONF_NAME],
        CONF_ZONE: user_input.get(CONF_ZONE, ""),
        CONF_ENTITY: user_input[CONF_ENTITY],
        CONF_START_TYPE: user_input[CONF_START_TYPE],
        CONF_START_TIME: normalize_hhmm(user_input.get(CONF_START_TIME, DEFAULT_START_TIME)),
        CONF_END_TYPE: "time",
        CONF_END_TIME: normalize_hhmm(user_input.get(CONF_END_TIME, DEFAULT_END_TIME)),
        CONF_COLOR_START: int(user_input.get(CONF_COLOR_START, 1)),
        CONF_FADE_IN: int(user_input[CONF_FADE_IN]),
        CONF_FADE_OUT: int(user_input[CONF_FADE_OUT]),
        CONF_SUNSET_FADE_ENABLED: user_input[CONF_SUNSET_FADE_ENABLED],
        CONF_SUNSET_FADE_OFFSET_MIN: int(user_input[CONF_SUNSET_FADE_OFFSET_MIN]),
        CONF_SUNSET_FADE_DURATION_SEC: int(user_input[CONF_SUNSET_FADE_DURATION_SEC]),
        CONF_WARMWHITE_TIME: normalize_hhmm(
            user_input.get(CONF_WARMWHITE_TIME, DEFAULT_WARMWHITE_TIME)
        ),
        CONF_WARMWHITE_ENABLED: user_input[CONF_WARMWHITE_ENABLED],
        CONF_WARMWHITE_KELVIN: int(
            user_input.get(CONF_WARMWHITE_KELVIN, DEFAULT_WARMWHITE_KELVIN)
        ),
        CONF_WARMWHITE_BRIGHTNESS: int(
            user_input.get(CONF_WARMWHITE_BRIGHTNESS, DEFAULT_WARMWHITE_BRIGHTNESS)
        ),
        CONF_VERIFY_ENABLED: user_input[CONF_VERIFY_ENABLED],
        CONF_VERIFY_RETRY_COUNT: int(user_input[CONF_VERIFY_RETRY_COUNT]),
        CONF_VERIFY_CHECK_DELAY: int(user_input[CONF_VERIFY_CHECK_DELAY]),
        CONF_VERIFY_OFF_ENABLED: user_input[CONF_VERIFY_OFF_ENABLED],
        CONF_VERIFY_OFF_NOTIFY_SERVICE: (user_input.get(CONF_VERIFY_OFF_NOTIFY_SERVICE) or "").strip(),
        CONF_VERIFY_OFF_NOTIFY_ON_SUCCESS: user_input[CONF_VERIFY_OFF_NOTIFY_ON_SUCCESS],
    }


def _form_hour(value: Any, default: str) -> float | None:
    """A TimeSelector value as a decimal hour, or None if unparseable."""
    try:
        hh, mm = str(value or default).split(":")[:2]
        return int(hh) + int(mm) / 60
    except ValueError:
        return None


def _light_errors(user_input: dict[str, Any]) -> dict[str, str]:
    """Field errors for the light form; empty when the input is usable.

    The schedule is a single evening, so lights-off has to land between
    noon and midnight -- an off time like 00:30 would otherwise read as
    "already past off" all day and the light would never come on. A fixed
    start time has to come before lights-off for the same reason.
    """
    errors: dict[str, str] = {}
    service = (user_input.get(CONF_VERIFY_OFF_NOTIFY_SERVICE) or "").strip()
    if not is_valid_notify_service(service):
        errors[CONF_VERIFY_OFF_NOTIFY_SERVICE] = "invalid_notify_service"
    end_h = _form_hour(user_input.get(CONF_END_TIME), DEFAULT_END_TIME)
    if end_h is None or end_h < 12:
        errors[CONF_END_TIME] = "end_time_not_evening"
    elif user_input.get(CONF_START_TYPE) == "time":
        start_h = _form_hour(user_input.get(CONF_START_TIME), DEFAULT_START_TIME)
        if start_h is None or start_h >= end_h:
            errors[CONF_START_TIME] = "start_after_end"
    return errors


class _ColorSetSteps:
    """The extra questions after the light form when the light is a group:
    keep its lights the same color, or sort them into sets that show
    different colors and trade places. A single light skips them.

    Shared by first-time setup and adding or editing a light; each says how
    to save in _save_light().
    """

    hass: HomeAssistant
    _light: dict[str, Any]
    _members: list[str]
    _old_sets: list[list[str]]
    _set_count: int

    def _save_light(self, light: dict[str, Any]) -> Any:
        raise NotImplementedError

    async def _after_light_form(
        self, light: dict[str, Any], old: Mapping[str, Any] | None = None
    ) -> Any:
        self._light = light
        same_light = old is not None and old.get(CONF_ENTITY) == light[CONF_ENTITY]
        self._old_sets = list(old.get(CONF_COLOR_SETS) or []) if old and same_light else []
        self._members = sorted(
            group_members(self.hass, light[CONF_ENTITY]),
            key=lambda e: light_name(self.hass, e).casefold(),
        )
        if len(self._members) < 2:
            # Not a group -- or one that's offline, which must not lose its sets.
            return self._save_light({**light, CONF_COLOR_SETS: self._old_sets})
        return await self.async_step_color_split()

    async def async_step_color_split(self, user_input: dict[str, Any] | None = None) -> Any:
        """Same color, or split? And into how many sets?"""
        members = self._members
        if user_input is not None:
            choice = user_input[_SPLIT_CHOICE]
            if choice == _TOGETHER:
                return self._save_light({**self._light, CONF_COLOR_SETS: []})
            if choice == _EACH:
                return self._save_light({**self._light, CONF_COLOR_SETS: [[m] for m in members]})
            self._set_count = int(choice)
            return await self.async_step_color_sets()

        counts = range(2, min(len(members) - 1, MAX_COLOR_SETS) + 1)
        labels = {_TOGETHER: "Yes, all the same color"}
        labels |= {str(n): f"No, split them into {n} sets" for n in counts}
        labels[_EACH] = "No, every light on its own"
        if not self._old_sets:
            current = _TOGETHER
        elif all(len(lights) == 1 for lights in self._old_sets):
            current = _EACH
        else:
            current = str(len(self._old_sets))
        return self.async_show_form(  # type: ignore[attr-defined]
            step_id="color_split",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        _SPLIT_CHOICE, default=current if current in labels else _TOGETHER
                    ): selector.SelectSelector(
                        selector.SelectSelectorConfig(
                            options=[
                                selector.SelectOptionDict(value=value, label=label)
                                for value, label in labels.items()
                            ],
                            mode=selector.SelectSelectorMode.LIST,
                        )
                    )
                }
            ),
            description_placeholders={
                "count": str(len(members)),
                "lights": ", ".join(light_name(self.hass, m) for m in members),
            },
        )

    async def async_step_color_sets(self, user_input: dict[str, Any] | None = None) -> Any:
        """Which lights go in each set. The last set is whatever is left."""
        count = self._set_count
        fields = [f"set_{n}" for n in range(1, count)]
        errors: dict[str, str] = {}
        if user_input is not None:
            chosen = [list(user_input.get(field) or []) for field in fields]
            picked = [light for lights in chosen for light in lights]
            sets = [*chosen, [m for m in self._members if m not in picked]]
            if len(picked) != len(set(picked)):
                errors["base"] = "light_in_two_sets"
            elif not all(sets):
                errors["base"] = "empty_set"
            else:
                return self._save_light({**self._light, CONF_COLOR_SETS: sets})
        else:
            chosen = self._suggested_sets(count)

        options = [
            selector.SelectOptionDict(value=m, label=light_name(self.hass, m))
            for m in self._members
        ]
        return self.async_show_form(  # type: ignore[attr-defined]
            step_id="color_sets",
            data_schema=vol.Schema(
                {
                    vol.Optional(field, default=lights): selector.SelectSelector(
                        selector.SelectSelectorConfig(
                            options=options, multiple=True, mode=selector.SelectSelectorMode.LIST
                        )
                    )
                    for field, lights in zip(fields, chosen, strict=False)
                }
            ),
            errors=errors,
            description_placeholders={"last": str(count)},
        )

    def _suggested_sets(self, count: int) -> list[list[str]]:
        """What to tick at first: the saved sets, else lefts apart from the
        rest, else an even deal."""
        members = self._members
        if len(self._old_sets) == count:
            return [[m for m in members if m in lights] for lights in self._old_sets]
        if count == 2:
            left = [m for m in members if "left" in light_name(self.hass, m).casefold()]
            if 0 < len(left) < len(members):
                return [left]
        return [members[n::count] for n in range(count)]


class ChromaCalConfigFlow(_ColorSetSteps, config_entries.ConfigFlow, domain=DOMAIN):
    """Handle the ChromaCal setup wizard: Region -> Categories -> First Light."""

    VERSION = 2

    def __init__(self) -> None:
        """Initialize the flow's in-progress state."""
        self._region: str | None = None
        self._categories: list[str] = []

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Step 1: region."""
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")

        if user_input is not None:
            self._region = user_input[CONF_REGION]
            return await self.async_step_categories()

        return self.async_show_form(step_id="user", data_schema=_region_schema())

    async def async_step_categories(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Step 2: categories."""
        if user_input is not None:
            self._categories = user_input[CONF_CATEGORIES]
            return await self.async_step_light()

        return self.async_show_form(
            step_id="categories", data_schema=_categories_schema()
        )

    async def async_step_light(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Step 3: first light -- created as
        a real subentry from the start, not a data-list item."""
        errors = _light_errors(user_input) if user_input is not None else {}
        if user_input is not None and not errors:
            return await self._after_light_form(_light_dict_from_input(user_input))

        return self.async_show_form(
            step_id="light", data_schema=_light_schema(user_input), errors=errors
        )

    def _save_light(self, light: dict[str, Any]) -> config_entries.ConfigFlowResult:
        return self.async_create_entry(
            title="ChromaCal",
            data={
                CONF_REGION: self._region,
                CONF_CATEGORIES: {key: key in self._categories for key in CATEGORIES},
            },
            subentries=[
                {
                    "subentry_type": LIGHT_SUBENTRY_TYPE,
                    "title": light[CONF_NAME],
                    "unique_id": None,
                    "data": light,
                }
            ],
        )

    # ── Reconfigure: region + categories live in entry.data, so they're
    # edited via a Reconfigure Flow, not an OptionsFlow -- confirmed
    # against HA's current docs and the frontend source that this is the
    # documented, current distinction, not just a naming preference. ──

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Entry point for the "Reconfigure" menu item."""
        entry = self._get_reconfigure_entry()
        self._region = entry.data[CONF_REGION]
        return await self.async_step_reconfigure_region()

    async def async_step_reconfigure_region(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        entry = self._get_reconfigure_entry()
        if user_input is not None:
            self._region = user_input[CONF_REGION]
            return await self.async_step_reconfigure_categories()

        return self.async_show_form(
            step_id="reconfigure_region",
            data_schema=_region_schema(default=entry.data[CONF_REGION]),
        )

    async def async_step_reconfigure_categories(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        entry = self._get_reconfigure_entry()
        if user_input is not None:
            categories = {key: key in user_input[CONF_CATEGORIES] for key in CATEGORIES}
            return self.async_update_reload_and_abort(
                entry,
                data_updates={CONF_REGION: self._region, CONF_CATEGORIES: categories},
            )

        current = [key for key, enabled in entry.data[CONF_CATEGORIES].items() if enabled]
        return self.async_show_form(
            step_id="reconfigure_categories",
            data_schema=_categories_schema(default=current),
        )

    @staticmethod
    @callback
    def async_get_supported_subentry_types(
        config_entry: config_entries.ConfigEntry,
    ) -> dict[str, type[config_entries.ConfigSubentryFlow]]:
        """Lights are the only subentry type -- one per configured light."""
        return {LIGHT_SUBENTRY_TYPE: LightSubentryFlowHandler}


class LightSubentryFlowHandler(_ColorSetSteps, config_entries.ConfigSubentryFlow):
    """Add a new light, or edit/remove an existing one.

    Removal needs no code here -- HA's own subentry UI (a delete action
    per subentry in the device list) calls
    hass.config_entries.async_remove_subentry directly.
    """

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.SubentryFlowResult:
        """Add a new light."""
        errors = _light_errors(user_input) if user_input is not None else {}
        if user_input is not None and not errors:
            return await self._after_light_form(_light_dict_from_input(user_input))

        return self.async_show_form(
            step_id="user", data_schema=_light_schema(user_input), errors=errors
        )

    def _save_light(self, light: dict[str, Any]) -> config_entries.SubentryFlowResult:
        """Save an edited light, or create the new one.

        Unlike editing (async_update_reload_and_abort), there's no
        built-in create-and-reload helper -- ConfigSubentryFlowManager
        only adds the new subentry to the entry AFTER this step returns
        (see its async_finish_flow, which calls async_add_subentry
        itself once our result comes back). Without a reload afterward,
        the new light gets a subentry but no sensor/button entities at
        all until the next manual reload or HA restart, since those
        platforms only add entities once, at async_setup_entry time --
        confirmed via test_add_light_creates_a_new_subentry_and_entities.

        hass.async_create_task defaults to eager_start=True, which runs
        the reload inline, synchronously, as part of *this* call --
        before async_finish_flow's async_add_subentry has run. That
        raced the reload against the subentry actually being added and
        the new light lost, silently missing its own first setup. Passing
        eager_start=False defers the reload to the next event-loop
        iteration, which only happens after this whole synchronous call
        chain (including async_finish_flow) has completed.
        """
        if self.source == config_entries.SOURCE_RECONFIGURE:
            return self.async_update_reload_and_abort(
                self._get_entry(),
                self._get_reconfigure_subentry(),
                title=light[CONF_NAME],
                data=light,
            )
        light[CONF_POSITION] = next_light_position(self._get_entry())
        result = self.async_create_entry(title=light[CONF_NAME], data=light)
        self.hass.async_create_task(
            self.hass.config_entries.async_reload(self._entry_id),
            "chromacal_add_light_reload",
            eager_start=False,
        )
        return result

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.SubentryFlowResult:
        """Edit an existing light's settings."""
        subentry = self._get_reconfigure_subentry()
        errors = _light_errors(user_input) if user_input is not None else {}
        if user_input is not None and not errors:
            light = _light_dict_from_input(user_input)
            if CONF_POSITION in subentry.data:  # editing settings keeps its place
                light[CONF_POSITION] = subentry.data[CONF_POSITION]
            return await self._after_light_form(light, subentry.data)

        return self.async_show_form(
            step_id="reconfigure",
            data_schema=_light_schema(user_input or dict(subentry.data)),
            errors=errors,
        )
