import { css, html, nothing, svg } from "lit";
import type { Look } from "./tonight-options.js";

/** Drawn backdrops for the anime and cartoon looks. All of it is our own
 * drawing, in the spirit of a kind of show and never of one show: no
 * characters, names or logos from anywhere. */

const W = 1600;
const H = 900;

/** The same "random" spots every time, so nothing jumps on a redraw. */
function spots(count: number, seed: number): [number, number, number][] {
  let n = seed;
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => [next(), next(), next()]);
}

/** The sliding ones are drawn wider than the screen, so no edge shows. */
const layer = (name: string, what: unknown) =>
  html`<svg class=${name} viewBox=${/drift|roll/.test(name) ? `${-W * 0.1} 0 ${W * 1.2} ${H}` : `0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">${what}</svg>`;

/** A tall heap of a cloud: soft shade underneath, bright on top. */
function cloud(x: number, y: number, size: number, light: string, shade: string) {
  const puffs = [
    [-150, 0, 62], [-88, -42, 78], [-18, -92, 92], [62, -58, 86], [132, -14, 66], [-52, 0, 80], [44, 4, 84],
  ];
  const id = `c${Math.round(x)}`;
  return svg`<clipPath id=${id}><path d="M-260 -230 H260 V34 Q200 58 130 46 T-60 52 T-260 34Z"></path></clipPath>
  <g transform="translate(${x} ${y}) scale(${size})" clip-path="url(#${id})">
    ${puffs.map(([cx, cy, r]) => svg`<circle cx=${cx} cy=${cy + 8} r=${r} fill=${shade}></circle>`)}
    ${puffs.map(([cx, cy, r]) => svg`<circle cx=${cx - 6} cy=${cy - 12} r=${r * 0.86} fill=${light}></circle>`)}
  </g>`;
}

const stars = (count: number, low: number, seed = 7) =>
  spots(count, seed).map(
    ([x, y, r]) => svg`<circle cx=${x * W} cy=${y * low} r=${0.8 + r * 2.2} fill="#fff" opacity=${0.4 + r * 0.6}></circle>`,
  );

const sky = (id: string, ...stops: [number, string][]) => svg`
  <defs><linearGradient id=${id} x1="0" y1="0" x2="0" y2="1">
    ${stops.map(([at, color]) => svg`<stop offset=${at} stop-color=${color}></stop>`)}
  </linearGradient></defs>
  <rect width=${W} height=${H} fill="url(#${id})"></rect>`;

const grass = (color: string, y: number, seed: number) =>
  spots(150, seed).map(([x, lean, tall]) => {
    const at = x * W;
    return svg`<path d="M${at - 4} ${y + 60} Q${at} ${y + 10} ${at + (lean - 0.5) * 36} ${y - 14 - tall * 34} Q${at + 5} ${y + 14} ${at + 5} ${y + 60}Z" fill=${color}></path>`;
  });

function anime(day: boolean) {
  const [light, shade] = day ? ["#ffffff", "#c4dcf0"] : ["#6f86b8", "#4a5f94"];
  return html`${layer(
    "back",
    svg`${day ? sky("a", [0, "#1f78c8"], [0.45, "#6cb9ea"], [0.8, "#d5f0f4"]) : sky("a", [0, "#0c1a48"], [0.5, "#23477f"], [0.85, "#4f8aa0"])}
      ${day ? nothing : stars(130, 560)}`,
  )}
  ${layer("drift", svg`${cloud(330, 330, 1.5, light, shade)}${cloud(1290, 390, 1.75, light, shade)}${cloud(800, 150, 0.7, light, shade)}`)}
  ${layer(
    "front",
    svg`<path d="M0 640 Q210 520 430 610 T880 580 T1290 600 T1600 560 V900 H0Z" fill=${day ? "#7fb0a0" : "#284f68"}></path>
      <path d="M0 720 Q330 610 720 700 T1600 660 V900 H0Z" fill=${day ? "#79b84e" : "#28604f"}></path>
      <path d="M0 800 Q480 720 960 790 T1600 760 V900 H0Z" fill=${day ? "#5a9f3c" : "#1d4c40"}></path>
      ${grass(day ? "#4a8c33" : "#153b34", 850, 31)}
      ${spots(46, 12).map(
        ([x, y, c]) => svg`<g transform="translate(${x * W} ${805 + y * 85})">
          ${[0, 72, 144, 216, 288].map((turn) => svg`<ellipse cy="-7" rx="4.5" ry="7" transform="rotate(${turn})" fill=${["#fff6f0", "#ffd34f", "#ff8fa8"][Math.floor(c * 3)]} opacity=${day ? 1 : 0.6}></ellipse>`)}
          <circle r="3.4" fill="#e8973a"></circle></g>`,
      )}`,
  )}
  ${day
    ? nothing
    : html`<div class="fireflies">${spots(16, 5).map(([x, y, d]) => html`<i style="left: ${x * 100}%; top: ${52 + y * 44}%; animation-delay: -${d * 5}s"></i>`)}</div>`}`;
}

