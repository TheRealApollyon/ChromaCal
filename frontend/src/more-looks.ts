import { css } from "lit";
import type { Look } from "./tonight-options.js";

/** How each look but Classic sets up the shared stage (hud.ts). */
export interface LookKit {
  house: "hologram" | "pixel" | "clear" | "toon";
  /** The outline's color, unless an accent is picked. The ink, for toon. */
  tint?: string;
  /** The walls' own color: with it the house is a solid drawing. With toon,
   * it's drawn in grays. */
  paper?: string;
  /** Any of: kit (plain boxes to dress up), plain (a clock without the ring),
   * bare (no floor or visor), light (dark words on a light screen). */
  parts: string;
}

export const LOOK_KITS: Record<Exclude<Look, "classic">, LookKit> = {
  hud: { house: "hologram", parts: "" },
  retro: { house: "pixel", parts: "" },
  clock: { house: "clear", parts: "" },
  holiday: { house: "clear", parts: "kit plain bare" },
  globe: { house: "clear", parts: "kit plain" },
  glass: { house: "clear", parts: "kit plain bare" },
  liquid: { house: "clear", parts: "kit plain bare" },
  starship: { house: "hologram", tint: "#ffb27a", parts: "kit plain" },
  visor: { house: "hologram", tint: "#9ad8ff", parts: "kit" },
  synthwave: { house: "hologram", tint: "#ff7ad9", parts: "kit plain" },
  terminal: { house: "hologram", tint: "#5dff8b", paper: "#031207", parts: "kit plain bare" },
  desktop: { house: "clear", parts: "kit plain bare light" },
  blueprint: { house: "hologram", tint: "#e8f2ff", paper: "#15438a", parts: "kit" },
  wood: { house: "clear", parts: "kit plain bare" },
  anime: { house: "toon", tint: "#3b2f4a", parts: "kit plain bare light" },
  twilight: { house: "toon", tint: "#1d1440", parts: "kit plain bare" },
  manga: { house: "toon", tint: "#111111", paper: "#ffffff", parts: "kit plain bare light" },
  backyard: { house: "toon", tint: "#4a3b5c", parts: "kit plain bare light" },
  oldtime: { house: "toon", tint: "#14120f", paper: "#ffffff", parts: "kit plain bare" },
  island: { house: "toon", tint: "#173a4a", parts: "kit plain bare" },
  robot: { house: "toon", tint: "#141b26", parts: "kit plain bare light" },
  heroes: { house: "toon", tint: "#0f1018", parts: "kit plain bare" },
  eink: { house: "hologram", tint: "#1b1b1b", paper: "#d2cfc3", parts: "kit plain bare light" },
};

