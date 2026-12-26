import { PRESET_IDS, type PresetId } from "./theme";
import type { HomeAssistant } from "./types";

/**
 * The panel layout each HA user picks (sections, theme, accent), saved in
 * Home Assistant's own per-user frontend storage -- the same place HA keeps
 * a user's sidebar order -- so it follows them to every device they sign in
 * on, and each person in the house gets their own.
 *
 * The lights can be moved but not folded or hidden, on purpose: Force White
 * must always be on the page.
 *
 * Only ids and on/off flags are stored: nothing private. What comes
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

/** Accent colors to pick from. Each one is readable (3:1 or better) on both
 * white and near-black cards, so no choice can make a button disappear. */
export const PANEL_ACCENTS = {
  blue: "#2f7fe0",
  teal: "#12908c",
  green: "#2e9348",
  amber: "#b07400",
  orange: "#d3602a",
  red: "#d9484b",
  pink: "#cf489c",
  purple: "#8a62d9",
} as const;
export type PanelAccent = keyof typeof PANEL_ACCENTS;

export interface PanelLayout {
  /** null = this browser's own earlier pick, or Home Assistant's theme. */
  theme: PresetId | null;
  /** null = the theme's own accent. */
  accent: PanelAccent | null;
  open: Record<SectionId, boolean>;
  order: Record<ColumnId, BlockId[]>;
  hidden: BlockId[];
}

export function canHide(id: BlockId): boolean {
  return id !== "lights";
}

export function defaultLayout(houseOpen = false): PanelLayout {
  return {
    theme: null,
    accent: null,
    open: { upcoming: true, house: houseOpen },
    order: { main: [...DEFAULT_ORDER.main], side: [...DEFAULT_ORDER.side] },
    hidden: [],
  };
}

type Arrangement = Pick<PanelLayout, "open" | "order" | "hidden">;

/** Ready-made layouts to start from. Every one keeps the lights. */
export const STARTERS: { id: string; name: string; about: string; layout: Arrangement }[] = [
  {
    id: "everything",
    name: "Everything",
    about: "All sections, lights on top",
    layout: {
      open: { upcoming: true, house: false },
      order: { main: ["lights", "upcoming", "house"], side: ["skips", "controls", "manage"] },
      hidden: [],
    },
  },
  {
    id: "house",
    name: "House first",
    about: "Your glowing house on top",
    layout: {
      open: { upcoming: true, house: true },
      order: { main: ["house", "lights", "upcoming"], side: ["controls", "skips", "manage"] },
      hidden: [],
    },
  },
  {
    id: "planner",
    name: "Planner",
    about: "Upcoming holidays and skips first",
    layout: {
      open: { upcoming: true, house: false },
      order: { main: ["upcoming", "lights", "house"], side: ["skips", "manage", "controls"] },
      hidden: ["house"],
    },
  },
  {
    id: "simple",
    name: "Simple",
    about: "Just the lights and controls",
    layout: {
      open: { upcoming: true, house: false },
      order: { main: ["lights", "upcoming", "house"], side: ["controls", "skips", "manage"] },
      hidden: ["upcoming", "house", "skips", "manage"],
    },
  },
];

export function useStarter(layout: PanelLayout, starter: Arrangement): PanelLayout {
  return {
    ...layout,
    open: { ...starter.open },
    order: { main: [...starter.order.main], side: [...starter.order.side] },
    hidden: [...starter.hidden],
  };
}

/** Folding a section by hand doesn't count as leaving the starter. */
export function matchesStarter(layout: PanelLayout, starter: Arrangement): boolean {
  const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((id, i) => id === b[i]);
  return (
    same(layout.order.main, starter.order.main) &&
    same(layout.order.side, starter.order.side) &&
    same([...layout.hidden].sort(), [...starter.hidden].sort())
  );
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
  const { theme, accent, open, order, hidden } = raw as Record<string, unknown>;
  const layout: PanelLayout = { ...fallback, open: { ...fallback.open } };
  layout.theme = PRESET_IDS.find((id) => id === theme) ?? null;
  layout.accent = (Object.keys(PANEL_ACCENTS) as PanelAccent[]).find((id) => id === accent) ?? null;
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
