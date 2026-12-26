"""Constants for the ChromaCal integration."""

DOMAIN = "chromacal"

# ── Config entry data keys ─────────────────────────────────────────
CONF_REGION = "region"
CONF_CATEGORIES = "categories"
CONF_LIGHTS = "lights"

# ── Config entry OPTIONS keys — mutable post-setup settings, not part of
# the original wizard (unlike CONF_REGION/CONF_CATEGORIES/CONF_LIGHTS
# above). Permanent-skip state lives here (see coordinator.py) so it
# survives restarts independently of any particular switch entity's
# lifecycle.
CONF_SKIPPED_EVENTS = "skipped_events"

# Per-event color override -- dict[event_name, list[hex]], matching v1's
# CFG.colorOverrides shape byte-for-byte. Persisted like skipped_events
# above (survives restarts, until explicitly changed/reset), unlike
# tonight_pick below which is deliberately NOT persisted.
CONF_COLOR_OVERRIDES = "color_overrides"
# Light effects to run instead of an event's colors:
# {event name: {light entity id: effect name}}.
CONF_EVENT_EFFECTS = "event_effects"

# Custom Events: list of CustomEvent dicts, persisted like color_overrides.
CONF_CUSTOM_EVENTS = "custom_events"

# One-shot breadcrumb, not live state: True the instant Emergency Mode
# starts, False the instant it stops cleanly. If the coordinator finds this
# True on startup, HA went down mid-broadcast without ever reaching the
# normal stop path -- see coordinator.py's startup check, which logs a
# warning, fires a persistent_notification, and immediately clears this
# back to False. Emergency Mode's actual runtime state is never restored
# from this -- it stays fresh/in-memory, same reasoning as tonight_skips.
CONF_EMERGENCY_WAS_ACTIVE = "emergency_was_active"
# On This Day notes (notes.py): off until the user turns the switch on.
CONF_NOTES_ENABLED = "notes_enabled"

# ── Lights are Config Subentries, not a data list ─────────
# Stable subentry_id (HA-generated, a ULID) replaces light_entity as the
# identity unique_ids are keyed on -- see __init__.py's
# async_migrate_entry for the migration.
LIGHT_SUBENTRY_TYPE = "light"

# Synthetic key injected onto each light dict in coordinator.lights,
# sourced from the owning ConfigSubentry's subentry_id. Not a real
# per-light config field and never written by config_flow's own forms --
# purely a convenience so sensor.py/button.py can read it off the same
# plain dict shape as every other light field, without threading a
# parallel subentry_id argument through every call site that already
# takes a light dict.
CONF_SUBENTRY_ID = "_subentry_id"

# Display order. Stored on each light subentry; missing on lights
# saved before it existed -- see light_order.py for the fallback.
CONF_POSITION = "position"

# ── Per-light config keys (mirrors the v1 saveLight() object shape) ─
CONF_NAME = "name"
CONF_ZONE = "zone"
CONF_ENTITY = "entity"
CONF_START_TYPE = "start_type"
CONF_START_TIME = "start_time"
CONF_END_TYPE = "end_type"
CONF_END_TIME = "end_time"
CONF_FADE_IN = "fade_in"
CONF_FADE_OUT = "fade_out"
CONF_WARMWHITE_TIME = "warmwhite_time"
CONF_WARMWHITE_ENABLED = "warmwhite_enabled"
# Warm White's color temperature and brightness, per light. Opt-in: the
# defaults (2700K, 100%) are what every light did before these existed.
# 2200K is the amber end: draws the fewest insects and adds the least
# light pollution for an all-night safety light.
CONF_WARMWHITE_KELVIN = "warmwhite_kelvin"
CONF_WARMWHITE_BRIGHTNESS = "warmwhite_brightness"
# Which of an event's colors this light starts on (1 = the first).
CONF_COLOR_START = "color_start"
MAX_COLOR_START = 6
# A group's lights sorted into sets, each starting one color after the last:
# [["light.left"], ["light.right"]]. Missing or [] = all the same color.
CONF_COLOR_SETS = "color_sets"
MAX_COLOR_SETS = 6
WARMWHITE_KELVIN_OPTIONS = (2200, 2700, 3000, 4000)
WARMWHITE_BRIGHTNESS_MIN = 5
WARMWHITE_BRIGHTNESS_MAX = 100

