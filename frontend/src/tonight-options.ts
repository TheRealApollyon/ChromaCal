import { SCENE_CHOICES } from "./scenes.js";
import type { ChromaCalTonightCardConfig } from "./types.js";

/** Everything someone can choose for the Tonight screen, and the names shown
 * in the card's settings. Force White isn't here on purpose: it's always on
 * the screen. */

export const LOOKS = {
  classic: "Classic",
  hud: "Sci-Fi HUD",
  retro: "Retro 8-bit",
  clock: "Big clock",
  holiday: "Holidays and seasons",
  globe: "Snow globe",
  glass: "Frosted glass",
  liquid: "Liquid glass",
  starship: "Starship panel",
  visor: "Armor visor",
  synthwave: "Neon synthwave",
  terminal: "Green terminal",
  desktop: "Retro desktop",
  blueprint: "Blueprint",
  wood: "Wooden",
  eink: "E-ink",
  anime: "Painted anime",
  twilight: "Anime twilight",
  manga: "Manga page",
  backyard: "Cartoon backyard",
  oldtime: "Old-time cartoon",
  island: "Island adventure",
  robot: "Giant robot",
  heroes: "Hero team",
} as const;
export type Look = keyof typeof LOOKS;

export const MOTIONS = {
  auto: "Follow this device's setting",
  on: "Always move",
  off: "Hold still",
} as const;

export const EFFECTS = {
  off: "None",
  auto: "Match the holiday",
  snow: "Snow",
  fireworks: "Fireworks",
  hearts: "Hearts",
  bats: "Bats",
  leaves: "Falling leaves",
  clovers: "Clovers",
  confetti: "Confetti in tonight's colors",
} as const;
export type EffectChoice = keyof typeof EFFECTS;
export type Effect = Exclude<EffectChoice, "off" | "auto">;

export const PARTS = {
  house: "The house",
  countdown: "Countdown to lights off",
  lights: "List of lights",
  next: "What's next",
  colors: "Tonight's color chips",
  glow: "Glowing background",
  emergency: "Emergency Mode button",
} as const;
export type Part = keyof typeof PARTS;

/** Any "#rrggbb" works too, in the code editor. */
export const ACCENTS: Record<string, string> = {
  look: "The style's own",
  tonight: "Tonight's color",
  "#7fe9ff": "Ice blue",
  "#6ee7a0": "Green",
  "#ffc861": "Amber",
  "#ff9d6e": "Orange",
  "#ff8d8d": "Red",
  "#ff9ad5": "Pink",
  "#c3a6ff": "Purple",
  custom: "My own color (pick it below)",
};

const HEX = /^#[0-9a-f]{6}$/i;

export interface TonightOptions {
  look: Look;
  motion: keyof typeof MOTIONS;
  effect: EffectChoice;
  backdrop: string;
  /** Percent, on top of fitting the screen by itself. */
  size: number;
  /** Percent of filling its space. */
  houseSize: number;
  /** Percent: how far tonight's colors spill onto the 3D house. */
  lightGlow: number;
  flip: boolean;
  /** The 3D house turns slowly, while Movement is on. */
  sway: boolean;
  dim: boolean;
  accent: string;
  hide: ReadonlySet<Part>;
}

function pick<T extends string>(name: string, value: unknown, from: Record<T, string>, fallback: T): T {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "string" && Object.keys(from).includes(value)) return value as T;
  throw new Error(`"${name}" must be one of: ${Object.keys(from).join(", ")}.`);
}

/** Home Assistant's color picker gives [red, green, blue]. */
function rgbToHex(rgb: unknown): string {
  if (!Array.isArray(rgb) || rgb.length !== 3 || !rgb.every((v) => Number.isInteger(v) && v >= 0 && v <= 255)) return "look";
  return `#${rgb.map((v: number) => v.toString(16).padStart(2, "0")).join("")}`;
}

export function readOptions(config: ChromaCalTonightCardConfig): TonightOptions {
  const hide = Array.isArray(config.hide) ? config.hide : [];
  const look = pick<Look>("look", config.look, LOOKS, "classic");
  return {
    look,
    motion: pick("motion", config.motion, MOTIONS, "auto"),
    effect: pick("effect", config.effect, EFFECTS, look === "holiday" ? "auto" : "off"),
    // "scene" was its name in the betas.
    backdrop: pick("backdrop", config.backdrop ?? config.scene, SCENE_CHOICES, "auto"),
    size: Math.min(200, Math.max(60, Number(config.size) || 100)),
    houseSize: Math.min(200, Math.max(50, Number(config.house_size) || 100)),
    lightGlow: Math.min(200, Math.max(0, Number(config.light_glow ?? 100) || 0)),
    flip: config.flip === true,
    sway: config.sway !== false,
    dim: config.dim !== false,
    // Half-typed colors reach here while someone types, so no error for one.
    accent:
      config.accent === "custom"
        ? rgbToHex(config.accent_color)
        : config.accent === "tonight" || (typeof config.accent === "string" && HEX.test(config.accent))
          ? config.accent
          : "look",
    hide: new Set(hide.filter((part): part is Part => typeof part === "string" && Object.keys(PARTS).includes(part))),
  };
}

