import { css, html, nothing, svg } from "lit";
import type { Effect } from "./tonight-options.js";

/** The Holidays and seasons style: a small stage set for each. Everything is
 * drawn here or is a plain emoji, so nothing is downloaded. */

interface Scene {
  label: string;
  /** Top to bottom, at night and by day. */
  night: [string, string, string];
  day: [string, string, string];
  hills: [string, string];
  trim?: { kind: "fans" | "pennants" | "bulbs"; colors: string[] };
  /** Crosses the sky. */
  fly?: string[];
  /** Stands along the front. "flag" is the drawn American flag. */
  stand?: string[];
  effect?: Effect;
}

const DAY_SKY: [string, string, string] = ["#3d86cf", "#86bcec", "#d6ebfa"];
const NIGHT_SKY: [string, string, string] = ["#070b22", "#141d47", "#33427d"];
const GRASS: [string, string] = ["#1f5a37", "#17452b"];
const SNOW: [string, string] = ["#c9d8ec", "#a9bedb"];

export const SCENES = {
  winter: { label: "Winter", night: NIGHT_SKY, day: ["#7fa6cc", "#b4cde4", "#eaf2f9"], hills: SNOW, stand: ["🌲", "⛄", "🌲"], effect: "snow" },
  spring: { label: "Spring", night: NIGHT_SKY, day: DAY_SKY, hills: ["#3f8a45", "#2f6f39"], fly: ["🦋", "🐝", "🦋"], stand: ["🌷", "🌼", "🌷", "🌸"] },
  summer: { label: "Summer", night: ["#0a1030", "#2b2a63", "#a0526b"], day: ["#1f7fd6", "#6cbcf2", "#ffe6b0"], hills: ["#4b8f3a", "#397530"], fly: ["🐦", "🦋"], stand: ["🌻", "🍉", "🌻"] },
  fall: { label: "Fall", night: ["#120c1f", "#3a2140", "#9a4b2f"], day: ["#6f9fc4", "#e0b98a", "#f2d3a0"], hills: ["#8a5a24", "#6d431b"], stand: ["🌾", "🎃", "🌾"], effect: "leaves" },
  christmas: { label: "Christmas", night: ["#050a22", "#0f1f4d", "#28407a"], day: ["#7fa6cc", "#b4cde4", "#eaf2f9"], hills: SNOW, trim: { kind: "bulbs", colors: ["#ff3b3b", "#28c14c", "#ffd23f", "#3f8cff"] }, fly: ["🦌🦌🛷"], stand: ["🎄", "🎁", "⛄", "🎄"], effect: "snow" },
  newyear: { label: "New Year", night: ["#04040f", "#15123a", "#3a2a66"], day: DAY_SKY, hills: ["#2a2f55", "#1d2142"], trim: { kind: "pennants", colors: ["#ffd75e", "#e8e8f2"] }, fly: ["🎈", "🎈"], stand: ["🥂", "🎉", "🍾"], effect: "fireworks" },
  valentine: { label: "Valentine's Day", night: ["#2a0720", "#6d1a45", "#c44a74"], day: ["#f2a6c0", "#f9c9d8", "#fff0f4"], hills: ["#a83a63", "#86294c"], trim: { kind: "pennants", colors: ["#ff4d7a", "#ffd3df"] }, fly: ["👼🏹", "💘", "👼🏹"], stand: ["🌹", "💌", "🌹"], effect: "hearts" },
  mardigras: { label: "Mardi Gras", night: ["#160628", "#3f1465", "#7a3a86"], day: ["#7d4bb0", "#b48ad6", "#f2e2a0"], hills: ["#2c6b3a", "#1f512b"], trim: { kind: "pennants", colors: ["#7b2fbe", "#2fa84f", "#f2c230"] }, fly: ["🎈"], stand: ["🎭", "🎺", "🎷"], effect: "confetti" },
  stpatrick: { label: "St. Patrick's Day", night: ["#04160f", "#0d3a26", "#2b6b45"], day: DAY_SKY, hills: ["#2fa04c", "#237d3b"], trim: { kind: "pennants", colors: ["#2fa84f", "#f7f7f2", "#f28a2e"] }, stand: ["🍀", "🌈", "🎩"], effect: "clovers" },
  easter: { label: "Easter", night: ["#17143a", "#47407f", "#c08fb4"], day: ["#8fc7ee", "#cfe6f7", "#fdf0d8"], hills: ["#6fb35a", "#569a45"], trim: { kind: "pennants", colors: ["#ffb7d2", "#b9e3ff", "#fff0a8", "#c9f0c0"] }, fly: ["🦋", "🐦"], stand: ["🌷", "🐰", "🥚", "🐣", "🌷"] },
  july4: { label: "Fourth of July", night: ["#050a22", "#101c50", "#4a2350"], day: DAY_SKY, hills: GRASS, trim: { kind: "fans", colors: ["#1f3f94", "#ffffff", "#c8232c"] }, fly: ["🦅", "🦅", "🦅"], stand: ["flag", "🗽", "🥁", "🌭", "flag"], effect: "fireworks" },
  canada: { label: "Canada Day", night: ["#14060a", "#4a1019", "#8a2a30"], day: DAY_SKY, hills: GRASS, trim: { kind: "pennants", colors: ["#d52b1e", "#ffffff"] }, fly: ["🦆", "🦆"], stand: ["🍁", "🦫", "🍁"], effect: "fireworks" },
  halloween: { label: "Halloween", night: ["#0b0614", "#2c1245", "#b04a16"], day: ["#4b3566", "#a05a4a", "#f0a050"], hills: ["#1d1327", "#120b1a"], trim: { kind: "pennants", colors: ["#f27a1a", "#1b1020", "#7a3fb0"] }, fly: ["👻", "🧙", "👻"], stand: ["🎃", "🕸️", "🐈‍⬛", "🎃"], effect: "bats" },
  muertos: { label: "Día de Muertos", night: ["#150a2a", "#4a1a5c", "#c9562e"], day: ["#5a3f94", "#c878a8", "#f8c070"], hills: ["#c9741c", "#a35a14"], trim: { kind: "pennants", colors: ["#e6308a", "#f28a1e", "#24b0a8", "#7b3fbe", "#f2d030"] }, fly: ["🦋", "🦋"], stand: ["🌼", "🕯️", "💀", "🕯️", "🌼"] },
  thanksgiving: { label: "Thanksgiving", night: ["#160d1c", "#4a2430", "#b05a2a"], day: ["#8fb0c8", "#e8c48e", "#f6dcae"], hills: ["#94601f", "#754816"], trim: { kind: "pennants", colors: ["#b5521b", "#e0a030", "#7a3b16"] }, stand: ["🌽", "🦃", "🥧", "🌾"], effect: "leaves" },
  hanukkah: { label: "Hanukkah", night: ["#050a26", "#102a6b", "#3c62b0"], day: ["#7fa6cc", "#b4cde4", "#eaf2f9"], hills: SNOW, trim: { kind: "pennants", colors: ["#2f6fdf", "#ffffff", "#c9d3e4"] }, stand: ["✨", "🕎", "✨"] },
  diwali: { label: "Diwali", night: ["#120722", "#4a1450", "#b0501e"], day: DAY_SKY, hills: ["#6d2a4a", "#521d38"], trim: { kind: "bulbs", colors: ["#ffb52e", "#ff7a2e", "#ffd75e"] }, stand: ["🪔", "🪔", "🪔", "🪔"], effect: "fireworks" },
  lunar: { label: "Lunar New Year", night: ["#1c0408", "#6b0f18", "#c2401e"], day: ["#d8584a", "#f0a07a", "#fce0b0"], hills: ["#7a1a1c", "#5c1214"], trim: { kind: "pennants", colors: ["#e02a2a", "#ffcf3f"] }, fly: ["🐉"], stand: ["🏮", "🧧", "🏮"], effect: "fireworks" },
  pride: { label: "Pride", night: NIGHT_SKY, day: DAY_SKY, hills: GRASS, trim: { kind: "pennants", colors: ["#e40303", "#ff8c00", "#ffed00", "#008026", "#2a5fd0", "#8a2f96"] }, fly: ["🎈", "🎈"], stand: ["🌈", "💖", "🌈"], effect: "confetti" },
  earth: { label: "Earth Day", night: NIGHT_SKY, day: DAY_SKY, hills: ["#2f8f4a", "#24733a"], fly: ["🐦", "🦋"], stand: ["🌳", "🌍", "🌳"] },
  family: { label: "Mother's and Father's Day", night: ["#1a1030", "#5c3a70", "#e08a90"], day: DAY_SKY, hills: ["#5aa04c", "#46853b"], fly: ["🦋"], stand: ["💐", "💝", "💐"], effect: "hearts" },
} satisfies Record<string, Scene>;
export type SceneName = keyof typeof SCENES;

