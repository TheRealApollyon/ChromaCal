import { css } from "lit";

/** The other looks, as changes on top of the Sci-Fi HUD's stage (hud.ts):
 * same parts in the same places, so a new look can't lose Force White. */
export const lookStyles = css`
  /* ── Retro 8-bit ── */
  .tn.hud.retro {
    --hud: #ffd75e;
    --hud-soft: rgba(255, 255, 255, 0.28);
    font-family: ui-monospace, "Cascadia Mono", Menlo, Consolas, "Roboto Mono", monospace;
    font-weight: 700;
    background: linear-gradient(#0b1030 0 28%, #141c4a 28% 48%, #22306b 48% 64%, #34478a 64% 74%, #1c4a34 74% 78%, #153a29 78%);
  }

  .tn.hud.retro.day {
    background: linear-gradient(#3f7fd0 0 28%, #5a98e0 28% 48%, #7db4ee 48% 64%, #a5cdf6 64% 74%, #3f8f52 74% 78%, #337a45 78%);
  }

  .retro .hud-floor,
  .retro .hud-visor,
  .retro .hud-ring,
  .retro .hud-scan,
  .tn.hud.retro .tn-glow {
    display: none;
  }

  .hud-stars {
    display: none;
  }

  .retro:not(.day) > .hud-stars {
    display: block;
    position: absolute;
    top: 24px;
    left: 24px;
    width: 4px;
    height: 4px;
    color: #fff;
    background: currentColor;
    box-shadow:
      90px 60px, 210px 24px, 340px 110px, 420px 40px, 520px 84px, 610px 20px, 700px 130px, 790px 52px, 880px 96px,
      960px 30px, 1050px 120px, 1130px 64px, 1240px 18px, 1330px 100px, 1420px 44px, 1560px 90px, 1700px 30px,
      60px 180px, 300px 200px, 560px 190px, 840px 210px, 1100px 200px, 1380px 190px, 1640px 210px;
  }

  .retro.moving > .hud-stars {
    animation: retro-blink 3s steps(2) infinite;
  }

  @keyframes retro-blink {
    50% {
      opacity: 0.45;
    }
  }

  .retro .hud-box,
  .retro .hud-dial {
    padding: 14px 16px;
    background: #10163c;
    border: 4px solid #fff;
    box-shadow: 0 0 0 4px #10163c;
    clip-path: none;
  }

  .retro .hud-time {
    width: auto;
    aspect-ratio: auto;
  }

  .retro .hud-clock {
    position: static;
    text-shadow: none;
  }

  .retro .hud-clock .time {
    font-size: 54px;
    font-weight: 700;
    letter-spacing: -2px;
  }

  .retro .hud-count {
    margin-top: 10px;
    padding: 0;
    font-size: 16px;
    background: none;
  }

  .hud-bar {
    display: none;
  }

  .retro .hud-bar {
    display: flex;
    gap: 4px;
    margin-top: 12px;
    padding: 4px;
    border: 3px solid #fff;
  }

  .hud-bar span {
    flex: 1;
    height: 14px;
  }

  .retro .hud-light .orb {
    border-radius: 0;
    box-shadow: none;
  }

  .retro .tn-title {
    font-size: clamp(24px, 2.6vw, 34px);
  }

  .retro .tn-colors span {
    width: 24px;
    height: 24px;
    transform: none;
  }

  .retro .tn-white button {
    font-weight: 700;
    border: 4px solid #1a1206;
    box-shadow: 0 0 0 4px #ffe2b8;
    clip-path: none;
  }

  .retro .tn-white button.on {
    border-color: #ffe2b8;
    box-shadow: 0 0 0 4px #10163c;
    background: #10163c;
  }

  .retro .tn-white {
    padding: 4px;
    gap: 16px;
  }

  /* ── Big clock ── */
  .tn.hud.clock {
    --hud: #ffd9a8;
    font-family: inherit;
    background: #05070d;
  }

  .clock .hud-floor,
  .clock .hud-visor,
  .clock .hud-ring {
    display: none;
  }

  .clock .hud-grid {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: clamp(8px, 2.6vh, 28px);
    padding-block: 16px;
    text-align: center;
  }

  .clock .hud-left,
  .clock .hud-right {
    display: contents;
  }

  .clock .hud-time {
    width: auto;
    aspect-ratio: auto;
  }

  .clock .hud-clock {
    position: static;
  }

  .clock .hud-clock .time {
    font-size: clamp(72px, min(25cqw, 30vh), 330px);
    font-weight: 300;
    line-height: 0.95;
  }

  .clock .hud-clock .ampm,
  .clock .hud-clock .date {
    font-size: clamp(18px, min(3.2cqw, 4vh), 38px);
  }

  .clock .hud-count {
    margin-top: 6px;
    background: none;
    font-size: clamp(17px, min(2.4cqw, 3.4vh), 28px);
  }

  .clock .hud-box {
    padding: 0;
    background: none;
    border: 0;
    clip-path: none;
  }

  .clock .tn-event {
    text-align: center;
  }

  .clock .tn-colors {
    justify-content: center;
  }

  .clock .tn-colors span {
    width: 60px;
    border-radius: 5px;
    transform: none;
  }

  .clock .hud-grid .tn-white {
    flex-direction: row;
    width: min(100%, 560px);
    margin: 0;
  }

  .clock .tn-white button {
    flex: 1;
    min-height: 76px;
    border-radius: 16px;
    clip-path: none;
  }

  .clock .hud-mid {
    width: min(100%, 720px);
    text-align: left;
  }

  /* ── Choices that work on every look ── */
  .hud.flip .hud-left {
    grid-column: 3 / 4;
  }

  .hud.flip .hud-right {
    grid-column: 1 / 2;
  }

  .tn.flip .tn-top,
  .tn.flip .tn-bottom {
    flex-direction: row-reverse;
  }

  .tn.flip:not(.hud) .tn-event {
    margin: 0 auto 0 0;
    text-align: left;
  }

  .tn.flip:not(.hud) .tn-colors {
    justify-content: flex-start;
  }

  .tn.flip:not(.hud) .tn-white {
    margin: 0 auto 0 0;
  }

  .tn.big:not(.hud) .tn-top,
  .tn.big:not(.hud) .tn-bottom,
  .hud.big .hud-dial,
  .hud.big .hud-box,
  .hud.big .tn-white {
    zoom: 1.2;
  }

  @container (min-width: 900px) {
    .hud.big .hud-grid {
      grid-template-columns: 340px minmax(0, 1fr) 340px;
    }
  }
`;