function twilight(day: boolean) {
  return html`${layer(
    "back",
    svg`${day ? sky("t", [0, "#2f6fd0"], [0.45, "#8fb8f0"], [0.7, "#ffd2b8"], [0.85, "#ffe9c8"]) : sky("t", [0, "#0d1040"], [0.3, "#3a2a86"], [0.55, "#b04f9e"], [0.72, "#ff9a6b"], [0.82, "#ffd79a"])}
      ${day ? nothing : stars(190, 520, 19)}
      <defs><linearGradient id="tail" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"></stop><stop offset="1" stop-color="#d8f4ff"></stop></linearGradient></defs>
      ${[[600, 172, 1], [1010, 150, 0.4], [430, 90, 0.35]].map(
        ([x, y, s]) => svg`<g transform="translate(${x} ${y}) scale(${s})" opacity=${day ? 0.6 : 1}>
          <path d="M0 0 L620 -300 L640 -262 L12 14Z" fill="url(#tail)"></path><path d="M0 0 L560 -190 L566 -172 L10 12Z" fill="url(#tail)" opacity="0.7"></path>
          <circle cx="4" cy="4" r="11" fill="#fff"></circle></g>`,
      )}`,
  )}
  ${layer(
    "drift",
    svg`${[[120, 560, 520], [840, 520, 640], [1180, 600, 460], [420, 625, 560], [980, 655, 380]].map(
      ([x, y, w], i) => svg`<rect x=${x} y=${y} width=${w} height=${i % 2 ? 12 : 20} rx="10" fill=${day ? "#ffffff" : ["#ff9fb0", "#8c4aa8", "#ffc7a0"][i % 3]} opacity="0.75"></rect>`,
    )}`,
  )}
  ${layer(
    "front",
    svg`<path d="M0 735 L150 660 L260 715 L420 640 L590 725 L780 670 L960 730 L1130 650 L1300 720 L1460 665 L1600 715 V900 H0Z" fill=${day ? "#6c86b8" : "#4a2a6e"}></path>
      <path d="M0 800 Q420 745 800 790 T1600 770 V900 H0Z" fill=${day ? "#4a6a8c" : "#241844"}></path>
      <g stroke="#120d2a" fill="none">${[110, 1480].map(
        (x) => svg`<path d="M${x} 900 V430 M${x - 58} 478 H${x + 58} M${x - 44} 522 H${x + 44}" stroke-width="10"></path>`,
      )}
      ${[478, 522].map((y) => svg`<path d="M-40 ${y - 24} Q${35} ${y + 8} 110 ${y} Q800 ${y + 130} 1480 ${y} Q1560 ${y + 4} 1640 ${y - 20}" stroke-width="2.5" opacity="0.7"></path>`)}</g>`,
  )}`;
}

function manga() {
  return layer(
    "back",
    svg`<defs>
        <pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="6.5" cy="6.5" r="3.4" fill="#111"></circle></pattern>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"></stop><stop offset="0.5" stop-color="#000"></stop></linearGradient>
        <mask id="m"><rect width=${W} height=${H} fill="url(#fade)"></rect></mask>
      </defs>
      <rect width=${W} height=${H} fill="#fff"></rect>
      <rect width=${W} height=${H} fill="url(#dots)" mask="url(#m)" opacity="0.55"></rect>
      ${spots(120, 77).map(([a, thick, long], i) => {
        const turn = ((i + a) / 120) * Math.PI * 2;
        const near = 1.0 + long * 0.35;
        const point = (r: number, off = 0) => `${800 + Math.cos(turn + off) * 760 * r} ${440 + Math.sin(turn + off) * 470 * r}`;
        const wide = 0.004 + thick * 0.014;
        return svg`<path d="M${point(near)} L${point(2.6, wide)} L${point(2.6, -wide)}Z" fill="#111"></path>`;
      })}`,
  );
}

