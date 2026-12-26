import { groupMembers, type LightCardModel } from "./grouping";
import { hhmmToWindowMinutes, nightNowMinutes } from "./timeline";
import type { HomeAssistant } from "./types";

/** Something about a light that a person should look at. */
export interface LightAlert {
  /** Stable while the problem lasts, so it can be hidden or timed. */
  id: string;
  text: string;
  /** Set when one tap fixes it: this light's Force White can be stopped. */
  stopWhite?: string;
  /** Normal for a few seconds while bulbs change, so wait before showing. */
  settle?: boolean;
}

/** Bulbs get this long to follow Force White before one counts as missed. */
export const ALERT_SETTLE_MS = 20_000;

/** True when it's day, or the light's off-time has passed. */
export function outsideHours(light: LightCardModel, nowHour: number): boolean {
  if (light.sunsetHour === null || light.scheduleEndTime === null) return false;
  const now = nightNowMinutes(light, nowHour);
  const starts = [light.sunsetHour * 60, ...light.segments.map((s) => hhmmToWindowMinutes(s.startTime))];
  return now < Math.min(...starts) || now >= hhmmToWindowMinutes(light.scheduleEndTime);
}

export function findAlerts(hass: HomeAssistant, lights: LightCardModel[], nowHour: number): LightAlert[] {
  const alerts: LightAlert[] = [];
  const stateOf = (id: string) => hass.states[id]?.state;
  const nameOf = (id: string) => {
    const name = hass.states[id]?.attributes.friendly_name;
    return typeof name === "string" && name ? name : id;
  };
  for (const light of lights) {
    const id = light.lightEntity;
    const white = light.overrideSource === "force_white";
    if (white && outsideHours(light, nowHour)) {
      alerts.push({ id: `white:${id}`, text: `Force White is still on for ${light.lightName}.`, stopWhite: id });
    }
    if (stateOf(id) === "unavailable") {
      alerts.push({ id: `gone:${id}`, text: `${light.lightName} isn't answering. Check its power and signal.` });
      continue; // its bulbs would only say the same thing again
    }
    const members = groupMembers(hass, id);
    for (const member of members.filter((m) => stateOf(m) === "unavailable")) {
      alerts.push({
        id: `gone:${member}`,
        text: `${nameOf(member)} (in ${light.lightName}) isn't answering. Check its power and signal.`,
      });
    }
    if (white) {
      for (const member of members.filter((m) => stateOf(m) === "off")) {
        alerts.push({
          id: `missed:${member}`,
          text: `${nameOf(member)} is off, but Force White is on. Press Force White again.`,
          settle: true,
        });
      }
    }
    if (light.verifyResult === "failed") {
      alerts.push({
        id: `failed:${id}`,
        text: `${light.lightName} didn't do what ChromaCal told it to. Check its power and signal.`,
      });
    }
  }
  return alerts;
}
