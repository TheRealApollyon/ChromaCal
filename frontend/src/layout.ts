import type { HomeAssistant } from "./types";

/**
 * The panel layout each HA user picks (which sections are open), saved in
 * Home Assistant's own per-user frontend storage -- the same place HA keeps
 * a user's sidebar order -- so it follows them to every device they sign in
 * on, and each person in the house gets their own.
 *
 * The lights can be moved but not folded or hidden, on purpose: Force White
 * must always be on the page.
 *
 * Only section ids and on/off flags are stored: nothing private. What comes
 * back is treated as untrusted (another version, or a hand-edited .storage
 * file, could have written anything), so parseLayout keeps only known
 * sections and falls back to the defaults for the rest.
 */

export const LAYOUT_USER_DATA_KEY = "chromacal_layout";

export const SECTION_IDS = ["upcoming", "house"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/** The page's two columns, in their default order. */
export const DEFAULT_ORDER = {
  main: ["lights", "upcoming", "house"],
  side: ["skips", "controls", "manage"],
} as const;
export type ColumnId = keyof typeof DEFAULT_ORDER;
export type BlockId = (typeof DEFAULT_ORDER)[ColumnId][number];

export const BLOCK_TITLES: Record<BlockId, string> = {
  lights: "Lights",
  upcoming: "Upcoming Events",
  house: "House View",
  skips: "Tonight's Skips",
  controls: "Controls",
  manage: "Manage Skips",
};

export interface PanelLayout {
  open: Record<SectionId, boolean>;
  order: Record<ColumnId, BlockId[]>;
  hidden: BlockId[];
}

export function canHide(id: BlockId): boolean {
  return id !== "lights";
}

export function defaultLayout(houseOpen = false): PanelLayout {
  return {
    open: { upcoming: true, house: houseOpen },
    order: { main: [...DEFAULT_ORDER.main], side: [...DEFAULT_ORDER.side] },
    hidden: [],
  };
}

/** Known ids once each, in the saved order; anything missing goes last. */
function parseOrder(raw: unknown, column: ColumnId): BlockId[] {
  const known: readonly BlockId[] = DEFAULT_ORDER[column];
  const saved = Array.isArray(raw) ? known.filter((id) => raw.includes(id)) : [];
  saved.sort((a, b) => (raw as unknown[]).indexOf(a) - (raw as unknown[]).indexOf(b));
  return [...saved, ...known.filter((id) => !saved.includes(id))];
}

export function parseLayout(raw: unknown, fallback: PanelLayout): PanelLayout {
  if (typeof raw !== "object" || raw === null) return fallback;
  const { open, order, hidden } = raw as { open?: unknown; order?: unknown; hidden?: unknown };
  const layout: PanelLayout = { ...fallback, open: { ...fallback.open } };
  if (typeof open === "object" && open !== null) {
    for (const id of SECTION_IDS) {
      const value = (open as Record<string, unknown>)[id];
      if (typeof value === "boolean") layout.open[id] = value;
    }
  }
  if (typeof order === "object" && order !== null) {
    const { main, side } = order as { main?: unknown; side?: unknown };
    layout.order = { main: parseOrder(main, "main"), side: parseOrder(side, "side") };
  }
  if (Array.isArray(hidden)) {
    layout.hidden = [...DEFAULT_ORDER.main, ...DEFAULT_ORDER.side].filter(
      (id) => canHide(id) && hidden.includes(id),
    );
  }
  return layout;
}

/** `id` moved one place past its neighbor among the `shown` blocks (a
 * non-admin doesn't have Manage Skips, so it is stepped over). */
export function moveBlock(
  layout: PanelLayout,
  column: ColumnId,
  id: BlockId,
  direction: "up" | "down",
  shown: BlockId[],
): PanelLayout {
  const neighbor = shown[shown.indexOf(id) + (direction === "up" ? -1 : 1)];
  if (!neighbor) return layout;
  const order = layout.order[column].filter((other) => other !== id);
  order.splice(order.indexOf(neighbor) + (direction === "up" ? 0 : 1), 0, id);
  return { ...layout, order: { ...layout.order, [column]: order } };
}

export function toggleHidden(layout: PanelLayout, id: BlockId): PanelLayout {
  if (!canHide(id)) return layout;
  const hidden = layout.hidden.includes(id)
    ? layout.hidden.filter((other) => other !== id)
    : [...layout.hidden, id];
  return { ...layout, hidden };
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
