import { LitElement, html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import type { HomeAssistant } from "./types";

const FAVORITES_STORAGE_KEY = "chromacal-effect-favorites";
const TRY_MINUTES = 1;
/** Entries that mean "no effect" on WLED, Govee, Hue and ESPHome: going
 * back to the event's colors is its own choice here. */
const NO_EFFECT = new Set(["none", "off", "solid"]);

export interface EffectLight {
  entity: string;
  name: string;
  /** The light is playing a "Try" (or a Color Override) right now. */
  trying: boolean;
}

/** The effects a light offers right now, straight from Home Assistant. */
export function effectList(hass: HomeAssistant | undefined, entity: string): string[] {
  const list = hass?.states[entity]?.attributes.effect_list;
  if (!Array.isArray(list)) return [];
  return list.filter((e): e is string => typeof e === "string" && !NO_EFFECT.has(e.toLowerCase()));
}

/** Choose one of a light's own effects to run during an event. */
@customElement("chromacal-effect-picker")
export class ChromaCalEffectPicker extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property() eventName = "";
  /** Only lights that have effects, or already have one chosen. */
  @property({ attribute: false }) lights: EffectLight[] = [];
  /** Saved choices for this event: light entity -> effect. */
  @property({ attribute: false }) saved: Record<string, string> = {};

  @state() private _entity = "";
  @state() private _filter = "";
  @state() private _error = "";
  /** Unsaved choices; null = the event's colors. */
  @state() private _draft: Record<string, string | null> = {};
  @state() private _favorites: string[] = loadFavorites();

  private get _light(): EffectLight | undefined {
    return this.lights.find((l) => l.entity === this._entity) ?? this.lights[0];
  }

  private _choice(entity: string): string | null {
    return entity in this._draft ? this._draft[entity] : (this.saved[entity] ?? null);
  }

  private _close(): void {
    this.dispatchEvent(new CustomEvent("close"));
  }

  private async _call(service: string, data: Record<string, unknown>): Promise<boolean> {
    this._error = "";
    try {
      await this.hass.callService("chromacal", service, data);
      return true;
    } catch (err) {
      this._error = (err as { message?: string })?.message ?? String(err);
      return false;
    }
  }

  private async _save(): Promise<void> {
    for (const [entity, effect] of Object.entries(this._draft)) {
      if (effect === (this.saved[entity] ?? null)) continue;
      const data: Record<string, unknown> = { event_name: this.eventName, light_entity: entity };
      if (effect !== null) data.effect = effect;
      if (!(await this._call("set_event_effect", data))) return;
    }
    this._close();
  }

  /** Back to the event's colors for this light, right away. */
  private async _remove(entity: string): Promise<void> {
    const data = { event_name: this.eventName, light_entity: entity };
    if (await this._call("set_event_effect", data)) this._close();
  }

  private _toggleFavorite(effect: string): void {
    this._favorites = this._favorites.includes(effect)
      ? this._favorites.filter((f) => f !== effect)
      : [...this._favorites, effect];
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(this._favorites));
    } catch {
      // Private browsing: favorites last until the page closes.
    }
  }

  protected render() {
    const light = this._light;
    if (!light) return nothing;
    const choice = this._choice(light.entity);
    const all = effectList(this.hass, light.entity);
    const query = this._filter.trim().toLowerCase();
    const matches = all.filter((e) => e.toLowerCase().includes(query));
    const effects = [
      ...matches.filter((e) => this._favorites.includes(e)),
      ...matches.filter((e) => !this._favorites.includes(e)),
    ];
    const missing = choice !== null && !all.includes(choice);
    const pick = (effect: string | null) =>
      (this._draft = { ...this._draft, [light.entity]: effect });
    return html`
      <div class="overlay" @click=${this._close}>
        <div
          class="dialog"
          role="dialog"
          aria-label="Light effect"
          @click=${(e: Event) => e.stopPropagation()}
          @keydown=${(e: KeyboardEvent) => e.key === "Escape" && this._close()}
        >
          <h3>Light effect</h3>
          <p class="muted">${this.eventName}: run one of the light's own effects instead of the colors.</p>

          ${this.lights.length > 1
            ? html`<label>Light
                <select
                  @change=${(e: Event) => {
                    this._entity = (e.target as HTMLSelectElement).value;
                    this._filter = "";
                  }}
                >
                  ${this.lights.map(
                    (l) => html`<option value=${l.entity} ?selected=${l === light}>${l.name}</option>`,
                  )}
                </select>
              </label>`
            : html`<p class="light">${light.name}</p>`}

          ${this.saved[light.entity]
            ? html`<div class="saved">
                <span>✨ Now set to <strong>${this.saved[light.entity]}</strong></span>
                <button @click=${() => this._remove(light.entity)}>Remove effect</button>
              </div>`
            : nothing}
          ${missing
            ? html`<p class="note" role="status">
                “${choice}” isn't on this light right now, so the event's colors will show instead.
              </p>`
            : nothing}
          <input
            type="search"
            placeholder="Search ${all.length} effects…"
            aria-label="Search effects"
            .value=${this._filter}
            @input=${(e: Event) => (this._filter = (e.target as HTMLInputElement).value)}
          />

          <div class="list" role="radiogroup" aria-label="Effect">
            <button class="row colors" role="radio" aria-checked=${choice === null} @click=${() => pick(null)}>
              🎨 Use the event's colors
            </button>
            ${effects.map((effect) => {
              const favorite = this._favorites.includes(effect);
              return html`<div class="item">
                <button class="row" role="radio" aria-checked=${choice === effect} @click=${() => pick(effect)}>
                  ${effect}
                </button>
                <button
                  class="star ${favorite ? "on" : ""}"
                  aria-pressed=${favorite}
                  aria-label="Favorite ${effect}"
                  title=${favorite ? "Remove from favorites" : "Keep at the top"}
                  @click=${() => this._toggleFavorite(effect)}
                >
                  ${favorite ? "★" : "☆"}
                </button>
              </div>`;
            })}
            ${effects.length === 0 ? html`<p class="muted">No effects match.</p>` : nothing}
          </div>

          ${this._error ? html`<p class="error" role="alert">${this._error}</p>` : nothing}

          <div class="actions">
            ${light.trying
              ? html`<button @click=${() => this._call("resume_light", { light_entity: light.entity })}>
                  ⏹️ Stop
                </button>`
              : html`<button
                  ?disabled=${choice === null || missing}
                  title="Plays it on the light for a minute, then goes back to the schedule"
                  @click=${() =>
                    this._call("play_effect", {
                      light_entity: light.entity,
                      effect: choice,
                      duration_minutes: TRY_MINUTES,
                    })}
                >
                  ▶️ Try it (1 min)
                </button>`}
            <span class="right">
              <button @click=${this._close}>Close</button>
              <button class="primary" @click=${this._save}>Save</button>
            </span>
          </div>
        </div>
      </div>
    `;
  }

  static styles = css`
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    .dialog {
      background: var(--cc-bg);
      color: var(--cc-text);
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius);
      padding: 20px;
      box-sizing: border-box;
      width: min(460px, 94vw);
      max-height: 88vh;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    h3,
    p {
      margin: 0;
    }
    .muted {
      color: var(--cc-muted);
    }
    .light {
      font-weight: 600;
    }
    .error {
      color: var(--cc-red);
    }
    .note {
      border-left: 3px solid var(--cc-accent);
      padding-left: 10px;
    }
    .saved {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      overflow-wrap: anywhere;
    }
    .saved button {
      flex: none;
    }
    label {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    button,
    input,
    select {
      background: var(--cc-s1);
      color: var(--cc-text);
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius);
      padding: 10px 12px;
      font: inherit;
      font-size: 14px;
      min-width: 0;
    }
    select {
      flex: 1;
    }
    button {
      cursor: pointer;
    }
    button:hover:not(:disabled) {
      border-color: var(--cc-accent);
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .list {
      overflow-y: auto;
      min-height: 120px;
      flex: 1 1 320px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .item {
      display: flex;
      gap: 4px;
    }
    .row {
      flex: 1;
      text-align: left;
      overflow-wrap: anywhere;
    }
    .colors {
      flex: none;
    }
    .row[aria-checked="true"] {
      border-color: var(--cc-accent);
      box-shadow: inset 4px 0 0 var(--cc-accent);
      font-weight: 600;
    }
    .star {
      width: 44px;
      color: var(--cc-muted);
    }
    .star.on {
      color: var(--cc-accent);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 10px;
    }
    .right {
      display: flex;
      gap: 10px;
      margin-left: auto;
    }
    .primary {
      background: var(--cc-accent);
      color: var(--cc-on-accent, var(--cc-s1));
      border-color: var(--cc-accent);
    }
  `;
}

function loadFavorites(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((e): e is string => typeof e === "string") : [];
  } catch {
    return [];
  }
}