export const moreLookStyles = css`
  /* ── Shared starting point ── */
  .bare > .hud-floor,
  .bare > .hud-visor,
  .plain .hud-ring {
    display: none !important;
  }

  .tn.hud.kit > .tn-glow {
    opacity: 0.12;
  }

  .kit .hud-box,
  .kit .tn-white button {
    clip-path: none;
  }

  .plain .hud-time {
    container-type: normal;
    width: auto;
    aspect-ratio: auto;
  }

  .plain .hud-clock {
    position: static;
    text-shadow: none;
  }

  .plain .hud-clock .time {
    font-size: max(12px, calc(58 * var(--px)));
  }

  .plain .hud-clock .ampm,
  .plain .hud-clock .date {
    font-size: max(12px, calc(18 * var(--px)));
  }

  .plain .hud-dial .hud-count {
    margin-top: calc(6 * var(--px));
    padding: 0;
    font-size: max(12px, calc(16 * var(--px)));
    background: none;
  }

  .kit .tn-title {
    font-size: max(12px, calc(30 * var(--px)));
  }

  .hud.kit:not(.wide) .tn-title {
    font-size: max(12px, calc(21 * var(--px)));
    overflow-wrap: break-word;
  }

  .kit .tn-colors span {
    border-radius: calc(5 * var(--px));
    transform: none;
  }

  .tn.hud.light,
  .tn.hud.light .tn-next {
    color: #111;
  }

  .light .tn-colors span {
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45);
  }

  .tn.hud.kit.kit.alarm {
    --hud: #ff8d8d;
  }

  .tn.hud.kit.kit.light.alarm {
    --hud: #a80018;
  }

  /* ── Holidays and seasons ── */
  .tn.hud.holiday {
    --hud: #ffe6a6;
    --hud-soft: rgba(255, 255, 255, 0.35);
    font-family: inherit;
  }

  .holiday > .tn-glow {
    display: none;
  }

  .holiday .hud-dial,
  .holiday .hud-box {
    padding: calc(14 * var(--px)) calc(16 * var(--px));
    background: rgba(12, 12, 30, 0.78);
    border: 2px solid rgba(255, 255, 255, 0.5);
    border-radius: calc(18 * var(--px));
  }

  .holiday .tn-white button,
  .globe .tn-white button {
    border-radius: calc(16 * var(--px));
  }

  /* ── Snow globe ── */
  .tn.hud.globe {
    --hud: #ffdf9e;
    --hud-soft: rgba(255, 223, 158, 0.3);
    font-family: Georgia, "Noto Serif", serif;
    background:
      radial-gradient(circle at 12% 30%, rgba(255, 196, 110, 0.35) 0 calc(28 * var(--px)), transparent calc(60 * var(--px))),
      radial-gradient(circle at 88% 58%, rgba(255, 120, 120, 0.28) 0 calc(34 * var(--px)), transparent calc(70 * var(--px))),
      radial-gradient(circle at 24% 72%, rgba(120, 200, 140, 0.25) 0 calc(24 * var(--px)), transparent calc(56 * var(--px))),
      radial-gradient(circle at 80% 18%, rgba(255, 220, 140, 0.3) 0 calc(20 * var(--px)), transparent calc(50 * var(--px))),
      linear-gradient(#231629, #3a2230 70%, #2a170f 70%, #1c0e08);
  }

  .globe > .hud-visor {
    display: none;
  }

  .globe .hud-dial,
  .globe .hud-box {
    padding: calc(14 * var(--px)) calc(16 * var(--px));
    background: rgba(24, 12, 20, 0.72);
    border: 1px solid var(--hud-soft);
    border-radius: calc(14 * var(--px));
  }

  .tn.hud.globe .tn-house {
    border-radius: 50%;
    background: radial-gradient(circle at 50% 30%, #35548f, #14234d 62%, #dfe9f6 62.5%, #b3c6e0);
    box-shadow:
      0 0 0 calc(5 * var(--px)) rgba(255, 255, 255, 0.35),
      0 0 calc(70 * var(--px)) rgba(150, 190, 255, 0.35),
      inset 0 0 calc(60 * var(--px)) rgba(210, 230, 255, 0.45);
  }

  .globe .tn-house::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background:
      radial-gradient(ellipse at 27% 17%, rgba(255, 255, 255, 0.32), transparent 15%),
      radial-gradient(circle, transparent 63%, rgba(220, 235, 255, 0.3) 71%);
    pointer-events: none;
  }

  .hud.globe .tn-house.flat chromacal-house-view {
    transform: translateY(-50%) scale(1.3);
  }

  .hud.globe.wide .tn-house {
    align-self: start;
    justify-self: center;
    width: min(calc(var(--fit, calc(700 * var(--px))) - calc(150 * var(--px))), calc(100% - calc(540 * var(--px))));
    aspect-ratio: 1;
    margin: 0;
  }

  .hud.globe:not(.wide) .tn-house {
    justify-self: center;
    width: var(--house);
    max-width: 100%;
    margin: 0;
  }

  /* The stand it sits on. */
  .tn.hud.globe > .hud-floor {
    left: calc(50% - calc(190 * var(--px)));
    right: auto;
    bottom: calc(22 * var(--px));
    width: calc(380 * var(--px));
    height: calc(108 * var(--px));
    transform: none;
    mask-image: none;
    background: linear-gradient(90deg, #3d1e0e, #8a4b22 30%, #a9622f 50%, #7a401c 72%, #351a0c);
    clip-path: polygon(12% 0, 88% 0, 94% 60%, 100% 66%, 100% 100%, 0 100%, 0 66%, 6% 60%);
  }

  .globe > .hud-floor::before {
    display: none;
  }

  .hud.globe:not(.wide) > .hud-floor {
    display: none;
  }

  /* ── Frosted glass ── */
  .tn.hud.glass {
    --hud: #ffffff;
    --hud-soft: rgba(255, 255, 255, 0.35);
    font-family: system-ui, "Segoe UI", Roboto, sans-serif;
    background:
      radial-gradient(circle at 15% 20%, #5b6ee0, transparent 45%),
      radial-gradient(circle at 85% 25%, #b05bb8, transparent 45%),
      radial-gradient(circle at 60% 90%, #1f8f9c, transparent 50%),
      #1c2250;
  }

  .tn.hud.glass > .tn-glow {
    opacity: 0.45;
  }

  .glass .hud-dial,
  .glass .hud-box {
    padding: calc(18 * var(--px)) calc(20 * var(--px));
    /* Dark enough to read even where blur isn't supported. */
    background: linear-gradient(140deg, rgba(40, 46, 96, 0.55), rgba(20, 24, 60, 0.5));
    backdrop-filter: blur(calc(18 * var(--px))) saturate(1.3);
    border: 1px solid rgba(255, 255, 255, 0.32);
    border-radius: calc(24 * var(--px));
    box-shadow: 0 calc(10 * var(--px)) calc(30 * var(--px)) rgba(6, 8, 30, 0.3);
  }

  .glass .hud-clock .time {
    font-weight: 300;
  }

  .glass .tn-white button,
  .glass .tn-emergency {
    border-radius: calc(24 * var(--px));
  }

  /* ── Liquid glass ── */
  .tn.hud.liquid {
    --hud: #ffffff;
    --hud-soft: rgba(255, 255, 255, 0.4);
    font-family: system-ui, "Segoe UI", Roboto, sans-serif;
    background: linear-gradient(160deg, #0b1230, #1b2a5c 45%, #0e4a5c);
  }

  /* Tonight's own colors flow behind the glass. */
  .tn.hud.liquid > .tn-glow {
    opacity: 0.75;
    filter: blur(calc(24 * var(--px))) saturate(1.3);
  }

  .liquid .hud-dial,
  .liquid .hud-box,
  .liquid .tn-emergency,
  .liquid .tn-white button {
    border: 0;
    border-radius: calc(34 * var(--px));
    /* Light catching the rim, brightest at the top left, and the far edge
     * glowing back. */
    box-shadow:
      inset 1.5px 1.5px 1px rgba(255, 255, 255, 0.75),
      inset -1px -1px 1px rgba(255, 255, 255, 0.4),
      inset 0 0 calc(16 * var(--px)) rgba(255, 255, 255, 0.16),
      0 calc(12 * var(--px)) calc(28 * var(--px)) rgba(2, 6, 24, 0.35);
  }

  .liquid .hud-dial,
  .liquid .hud-box {
    padding: calc(18 * var(--px)) calc(24 * var(--px));
    background:
      radial-gradient(120% 70% at 20% 0%, rgba(255, 255, 255, 0.24), transparent 60%),
      rgba(10, 16, 44, 0.46);
    backdrop-filter: blur(calc(5 * var(--px))) saturate(1.8) brightness(0.7);
    text-shadow: 0 1px calc(4 * var(--px)) rgba(2, 6, 24, 0.75);
  }

  .liquid .hud-next .tn-next {
    color: #fff;
  }

  .liquid .hud-clock .time {
    font-weight: 200;
  }

  .liquid .tn-white button {
    background:
      linear-gradient(rgba(255, 255, 255, 0.55), transparent 50%),
      #ffdcae;
  }

  .liquid .tn-emergency:not(.on):not(.armed) {
    background: rgba(70, 8, 22, 0.6);
    color: #ffd9d9;
  }

  /* ── Anime and cartoon looks (their backdrops are in art.ts) ── */
  .tn.hud.kit > .tn-glow:has(+ .art) {
    display: none;
  }

  .anime .hud-dial,
  .anime .hud-box {
    padding: calc(16 * var(--px)) calc(18 * var(--px));
    background: rgba(255, 250, 234, 0.94);
    border: 2px solid #b99b6b;
    border-radius: calc(18 * var(--px));
    box-shadow: 0 calc(5 * var(--px)) 0 rgba(94, 70, 38, 0.35);
  }

  .tn.hud.anime {
    --hud: #2f6b3a;
    --hud-soft: rgba(47, 107, 58, 0.35);
    font-family: "Baloo 2", "Nunito", "Trebuchet MS", system-ui, sans-serif;
    background: #6cb9ea;
  }

  .tn.hud.twilight {
    --hud: #ffd9b0;
    --hud-soft: rgba(255, 217, 176, 0.4);
    font-family: system-ui, "Segoe UI", Roboto, sans-serif;
    background: #3a2a86;
  }

  .twilight .hud-dial,
  .twilight .hud-box {
    padding: calc(16 * var(--px)) calc(18 * var(--px));
    background: linear-gradient(150deg, rgba(24, 18, 72, 0.82), rgba(62, 24, 84, 0.78));
    border-left: calc(4 * var(--px)) solid #ffb27a;
    border-radius: calc(6 * var(--px)) calc(20 * var(--px)) calc(20 * var(--px)) calc(6 * var(--px));
  }

  .tn.hud.manga {
    --hud: #111;
    --hud-soft: rgba(0, 0, 0, 0.4);
    font-family: "Anime Ace", "Bangers", "Arial Black", "Roboto Black", Roboto, sans-serif;
    background: #fff;
  }

  .manga .hud-dial,
  .manga .hud-box {
    padding: calc(14 * var(--px)) calc(18 * var(--px));
    background: #fff;
    border: calc(5 * var(--px)) solid #111;
    box-shadow: 0 0 0 calc(5 * var(--px)) #fff;
  }

  .manga .tn-title {
    font-style: italic;
    text-transform: uppercase;
  }

  .manga .tn-white button,
  .manga .tn-emergency:not(.on):not(.armed) {
    border: calc(5 * var(--px)) solid #111;
    border-radius: 0;
    background: #fff;
    color: #111;
    box-shadow: calc(6 * var(--px)) calc(6 * var(--px)) 0 #111;
  }

  .tn.hud.backyard {
    --hud: #1d5f96;
    --hud-soft: rgba(29, 95, 150, 0.35);
    font-family: "Baloo 2", "Nunito", "Comic Neue", "Comic Sans MS", casual, "Segoe UI", sans-serif;
    background: #8fd6f5;
  }

  .backyard .hud-dial,
  .backyard .hud-box {
    padding: calc(16 * var(--px)) calc(20 * var(--px));
    background: #fffaf0;
    border: calc(5 * var(--px)) solid #ffb45c;
    border-radius: calc(28 * var(--px));
  }

  .backyard .hud-right .hud-event {
    border-color: #6cc4e8;
  }

  .backyard .hud-next {
    border-color: #ff9d8c;
  }

  .tn.hud.oldtime {
    --hud: #f1eee4;
    --hud-soft: rgba(241, 238, 228, 0.4);
    font-family: "Cooper Black", "Bookman Old Style", Georgia, "Noto Serif", serif;
    background: #a9a59b;
  }

  .oldtime .hud-dial,
  .oldtime .hud-box {
    padding: calc(16 * var(--px)) calc(18 * var(--px));
    background: #1a1815;
    border: calc(3 * var(--px)) double #f1eee4;
    outline: calc(4 * var(--px)) solid #1a1815;
    border-radius: calc(14 * var(--px));
  }

  .tn.hud.island {
    --hud: #ffd98a;
    --hud-soft: rgba(255, 217, 138, 0.4);
    font-family: "Baloo 2", "Nunito", "Comic Neue", "Comic Sans MS", casual, "Segoe UI", sans-serif;
    background: #1c3f7c;
  }

  .island .hud-dial,
  .island .hud-box {
    padding: calc(16 * var(--px)) calc(20 * var(--px));
    background: linear-gradient(rgba(8, 62, 82, 0.92), rgba(6, 44, 66, 0.92));
    border: calc(4 * var(--px)) solid #e2b26a;
    border-radius: calc(22 * var(--px)) calc(10 * var(--px)) calc(24 * var(--px)) calc(12 * var(--px));
  }

  .tn.hud.robot {
    --hud: #1c4f9c;
    --hud-soft: rgba(28, 79, 156, 0.4);
    font-family: Bahnschrift, "Roboto Condensed", "Arial Narrow", sans-serif;
    background: #45566e;
  }

  .robot .hud-dial,
  .robot .hud-box {
    padding: calc(14 * var(--px)) calc(18 * var(--px)) calc(16 * var(--px));
    background:
      linear-gradient(90deg, #c8322c 0 34%, #1c4f9c 34% 78%, #f2b81f 78%) top / 100% calc(7 * var(--px)) no-repeat,
      linear-gradient(160deg, #f6f8fa, #d3dae2);
    clip-path: polygon(0 0, calc(100% - calc(20 * var(--px))) 0, 100% calc(20 * var(--px)), 100% 100%, calc(20 * var(--px)) 100%, 0 calc(100% - calc(20 * var(--px))));
  }

  .tn.hud.heroes {
    --hud: #ffe27a;
    --hud-soft: rgba(255, 226, 122, 0.45);
    font-family: "Bangers", "Arial Black", "Roboto Black", Roboto, sans-serif;
    background: #12131c;
  }

  .heroes .hud-dial,
  .heroes .hud-box {
    padding: calc(14 * var(--px)) calc(20 * var(--px));
    background: rgba(14, 15, 24, 0.92);
    border: calc(3 * var(--px)) solid #fff;
    border-radius: calc(8 * var(--px));
    transform: skewX(-4deg);
  }

  .heroes .tn-title {
    font-style: italic;
    text-transform: uppercase;
  }

  .manga .tn-title,
  .heroes .tn-title,
  .oldtime .tn-title {
    font-size: max(12px, calc(24 * var(--px)));
  }

  .hud.manga:not(.wide) .tn-title,
  .hud.heroes:not(.wide) .tn-title {
    font-size: max(12px, calc(17 * var(--px)));
  }

  .anime .tn-orbs,
  .backyard .tn-orbs,
  .robot .tn-orbs {
    color: #fff;
    text-shadow: 0 1px calc(4 * var(--px)) #000, 0 0 calc(8 * var(--px)) #000;
  }

  .anime .tn-white button,
  .twilight .tn-white button,
  .backyard .tn-white button,
  .island .tn-white button {
    border-radius: calc(24 * var(--px));
  }

  .anime .tn-emergency:not(.on):not(.armed),
  .twilight .tn-emergency:not(.on):not(.armed),
  .island .tn-emergency:not(.on):not(.armed),
  .oldtime .tn-emergency:not(.on):not(.armed),
  .heroes .tn-emergency:not(.on):not(.armed),
  .backyard .tn-emergency:not(.on):not(.armed),
  .robot .tn-emergency:not(.on):not(.armed) {
    background: #5c1420;
    color: #ffe1e1;
  }

  .oldtime .tn-white button,
  .heroes .tn-white button,
  .robot .tn-white button {
    border: calc(3 * var(--px)) solid #111;
    border-radius: calc(10 * var(--px));
  }

  /* ── Starship panel ── */
  .tn.hud.starship {
    --hud: #ffb27a;
    --hud-soft: rgba(255, 178, 122, 0.35);
    font-family: "Bahnschrift Condensed", Bahnschrift, "Roboto Condensed", "Arial Narrow", sans-serif;
    font-stretch: condensed;
    text-transform: uppercase;
    letter-spacing: calc(0.4 * var(--px));
    background: #000;
  }

  .starship > .hud-floor {
    display: none;
  }

  .tn.hud.starship > .hud-visor {
    background: none;
    border: solid #7a8ff0;
    border-color: #ff9a5c transparent #7a8ff0 #c78bea;
    border-width: calc(16 * var(--px)) 0 calc(16 * var(--px)) calc(24 * var(--px));
    border-radius: calc(44 * var(--px)) 0 0 calc(44 * var(--px));
    opacity: 1;
  }

  .starship > .hud-visor::before,
  .starship > .hud-visor::after {
    content: "";
    position: absolute;
    background: #000;
  }

  .starship > .hud-visor::before {
    left: calc(-24 * var(--px));
    top: 34%;
    width: calc(24 * var(--px));
    height: 24%;
    background: linear-gradient(#000 calc(6 * var(--px)), #5fc4c0 calc(6 * var(--px)) calc(100% - calc(6 * var(--px))), #000 calc(100% - calc(6 * var(--px))));
  }

  .starship > .hud-visor::after {
    top: calc(-16 * var(--px));
    left: 62%;
    width: 22%;
    height: calc(16 * var(--px));
    background: linear-gradient(90deg, #000 calc(6 * var(--px)), #f0d264 calc(6 * var(--px)) calc(100% - calc(6 * var(--px))), #000 calc(100% - calc(6 * var(--px))));
  }

  .hud.starship .hud-grid {
    padding: calc(40 * var(--px)) calc(26 * var(--px)) calc(40 * var(--px)) calc(50 * var(--px));
  }

  .starship .hud-dial,
  .starship .hud-box {
    padding: calc(12 * var(--px)) calc(16 * var(--px));
    background: rgba(0, 0, 0, 0.8);
    border: 0;
    border-left: calc(16 * var(--px)) solid #7a8ff0;
    border-radius: calc(20 * var(--px)) 0 0 calc(20 * var(--px));
  }

  .starship .hud-event {
    border-color: #ff9a5c;
  }

  .starship .hud-next {
    border-color: #c78bea;
  }

  .starship .hud-lights {
    border-color: #5fc4c0;
  }

  .starship .hud-clock,
  .starship .hud-count {
    align-items: flex-start;
    margin-left: 0;
    text-align: left;
  }

  .starship .tn-white button,
  .starship .tn-emergency {
    border-radius: calc(40 * var(--px));
    text-transform: inherit;
  }

  .starship .hud-bar,
  .terminal .hud-bar,
  .desktop .hud-bar {
    display: flex;
    gap: calc(4 * var(--px));
    margin-top: calc(10 * var(--px));
  }

  /* ── Armor visor ── */
  .tn.hud.visor {
    --hud: #9ad8ff;
    --hud-soft: rgba(154, 216, 255, 0.3);
    background:
      radial-gradient(ellipse at 50% 50%, transparent 58%, rgba(214, 150, 40, 0.4) 86%, rgba(80, 48, 8, 0.85) 100%),
      linear-gradient(#10212b, #0c171c 60%, #101a14);
  }

  .visor > .hud-floor {
    display: none;
  }

  .tn.hud.visor > .hud-visor {
    inset: 0;
    background: none;
    border: calc(14 * var(--px)) solid #15130f;
    border-radius: calc(90 * var(--px)) / calc(70 * var(--px));
    box-shadow:
      0 0 0 calc(80 * var(--px)) #15130f,
      inset 0 0 0 2px rgba(255, 196, 90, 0.7),
      inset 0 0 calc(60 * var(--px)) rgba(255, 180, 60, 0.28);
    opacity: 1;
  }

  /* A heading strip along the top. */
  .visor > .hud-stars {
    display: block;
    position: absolute;
    top: calc(24 * var(--px));
    left: 50%;
    width: min(calc(420 * var(--px)), 50%);
    height: calc(14 * var(--px));
    color: var(--hud);
    background: repeating-linear-gradient(90deg, currentColor 0 2px, transparent 2px calc(21 * var(--px)));
    border-bottom: 2px solid currentColor;
    mask-image: linear-gradient(90deg, transparent, #000 30%, #000 70%, transparent);
    opacity: 0.8;
    transform: translateX(-50%);
  }

  .hud.visor .hud-grid {
    padding: calc(42 * var(--px)) calc(46 * var(--px));
  }

  .visor .hud-box {
    background: linear-gradient(90deg, rgba(20, 60, 84, 0.72), rgba(12, 30, 42, 0.6));
    border: 0;
    border-bottom: 2px solid var(--hud);
    border-radius: calc(4 * var(--px));
  }

  .hud.visor.wide .hud-left > .hud-box {
    transform: perspective(calc(900 * var(--px))) rotateY(9deg);
    transform-origin: 0 50%;
  }

  .hud.visor.wide .hud-right > .hud-box {
    transform: perspective(calc(900 * var(--px))) rotateY(-9deg);
    transform-origin: 100% 50%;
  }

  .visor .tn-white button {
    border-radius: calc(6 * var(--px));
  }

  /* ── Neon synthwave ── */
  .tn.hud.synthwave {
    --hud: #6df3ff;
    --hud-soft: rgba(255, 80, 214, 0.75);
    background: linear-gradient(#0d0524, #35105c 38%, #a02a86 60%, #ff7a5c 66%, #14052b 66.4%, #0b0218);
  }

  .synthwave > .hud-visor {
    display: none;
  }

  .tn.hud.synthwave > .hud-floor {
    height: 34%;
    transform: perspective(calc(300 * var(--px))) rotateX(58deg);
    mask-image: none;
  }

  /* The striped sun going down behind the house. */
  .synthwave > .hud-stars {
    display: block;
    position: absolute;
    left: 50%;
    bottom: 34%;
    width: calc(420 * var(--px));
    height: calc(330 * var(--px));
    max-width: 90%;
    background: linear-gradient(#ffe66b, #ff9a4f 40%, #ff3f94);
    border-radius: calc(210 * var(--px)) calc(210 * var(--px)) 0 0;
    transform: translateX(-50%);
    mask-image: linear-gradient(#000 45%, transparent 45% 48%, #000 48% 58%, transparent 58% 62%, #000 62% 71%, transparent 71% 76%, #000 76% 84%, transparent 84% 91%, #000 91%);
  }

  .synthwave .hud-dial,
  .synthwave .hud-box {
    padding: calc(14 * var(--px)) calc(16 * var(--px));
    background: rgba(16, 4, 40, 0.82);
    border: 2px solid #ff4fd0;
    border-radius: calc(10 * var(--px));
    box-shadow: 0 0 calc(18 * var(--px)) rgba(255, 79, 208, 0.55);
  }

  .synthwave .hud-clock .time,
  .synthwave .tn-title {
    color: #fff;
    text-shadow: 0 0 calc(14 * var(--px)) #ff4fd0;
  }

  .synthwave .tn-white button {
    border-radius: calc(10 * var(--px));
  }

  /* ── Green terminal ── */
  .tn.hud.terminal {
    --hud: #5dff8b;
    --hud-soft: rgba(93, 255, 139, 0.35);
    color: #b6ffca;
    font-family: ui-monospace, "Cascadia Mono", Menlo, Consolas, "Roboto Mono", monospace;
    background: radial-gradient(ellipse at 50% 45%, #06280f, #031207 65%, #010502);
  }

  .terminal > .tn-glow {
    display: none;
  }

  /* The lines of an old screen. */
  .terminal > .hud-stars {
    display: block;
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(rgba(0, 0, 0, 0.35) 0 1px, transparent 1px calc(4 * var(--px)));
    pointer-events: none;
  }

  .terminal .hud-dial,
  .terminal .hud-box {
    padding: calc(12 * var(--px)) calc(14 * var(--px));
    background: rgba(2, 18, 7, 0.85);
    border: 1px dashed var(--hud);
  }

  .terminal .tn-title::before {
    content: "> ";
  }

  .terminal .tn-title::after {
    content: "_";
  }

  .terminal.moving .tn-title::after {
    animation: retro-blink 1.4s steps(2) infinite;
  }

  .terminal .tn-title {
    font-size: max(12px, calc(25 * var(--px)));
    color: var(--hud);
  }

  .terminal .hud-clock .time {
    font-size: max(12px, calc(48 * var(--px)));
  }

  .terminal .tn-next {
    color: inherit;
  }

  .terminal .tn-white button {
    border-radius: 0;
  }

  /* ── Retro desktop ── */
  .tn.hud.desktop {
    --hud: #000a80;
    --hud-soft: #808080;
    --edge: inset calc(-2 * var(--px)) calc(-2 * var(--px)) 0 #3a3a3a, inset 2px 2px 0 #fff;
    font-family: Tahoma, "MS Sans Serif", Verdana, "Noto Sans", sans-serif;
    background: #0b7c7c;
  }

  .desktop > .tn-glow {
    display: none;
  }

  .desktop .hud-dial,
  .desktop .hud-box,
  .tn.hud.desktop .tn-house {
    padding: calc(34 * var(--px)) calc(12 * var(--px)) calc(12 * var(--px));
    background: #c3c3c3;
    border: 0;
    box-shadow: var(--edge);
  }

  .desktop .hud-dial,
  .desktop .hud-box {
    position: relative;
  }

  .desktop .hud-dial::before,
  .desktop .hud-box::before,
  .desktop .tn-house::before {
    content: "Clock";
    position: absolute;
    top: calc(4 * var(--px));
    left: calc(4 * var(--px));
    right: calc(4 * var(--px));
    z-index: 1;
    padding: calc(3 * var(--px)) calc(8 * var(--px));
    font-size: max(12px, calc(14 * var(--px)));
    font-weight: 700;
    color: #fff;
    text-align: left;
    background: linear-gradient(90deg, #000a80, #1b84d0);
  }

  .desktop .hud-event::before {
    content: "Tonight";
  }

  .desktop .hud-lights::before {
    content: "Lights";
  }

  .desktop .hud-next::before {
    content: "What's next";
  }

  .desktop .tn-house::before {
    content: "My House";
    text-align: center;
  }

  .desktop .tn-house chromacal-house-view {
    inset: calc(32 * var(--px)) calc(6 * var(--px)) calc(6 * var(--px));
    width: auto;
    height: auto;
    background: linear-gradient(#0c1233, #26356e);
  }

  .desktop.day .tn-house chromacal-house-view {
    background: linear-gradient(#4a94da, #bfe0f8);
  }

  .hud.desktop.wide .tn-house {
    margin: 0 calc(190 * var(--px)) calc(24 * var(--px));
  }

  .hud.desktop:not(.wide) .tn-house {
    margin: 0;
  }

  .desktop .tn-white button,
  .desktop .tn-emergency {
    border: 0;
    border-radius: 0;
    box-shadow: var(--edge);
  }

  .desktop .tn-white button.on {
    box-shadow: inset 2px 2px 0 #000, inset calc(-2 * var(--px)) calc(-2 * var(--px)) 0 #fff;
  }

  .desktop .hud-bar {
    padding: calc(3 * var(--px));
    background: #fff;
    box-shadow: inset 2px 2px 0 #808080, inset calc(-2 * var(--px)) calc(-2 * var(--px)) 0 #fff;
  }

  /* ── Blueprint ── */
  .tn.hud.blueprint {
    --hud: #e8f2ff;
    --hud-soft: rgba(232, 242, 255, 0.45);
    font-family: "Segoe Print", "Bradley Hand", "Comic Neue", ui-monospace, Consolas, "Roboto Mono", monospace;
    background:
      linear-gradient(rgba(255, 255, 255, 0.16) 1px, transparent 1px) 0 0 / calc(100 * var(--px)) calc(100 * var(--px)),
      linear-gradient(90deg, rgba(255, 255, 255, 0.16) 1px, transparent 1px) 0 0 / calc(100 * var(--px)) calc(100 * var(--px)),
      linear-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px) 0 0 / calc(20 * var(--px)) calc(20 * var(--px)),
      linear-gradient(90deg, rgba(255, 255, 255, 0.07) 1px, transparent 1px) 0 0 / calc(20 * var(--px)) calc(20 * var(--px)),
      #15438a;
  }

  .blueprint > .hud-floor,
  .blueprint > .tn-glow {
    display: none;
  }

  .tn.hud.blueprint > .hud-visor {
    background: none;
    border: 2px solid var(--hud);
    outline: 1px solid var(--hud-soft);
    outline-offset: calc(-8 * var(--px));
    opacity: 0.8;
  }

  .blueprint .hud-box {
    background: #15438a;
    border: 2px solid var(--hud);
  }

  .blueprint .hud-count {
    background: #15438a;
  }

  .blueprint .tn-title {
    font-size: max(12px, calc(26 * var(--px)));
  }

  .blueprint .tn-white button {
    border-radius: 0;
  }

  /* ── Wooden ── */
  .tn.hud.wood {
    --hud: #ffd89a;
    --hud-soft: rgba(255, 216, 154, 0.4);
    font-family: Georgia, "Noto Serif", serif;
    background:
      radial-gradient(ellipse at 50% 50%, rgba(10, 5, 2, 0.45), transparent 60%),
      repeating-linear-gradient(90deg, rgba(20, 8, 2, 0.75) 0 calc(3 * var(--px)), transparent calc(3 * var(--px)) calc(170 * var(--px))),
      repeating-linear-gradient(91deg, rgba(40, 18, 6, 0.22) 0 2px, transparent 2px calc(9 * var(--px)), rgba(255, 200, 140, 0.05) calc(9 * var(--px)) calc(11 * var(--px)), transparent calc(11 * var(--px)) calc(23 * var(--px))),
      linear-gradient(90deg, #6b3c1c, #7d4822 22%, #633517 45%, #7a4520 70%, #5c3014);
  }

  .wood > .tn-glow {
    display: none;
  }

  .wood .hud-dial,
  .wood .hud-box {
    padding: calc(16 * var(--px)) calc(18 * var(--px));
    background:
      repeating-linear-gradient(1deg, rgba(0, 0, 0, 0.16) 0 1px, transparent 1px calc(7 * var(--px))),
      linear-gradient(#3f2110, #2e170a);
    border: calc(3 * var(--px)) solid #9a6330;
    border-radius: calc(10 * var(--px));
    box-shadow: 0 calc(6 * var(--px)) calc(14 * var(--px)) rgba(0, 0, 0, 0.5), inset 0 2px calc(6 * var(--px)) rgba(0, 0, 0, 0.6);
  }

  .wood .tn-title,
  .wood .hud-clock .time {
    text-shadow: 0 calc(-1 * var(--px)) 0 #000, 0 1px 0 rgba(255, 255, 255, 0.2);
  }

  .wood .tn-white button {
    border: calc(3 * var(--px)) solid #9a6330;
    border-radius: calc(10 * var(--px));
  }

  /* ── E-ink ── */
  .tn.hud.eink {
    --hud: #111;
    --hud-soft: #777;
    font-family: Georgia, "Noto Serif", serif;
    background: #f1efe6;
  }

  .eink > .tn-glow,
  .eink .hud-light .orb {
    display: none;
  }

  .eink .hud-dial,
  .eink .hud-box {
    padding: calc(12 * var(--px)) calc(14 * var(--px));
    background: #f1efe6;
    border: 2px solid #111;
  }

  .eink .tn-colors span {
    border: 2px solid #111;
  }

  .eink .tn-white button,
  .eink .tn-emergency {
    color: #111;
    background: #fff;
    border: calc(3 * var(--px)) solid #111;
    border-radius: 0;
  }

  .eink .tn-white button.on,
  .eink .tn-emergency.armed,
  .eink .tn-emergency.on {
    color: #fff;
    background: #111;
    box-shadow: none;
  }

  /* A flat picture of the house, in each look's color. */
  .starship { --hv-tone: grayscale(1) sepia(1) saturate(2.6) hue-rotate(-14deg); }
  .visor { --hv-tone: grayscale(1) sepia(1) hue-rotate(165deg) saturate(2) brightness(1.1); }
  .synthwave { --hv-tone: grayscale(1) sepia(1) hue-rotate(265deg) saturate(3); }
  .terminal { --hv-tone: grayscale(1) sepia(1) hue-rotate(75deg) saturate(3.4); }
  .blueprint { --hv-tone: grayscale(1) sepia(1) hue-rotate(178deg) saturate(2.2) brightness(1.2); }
  .manga { --hv-tone: grayscale(1) brightness(3) contrast(1.15); }
  .oldtime { --hv-tone: grayscale(1) sepia(0.15) contrast(1.3) brightness(1.4); }
  .eink { --hv-tone: grayscale(1) contrast(1.3) brightness(1.5); }
`;