export const SCENE_CHOICES: Record<string, string> = {
  auto: "Match tonight",
  ...Object.fromEntries(Object.entries(SCENES).map(([name, scene]) => [name, scene.label])),
};

const BY_EVENT: Record<string, SceneName> = {
  "Christmas Eve": "christmas",
  "Christmas Day": "christmas",
  "Advent / Christmas Season": "christmas",
  "St. Nicholas Day": "christmas",
  "Boxing Day": "christmas",
  "St. Stephen's Day / Boxing Day": "christmas",
  "New Year's Eve": "newyear",
  "New Year's Day": "newyear",
  "Valentine's Day": "valentine",
  "Mardi Gras / Fat Tuesday": "mardigras",
  "Carnival / Mardi Gras": "mardigras",
  "St. Patrick's Day": "stpatrick",
  "St. Patrick's Day (Ireland)": "stpatrick",
  "Easter Sunday": "easter",
  "Easter Monday": "easter",
  "Independence Day": "july4",
  "Canada Day": "canada",
  Halloween: "halloween",
  "Día de Muertos": "muertos",
  Thanksgiving: "thanksgiving",
  "Thanksgiving (Canada)": "thanksgiving",
  Hanukkah: "hanukkah",
  Diwali: "diwali",
  "Lunar New Year": "lunar",
  "Pride Month": "pride",
  "Earth Day": "earth",
  "Mother's Day": "family",
  "Father's Day": "family",
};