# Sunset-synced fade-in: ChromaCal itself fires a warm-white ramp starting
# this many minutes before sunset, replacing the job a standalone
# external "Sunset Fade In" HA automation used to do -- see engine.py's
# get_desired_fire_key docstring for why this widens (and replaces) the
# existing 'warmup' no-op window instead of adding a second key alongside
# it. Deliberately opt-in per light (default False): running both this AND
# the old external automation on the same light would recreate the exact
# two-controllers-racing-one-light problem that makes lights flip back --
# disable/remove the old automation for any light
# that turns this on.
CONF_SUNSET_FADE_ENABLED = "sunset_fade_enabled"
CONF_SUNSET_FADE_OFFSET_MIN = "sunset_fade_offset_min"
CONF_SUNSET_FADE_DURATION_SEC = "sunset_fade_duration_sec"

# Verify-and-retry: after firing a real on/off transition, confirm
# the light actually reports the intended state instead of just trusting
# the service call landed -- see coordinator.py's _call_fire_command_verified
# docstring. Defaults sourced from the maintainer's own late-night-off
# automation (values proven on real hardware).
CONF_VERIFY_ENABLED = "verify_enabled"
CONF_VERIFY_RETRY_COUNT = "verify_retry_count"
CONF_VERIFY_CHECK_DELAY = "verify_check_delay"

# Verify Off: a fixed clock-time check at configured off-time + 30 minutes,
# distinct from CONF_VERIFY_ENABLED above (which checks shortly after any
# fire command, not on a fixed schedule) -- ported from v1's
# verifyOffEnabled toggle. Default False matches v1's own real behavior:
# `verifyOffOn = !!(light?.verifyOffEnabled)`, no `?? true` fallback, so an
# unset light was off by default there too, not on.
CONF_VERIFY_OFF_ENABLED = "verify_off_enabled"

# Optional per-light notify target for Verify Off's outcome, e.g.
# "notify.mobile_app_my_phone". A plain string each user fills in on their
# own instance only -- lives in this config entry's local .storage/, never committed.
# Deliberately NOT a hardcoded notify.mobile_app_* anywhere in this repo:
# grepped for any notify./mobile_app reference before adding this field --
# none existed, and this keeps it that way. Blank (the default) falls back
# to persistent_notification only, matching verify-and-retry's existing pattern, so
# the feature still works for anyone else running this integration.
CONF_VERIFY_OFF_NOTIFY_SERVICE = "verify_off_notify_service"

# Whether a successful Verify Off check still notifies ("all clear", both
# outcomes -- today's real behavior) or stays silent (failure-only, like
# verify-and-retry always has been). Default True so every
# existing config keeps notifying on both outcomes unless the user explicitly
# turns this off. Never gates the failure path -- problems always get
# through regardless of this toggle.
CONF_VERIFY_OFF_NOTIFY_ON_SUCCESS = "verify_off_notify_on_success"

# ── Regions ──
REGIONS = {
    "us": "United States",
    "ca": "Canada",
    "uk": "United Kingdom",
    "au": "Australia / NZ",
    "eu": "Europe",
    "apac": "Asia-Pacific",
    "latam": "Latin America",
    "global": "Global / Other",
}

# ── Categories ──
CATEGORIES = {
    "federal": "Federal & National Holidays",
    "cultural": "Cultural Celebrations",
    "military": "Military & Veterans",
    "heritage": "Heritage & Cultural Months",
    "pride": "Pride & LGBTQ+ Events",
    "awareness": "Health & Awareness Months",
    "religious": "Religious Observances",
    "pagan": "Pagan & Wiccan Observances (Beta)",
    # Key stays "personal" for storage compatibility; master switch for custom events.
    "personal": "Custom Events",
}

# Colors start at sunset (plus the light's offset) or at a fixed time. The
# lights-off time is always a clock time before midnight: the schedule is
# one evening, so the old "sunrise"/"civil_dawn"/"never" off options (and
# "sunrise" as a start) were never actually supported and are no longer
# offered. Entries that still have them stored keep their old behavior
# (sunset start, 23:00 off) -- see scheduling/engine.py.
START_TYPES = ["sunset", "time"]

# Matches the <select> options in the v1 wizard's Step 5 (fade in/out dropdowns)
FADE_IN_OPTIONS = [0, 15, 30, 60, 120]
FADE_OUT_OPTIONS = [0, 30, 60, 120]

# Sunset-synced fade-in dropdowns -- fixed presets, same convention as
# every other per-light numeric field above, not a free-entry number box.
# 45 minutes/2700s is the default duration specifically because it matches
# the old "Sunset Fade In" automation's own real timing (sunset-30min ->
# full bright), so a light switching over to this feature keeps the same
# real-world ramp it already had.
SUNSET_FADE_OFFSET_OPTIONS = [0, 15, 30, 45, 60]
SUNSET_FADE_DURATION_OPTIONS = [900, 1800, 2700, 3600]

