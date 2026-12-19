"""Who may change ChromaCal's saved settings: admins, and automations."""

from __future__ import annotations

from homeassistant.auth.permissions.const import POLICY_CONTROL
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import Unauthorized, UnknownUser


async def async_require_admin(hass: HomeAssistant, context: Context | None) -> None:
    """Refuse a call made by a signed-in user who isn't an admin.

    Automations have no user on their context, so they always pass.
    """
    user_id = context.user_id if context is not None else None
    if not user_id:
        return
    user = await hass.auth.async_get_user(user_id)
    if user is None:
        raise UnknownUser(context=context, permission=POLICY_CONTROL, user_id=user_id)
    if not user.is_admin:
        raise Unauthorized(context=context)