export function seasonOf(now: Date, latitude: number | undefined): SceneName {
  const seasons = ["winter", "spring", "summer", "fall"] as const;
  const index = Math.floor(((now.getMonth() + 1) % 12) / 3);
  return seasons[(index + ((latitude ?? 1) < 0 ? 2 : 0)) % 4];
}

/** Which scene to show. `quiet` leaves out everything that flies, falls or
 * decorates: a holiday without a scene of its own may be a day of mourning,
 * so it gets its season's landscape and nothing else. */
export function sceneFor(
  choice: string,
  eventName: string | null,
  everyday: boolean,
  now: Date,
  latitude: number | undefined,
): { name: SceneName; scene: Scene; quiet: boolean } {
  const known = (name: string | null, from: object): name is string => name !== null && Object.keys(from).includes(name);
  const name = known(choice, SCENES)
    ? (choice as SceneName)
    : known(eventName, BY_EVENT)
      ? BY_EVENT[eventName]
      : seasonOf(now, latitude);
  const quiet = !known(choice, SCENES) && !everyday && eventName !== null && !known(eventName, BY_EVENT);
  return { name, scene: SCENES[name], quiet };
}

const flag = html`<svg class="flag" viewBox="0 0 60 64" aria-hidden="true">
  <rect x="2" y="0" width="3" height="64" rx="1.5" fill="#c9ced8"></rect>
  ${Array.from({ length: 13 }, (_, i) => svg`<rect x="5" y=${2 + i * 2.2} width="52" height="2.3" fill=${i % 2 ? "#fff" : "#c8232c"}></rect>`)}
  <rect x="5" y="2" width="22" height="15.4" fill="#1f3f94"></rect>
  ${Array.from({ length: 20 }, (_, i) => svg`<circle cx=${8 + (i % 5) * 4} cy=${4.6 + Math.floor(i / 5) * 3.4} r="0.9" fill="#fff"></circle>`)}
</svg>`;

