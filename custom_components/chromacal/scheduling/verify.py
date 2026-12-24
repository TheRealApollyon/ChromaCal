"""Pure logic for verify-and-retry: does a light's real reported
state match what a FireCommand asked for, and what should a retry attempt
actually send?

Kept separate from coordinator.py the same way fire.py already is -- the
real async I/O (sleeping, reading hass.states, re-issuing the service call,
notifying) lives in the coordinator; this module is pure and testable
without Home Assistant installed at all (see tests/scheduling/'s
docstring and pytest.ini).

All constants here are real, hardware-proven values from the maintainer's own
late-night-off automation, not invented. Retry passes use a short
transition instead of replaying the full fade, because some bulbs are flaky
at the tail of a long transition.
"""

from __future__ import annotations

from dataclasses import dataclass, replace
from datetime import datetime, timedelta

from .engine import LightConfig, resolve_cfg_end_hour
from .fire import FireCommand

# Between-retries delay. The initial post-fire delay before the first check
# is per-light configurable (LightConfig.verify_check_delay); this one
# isn't exposed as a config field -- it's a fixed value matching the proven
# automation, keeping the config surface to the three fields that were
# actually asked for instead of growing a fourth knob.
VERIFY_RETRY_INTERVAL_SECONDS = 60

# A retry re-fires the same command, but with this short transition instead
# of replaying the original (possibly 120s) fade -- matches the proven
# automation's own retry passes exactly.
RETRY_TRANSITION_SECONDS = 5

# Relative, not absolute: v1 used a fixed near-Zigbee-max floor
# (BRIGHTNESS_THRESHOLD = 253 out of 254) because it always commanded
# near-max brightness. v2's "default" tier deliberately commands
# brightness: 200, not max, so a fixed floor would misfire on every normal
# Default-tier check -- this compares against what was actually commanded
# instead.
BRIGHTNESS_TOLERANCE_FRACTION = 0.10


def expects_on(command: FireCommand) -> bool:
    """Does this command's own service imply the light should end up on?"""
    return command.service == "turn_on"


def is_verifiable(command: FireCommand | None) -> bool:
    """Only real on/off transitions are worth verifying -- a command with
    neither service is a defensive case build_fire_command never actually
    produces, and None means nothing fired at all (a 'pre'/'warmup' no-op)."""
    return command is not None and command.service in ("turn_on", "turn_off")


def _commanded_brightness_0_255(command: FireCommand) -> float | None:
    """Normalize whichever brightness key a command used onto HA's own
    0-255 `brightness` attribute scale. build_fire_command's on-commands
    all use `brightness` (0-255); build_force_white_command uses
    `brightness_pct` (0-100) instead -- both need to compare against the
    same real reported value."""
    if "brightness" in command.service_data:
        return command.service_data["brightness"]
    if "brightness_pct" in command.service_data:
        return command.service_data["brightness_pct"] * 255 / 100
    return None


def state_matches(
    command: FireCommand, actual_state: str | None, actual_brightness: int | None
) -> bool:
    """Does the light's real reported state satisfy what `command` asked
    for? Off is an exact match. On requires state == "on", plus -- only if
    the command itself set a brightness AND the entity actually reports one
    back -- the reported brightness landing within
    BRIGHTNESS_TOLERANCE_FRACTION of what was commanded, not an exact byte
    match: a ZHA light group (several bulbs
    behind one entity), the setup this feature was built to protect,, and
    group-reported brightness is an aggregate, not a byte-exact echo of the
    commanded value.

    actual_brightness is None either way for an onoff-only light or a
    `switch` entity (config_flow.py's EntitySelector allows both domains,
    not just dimmable lights) -- confirmed live in the disposable
    multi-light container: an onoff-only template light was failing verify
    on every single check, forever, because it can structurally never
    report a brightness back. Nothing to compare against means nothing to
    fail on -- the on/off state is the only real signal such an entity can
    ever give, so that alone has to be enough.
    """
    if not expects_on(command):
        return actual_state == "off"

    if actual_state != "on":
        return False

    if "effect" in command.service_data:
        # An effect can dim and brighten by itself, and sending it again
        # would restart it (and use up a cloud service's request limit).
        return True

    commanded_brightness = _commanded_brightness_0_255(command)
    if commanded_brightness is None or actual_brightness is None:
        return True
    tolerance = commanded_brightness * BRIGHTNESS_TOLERANCE_FRACTION
    return abs(actual_brightness - commanded_brightness) <= tolerance


def build_retry_command(command: FireCommand) -> FireCommand:
    """Same command, but with a short transition instead of replaying the
    original fade -- matches the proven automation's own retry passes
    (`transition: 5`, not another 120s), so a retry corrects the state
    quickly rather than repeating a two-minute fade that may itself be
    part of what needs correcting.
    """
    if "transition" not in command.service_data:
        return command
    return replace(
        command,
        service_data={**command.service_data, "transition": RETRY_TRANSITION_SECONDS},
    )


# ── Verify Off: a fixed clock-time check-and-notify, distinct from the
# verify-and-retry above -- see const.py's CONF_VERIFY_OFF_ENABLED. Passive
# monitor-and-alert only, no retry/re-fire of its own; the verify-and-retry
# above already owns retry-after-fire, and layering a second retry
# mechanism onto the same light would fight it. ──────────────────────────


def verify_off_target_datetime(now: datetime, light: LightConfig) -> datetime:
    """Today's schedule_end_time as a real datetime -- the actual check
    instant is this plus 30 minutes; "how late" at check-time is measured
    from this same anchor. Routed through resolve_cfg_end_hour, so it
    always lands on the exact instant Tonight's Schedule's Lights Off/
    Verify Off rows already display -- the check never disagrees with
    what the panel promised.
    """
    cfg_end_hour = resolve_cfg_end_hour(light)
    return now.replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(hours=cfg_end_hour)


@dataclass(frozen=True)
class VerifyOffResult:
    """What a Verify Off check found, and the message to notify with --
    always a real message, never None, since both outcomes are wanted
    announced (v1 only ever alerted on failure)."""

    success: bool
    message: str


def decide_verify_off_check(
    light_name: str, actual_state: str | None, minutes_past_off: float
) -> VerifyOffResult:
    """Pure decision: does light_name's real reported state confirm it's
    off, and what should the notification say either way?"""
    if actual_state == "off":
        return VerifyOffResult(True, f"**{light_name}** confirmed off.")
    return VerifyOffResult(
        False,
        f"**{light_name}** should be off, but still reports **{actual_state or 'unknown'}**, "
        f"{minutes_past_off:.0f} minute(s) past its scheduled off time.",
    )