function backyard(day: boolean) {
  const leaf = day ? ["#5cb56a", "#7ccf7e"] : ["#2b6a70", "#37807c"];
  const tree = (x: number, s: number) => svg`<g transform="translate(${x} 700) scale(${s})">
    <path d="M-20 120 Q-6 0 -26 -90 H30 Q12 0 26 120Z" fill=${day ? "#a8704a" : "#5a4668"}></path>
    <circle cx="-62" cy="-130" r="84" fill=${leaf[0]}></circle><circle cx="66" cy="-128" r="90" fill=${leaf[0]}></circle><circle cy="-210" r="106" fill=${leaf[1]}></circle></g>`;
  const paw = (x: number, y: number, turn: number) => svg`<g transform="translate(${x} ${y}) rotate(${turn})" fill=${day ? "#8fcf70" : "#3d7a80"}>
    <ellipse rx="15" ry="12" cy="6"></ellipse><circle cx="-16" cy="-8" r="6"></circle><circle cx="-6" cy="-16" r="6.5"></circle><circle cx="6" cy="-16" r="6.5"></circle><circle cx="16" cy="-8" r="6"></circle></g>`;
  return html`${layer(
    "back",
    svg`${day ? sky("b", [0, "#8fd6f5"], [0.8, "#dff5ee"]) : sky("b", [0, "#2b3478"], [0.8, "#7a78c0"])}
      ${day ? nothing : stars(50, 480, 3)}
      <circle cx="1080" cy="150" r="62" fill=${day ? "#ffd95a" : "#fff2c8"}></circle>
      ${day ? svg`<circle cx="1080" cy="150" r="92" fill="#ffd95a" opacity="0.3"></circle>` : nothing}`,
  )}
  ${layer(
    "drift",
    svg`${[[360, 190, 1], [760, 110, 0.7], [1370, 270, 1.1]].map(
      ([x, y, s]) => svg`<g transform="translate(${x} ${y}) scale(${s})" fill=${day ? "#fff" : "#9a98d8"} opacity="0.95"><rect x="-120" width="240" height="56" rx="28"></rect><circle cx="-38" cy="4" r="46"></circle><circle cx="36" cy="-8" r="58"></circle></g>`,
    )}`,
  )}
  ${layer(
    "front",
    svg`${tree(150, 1.35)}${tree(1470, 1.2)}
      <g fill=${day ? "#fff3dc" : "#b4a8d8"}>${Array.from({ length: 32 }, (_, i) => svg`<path d="M${i * 51 + 4} 790 V664 L${i * 51 + 24} 640 L${i * 51 + 44} 664 V790Z"></path>`)}
        <rect y="690" width=${W} height="14"></rect><rect y="744" width=${W} height="14"></rect></g>
      <path d="M0 770 Q400 735 800 765 T1600 755 V900 H0Z" fill=${day ? "#a5dd80" : "#4a8c88"}></path>
      ${paw(520, 850, 70)}${paw(590, 826, 84)}${paw(664, 852, 78)}${paw(738, 828, 90)}${paw(812, 854, 84)}
      <g transform="translate(1010 838)"><circle r="34" fill="#ff7d6b"></circle><path d="M-30 -14 Q0 6 30 -14 M-33 8 Q0 28 32 10" fill="none" stroke="#fff" stroke-width="7"></path></g>`,
  )}`;
}