# Verify-and-retry dropdowns -- 0 retries is a valid choice (check once,
# notify immediately on mismatch, no re-fire).
VERIFY_RETRY_COUNT_OPTIONS = [0, 1, 2, 3]
VERIFY_CHECK_DELAY_OPTIONS = [60, 120, 180, 300]

# ── Sidebar panel ──────────────────────────────────────
PANEL_URL_PATH = "chromacal"
PANEL_STATIC_URL_BASE = "/chromacal_static"
PANEL_WEBCOMPONENT_NAME = "chromacal-panel"

# Serves brand/icon.png (the real hand-authored mark, previously only used
# for HACS/publication listing) to the panel's own header -- a separate
# static path from PANEL_STATIC_URL_BASE above since brand/ is a sibling
# directory to panel_dist/, not a file inside it.
BRAND_STATIC_URL_BASE = "/chromacal_static/brand"

# ── Tonight's Pick / Color Override services ─────────────────────
# Services, not entities -- neither maps to a stable, addressable thing:
# Tonight's Pick's candidates change nightly (often empty), and Color
# Override needs a variable-length list of colors, not a fixed option
# set.
SERVICE_SET_TONIGHT_PICK = "set_tonight_pick"
SERVICE_SET_COLOR_OVERRIDE = "set_color_override"
SERVICE_RESET_COLOR_OVERRIDE = "reset_color_override"
SERVICE_SET_EVENT_EFFECT = "set_event_effect"
SERVICE_PLAY_EFFECT = "play_effect"
ATTR_EFFECT = "effect"

ATTR_EVENT_NAME = "event_name"
ATTR_COLORS = "colors"

# Matches v1's chip-list cap in the color-override modal.
MAX_COLOR_OVERRIDE_COLORS = 6

# ── Quick Controls -- per-light actions, not config ──────
# Also services rather than entities: Force White's kelvin and Color
# Override's color+duration are both picked fresh at the moment of firing
# (v1's own dropdown/color-picker/duration-select), not stored state a
# button or switch could represent. light_entity (not a native HA
# service `target`) matches this integration's existing convention --
# see ASSIGN_HOUSE_MARKER_SCHEMA's own light_entity field in __init__.py.
SERVICE_FORCE_WHITE = "force_white"
SERVICE_FIRE_COLOR_OVERRIDE = "fire_color_override"
# Ends this light's Force White, Color Override or Test Tonight's Color and
# goes back to the schedule -- the per-light counterpart of the Stop button.
SERVICE_RESUME_LIGHT = "resume_light"
# Stops Emergency Mode, like turning its switch off, but can go straight to
# bright white instead of back to tonight's colors: after an emergency you
# need to see. One command per light, so a button automation no longer
# needs a delay between "stop emergency" and "force white" (a busy Zigbee
# queue refused the second of those back-to-back commands).
SERVICE_STOP_EMERGENCY = "stop_emergency"
ATTR_THEN = "then"
STOP_EMERGENCY_THEN_SCHEDULE = "schedule"
STOP_EMERGENCY_THEN_WHITE = "white"
STOP_EMERGENCY_WHITE_KELVIN = 6500

ATTR_KELVIN = "kelvin"
ATTR_COLOR = "color"
ATTR_DURATION_MINUTES = "duration_minutes"

# Custom Events services
SERVICE_CREATE_CUSTOM_EVENT = "create_custom_event"
SERVICE_UPDATE_CUSTOM_EVENT = "update_custom_event"
SERVICE_DELETE_CUSTOM_EVENT = "delete_custom_event"
ATTR_EVENT_ID = "event_id"

# Light display order
SERVICE_MOVE_LIGHT = "move_light"
ATTR_DIRECTION = "direction"
MOVE_LIGHT_DIRECTIONS = ("up", "down")
ATTR_NAME = "name"
ATTR_EVENT_TYPE = "event_type"
ATTR_OVERRIDE_FILL = "override_fill"
ATTR_PRIORITY = "priority"
ATTR_REPEAT = "repeat"
ATTR_START_MONTH = "start_month"
ATTR_START_DAY = "start_day"
ATTR_END_MONTH = "end_month"
ATTR_END_DAY = "end_day"
ATTR_YEAR = "year"
ATTR_START_TIME = "start_time"
ATTR_END_TIME = "end_time"
ATTR_ALL_LIGHTS = "all_lights"
ATTR_LIGHTS = "lights"
CUSTOM_EVENT_NAME_MAX = 40

