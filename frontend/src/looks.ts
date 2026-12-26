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
  .tn.hud.retro .tn-glow {
    display: none;
  }

  .hud-stars {
    display: none;
  }

  .retro:not(.day) > .hud-stars {
    display: block;
    position: absolute;
    top: calc(24 * var(--px));
    left: calc(24 * var(--px));
    width: calc(4 * var(--px));
    height: calc(4 * var(--px));
    color: #fff;
    background: currentColor;
    box-shadow:
      calc(90 * var(--px)) calc(60 * var(--px)), calc(210 * var(--px)) calc(24 * var(--px)), calc(340 * var(--px)) calc(110 * var(--px)), calc(420 * var(--px)) calc(40 * var(--px)), calc(520 * var(--px)) calc(84 * var(--px)), calc(610 * var(--px)) calc(20 * var(--px)), calc(700 * var(--px)) calc(130 * var(--px)), calc(790 * var(--px)) calc(52 * var(--px)), calc(880 * var(--px)) calc(96 * var(--px)),
      calc(960 * var(--px)) calc(30 * var(--px)), calc(1050 * var(--px)) calc(120 * var(--px)), calc(1130 * var(--px)) calc(64 * var(--px)), calc(1240 * var(--px)) calc(18 * var(--px)), calc(1330 * var(--px)) calc(100 * var(--px)), calc(1420 * var(--px)) calc(44 * var(--px)), calc(1560 * var(--px)) calc(90 * var(--px)), calc(1700 * var(--px)) calc(30 * var(--px)),
      calc(60 * var(--px)) calc(180 * var(--px)), calc(300 * var(--px)) calc(200 * var(--px)), calc(560 * var(--px)) calc(190 * var(--px)), calc(840 * var(--px)) calc(210 * var(--px)), calc(1100 * var(--px)) calc(200 * var(--px)), calc(1380 * var(--px)) calc(190 * var(--px)), calc(1640 * var(--px)) calc(210 * var(--px));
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
    padding: calc(14 * var(--px)) calc(16 * var(--px));
    background: #10163c;
    border: calc(4 * var(--px)) solid #fff;
    box-shadow: 0 0 0 calc(4 * var(--px)) #10163c;
    clip-path: none;
  }

  .retro .hud-time {
    container-type: normal;
    width: auto;
    aspect-ratio: auto;
  }

  .retro .hud-clock {
    position: static;
    text-shadow: none;
  }

  .retro .hud-clock .time {
    font-size: max(12px, calc(46 * var(--px)));
    font-weight: 700;
    letter-spacing: calc(-2 * var(--px));
  }

  .retro .hud-clock .ampm,
  .retro .hud-clock .date {
    font-size: max(12px, calc(16 * var(--px)));
  }

  .retro .hud-dial .hud-count {
    margin-top: calc(10 * var(--px));
    padding: 0;
    font-size: max(12px, calc(15 * var(--px)));
    background: none;
  }

  .hud-bar {
    display: none;
  }

  .retro .hud-bar {
    display: flex;
    gap: calc(4 * var(--px));
    margin-top: calc(12 * var(--px));
    padding: calc(4 * var(--px));
    border: calc(3 * var(--px)) solid #fff;
  }

  .hud-bar span {
    flex: 1;
    height: calc(14 * var(--px));
  }

  .retro .hud-light .orb {
    border-radius: 0;
    box-shadow: none;
  }

  .retro .tn-title {
    font-size: max(12px, calc(28 * var(--px)));
  }

  .retro .tn-colors span {
    width: calc(24 * var(--px));
    height: calc(24 * var(--px));
    transform: none;
  }

  .retro .tn-white button {
    font-weight: 700;
    border: calc(4 * var(--px)) solid #1a1206;
    box-shadow: 0 0 0 calc(4 * var(--px)) #ffe2b8;
    clip-path: none;
  }

  .retro .tn-white button.on {
    border-color: #ffe2b8;
    box-shadow: 0 0 0 calc(4 * var(--px)) #10163c;
    background: #10163c;
  }

  .retro .tn-white {
    padding: calc(4 * var(--px));
    gap: calc(16 * var(--px));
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

  .hud.clock .hud-grid {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(18 * var(--px));
    padding-block: calc(16 * var(--px));
    text-align: center;
  }

  .clock .hud-mid { order: 1; }
  .clock .hud-event { order: 2; }
  .clock .hud-next { order: 3; }
  .clock .tn-white { order: 4; }
  .clock .tn-emergency { order: 5; }

  .hud.clock .hud-left,
  .hud.clock .hud-right {
    display: contents;
  }

  .clock .hud-time {
    container-type: normal;
    width: auto;
    aspect-ratio: auto;
  }

  .clock .hud-clock {
    position: static;
  }

  .clock .hud-clock .time {
    font-size: max(12px, calc(120 * var(--px)));
    font-weight: 300;
    line-height: 0.95;
  }

  .clock .hud-clock .ampm,
  .clock .hud-clock .date {
    font-size: max(12px, calc(26 * var(--px)));
  }

  .clock .hud-count {
    margin-top: calc(6 * var(--px));
    background: none;
    font-size: max(12px, calc(22 * var(--px)));
  }

  .clock.wide .hud-clock .time {
    font-size: max(12px, calc(230 * var(--px)));
  }

  .clock.wide .hud-clock .ampm,
  .clock.wide .hud-clock .date {
    font-size: max(12px, calc(34 * var(--px)));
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
    width: calc(60 * var(--px));
    border-radius: calc(5 * var(--px));
    transform: none;
  }

  .hud.clock .hud-grid .tn-white {
    flex-direction: row;
    width: min(100%, calc(560 * var(--px)));
    margin: 0;
  }

  .hud.clock .hud-grid .tn-white button {
    flex: 1;
    min-height: calc(76 * var(--px));
    border-radius: calc(16 * var(--px));
    clip-path: none;
  }

  .clock .hud-mid {
    width: min(100%, calc(720 * var(--px)));
    text-align: left;
  }

  /* ── Choices that work on every look ── */
  .hud.wide.flip .hud-left {
    grid-column: 3 / 4;
  }

  .hud.wide.flip .hud-right {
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
`;