function oldtime() {
  return html`${layer(
    "back",
    svg`<rect width=${W} height=${H} fill="#a9a59b"></rect>
      <g fill="#bdb9ae">${Array.from({ length: 12 }, (_, i) => svg`<path d="M800 470 L${800 + Math.cos((i * Math.PI) / 6) * 1400} ${470 + Math.sin((i * Math.PI) / 6) * 1400} L${800 + Math.cos((i * Math.PI) / 6 + 0.26) * 1400} ${470 + Math.sin((i * Math.PI) / 6 + 0.26) * 1400}Z"></path>`)}</g>`,
  )}
  ${layer(
    "drift",
    svg`${[[380, 210, 1.1], [1230, 170, 1]].map(
      ([x, y, s]) => svg`<path transform="translate(${x} ${y}) scale(${s})" d="M-120 40 Q-170 38 -150 -4 Q-130 -40 -88 -26 Q-70 -84 -10 -74 Q44 -84 60 -34 Q118 -50 134 -4 Q150 40 100 40Z" fill="#e9e6dc" stroke="#1a1815" stroke-width="7"></path>`,
    )}`,
  )}
  ${layer(
    "front",
    svg`<g stroke="#1a1815" stroke-width="7"><path d="M-10 720 Q300 610 620 710 T1240 690 T1620 680 V910 H-10Z" fill="#8a867c"></path>
      <path d="M-10 810 Q500 730 1000 800 T1620 780 V910 H-10Z" fill="#6e6a61"></path>
      ${[[330, 850], [1000, 862], [660, 868]].map(
        ([x, y]) => svg`<g class="dance" transform="translate(${x} ${y})"><path d="M0 40 Q-8 10 0 -22" fill="none"></path>${[0, 60, 120, 180, 240, 300].map((turn) => svg`<ellipse cy="-20" rx="10" ry="16" transform="translate(0 -40) rotate(${turn})" fill="#f1eee4" stroke-width="4"></ellipse>`)}<circle cy="-40" r="13" fill="#e9e6dc" stroke-width="4"></circle><path d="M-5 -44 v5 M5 -44 v5 M-6 -36 Q0 -30 6 -36" stroke-width="3" fill="none"></path></g>`,
      )}</g>`,
  )}
  <div class="film"></div>`;
}

function island(day: boolean) {
  const wave = (y: number, color: string, tall: number, shift: number) => {
    let d = `M${-200 - shift} ${y}`;
    for (let i = 0; i < 20; i++) d += ` q50 ${-tall} 100 0 t100 0`;
    return svg`<path d="${d} V900 H-200Z" fill=${color}></path>`;
  };
  const palm = (x: number, s: number, flip: number) => svg`<g transform="translate(${x} 830) scale(${s * flip} ${s})">
    <path d="M-16 60 Q18 -160 92 -330 L112 -322 Q52 -150 26 60Z" fill=${day ? "#a87446" : "#2c2140"}></path>
    ${[-165, -125, -60, -15, 25, 160].map((turn) => svg`<path d="M0 0 Q90 -62 206 26 Q96 -14 0 14Z" transform="translate(102 -326) rotate(${turn})" fill=${day ? "#2f9a5c" : "#17394a"}></path>`)}
    <circle cx="96" cy="-308" r="13" fill="#6b4024"></circle><circle cx="116" cy="-302" r="13" fill="#7d4c2b"></circle></g>`;
  return html`${layer(
    "back",
    svg`${day ? sky("i", [0, "#1fa0dc"], [0.5, "#8fe0ee"], [0.72, "#fff0c4"]) : sky("i", [0, "#07123c"], [0.4, "#1c3f7c"], [0.62, "#2f8a9c"], [0.74, "#f5a86a"])}
      ${day ? nothing : stars(170, 500, 23)}
      <circle cx="800" cy="640" r="96" fill=${day ? "#fff3b0" : "#ffc878"} opacity="0.95"></circle>
      <path d="M1130 660 Q1230 520 1290 560 Q1340 470 1420 560 Q1500 580 1560 660Z" fill=${day ? "#4fae8c" : "#1a4a5c"}></path>`,
  )}
  ${layer("roll", svg`${wave(672, day ? "#2fb6c8" : "#1c6a80", 16, 0)}${wave(730, day ? "#1f9cb8" : "#14546c", 20, 60)}`)}
  ${layer("roll back-roll", svg`${wave(790, day ? "#1784a4" : "#0e4058", 24, 30)}`)}
  ${layer(
    "front",
    svg`<path d="M0 870 Q420 815 800 850 T1600 840 V900 H0Z" fill=${day ? "#ffe2a4" : "#6a5a72"}></path>
      ${palm(140, 1.35, 1)}${palm(1480, 1.2, -1)}
      <g transform="translate(560 868)"><ellipse rx="40" ry="24" cy="-10" fill="#3f8a5a"></ellipse><path d="M-22 -12 L-6 -28 L14 -26 L24 -10 L6 -2Z" fill="#63b377"></path><circle cx="50" cy="-10" r="12" fill="#8fce8c"></circle><circle cx="54" cy="-13" r="2.4" fill="#111"></circle><ellipse cx="26" cy="10" rx="15" ry="7" fill="#8fce8c"></ellipse><ellipse cx="-28" cy="10" rx="13" ry="6" fill="#8fce8c"></ellipse></g>
      <g transform="translate(1010 868)" fill="#ff9a8c"><path d="M0 -30 L9 -10 L30 -8 L14 6 L20 27 L0 15 L-20 27 L-14 6 L-30 -8 L-9 -10Z"></path></g>`,
  )}`;
}