# Quick Controls' Force White kelvin dropdown -- matches v1's own
# Force White options.
# UI-only (the service itself accepts any reasonable kelvin, see
# __init__.py's FORCE_WHITE_SCHEMA) -- this is what the frontend's own
# dropdown offers, not a backend constraint.
FORCE_WHITE_KELVIN_OPTIONS = [
    (1800, "Candle (1800K)"),
    (2700, "Warm (2700K)"),
    (3500, "Soft White (3500K)"),
    (4000, "Neutral (4000K)"),
    (5000, "Daylight (5000K)"),
    (6500, "Jesus Lights (6500K)"),
]

# Quick Controls' Color Override duration dropdown -- matches v1's own
# override duration options. 0 = indefinite (until something
# else clears the override), same as Salute/Emergency's own expires_at=None.
COLOR_OVERRIDE_DURATION_OPTIONS = [
    (15, "15 minutes"),
    (30, "30 minutes"),
    (60, "1 hour"),
    (120, "2 hours"),
    (0, "Until I turn it off"),
]

# ── House View ─────────────────────────────────────────
# A 2D image or 3D model with light markers on it, matching v1's House
# View. Persisted the same way as CONF_COLOR_OVERRIDES above -- a user's
# house image/model path and marker layout are configuration they set once
# and expect to survive restarts, not per-session runtime state.
CONF_HOUSE_VIEW_MODE = "house_view_mode"
CONF_HOUSE_VIEW_PATH = "house_view_path"
# One saved file per view (2.14+), so 2D and 3D never share a path.
# CONF_HOUSE_VIEW_MODE is the default view for a screen that hasn't picked
# one; each browser remembers its own choice. CONF_HOUSE_VIEW_PATH is
# still written (the default view's file) so going back to 2.13 works.
CONF_HOUSE_VIEW_PATH_2D = "house_view_path_2d"
CONF_HOUSE_VIEW_PATH_3D = "house_view_path_3d"
# list[dict] shape: {id, mode, file, x, y, z, light_entity}. `file` is the
# picture or model the marker was placed on, so each one keeps its own
# markers (markers saved before 2.15.2 have none; see the coordinator). Keyed by a generated
# id and light_entity, NOT list position like v1's CFG.houseView.markers --
# v1's browser-local single-client model made index-splicing safe; v2's
# WebSocket-synced, potentially-multi-client model doesn't have that
# guarantee, and the light_name attribute bug already showed positional/
# name-based joins drift where entity-id joins don't.
CONF_HOUSE_VIEW_MARKERS = "house_view_markers"

SERVICE_SET_HOUSE_VIEW = "set_house_view"
SERVICE_ADD_HOUSE_MARKER = "add_house_marker"
SERVICE_ASSIGN_HOUSE_MARKER = "assign_house_marker"
SERVICE_REMOVE_HOUSE_MARKER = "remove_house_marker"
# Moves a placed marker and/or changes its size.
SERVICE_UPDATE_HOUSE_MARKER = "update_house_marker"
# Gives every marker in one mode (2D or 3D) the same size.
SERVICE_SET_HOUSE_MARKER_SIZES = "set_house_marker_sizes"

ATTR_MODE = "mode"
ATTR_PATH = "path"
ATTR_COPY_MARKERS_FROM = "copy_markers_from"
ATTR_X = "x"
ATTR_Y = "y"
ATTR_Z = "z"
ATTR_MARKER_ID = "marker_id"
ATTR_LIGHT_ENTITY = "light_entity"
ATTR_SIZE = "size"
# Which part of the 3D model a marker lights up: child indexes from the
# model's root, e.g. "0/12/3". None means the marker is drawn as a dot.
ATTR_PART = "part"
ATTR_ALSO_AT = "also_at"
# A line on a 2D picture (a roofline) instead of a dot: its corners as
# [x, y] shares of the picture. x/y stay the first corner, so an older
# version shows the marker as a dot there.
ATTR_POINTS = "points"
# A marker's size is a multiplier of the default dot (1.0), which is
# itself scaled to the picture or model, so the same setting looks the
# same on any house file.
MARKER_SIZE_MIN = 0.25
MARKER_SIZE_MAX = 4.0

DEFAULT_START_TIME = "19:00"
DEFAULT_END_TIME = "23:00"
DEFAULT_FADE_IN = 30
DEFAULT_FADE_OUT = 120
DEFAULT_WARMWHITE_TIME = "22:00"
DEFAULT_WARMWHITE_KELVIN = 2700  # same value as scheduling.engine.WARMWHITE_DEFAULT_KELVIN
DEFAULT_WARMWHITE_BRIGHTNESS = 100
DEFAULT_VERIFY_RETRY_COUNT = 2
DEFAULT_VERIFY_CHECK_DELAY = 180
DEFAULT_SUNSET_FADE_OFFSET_MIN = 30
DEFAULT_SUNSET_FADE_DURATION_SEC = 2700
