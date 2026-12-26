import { css, html, nothing, svg, type TemplateResult } from "lit";
import type { LightCardModel, PanelViewModel } from "./grouping.js";
import { hhmmToWindowMinutes, nightNowMinutes } from "./timeline.js";

/** Where the evening is: how much is left, and until what. */
export interface Countdown {
  /** "on" = until the lights come on, "off" = until they go off. */
  until: "on" | "off";
  minutes: number;
  /** Share of the evening still to come, 0 to 1. */
  left: number;
}

/** The light that stays on the latest: "lights off" means all of them. */
export function lastLightOff(lights: LightCardModel[]): LightCardModel | null {
  let last: LightCardModel | null = null;
  for (const light of lights) {
    if (light.scheduleEndTime === null) continue;
    if (!last || hhmmToWindowMinutes(light.scheduleEndTime) > hhmmToWindowMinutes(last.scheduleEndTime!)) last = light;
  }
  return last;
}

export function countdown(lights: LightCardModel[], nowHour: number): Countdown | null {
  const last = lastLightOff(lights);
  const starts = lights.flatMap((light) => [
    ...(light.sunsetHour !== null ? [Math.round(light.sunsetHour * 60)] : []),
    ...light.segments.map((segment) => hhmmToWindowMinutes(segment.startTime)),
  ]);
  if (!last || starts.length === 0) return null;
  const start = Math.min(...starts);
  const end = hhmmToWindowMinutes(last.scheduleEndTime!);
  const now = nightNowMinutes(last, nowHour);
  if (end <= start || now >= end) return null;
  if (now < start) return { until: "on", minutes: start - now, left: 1 };
  return { until: "off", minutes: end - now, left: (end - now) / (end - start) };
}

export function countdownText({ until, minutes }: Countdown): string {
  const whole = Math.max(1, Math.round(minutes));
  const h = Math.floor(whole / 60);
  const m = whole % 60;
  const time = [h ? `${h} hr` : "", m ? `${m} min` : ""].filter(Boolean).join(" ");
  return `Lights ${until} in ${time}`;
}

/** The ring around the clock: what's left of the evening, in tonight's
 * colors (already checked to be plain hex). */
export function renderRing(count: Countdown | null, colors: string[]): TemplateResult {
  const paint = colors.length ? colors : ["#7fe9ff"];
  const share = count?.until === "off" ? count.left * 100 : 0;
  const step = share / paint.length;
  return html`<svg class="hud-ring" viewBox="0 0 200 200" aria-hidden="true">
    <circle class="ticks" cx="100" cy="100" r="95" pathLength="360"></circle>
    <circle class="arcs" cx="100" cy="100" r="88" pathLength="360"></circle>
    <circle class="track" cx="100" cy="100" r="79"></circle>
    ${paint.map((color, i) =>
      step > 0
        ? svg`<circle class="left" cx="100" cy="100" r="79" pathLength="100" stroke=${color}
            stroke-dasharray="${Math.max(step - 0.8, 0.2)} 100" stroke-dashoffset=${-i * step}></circle>`
        : nothing,
    )}
  </svg>`;
}

const BAR_BLOCKS = 10;

/** The 8-bit version of the ring: a row of blocks that run out. */
export function renderBar(count: Countdown | null, colors: string[]): TemplateResult | typeof nothing {
  if (count?.until !== "off") return nothing;
  const paint = colors.length ? colors : ["#ffd75e"];
  const lit = Math.max(1, Math.ceil(count.left * BAR_BLOCKS));
  return html`<div class="hud-bar" aria-hidden="true">
    ${Array.from(
      { length: BAR_BLOCKS },
      (_, i) => html`<span style=${i < lit ? `background: ${paint[i % paint.length]}` : ""}></span>`,
    )}
  </div>`;
}

const MAX_ROWS = 6;

/** Each light in plain words, next to its live color. */
export function renderLightRows(
  model: PanelViewModel,
  stateOf: (light: LightCardModel) => string | undefined,
  orb: (light: LightCardModel) => unknown,
): TemplateResult {
  const word = (light: LightCardModel): string => {
    if (light.overrideSource === "force_white") return "White";
    const state = stateOf(light);
    return state === "on" ? "On" : state === "off" ? "Off" : "Not answering";
  };
  const more = model.lights.length - MAX_ROWS;
  return html`<div class="hud-box hud-lights">
    ${model.lights
      .slice(0, MAX_ROWS)
      .map(
        (light) =>
          html`<div class="hud-light">${orb(light)}<span class="name">${light.lightName}</span><b>${word(light)}</b></div>`,
      )}
    ${more > 0 ? html`<div class="hud-light more">and ${more} more</div>` : nothing}
  </div>`;
}