function robot() {
  return html`${layer(
    "back",
    svg`${sky("r", [0, "#1c2738"], [0.55, "#45566e"], [1, "#222c3a"])}
      ${[70, 330, 1270, 1530].map(
        (x) => svg`<g><rect x=${x - 34} width="68" height=${H} fill="#2c3a4e"></rect><path d="${Array.from({ length: 10 }, (_, i) => `M${x - 30} ${i * 90} L${x + 30} ${i * 90 + 90} M${x + 30} ${i * 90} L${x - 30} ${i * 90 + 90}`).join(" ")}" stroke="#55687f" stroke-width="6"></path></g>`,
      )}
      ${[120, 300].map((y) => svg`<rect y=${y} width=${W} height="16" fill="#5d7088"></rect>`)}
      ${[420, 640, 960, 1180].map((x) => svg`<g><path d="M${x} 30 L${x - 190} 800 H${x + 190}Z" fill="#dff1ff" opacity="0.07"></path><rect x=${x - 44} y="16" width="88" height="16" rx="6" fill="#f2fbff"></rect></g>`)}
      <g transform="translate(690 14)">
        <path d="M-330 900 V230 L-290 176 H290 L330 230 V900Z" fill="#33435a"></path>
        ${[1, -1].map(
          (side) => svg`<g transform="scale(${side} 1)">
            <path d="M128 190 L150 112 L300 84 L356 150 L350 290 H140Z" fill="#d8e0e8"></path>
            <path d="M150 112 L300 84 L356 150 L190 166Z" fill="#f3f6f9"></path>
            <path d="M214 178 L330 168 L328 196 L212 206Z" fill="#f2b81f"></path>
            <rect x="92" y="52" width="24" height="62" rx="5" fill="#8a99ab"></rect><path d="M100 54 L122 -4 L108 54Z" fill="#f2b81f"></path></g>`,
        )}
        <path d="M-46 150 H46 V200 H-46Z" fill="#232c38"></path>
        <path d="M-86 144 L-96 66 L-58 12 H58 L96 66 L86 144 L48 176 H-48Z" fill="#e6ebf0"></path>
        <path d="M-96 66 L-58 12 H58 L96 66 L58 76 H-58Z" fill="#2b5fb0"></path>
        <path d="M-14 -6 H14 L20 50 H-20Z" fill="#c8322c"></path>
        <path d="M-66 78 H66 L56 138 L32 160 H-32 L-56 138Z" fill="#1d2530"></path>
        <rect class="eyes" x="-54" y="88" width="108" height="20" rx="6" fill="#7dffd0"></rect>
        <path d="M-26 126 H26 M-22 138 H22 M-18 150 H18" stroke="#8a99ab" stroke-width="6"></path></g>`,
  )}
  ${layer(
    "front",
    svg`<defs><pattern id="hazard" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)"><rect width="64" height="64" fill="#1b1f26"></rect><rect width="32" height="64" fill="#f2b81f"></rect></pattern></defs>
      <path d="M0 790 H1600 V900 H0Z" fill="#2a3442"></path><rect y="772" width=${W} height="22" fill="url(#hazard)"></rect>`,
  )}`;
}

