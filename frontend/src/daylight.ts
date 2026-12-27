import type { HomeAssistant } from "./types";

/** Degrees above and below the horizon where day turns into night. */
const DUSK = 5;

/** 0 is night, 1 is day, with dawn and dusk in between, from Home
 * Assistant's own sun. */
export function daylight(hass: HomeAssistant | undefined): number {
  const sun = hass?.states["sun.sun"];
  const height = sun?.attributes?.elevation;
  if (typeof height === "number") return Math.min(1, Math.max(0, (height + DUSK) / (DUSK * 2)));
  if (sun?.state === "above_horizon") return 1;
  if (sun?.state === "below_horizon") return 0;
  const hour = new Date().getHours();
  return hour >= 7 && hour < 18 ? 1 : 0;
}