export function renderScene(scene: Scene, quiet: boolean, day: boolean) {
  const [top, middle, low] = day ? scene.day : scene.night;
  const trim = quiet ? undefined : scene.trim;
  return html`<div class="scene" aria-hidden="true" style="background: linear-gradient(${top}, ${middle} 45%, ${low} 78%)">
    ${day ? html`<div class="sun"></div>` : html`<div class="moon"></div>`}
    <svg class="hills" viewBox="0 0 1000 200" preserveAspectRatio="none">
      <path d="M0 90 Q170 20 360 80 T720 70 T1000 60 V200 H0Z" fill=${scene.hills[0]}></path>
      <path d="M0 130 Q250 80 520 125 T1000 110 V200 H0Z" fill=${scene.hills[1]}></path>
    </svg>
    ${trim
      ? html`<div class="trim ${trim.kind}">
          ${Array.from({ length: trim.kind === "fans" ? 9 : 26 }, (_, i) =>
            trim.kind === "fans"
              ? html`<span style="--a: ${trim.colors[0]}; --b: ${trim.colors[1]}; --c: ${trim.colors[2]}"></span>`
              : html`<span style="color: ${trim.colors[i % trim.colors.length]}"></span>`,
          )}
        </div>`
      : nothing}
    ${quiet
      ? nothing
      : (scene.fly ?? []).map(
          (what, i) =>
            html`<i class="fly" style="top: ${[10, 14, 7][i % 3]}%; --at: ${28 + i * 17}%; animation-duration: ${24 + i * 7}s; animation-delay: -${i * 11 + 5}s"><b>${what}</b></i>`,
        )}
    ${quiet || !scene.stand
      ? nothing
      : html`<div class="stand">${scene.stand.map((what) => html`<span>${what === "flag" ? flag : what}</span>`)}</div>`}
  </div>`;
}

export const sceneStyles = css`
  .scene {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }

  .scene .hills {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    height: 34%;
  }

  .scene .moon,
  .scene .sun {
    position: absolute;
    top: 9%;
    left: 60%;
    width: calc(64 * var(--px));
    height: calc(64 * var(--px));
    border-radius: 50%;
    background: #f3f0dc;
    box-shadow: 0 0 calc(60 * var(--px)) rgba(243, 240, 220, 0.5);
  }

  .scene .sun {
    background: #ffe27a;
    box-shadow: 0 0 calc(90 * var(--px)) rgba(255, 226, 122, 0.8);
  }

  .scene .trim {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-between;
  }

  .scene .trim span {
    flex: 1;
  }

  .scene .pennants span {
    height: calc(30 * var(--px));
    background: currentColor;
    clip-path: polygon(6% 0, 94% 0, 50% 100%);
  }

  .scene .bulbs {
    border-top: calc(3 * var(--px)) solid #14301f;
  }

  .scene .bulbs span {
    display: grid;
    place-items: center;
  }

  .scene .bulbs span::before {
    content: "";
    width: calc(12 * var(--px));
    height: calc(18 * var(--px));
    background: currentColor;
    border-radius: 40% 40% 50% 50%;
    box-shadow: 0 0 calc(16 * var(--px)) currentColor;
  }

  .scene .fans span {
    aspect-ratio: 2 / 1;
    background: radial-gradient(circle at 50% 0, var(--a) 0 32%, var(--b) 33% 50%, var(--c) 51% 70%, transparent 71%);
  }

  .scene .fly {
    position: absolute;
    left: 0;
    width: 100%;
    font-size: max(12px, calc(46 * var(--px)));
    font-style: normal;
    line-height: 1;
    white-space: nowrap;
    transform: translateX(var(--at));
  }

  .scene .fly b {
    display: inline-block;
    font-weight: 400;
  }

  .moving .scene .fly {
    animation: scene-cross linear infinite;
  }

  .moving .scene .fly b {
    animation: scene-bob 3.6s ease-in-out infinite alternate;
  }

  @keyframes scene-cross {
    from {
      transform: translateX(104%);
    }
    to {
      transform: translateX(-24%);
    }
  }

  @keyframes scene-bob {
    from {
      transform: translateY(calc(-12 * var(--px))) rotate(-4deg);
    }
    to {
      transform: translateY(calc(14 * var(--px))) rotate(5deg);
    }
  }

  .scene .stand {
    position: absolute;
    left: calc(300 * var(--px));
    right: calc(300 * var(--px));
    bottom: calc(14 * var(--px));
    display: flex;
    align-items: flex-end;
    justify-content: space-evenly;
    font-size: max(12px, calc(54 * var(--px)));
    line-height: 1;
  }

  .scene .flag {
    display: block;
    height: calc(86 * var(--px));
  }

  .hud:not(.wide) .scene .stand {
    display: none;
  }
`;