/** Drawn with CSS only: nothing to download, and only cheap-to-move things
 * move, so an old tablet keeps up. */
export const hudStyles = css`
  .tn.hud {
    --hud: #7fe9ff;
    --hud-soft: rgba(127, 233, 255, 0.28);
    container-type: inline-size;
    display: block;
    padding: 0;
    font-family: Bahnschrift, "DIN Alternate", "Roboto Condensed", "Segoe UI", Roboto, sans-serif;
    background: radial-gradient(ellipse at 50% 45%, #0a2233 0%, #050d16 55%, #02050a 100%);
  }

  .tn.hud.alarm {
    --hud: #ff8d8d;
    --hud-soft: rgba(255, 110, 110, 0.35);
  }

  .hud .tn-glow {
    opacity: 0.2;
  }

  /* The floor grid the house stands on. */
  .tn.hud > .hud-floor {
    position: absolute;
    left: -50%;
    right: -50%;
    bottom: 0;
    height: 75%;
    overflow: hidden;
    transform: perspective(500px) rotateX(66deg);
    transform-origin: 50% 100%;
    -webkit-mask-image: linear-gradient(transparent 5%, #000 70%);
    mask-image: linear-gradient(transparent 5%, #000 70%);
    pointer-events: none;
  }

  .hud-floor::before {
    content: "";
    position: absolute;
    inset: -64px 0 0;
    background:
      linear-gradient(var(--hud-soft) 2px, transparent 2px) 0 0 / 64px 64px,
      linear-gradient(90deg, var(--hud-soft) 2px, transparent 2px) 50% 0 / 64px 64px;
  }

  @keyframes hud-floor {
    to {
      transform: translateY(64px);
    }
  }

  /* Visor: four corners and a soft dark edge. */
  .tn.hud > .hud-visor {
    position: absolute;
    inset: 10px;
    pointer-events: none;
    --c: var(--hud);
    background:
      linear-gradient(var(--c), var(--c)) 0 0 / 46px 2px,
      linear-gradient(var(--c), var(--c)) 0 0 / 2px 46px,
      linear-gradient(var(--c), var(--c)) 100% 0 / 46px 2px,
      linear-gradient(var(--c), var(--c)) 100% 0 / 2px 46px,
      linear-gradient(var(--c), var(--c)) 0 100% / 46px 2px,
      linear-gradient(var(--c), var(--c)) 0 100% / 2px 46px,
      linear-gradient(var(--c), var(--c)) 100% 100% / 46px 2px,
      linear-gradient(var(--c), var(--c)) 100% 100% / 2px 46px;
    background-repeat: no-repeat;
    opacity: 0.75;
  }

  .hud-grid {
    display: grid;
    gap: 16px;
    box-sizing: border-box;
    min-height: inherit;
    padding: 28px;
  }

  /* Words and buttons stay in front of falling snow. */
  .hud-grid > div:not(.tn-house) > :not(.tn-white) {
    position: relative;
    z-index: 1;
  }

  .hud-time {
    position: relative;
    width: min(100%, 270px);
    aspect-ratio: 1;
    margin: 0 auto;
  }

  .hud-ring {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .hud-ring circle {
    fill: none;
    transform-origin: 100px 100px;
  }

  .hud-ring .ticks {
    stroke: var(--hud);
    stroke-width: 5;
    stroke-dasharray: 0.8 5.2;
    opacity: 0.55;
  }

  .hud-ring .arcs {
    stroke: var(--hud);
    stroke-width: 1.5;
    stroke-dasharray: 70 20 24 66;
    opacity: 0.8;
  }

  .hud-ring .track {
    stroke: var(--hud-soft);
    stroke-width: 6;
  }

  .hud-ring .left {
    stroke-width: 6;
    transform: rotate(-90deg);
    filter: drop-shadow(0 0 3px rgba(255, 255, 255, 0.35));
  }

  @keyframes hud-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .hud-clock {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    text-shadow: 0 0 18px var(--hud-soft);
  }

  .hud-clock .time {
    font-size: 62px;
    font-weight: 400;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .hud-clock .ampm,
  .hud-clock .date {
    font-size: 17px;
    color: var(--hud);
  }

  .hud-count {
    width: fit-content;
    margin: 12px auto 0;
    padding: 6px 14px;
    font-size: 19px;
    text-align: center;
    background: rgba(3, 14, 24, 0.78);
  }

  .hud-box {
    padding: 14px 16px;
    background: rgba(3, 14, 24, 0.72);
    border: 1px solid var(--hud-soft);
    clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px));
  }

  .hud-event {
    border-left: 3px solid var(--hud);
  }

  .hud .tn-event {
    margin: 0;
    text-align: left;
  }

  .hud .tn-label {
    font-size: 17px;
    color: var(--hud);
  }

  .hud .tn-title {
    font-size: clamp(28px, 3.4vw, 44px);
    overflow-wrap: anywhere;
  }

  .hud .tn-colors {
    justify-content: flex-start;
  }

  .hud .tn-colors span {
    border-radius: 0;
    transform: skewX(-20deg);
  }

  .hud .tn-next {
    font-size: 17px;
    line-height: 1.5;
  }

  .hud-light {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 5px 0;
    font-size: 17px;
  }

  .hud-light .orb {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 0;
  }

  .hud-light .name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .hud-light b {
    font-weight: 600;
    color: var(--hud);
  }

  .hud .tn-house {
    position: relative;
    min-width: 0;
    overflow: hidden;
    --hv-display-radius: 0;
  }

  .hud-scan {
    position: absolute;
    inset: 0;
    display: none;
    pointer-events: none;
  }

  .hud-scan::before {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 90px;
    background: linear-gradient(transparent, var(--hud-soft));
    border-bottom: 1px solid var(--hud);
    opacity: 0.35;
  }

  @keyframes hud-scan {
    from {
      transform: translateY(-15%);
    }
    55%,
    to {
      transform: translateY(105%);
    }
  }

  .hud .tn-white {
    margin: 0;
  }

  .hud .tn-white button {
    flex: 1;
    border-radius: 0;
    clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px));
  }

  /* Wide enough for a wall tablet: the house fills the middle, behind. */
  @container (min-width: 900px) {
    .hud-grid {
      grid-template-columns: 290px minmax(0, 1fr) 290px;
      grid-template-rows: auto 1fr auto;
      padding: 34px;
    }

    .hud-left,
    .hud-right,
    .hud-mid {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 16px;
      pointer-events: none;
    }

    .hud-left > *,
    .hud-right > *,
    .hud-mid > * {
      pointer-events: auto;
    }

    .hud-left {
      grid-area: 1 / 1 / 4 / 2;
      justify-content: space-between;
    }

    .hud-mid {
      grid-area: 1 / 2 / 2 / 3;
    }

    .hud-right {
      grid-area: 1 / 3 / 4 / 4;
    }

    .hud-right .tn-white {
      flex-direction: column;
      margin-top: auto;
    }

    .hud-right .tn-white button {
      flex: none;
      min-height: 76px;
    }

    .hud .tn-house {
      grid-area: 1 / 1 / 4 / 4;
      margin: 0 190px;
      --header-height: calc(var(--tn-header) + 68px);
    }
  }

  /* On a phone the order is: clock, holiday, alerts, house, lights, white. */
  @container (max-width: 899px) {
    .hud-left,
    .hud-right {
      display: contents;
    }

    .hud-dial { order: 1; }
    .hud-event { order: 2; }
    .hud-mid { order: 3; }
    .hud-grid .tn-white { order: 4; }
    .hud-grid .tn-house { order: 5; }
    .hud-lights { order: 6; }
    .hud-next { order: 7; }

    .hud-grid {
      grid-template-columns: minmax(0, 1fr);
      padding: 22px;
    }

    .hud-mid:empty {
      display: none;
    }

  }

  /* Only when movement is wanted, and not while dimmed for the night. */
  .hud.moving .hud-floor::before {
    animation: hud-floor 9s linear infinite;
  }

  .hud.moving .hud-ring .ticks {
    animation: hud-spin 180s linear infinite;
  }

  .hud.moving .hud-ring .arcs {
    animation: hud-spin 60s linear infinite reverse;
  }

  .hud.moving .hud-scan {
    display: block;
    animation: hud-scan 11s linear infinite;
  }
`;