/** The accent as plain hex, bright enough to read on a dark screen, or null
 * for the style's own. */
export function accentColor(accent: string, tonight: string[]): string | null {
  const wanted = accent === "tonight" ? tonight[0] : accent;
  if (!wanted || !HEX.test(wanted)) return null;
  let rgb = [1, 3, 5].map((i) => parseInt(wanted.slice(i, i + 2), 16));
  const linear = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  const brightness = () => 0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2]);
  for (let i = 0; i < 12 && brightness() < 0.3; i++) rgb = rgb.map((v) => Math.round(v + (255 - v) * 0.15));
  return `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

const choices = (from: Record<string, string>) =>
  Object.entries(from).map(([value, label]) => ({ value, label }));
const dropdown = (name: string, from: Record<string, string>) => ({
  name,
  selector: { select: { mode: "dropdown", options: choices(from) } },
});

export const OPTION_LABELS: Record<string, string> = {
  look: "Style",
  accent: "Accent color",
  accent_color: "My own accent color",
  effect: "Holiday effect",
  backdrop: "Backdrop (Holidays and seasons style only)",
  size: "Size of the words and buttons",
  house_size: "Size of the 3D house",
  light_glow: "Glow from the lights",
  still: "Lock the house in place (no turning or swaying)",
  hide: "Hide these (Force White always stays)",
  flip: "Swap the left and right sides",
  motion: "Movement",
  sway: "Sway the 3D house",
  dim: "Dim the screen after the lights go off",
};

/** Small print under a setting. */
export const OPTION_HELP: Record<string, string> = {
  accent_color: "Only used when Accent color is set to My own color.",
  effect: "Match the holiday plays tonight's own, like fireworks on July 4. Shows behind the house, and only while Movement is on.",
  backdrop: "Match tonight changes with the holiday and the season. Or keep one all year. Your real lights don't change.",
  house_size: "It fills the screen by itself. This makes it bigger or smaller.",
  light_glow: "How strongly your lights shine onto the 3D house. 0% turns it off, which is easier on a slow tablet.",
  size: "Everything fits the screen by itself. Above 100% it may need scrolling.",
  still: "Unlocked, drag the house to turn it, and double-tap it to fit it back in view.",
  motion:
    "Turns all movement on or off. It rests while the screen is dimmed. Hold still is easier on a slow tablet.",
  sway: "Turns it gently from side to side while Movement is on, in every style but E-ink.",
};

const percent = (name: string, min: number, max: number, step: number) => ({
  name,
  default: 100, // shown when it hasn't been set
  selector: { number: { min, max, step, mode: "slider", unit_of_measurement: "%" } },
});
const toggle = (name: string, on = false) => ({
  name,
  ...(on ? { default: true } : {}),
  selector: { boolean: {} },
});
/** A fold-out section. `flatten` keeps the settings where they were in the
 * card's YAML, so grouping them changes nothing that's already saved. */
const section = (title: string, icon: string, schema: Field[]) => ({
  type: "expandable" as const,
  name: "",
  title,
  icon,
  flatten: true,
  schema,
});

export interface Field {
  name: string;
  selector: Record<string, unknown>;
  default?: unknown;
}
export type FieldSection = ReturnType<typeof section>;

/** Every style with a small picture of it, made from the demo house. */
const stylePictures: Field = {
  name: "look",
  selector: {
    select: {
      mode: "box",
      box_max_columns: 2,
      options: choices(LOOKS).map((choice) => ({
        ...choice,
        image: new URL(`./looks/${choice.value}.webp`, import.meta.url).href,
      })),
    },
  },
};

/** The card's settings. `houseFields` are the ones the House card has too. */
export function settingsForm(houseFields: Field[]): FieldSection[] {
  return [
    section("Style", "mdi:palette-swatch-outline", [stylePictures]),
    section("Colors and effects", "mdi:creation-outline", [
      dropdown("accent", ACCENTS),
      { name: "accent_color", selector: { color_rgb: {} } },
      dropdown("backdrop", SCENE_CHOICES),
      dropdown("effect", EFFECTS),
    ]),
    section("House", "mdi:home-outline", [
      ...houseFields,
      percent("house_size", 50, 200, 5),
      percent("light_glow", 0, 200, 10),
    ]),
    section("Size and what's on the screen", "mdi:view-dashboard-outline", [
      percent("size", 60, 200, 5),
      { name: "hide", selector: { select: { mode: "list", multiple: true, options: choices(PARTS) } } },
      toggle("flip"),
    ]),
    section("Movement and dimming", "mdi:motion-outline", [
      dropdown("motion", MOTIONS),
      toggle("sway", true),
      toggle("dim", true),
    ]),
  ];
}
