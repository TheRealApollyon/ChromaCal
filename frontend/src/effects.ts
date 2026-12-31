import { css, html, nothing } from "lit";
import type { Effect, EffectChoice } from "./tonight-options.js";

/** Only holidays that are plainly a party. Everything else gets nothing:
 * confetti on Memorial Day would be awful. */
const HOLIDAY_EFFECTS: Record<string, Effect> = {
  "Christmas Eve": "snow",
  "Christmas Day": "snow",
  "Advent / Christmas Season": "snow",
  "New Year's Eve": "fireworks",
  "New Year's Day": "fireworks",
  "Independence Day": "fireworks",
  "Canada Day": "fireworks",
  "Valentine's Day": "hearts",
  Halloween: "bats",
  Thanksgiving: "leaves",
  "Thanksgiving (Canada)": "leaves",
  "St. Patrick's Day": "clovers",
  "St. Patrick's Day (Ireland)": "clovers",
  "Mardi Gras / Fat Tuesday": "confetti",
  "Carnival / Mardi Gras": "confetti",
};

export function effectFor(choice: EffectChoice, eventName: string | null): Effect | null {
  if (choice === "off") return null;
  if (choice !== "auto") return choice;
  return eventName && Object.keys(HOLIDAY_EFFECTS).includes(eventName) ? HOLIDAY_EFFECTS[eventName] : null;
}

const SHAPES: Partial<Record<Effect, string>> = { hearts: "♥", bats: "🦇", leaves: "🍂", clovers: "☘" };

/** A fixed scatter, so a redraw never makes the pieces jump. */
const scatter = (i: number, salt: number) => {
  const mixed = Math.sin((i + 1) * 127.1 + salt * 311.7) * 43758.5453;
  return mixed - Math.floor(mixed);
};

/** `colors` must already be plain hex. */
export function renderEffect(effect: Effect | null, colors: string[]) {
  if (!effect) return nothing;
  const paint = colors.length ? colors : ["#ffffff"];
  const count = effect === "fireworks" ? 6 : effect === "bats" ? 7 : effect === "snow" ? 40 : 18;
  return html`<div class="tn-fx ${effect}" aria-hidden="true">
    ${Array.from({ length: count }, (_, i) => {
      const time = effect === "fireworks" ? 4 + scatter(i, 3) * 3 : 11 + scatter(i, 3) * 13;
      const style = [
        `left: ${Math.round(scatter(i, 1) * 100)}%`,
        `top: ${effect === "fireworks" ? 12 + Math.round(scatter(i, 2) * 40) : effect === "bats" ? 6 + Math.round(scatter(i, 2) * 45) : 0}%`,
        `--size: ${(0.6 + scatter(i, 4) * 0.8).toFixed(2)}`,
        `animation-duration: ${time.toFixed(1)}s`,
        `animation-delay: -${(scatter(i, 5) * time).toFixed(1)}s`,
        ...(effect === "fireworks" || effect === "confetti" ? [`color: ${paint[i % paint.length]}`] : []),
      ].join("; ");
      return html`<i style=${style}>${SHAPES[effect] ?? nothing}</i>`;
    })}
  </div>`;
}

export const effectStyles = css`
  /* Between the house and the words, and never in the way of a tap. */
  .tn-fx {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }

  .tn-fx i {
    position: absolute;
    height: 100%;
    font-style: normal;
    font-size: calc(26px * var(--size));
    line-height: 1;
    animation: fx-fall linear infinite;
  }

  .tn-fx.snow i::before,
  .tn-fx.confetti i::before {
    content: "";
    display: block;
    width: calc(8px * var(--size));
    height: calc(8px * var(--size));
    background: #fff;
    border-radius: 50%;
    opacity: 0.8;
  }

  .tn-fx.confetti i::before {
    height: calc(14px * var(--size));
    background: currentColor;
    border-radius: 1px;
    transform: rotate(35deg);
  }

  .tn-fx.hearts i {
    color: #ff6b8f;
    animation-name: fx-rise;
  }

  .tn-fx.clovers i {
    color: #4fd07a;
  }

  .tn-fx.bats i {
    left: 0 !important;
    width: 100%;
    height: auto;
    font-size: calc(34px * var(--size));
    animation-name: fx-fly;
  }

  .tn-fx.fireworks i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: currentColor;
    box-shadow:
      0 -90px, 45px -78px, 78px -45px, 90px 0, 78px 45px, 45px 78px, 0 90px, -45px 78px, -78px 45px, -90px 0,
      -78px -45px, -45px -78px, 0 -50px, 43px -25px, 43px 25px, 0 50px, -43px 25px, -43px -25px;
    animation-name: fx-burst;
    animation-timing-function: ease-out;
  }

  @keyframes fx-fall {
    from {
      transform: translate(0, -6%);
    }
    50% {
      transform: translate(24px, 50%);
    }
    to {
      transform: translate(-10px, 104%);
    }
  }

  @keyframes fx-rise {
    from {
      transform: translate(0, 104%);
    }
    50% {
      transform: translate(20px, 50%);
    }
    to {
      transform: translate(-8px, -8%);
    }
  }

  @keyframes fx-fly {
    from {
      transform: translate(-8%, 0);
    }
    30% {
      transform: translate(28%, 26px);
    }
    60% {
      transform: translate(62%, -18px);
    }
    to {
      transform: translate(104%, 10px);
    }
  }

  @keyframes fx-burst {
    0% {
      transform: scale(0.05);
      opacity: 0;
    }
    8% {
      opacity: 1;
    }
    40% {
      transform: scale(calc(1.2 * var(--size)));
      opacity: 0.9;
    }
    60%,
    100% {
      transform: scale(calc(1.35 * var(--size))) translateY(14px);
      opacity: 0;
    }
  }
`;