function heroes() {
  const team = ["#d92c36", "#2563d8", "#f4c21f", "#1f9d57", "#e85a9c"];
  return html`${layer(
    "back",
    svg`<rect width=${W} height=${H} fill="#12131c"></rect>
      ${team.map((color, i) => svg`<path d="M${i * 340 - 160} 900 L${i * 340 + 160} 0 H${i * 340 + 470} L${i * 340 + 150} 900Z" fill=${color}></path><path d="M${i * 340 - 160} 900 L${i * 340 + 160} 0 h16 L${i * 340 - 144} 900Z" fill="#12131c"></path>`)}
      <defs><radialGradient id="boom"><stop offset="0" stop-color="#fffbe0"></stop><stop offset="0.35" stop-color="#ffd257" stop-opacity="0.9"></stop><stop offset="1" stop-color="#ff7a1f" stop-opacity="0"></stop></radialGradient></defs>`,
  )}
  ${layer(
    "front boom",
    svg`<ellipse cx="800" cy="560" rx="760" ry="430" fill="url(#boom)"></ellipse>
      ${spots(30, 41).map(([a, long, size], i) => {
        const turn = ((i + a) / 30) * Math.PI * 2;
        const r = 380 + long * 330;
        return svg`<path d="M0 -${9 + size * 14} L5 0 L0 ${9 + size * 14} L-5 0Z M-${9 + size * 14} 0 L0 -5 L${9 + size * 14} 0 L0 5Z" transform="translate(${800 + Math.cos(turn) * r * 1.1} ${540 + Math.sin(turn) * r * 0.72})" fill="#fff"></path>`;
      })}`,
  )}
  ${layer("front", svg`<path d="M0 820 L1600 790 V900 H0Z" fill="#12131c"></path>`)}`;
}

const ART: Partial<Record<Look, (day: boolean) => unknown>> = { anime, twilight, manga, backyard, oldtime, island, robot, heroes };

export function renderArt(look: Look, day: boolean) {
  const draw = ART[look];
  return draw ? html`<div class="art" aria-hidden="true">${draw(day)}</div>` : nothing;
}

export const artStyles = css`
  .art,
  .art > svg,
  .art > .film,
  .art > .fireflies {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .art {
    overflow: hidden;
  }

  /* Wider than the screen, so no edge shows as they slide. */
  .art > .drift,
  .art > .roll {
    left: -10%;
    width: 120%;
  }

  .moving .art .drift {
    animation: art-drift 90s ease-in-out infinite alternate;
  }

  .moving .art .roll {
    animation: art-roll 9s ease-in-out infinite alternate;
  }

  .moving .art .back-roll {
    animation-direction: alternate-reverse;
  }

  .moving .art .boom {
    animation: art-boom 5s ease-in-out infinite alternate;
    transform-origin: 50% 62%;
  }

  .moving .art .eyes {
    animation: art-eyes 6s ease-in-out infinite;
  }

  @keyframes art-drift {
    from { transform: translateX(-5%); }
    to { transform: translateX(6%); }
  }

  @keyframes art-roll {
    from { transform: translateX(-3%); }
    to { transform: translateX(3%); }
  }

  @keyframes art-boom {
    from { transform: scale(0.96); }
    to { transform: scale(1.05); }
  }

  @keyframes art-eyes {
    50% { opacity: 0.55; }
  }

  .art .fireflies i {
    position: absolute;
    width: calc(6 * var(--px));
    height: calc(6 * var(--px));
    border-radius: 50%;
    background: #f4ff9a;
    box-shadow: 0 0 calc(14 * var(--px)) calc(4 * var(--px)) rgba(236, 255, 130, 0.7);
  }

  .moving .art .fireflies i {
    animation: art-firefly 5s ease-in-out infinite alternate;
  }

  @keyframes art-firefly {
    from { opacity: 0.15; transform: translate(0, 0); }
    to { opacity: 1; transform: translate(calc(26 * var(--px)), calc(-34 * var(--px))); }
  }

  /* An old projector: dark corners and fine lines. */
  .art .film {
    background:
      repeating-linear-gradient(90deg, transparent 0 calc(210 * var(--px)), rgba(255, 255, 255, 0.16) calc(210 * var(--px)) calc(211 * var(--px))),
      radial-gradient(ellipse at 50% 50%, transparent 52%, rgba(10, 9, 7, 0.85) 100%);
  }
`;
