import type { HomeAssistant } from "./types";

/**
 * The panel layout each HA user picks (which sections are open), saved in
 * Home Assistant's own per-user frontend storage -- the same place HA keeps
 * a user's sidebar order -- so it follows them to every device they sign in
 * on, and each person in the house gets their own.
 *
 * The light sections aren't here on purpose: they can't be folded, so Force
 * White is always one tap away.
 *
 * Only section ids and on/off flags are stored: nothing private. What comes
 * back is treated as untrusted (another version, or a hand-edited .storage
 * file, could have written anything), so parseLayout keeps only known
 * sections with real booleans and falls back to the defaults for the rest.
 */

export const LAYOUT_USER_DATA_KEY = "chromacal_layout";

export const SECTION_IDS = ["upcoming", "house"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export interface PanelLayout {
  open: Record<SectionId, boolean>;
}

export function defaultLayout(houseOpen = false): PanelLayout {
  return { open: { upcoming: true, house: houseOpen } };
}

export function parseLayout(raw: unknown, fallback: PanelLayout): PanelLayout {
  const layout: PanelLayout = { open: { ...fallback.open } };
  if (typeof raw !== "object" || raw === null) return layout;
  const open = (raw as { open?: unknown }).open;
  if (typeof open !== "object" || open === null) return layout;
  for (const id of SECTION_IDS) {
    const value = (open as Record<string, unknown>)[id];
    if (typeof value === "boolean") layout.open[id] = value;
  }
  return layout;
}

/** The saved layout, or null when there is none or HA can't be asked
 * (an older frontend without callWS, or the request failed). */
export async function loadLayout(hass: HomeAssistant): Promise<unknown> {
  if (!hass.callWS) return null;
  try {
    const result = await hass.callWS<{ value?: unknown }>({
      type: "frontend/get_user_data",
      key: LAYOUT_USER_DATA_KEY,
    });
    return result?.value ?? null;
  } catch {
    return null;
  }
}

export async function saveLayout(hass: HomeAssistant, layout: PanelLayout): Promise<void> {
  if (!hass.callWS) return;
  try {
    await hass.callWS({ type: "frontend/set_user_data", key: LAYOUT_USER_DATA_KEY, value: layout });
  } catch {
    // Not worth bothering anyone about: the panel keeps working, the
    // choice just isn't remembered on their other devices.
  }
}
