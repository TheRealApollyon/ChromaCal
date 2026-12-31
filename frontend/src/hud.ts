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
    transform: perspective(calc(500 * var(--px))) rotateX(66deg);
    transform-origin: 50% 100%;
    -webkit-mask-image: linear-gradient(transparent 5%, #000 70%);
    mask-image: linear-gradient(transparent 5%, #000 70%);
    pointer-events: none;
  }

  .hud-floor::before {
    content: "";
    position: absolute;
    inset: calc(-64 * var(--px)) 0 0;
    background:
      linear-gradient(var(--hud-soft) calc(2 * var(--px)), transparent calc(2 * var(--px))) 0 0 / calc(64 * var(--px)) calc(64 * var(--px)),
      linear-gradient(90deg, var(--hud-soft) calc(2 * var(--px)), transparent calc(2 * var(--px))) 50% 0 / calc(64 * var(--px)) calc(64 * var(--px));
  }

  @keyframes hud-floor {
    to {
      transform: translateY(calc(64 * var(--px)));
    }
  }

  /* Visor: four corners and a soft dark edge. */
  .tn.hud > .hud-visor {
    position: absolute;
    inset: calc(10 * var(--px));
    pointer-events: none;
    --c: var(--hud);
    background:
      linear-gradient(var(--c), var(--c)) 0 0 / calc(46 * var(--px)) calc(2 * var(--px)),
      linear-gradient(var(--c), var(--c)) 0 0 / calc(2 * var(--px)) calc(46 * var(--px)),
      linear-gradient(var(--c), var(--c)) 100% 0 / calc(46 * var(--px)) calc(2 * var(--px)),
      linear-gradient(var(--c), var(--c)) 100% 0 / calc(2 * var(--px)) calc(46 * var(--px)),
      linear-gradient(var(--c), var(--c)) 0 100% / calc(46 * var(--px)) calc(2 * var(--px)),
      linear-gradient(var(--c), var(--c)) 0 100% / calc(2 * var(--px)) calc(46 * var(--px)),
      linear-gradient(var(--c), var(--c)) 100% 100% / calc(46 * var(--px)) calc(2 * var(--px)),
      linear-gradient(var(--c), var(--c)) 100% 100% / calc(2 * var(--px)) calc(46 * var(--px));
    background-repeat: no-repeat;
    opacity: 0.75;
  }

  .hud-grid {
    display: grid;
    gap: calc(16 * var(--px));
    box-sizing: border-box;
    min-height: inherit;
    padding: calc(26 * var(--px));
  }

  /* Words and buttons stay in front of falling snow. */
  .hud-grid > div:not(.tn-house) > :not(.tn-white) {
    position: relative;
    z-index: 1;
  }

  .hud-time {
    position: relative;
    container-type: inline-size;
    width: min(100%, calc(240 * var(--px)));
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
    filter: drop-shadow(0 0 calc(3 * var(--px)) rgba(255, 255, 255, 0.35));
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
    text-shadow: 0 0 calc(18 * var(--px)) var(--hud-soft);
  }

  .hud-clock .time {
    font-size: 23cqw;
    font-weight: 400;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .hud-clock .ampm,
  .hud-clock .date {
    font-size: max(12px, 7cqw);
    color: var(--hud);
  }

  .hud-count {
    text-wrap: balance;
    width: fit-content;
    margin: calc(12 * var(--px)) auto 0;
    padding: calc(6 * var(--px)) calc(14 * var(--px));
    font-size: max(12px, calc(19 * var(--px)));
    text-align: center;
    background: rgba(3, 14, 24, 0.78);
  }

  .hud-box {
    padding: calc(14 * var(--px)) calc(16 * var(--px));
    background: rgba(3, 14, 24, 0.72);
    border: calc(1 * var(--px)) solid var(--hud-soft);
    clip-path: polygon(0 0, calc(100% - calc(16 * var(--px))) 0, 100% calc(16 * var(--px)), 100% 100%, calc(16 * var(--px)) 100%, 0 calc(100% - calc(16 * var(--px))));
  }

  .hud-event {
    border-left: calc(3 * var(--px)) solid var(--hud);
  }

  .hud .tn-event {
    margin: 0;
    text-align: left;
  }

  .hud .tn-label {
    font-size: max(12px, calc(17 * var(--px)));
    color: var(--hud);
  }

  .hud .tn-title {
    font-size: max(12px, calc(34 * var(--px)));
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
    font-size: max(12px, calc(17 * var(--px)));
    line-height: 1.5;
  }

  .hud-light {
    display: flex;
    align-items: center;
    gap: calc(10 * var(--px));
    padding: calc(5 * var(--px)) 0;
    font-size: max(12px, calc(17 * var(--px)));
  }

  .hud-light .orb {
    flex: none;
    width: calc(20 * var(--px));
    height: calc(20 * var(--px));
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
    z-index: 0;
    min-width: 0;
    overflow: hidden;
    --hv-display-radius: 0;
  }

  /* No house yet: the lights themselves take the space they need. */
  .hud.hud .tn-house:has(.tn-orbs) {
    display: grid;
    align-items: center;
    height: auto;
  }

  .hud .tn-house chromacal-house-view {
    position: absolute;
    inset: 0;
    height: 100%;
  }

  /* A picture keeps its own shape, in the middle. */
  .hud .tn-house.flat chromacal-house-view {
    inset: 50% 0 auto;
    height: auto;
    transform: translateY(-50%);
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
    height: calc(90 * var(--px));
    background: linear-gradient(transparent, var(--hud-soft));
    border-bottom: calc(1 * var(--px)) solid var(--hud);
    opacity: 0.2;
    mask-image: linear-gradient(90deg, transparent, #000 25%, #000 75%, transparent);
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
    min-height: calc(64 * var(--px));
    font-size: max(12px, calc(20 * var(--px)));
    flex: 1;
    border-radius: 0;
    clip-path: polygon(0 0, calc(100% - calc(16 * var(--px))) 0, 100% calc(16 * var(--px)), 100% 100%, calc(16 * var(--px)) 100%, 0 calc(100% - calc(16 * var(--px))));
  }

  /* A landscape screen: the house fills it, with everything else around it. */
  .hud.wide .hud-grid {
    grid-template-columns: calc(250 * var(--px)) minmax(0, 1fr) calc(250 * var(--px));
    grid-template-rows: auto 1fr auto;
    min-height: var(--fit, 0px);
  }

  .hud.wide .hud-left,
  .hud.wide .hud-right,
  .hud.wide .hud-mid {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: calc(14 * var(--px));
    pointer-events: none;
  }

  .hud.wide .hud-left > *,
  .hud.wide .hud-right > *,
  .hud.wide .hud-mid > * {
    pointer-events: auto;
  }

  .hud.wide .hud-left {
    grid-area: 1 / 1 / 4 / 2;
  }

  .hud.wide .hud-lights {
    margin-top: auto;
  }

  .hud.wide .hud-mid {
    grid-area: 1 / 2 / 2 / 3;
  }

  .hud.wide .hud-right {
    grid-area: 1 / 3 / 4 / 4;
  }

  .hud.wide .hud-right .tn-white {
    flex-direction: column;
    margin-top: auto;
  }

  .hud.wide .hud-right .tn-white button {
    flex: none;
    min-height: calc(76 * var(--px));
  }

  .hud.wide .tn-house {
    grid-area: 1 / 1 / 4 / 4;
    margin: 0 calc(165 * var(--px));
  }

  /* A phone, a narrow column or a tablet stood upright: clock and holiday
   * side by side, then the house as big as it fits. */
  .hud:not(.wide) .hud-left,
  .hud:not(.wide) .hud-right {
    display: contents;
  }

  .hud:not(.wide) .hud-grid {
    grid-template-columns: minmax(0, 6fr) minmax(0, 7fr);
    align-content: start;
    gap: calc(12 * var(--px));
    padding: calc(20 * var(--px));
  }

  .hud:not(.wide) .hud-grid > *,
  .hud:not(.wide) .hud-grid > div > * {
    grid-column: 1 / -1;
  }

  .hud:not(.wide) .hud-grid .hud-dial {
    grid-area: 1 / 1 / 2 / 2;
    align-self: center;
  }

  .hud:not(.wide) .hud-grid .hud-event {
    grid-area: 1 / 2 / 2 / 3;
    align-self: center;
  }

  .hud:not(.wide) .hud-mid { order: 1; }
  .hud:not(.wide) .tn-house { order: 2; }
  .hud:not(.wide) .tn-white { order: 3; }
  .hud:not(.wide) .hud-lights { order: 4; }
  .hud:not(.wide) .hud-next { order: 5; }
  .hud:not(.wide) .tn-emergency { order: 6; }

  .hud:not(.wide) .tn-house {
    height: var(--house);
    margin: 0 calc(-14 * var(--px));
  }

  .hud:not(.wide) .hud-count {
    font-size: max(12px, calc(14 * var(--px)));
    padding: calc(4 * var(--px)) calc(6 * var(--px));
  }

  .hud:not(.wide) .tn-title {
    font-size: max(12px, calc(26 * var(--px)));
  }

  .hud:not(.wide) .hud-mid:empty {
    display: none;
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
