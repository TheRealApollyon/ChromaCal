import { styleMap } from "lit/directives/style-map.js";
import { countdown, countdownText, hudStyles, lastLightOff, renderBar, renderLightRows, renderRing } from "./hud.js";
import { effectFor, effectStyles, renderEffect } from "./effects.js";
import { lookStyles } from "./looks.js";
import { artStyles, renderArt } from "./art.js";
import { LOOK_KITS, moreLookStyles } from "./more-looks.js";
import { renderScene, sceneFor, sceneStyles } from "./scenes.js";
import {
  accentColor,
  OPTION_HELP,
  OPTION_LABELS,
  settingsForm,
  type Field,
  type FieldSection,
  readOptions,
  type TonightOptions,
  type Effect,
  type Look,
} from "./tonight-options.js";
import { LitElement, html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import type {
  CardSuggestion,
  ChromaCalCardConfig,
  ChromaCalHouseCardConfig,
  ChromaCalTonightCardConfig,
  HomeAssistant,
  PanelInfo,
} from "./types";
import {
  buildViewModel,
  groupMembers,
  type CustomEventMode,
  type CustomEventModel,
  type LightCardModel,
  type PanelViewModel,
  type SkipModel,
  type UpcomingEventModel,
} from "./grouping";
import { effectList, type EffectLight } from "./effect-picker";
import { ALERT_SETTLE_MS, findAlerts, outsideHours, type LightAlert } from "./alerts";
import { nativeThemeVars, presetThemeVars, PRESET_IDS, PRESET_LABELS, type PresetId } from "./theme";
import {
  addMinutesToHHMM,
  buildTimelineMarks,
  kelvinToHex,
  warmWhitePreview,
  warmWhiteSpan,
  displayRange,
  displayTime,
  effectiveWarmwhiteTime,
  isUse12Hour,
  resolveUse12Hour,
  setUse12Hour,
  formatCountdown,
  formatFadeSeconds,
  formatHour,
  hhmmToWindowMinutes,
  nightNowMinutes,
  segmentPosition,
  timelineView,
  fadeInSpan,
} from "./timeline";
import {
  BLOCK_TITLES,
  canHide,
  defaultLayout,
  matchesStarter,
  PANEL_ACCENTS,
  type PanelAccent,
  STARTERS,
  useStarter,
  loadLayout,
  moveBlock,
  parseLayout,
  saveLayout,
  toggleHidden,
  type BlockId,
  type ColumnId,
  type PanelLayout,
  type SectionId,
} from "./layout";

const THEME_STORAGE_KEY = "chromacal-panel-theme-preset";
/** Alerts hidden on this screen, and the day they were hidden. */
const HIDDEN_ALERTS_STORAGE_KEY = "chromacal-hidden-alerts";
/** Remembers whether House View was left open, across dashboard switches. */
const HOUSE_VIEW_OPEN_STORAGE_KEY = "chromacal-house-view-open";

/** Multi-color cycling events get the same "spinning" glow pulse v1 used
 * for its color orb -- ported at the same threshold v1 hardcoded. */
const SPINNING_COLOR_THRESHOLD = 5;

/** Tonight's Schedule -- one row in the phase-by-phase list.
 * "point" is a single moment (done/upcoming only, no "active" state --
 * matches v1's schedRow() for non-range markers); "segment" is a real
 * night-segment with a start/end range, so it can be currently active,
 * not just done/upcoming; "feature" is v1's featRow() -- a config value
 * with its own on/off pill (Color Fade-In, Warm White, Dim Out, Verify
 * Off), independent of done/active since these aren't schedule events.
 * Read-only display this pass, no inline editing -- the pill reflects
 * real config state but isn't clickable like v1's own (which called
 * toggleNightFeature() directly; this project's settings live in the
 * config flow instead). See coordinator.py's LightConfig for where
 * these values actually come from. */
type ScheduleRow =
  | { kind: "point"; label: string; time: string; done: boolean }
  | { kind: "segment"; label: string; time: string; done: boolean; active: boolean; color: string | null }
  | { kind: "feature"; label: string; value: string; isOn: boolean };

/** coordinator.py's ManualOverride source tags -- see
 * _OVERRIDE_SOURCE_FORCE_WHITE/_SALUTE/_EMERGENCY/_COLOR_OVERRIDE/
 * _TEST_TONIGHT. The last two (Quick Controls) get the existing
 * banner/label mechanism for free -- no new sensor attribute needed. */
const OVERRIDE_LABELS: Record<string, string> = {
  force_white: "Force White",
  salute: "21 Gun Salute",
  emergency: "Emergency Mode",
  color_override: "Color Override",
  test_tonight: "Test Tonight's Color",
};

/** Quick Controls' Force White dropdown -- matches v1's own
 * Force White options. */
const FORCE_WHITE_KELVIN_OPTIONS: { value: number; label: string }[] = [
  { value: 1800, label: "🕯️ Candle (1800K)" },
  { value: 2700, label: "Warm (2700K)" },
  { value: 3500, label: "Soft White (3500K)" },
  { value: 4000, label: "Neutral (4000K)" },
  { value: 5000, label: "Daylight (5000K)" },
  { value: 6500, label: "✨ Jesus Lights (6500K)" },
];

/** Quick Controls' Color Override duration dropdown -- matches v1's own
 * override duration options. 0 = indefinite. */
const COLOR_OVERRIDE_DURATION_OPTIONS: { value: number; label: string }[] = [
  { value: 15, label: "15 minutes" },
  { value: 30, label: "30 minutes" },
  { value: 60, label: "1 hour" },
  { value: 120, label: "2 hours" },
  { value: 0, label: "Until I turn it off" },
];

/** Force White holds until it's turned off unless a shorter hold is picked
 * (0 = "Until I turn it off"), the same as the Force White button entity.
 * The full light card's only Force White is the Quick Controls one, so a
 * single tap there must give white that stays. */
const FORCE_WHITE_DEFAULT_HOLD = 0;

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Mirrors engine.py's _PERSONAL_ICONS. */
const CUSTOM_EVENT_ICONS: Record<string, string> = {
  personal: "🎂",
  celebration: "🎉",
  tribute: "🎖️",
  memorial: "🕯️",
};

const CUSTOM_EVENT_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: "personal", label: "🎂 Personal" },
  { value: "celebration", label: "🎉 Celebration" },
  { value: "tribute", label: "🎖️ Tribute" },
  { value: "memorial", label: "🕯️ Memorial" },
];

const CUSTOM_MODE_BADGES: Record<CustomEventMode, string> = {
  override: "Overrides",
  with: "Shares night",
  fallback: "Quiet nights",
};

/** The custom-event modal's working copy. `id` null = creating. */
interface CustomEventDraft {
  id: string | null;
  name: string;
  eventType: string;
  colors: string[];
  pickerValue: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  endTouched: boolean;
  repeat: "yearly" | "once";
  year: number;
  startTime: string | null;
  endTime: string | null;
  allLights: boolean;
  lights: string[];
  mode: CustomEventMode;
  overrideFill: "warm" | "normal";
  priority: number;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const value = parseInt(clean, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function rgbToHex(rgb: number[]): string {
  return `#${rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
}

@customElement("chromacal-panel")
export class ChromaCalPanel extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ type: Boolean }) narrow = false;
  @property({ attribute: false }) panel?: PanelInfo;

  @state() private _themePreset: PresetId = "native";
  @state() private _skipFilter = "";
  @state() private _manageSkipsOpen = false;
  @state() private _controlsOpen = false;
  @state() private _houseViewOpen = localStorage.getItem(HOUSE_VIEW_OPEN_STORAGE_KEY) === "1";
  @state() protected _houseViewLoadFailed = false;
  /** Which sections this HA user keeps open -- see layout.ts. Starts from
   * the defaults (and this browser's old House View choice) until the
   * user's saved layout arrives. */
  @state() private _layout: PanelLayout = defaultLayout(this._houseViewOpen);
  private _layoutRequested = false;

  /** Color Override modal state -- null means closed. This is the
   * Upcoming Events 🎨 button's modal (persists against an EVENT by
   * name, via chromacal.set_color_override) -- NOT Quick Controls' own
   * Color Override below, a different v1 feature entirely. */
  @state() private _colorModalEvent: string | null = null;
  @state() private _colorModalColors: string[] = [];
  @state() private _colorModalPickerValue = "#ffffff";

  /** The event whose light effect is being chosen (null = closed). */
  @state() private _effectEvent: string | null = null;

  private static readonly MAX_COLORS = 6;

  /** Custom Events: the create/edit modal's draft (null = closed), its
   * inline service error, and whether the full list is expanded. */
  @state() private _customDraft: CustomEventDraft | null = null;
  @state() private _customError: string | null = null;
  @state() private _customSaving = false;
  @state() private _customListOpen = false;

  /** Quick Controls state. _forceWhiteKelvin remembers each
   * light's last-selected dropdown value independently (keyed by
   * light_entity) so switching one light's Kelvin choice doesn't affect
   * another's. _quickColorOverride is this modal's state, null when
   * closed -- same single-modal-at-a-time convention as the event-color
   * modal above (there's never a reason to need both open at once). */
  @state() private _forceWhiteKelvin: Record<string, number> = {};
  /** Force White hold time per light, in minutes (0 = until Stop). */
  @state() private _forceWhiteHold: Record<string, number> = {};
  @state() private _quickColorOverride: { lightEntity: string; color: string; duration: number } | null =
    null;

  /** Footer clock -- ticks every second, same as v1's own update loop
   * (`footer-clock.textContent = new Date().toLocaleTimeString()`). */
  @state() private _clockText = "";
  private _clockInterval?: ReturnType<typeof setInterval>;

  connectedCallback(): void {
    super.connectedCallback();
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored && (PRESET_IDS as readonly string[]).includes(stored)) {
      this._themePreset = stored as PresetId;
    }
    this._applyThemeAttribute();

    if (!this._isPanel) return;
    if (this._houseViewOpen) this._loadHouseView();

    this._clockText = new Date().toLocaleTimeString(undefined, { hour12: isUse12Hour() });
    this._clockInterval = setInterval(() => {
      this._clockText = new Date().toLocaleTimeString(undefined, { hour12: isUse12Hour() });
    }, 1000);
  }

  /** False on the dashboard cards, which have no clock to keep ticking and
   * no House View section to open. */
  protected get _isPanel(): boolean {
    return true;
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this._clockInterval);
  }

  /** The dashboard card has no sections, so it never loads or saves a layout. */
  protected get _usesSavedLayout(): boolean {
    return true;
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    if (this.hass && !this._layoutRequested && this._usesSavedLayout) {
      this._layoutRequested = true;
      void loadLayout(this.hass).then((raw) => {
        if (raw === null) return;
        this._layout = parseLayout(raw, this._layout);
        this._followLayout();
      });
    }
  }

  /** Brings the page in line with a layout that was just loaded or picked. */
  private _followLayout(): void {
    const { open, theme, accent } = this._layout;
    if (open.house !== this._houseViewOpen) {
      this._houseViewOpen = open.house;
      localStorage.setItem(HOUSE_VIEW_OPEN_STORAGE_KEY, open.house ? "1" : "0");
      if (open.house) this._loadHouseView();
    }
    if (theme && theme !== this._themePreset) {
      this._themePreset = theme;
      localStorage.setItem(THEME_STORAGE_KEY, theme); // this device's cards use it too
      this._applyThemeAttribute();
    }
    if (accent) {
      this.style.setProperty("--cc-accent", PANEL_ACCENTS[accent]);
      this.style.setProperty("--cc-on-accent", "#fff");
    } else {
      this.style.removeProperty("--cc-accent");
      this.style.removeProperty("--cc-on-accent");
    }
  }

  /** A section opened or closed by the user. <details> also fires toggle
   * when the panel itself sets `open`, so only a real change is saved. */
  private _setSectionOpen(id: SectionId, open: boolean): void {
    if (this._layout.open[id] === open) return;
    this._layout = { ...this._layout, open: { ...this._layout.open, [id]: open } };
    void saveLayout(this.hass, this._layout);
  }

  /**
   * How far apart (as % of the timeline bar) two labels need to be to share
   * a line, from the bar's real width last time it was drawn -- about 64px.
   * So a wide monitor keeps SUNSET next to NOW where a phone has to move it.
   * (The panel redraws every second for the footer clock, so this follows
   * window resizes without its own listener.)
   */
  private _timelineGapPct(lightEntity: string): number {
    const card = this.renderRoot?.querySelector(`.light-card[data-light-entity="${CSS.escape(lightEntity)}"] .timeline`);
    const width = (card as HTMLElement | null)?.clientWidth ?? 0;
    return width > 0 ? Math.min(30, Math.max(2, (64 / width) * 100)) : 9;
  }

  /** The real installed integration version, e.g. "2.6.1" -- read from the
   * panel's own module_url (frontend.py's _module_url() cache-busts it
   * with "?v=<manifest version>" on every registration), not hardcoded
   * here where it would silently drift from what's actually installed.
   * Empty when `panel` isn't populated (e.g. the compact card, which never
   * renders a footer at all -- see ChromaCalCard's own render() override). */
  private _panelVersion(): string {
    const moduleUrl = this.panel?.config?._panel_custom as { module_url?: string } | undefined;
    const url = moduleUrl?.module_url;
    if (!url) return "";
    try {
      return new URL(url, window.location.origin).searchParams.get("v") ?? "";
    } catch {
      return "";
    }
  }

  private _applyThemeAttribute(): void {
    if (this._themePreset === "native") {
      this.removeAttribute("data-theme");
    } else {
      this.setAttribute("data-theme", this._themePreset);
    }
  }

  private _onThemeChange(event: Event): void {
    this._setLayout({ ...this._layout, theme: (event.target as HTMLSelectElement).value as PresetId });
  }

  private _callService(
    domain: string,
    service: string,
    entityId: string | null,
  ): void {
    if (!entityId) return;
    this.hass.callService(domain, service, { entity_id: entityId });
  }

  private _pressButton(entityId: string | null): void {
    this._callService("button", "press", entityId);
  }

  protected _toggleSwitch(entityId: string | null, isOn: boolean): void {
    this._callService("switch", isOn ? "turn_off" : "turn_on", entityId);
  }

  /** House View's Three.js/GLTFLoader/OrbitControls weight (~800KB
   * minified) lives in its own code-split chunk (see esbuild.config.mjs)
   * and is never imported at module scope -- this dynamic import() is the
   * only thing that ever pulls it in, and only fires the first time this
   * section is actually opened. Fire-and-forget: the custom element
   * upgrades automatically once its module registers it, even if
   * `<chromacal-house-view>` already rendered a beat earlier. */
  private _onHouseViewToggle(e: Event): void {
    const open = (e.target as HTMLDetailsElement).open;
    if (open === this._houseViewOpen) return;
    this._houseViewOpen = open;
    localStorage.setItem(HOUSE_VIEW_OPEN_STORAGE_KEY, open ? "1" : "0");
    this._setSectionOpen("house", open);
    if (open) this._loadHouseView();
  }

  protected _loadHouseView(): void {
    // After an update, a tab that still holds the previous panel code asks
    // for the previous House View file, which the update removed. Say so
    // instead of leaving the section silently empty.
    import("./house-view.js").then(
      () => (this._houseViewLoadFailed = false),
      () => (this._houseViewLoadFailed = true),
    );
  }

  private _setTonightPick(eventName: string): void {
    // Not entity-targeted -- Tonight's Pick applies to every configured
    // light at once (see coordinator.py's tonight_pick field docstring),
    // and calling this again with the same event toggles it back off.
    this.hass.callService("chromacal", "set_tonight_pick", { event_name: eventName });
  }

  private _openColorModal(event: UpcomingEventModel): void {
    this._colorModalEvent = event.name;
    // Pre-fill from the current override if there is one, same as v1's
    // openEventColorModal() -- otherwise start from the event's own
    // built-in default colors, not an empty list.
    this._colorModalColors = [...(event.overrideColors ?? event.colors)];
  }

  private _closeColorModal(): void {
    this._colorModalEvent = null;
    this._colorModalColors = [];
  }

  /** Configuration changes (custom events, color overrides, permanent
   * skips, light order, House View setup) are admin-only on the backend, so their
   * controls are hidden for other users instead of failing on click.
   * Missing user info defaults to showing them; the backend enforces the
   * rule either way. */
  private get _isAdmin(): boolean {
    return this.hass?.user?.is_admin ?? true;
  }

  private _saveColorOverride(): void {
    if (!this._colorModalEvent || this._colorModalColors.length === 0) return;
    this.hass.callService("chromacal", "set_color_override", {
      event_name: this._colorModalEvent,
      colors: this._colorModalColors,
    });
    this._closeColorModal();
  }

  private _resetColorOverride(): void {
    if (!this._colorModalEvent) return;
    this.hass.callService("chromacal", "reset_color_override", {
      event_name: this._colorModalEvent,
    });
    this._closeColorModal();
  }

  // ── Quick Controls ─────────────────────────────────────────

  private _onForceWhiteKelvinChange(lightEntity: string, e: Event): void {
    const value = Number((e.target as HTMLSelectElement).value);
    this._forceWhiteKelvin = { ...this._forceWhiteKelvin, [lightEntity]: value };
  }

  private _onForceWhiteHoldChange(lightEntity: string, e: Event): void {
    const value = Number((e.target as HTMLSelectElement).value);
    this._forceWhiteHold = { ...this._forceWhiteHold, [lightEntity]: value };
  }

  protected _fireForceWhiteCustom(lightEntity: string): void {
    const kelvin = this._forceWhiteKelvin[lightEntity] ?? FORCE_WHITE_KELVIN_OPTIONS[1].value; // 2700K default
    const hold = this._forceWhiteHold[lightEntity] ?? FORCE_WHITE_DEFAULT_HOLD;
    this.hass.callService("chromacal", "force_white", {
      light_entity: lightEntity,
      kelvin,
      duration_minutes: hold,
    });
  }

  /** Ends this light's Force White, Color Override or Test Tonight's Color
   * and puts it back on its schedule. */
  protected _resumeLight(lightEntity: string): void {
    this.hass.callService("chromacal", "resume_light", { light_entity: lightEntity });
  }

  private _openQuickColorOverride(lightEntity: string): void {
    this._quickColorOverride = { lightEntity, color: "#ff5000", duration: 30 };
  }

  private _closeQuickColorOverride(): void {
    this._quickColorOverride = null;
  }

  private _applyQuickColorOverride(): void {
    if (!this._quickColorOverride) return;
    const { lightEntity, color, duration } = this._quickColorOverride;
    this.hass.callService("chromacal", "fire_color_override", {
      light_entity: lightEntity,
      color,
      duration_minutes: duration,
    });
    this._closeQuickColorOverride();
  }

  render() {
    if (!this.hass) return nothing;
    // Times follow the Time format in the user's HA profile (12 or 24 hour).
    setUse12Hour(resolveUse12Hour(this.hass.locale));
    const model = buildViewModel(this.hass);

    return html`
      <div class="root ${this.narrow ? "narrow" : ""}">
        <div class="hero">
          <h1 class="hero-brand">
            <img class="hero-logo" src="/chromacal_static/brand/icon.png" alt="" />
            <span class="logo-c" style="color:#2563EB">C</span
            ><span class="logo-c" style="color:#CC2200">H</span
            ><span class="logo-c" style="color:#D4750A">R</span
            ><span class="logo-c" style="color:#2ECC71">O</span
            ><span class="logo-c" style="color:#CC44FF">M</span
            ><span class="logo-c" style="color:#007E88">A</span
            ><span class="logo-c" style="color:#E8B84B">C</span
            ><span class="logo-c" style="color:#CC3377">A</span
            ><span class="logo-c" style="color:#00C8E8">L</span>
          </h1>
          <div class="hero-line1">The whole world celebrates with light.</div>
          <div class="hero-line2">Now you can too.</div>
        </div>

        <header>
          <div class="header-group everyday">
            <button
              class="control-btn"
              ?disabled=${!model.globals.catchUpEntityId}
              @click=${() => this._pressButton(model.globals.catchUpEntityId)}
            >
              Catch Up / Sync
            </button>
            <button
              class="control-btn"
              ?disabled=${!model.globals.stopEntityId}
              @click=${() => this._pressButton(model.globals.stopEntityId)}
            >
              Stop
            </button>
            <button
              class="emergency-toggle ${model.globals.emergencyOn ? "active" : ""}"
              ?disabled=${!model.globals.emergencyEntityId}
              @click=${() =>
                this._toggleSwitch(model.globals.emergencyEntityId, model.globals.emergencyOn)}
              title="Emergency Mode: flashes an alert pattern until you turn it off"
            >
              Emergency Mode ${model.globals.emergencyOn ? "(Active)" : ""}
            </button>
          </div>
          <div class="header-group setup">
            ${this._isAdmin
              ? html`<a
                  class="settings-link"
                  href="/config/integrations/integration/chromacal"
                  title="Manage lights, categories, and region in Settings"
                >
                  Manage Lights &amp; Categories
                </a>`
              : nothing}
            <button
              class="settings-link"
              aria-pressed=${this._customizing ? "true" : "false"}
              @click=${() => (this._customizing = !this._customizing)}
            >
              Customize Layout
            </button>
            <label class="theme-picker">
              <span class="visually-hidden">Panel theme</span>
              <select @change=${this._onThemeChange} .value=${this._themePreset}>
                ${PRESET_IDS.map(
                  (id) => html`<option value=${id} ?selected=${id === this._themePreset}>
                    ${PRESET_LABELS[id]}
                  </option>`,
                )}
              </select>
            </label>
          </div>
        </header>

        ${this._customizing
          ? html`<div class="customize-note" role="status">
              <span>
                Pick a layout and colors, then move or hide sections to suit you. This only changes your own view, and Force White
                always stays on the page.
              </span>
              <button class="control-btn" @click=${this._resetLayout}>Reset</button>
              <button class="control-btn control-btn-primary" @click=${() => (this._customizing = false)}>
                Done
              </button>
            </div>
            ${this._renderLooks()}`
          : nothing}

        ${this._renderAlerts(model)}

        <div class="page-grid ${this.narrow ? "narrow" : ""}">
          <main class="main-col">${this._renderColumn("main", model)}</main>
          <aside class="side-col">${this._renderColumn("side", model)}</aside>
        </div>

        ${this._colorModalEvent ? this._renderColorModal() : nothing}
        ${this._effectEvent ? this._renderEffectPicker(model) : nothing}
        ${this._quickColorOverride ? this._renderQuickColorOverrideModal() : nothing}
        ${this._customDraft ? this._renderCustomModal(model) : nothing}

        <footer>
          <strong>Honor your heritage. Light your home.</strong> ·
          ChromaCal <span>v${this._panelVersion()}</span> ·
          <a href="https://github.com/TheRealApollyon/ChromaCal" target="_blank" rel="noopener">GitHub</a> ·
          <a href=${this._reportProblemUrl()} target="_blank" rel="noopener">Report a problem</a> ·
          <span>${this._clockText}</span>
        </footer>
      </div>
    `;
  }

  @state() private _hiddenAlerts: string[] = readHiddenAlerts();
  /** When each alert that needs time to settle was first seen. */
  private _alertSeen = new Map<string, number>();

  private _currentAlerts(model: PanelViewModel): LightAlert[] {
    const now = new Date();
    const found = findAlerts(this.hass, model.lights, now.getHours() + now.getMinutes() / 60);
    const ids = new Set(found.map((alert) => alert.id));
    for (const id of this._alertSeen.keys()) if (!ids.has(id)) this._alertSeen.delete(id);
    return found.filter((alert) => {
      if (this._hiddenAlerts.includes(alert.id)) return false;
      if (!alert.settle) return true;
      if (!this._alertSeen.has(alert.id)) this._alertSeen.set(alert.id, now.getTime());
      return now.getTime() - this._alertSeen.get(alert.id)! >= ALERT_SETTLE_MS;
    });
  }

  private _hideAlert(id: string): void {
    this._hiddenAlerts = [...this._hiddenAlerts, id];
    try {
      localStorage.setItem(
        HIDDEN_ALERTS_STORAGE_KEY,
        JSON.stringify({ day: new Date().toDateString(), ids: this._hiddenAlerts }),
      );
    } catch {
      // Storage blocked: it stays hidden until the page is reloaded.
    }
  }

  /** Only there when something is wrong, so it means something when it is. */
  protected _renderAlerts(model: PanelViewModel) {
    const alerts = this._currentAlerts(model);
    if (alerts.length === 0) return nothing;
    return html`<section class="alerts" role="status" aria-label="Needs attention">
      ${alerts.map(
        (alert) => html`<div class="alert-row">
          <span class="alert-text">⚠️ ${alert.text}</span>
          ${alert.stopWhite
            ? html`<button class="move-btn" @click=${() => this._resumeLight(alert.stopWhite!)}>Stop White</button>`
            : nothing}
          <button
            class="move-btn"
            title="Hide this on this screen until tomorrow"
            aria-label="Hide until tomorrow: ${alert.text}"
            @click=${() => this._hideAlert(alert.id)}
          >
            ✕
          </button>
        </div>`,
      )}
    </section>`;
  }

  /** One movable block of the page. Null: this person doesn't have it. */
  private _renderBlock(id: BlockId, model: PanelViewModel) {
    switch (id) {
      case "lights":
        return html`${this._renderLightSections(model)} ${this._renderNotes(model)}`;
      case "upcoming":
        return html`<details
          class="collapsible-section upcoming-section"
          ?open=${this._layout.open.upcoming}
          @toggle=${(e: Event) =>
            this._setSectionOpen("upcoming", (e.target as HTMLDetailsElement).open)}
        >
          <summary>Upcoming Events</summary>
          ${this._isAdmin
            ? html`<div class="upcoming-header">
                <button class="control-btn" @click=${() => this._openCustomModal(null)}>＋ Custom Event</button>
              </div>`
            : nothing}
          ${this._renderCustomEventList(model)}
          ${model.upcomingEvents.length === 0
            ? html`<p class="muted">No events in the next 45 days for your selected categories.</p>`
            : html`<div class="upcoming-list">
                ${model.upcomingEvents.map((event) => this._renderUpcomingRow(event, model))}
              </div>`}
          ${this._renderNotesOffer(model)}
        </details>`;
      case "house":
        return html`<details
          class="collapsible-section house-view-section"
          ?open=${this._houseViewOpen}
          @toggle=${this._onHouseViewToggle}
        >
          <summary>House View</summary>
          ${this._houseViewOpen && this._houseViewLoadFailed
            ? html`<p class="house-view-reload">
                ChromaCal was updated since this page loaded. Reload the page (Ctrl+Shift+R) to
                open House View.
              </p>`
            : nothing}
          ${this._houseViewOpen && !this._houseViewLoadFailed
            ? html`<chromacal-house-view
                .hass=${this.hass}
                .model=${model.houseView}
                .lights=${model.lights}
              ></chromacal-house-view>`
            : nothing}
        </details>`;
      case "skips":
        return html`<section class="skip-section">
          <h2>Tonight's Skips</h2>
          ${model.tonightSkips.length === 0
            ? html`<p class="muted">Nothing skipped tonight.</p>`
            : html`<div class="chip-row">
                ${model.tonightSkips.map((skip) => this._renderSkipChip(skip))}
              </div>`}
        </section>`;
      case "controls":
        return html`<details
          class="collapsible-section"
          ?open=${this._controlsOpen}
          @toggle=${(e: Event) => (this._controlsOpen = (e.target as HTMLDetailsElement).open)}
        >
          <summary>Controls</summary>
          <div class="controls-bar">
            <button
              class="control-btn"
              ?disabled=${!model.globals.saluteEntityId}
              @click=${() => this._pressButton(model.globals.saluteEntityId)}
            >
              ${model.globals.saluteRunning ? "Cancel Salute" : "21 Gun Salute"}
            </button>
          </div>
        </details>`;
      case "manage":
        return html`<details
        class="collapsible-section"
        ?open=${this._manageSkipsOpen}
        @toggle=${(e: Event) => (this._manageSkipsOpen = (e.target as HTMLDetailsElement).open)}
      >
        <summary>Manage Skips (${model.permanentSkips.length} events)</summary>
        <input
          type="search"
          placeholder="Filter events..."
          .value=${this._skipFilter}
          @input=${(e: Event) => (this._skipFilter = (e.target as HTMLInputElement).value)}
        />
        <div class="chip-row">
          ${model.permanentSkips
            .filter((skip) =>
              skip.eventName.toLowerCase().includes(this._skipFilter.toLowerCase()),
            )
            .map((skip) => this._renderSkipChip(skip))}
        </div>
      </details>`;
    }
  }

  /** Customize layout is on: each block shows a bar to move or hide it. */
  @state() private _customizing = false;

  private _renderColumn(column: ColumnId, model: PanelViewModel) {
    const mine = this._layout.order[column].filter((id) => id !== "manage" || this._isAdmin);
    const shown = this._customizing ? mine : mine.filter((id) => !this._layout.hidden.includes(id));
    // Keyed, so moving a block moves it instead of rebuilding its neighbors.
    return repeat(
      shown,
      (id) => id,
      (id) => html`<div class="block">
        ${this._customizing ? this._renderBlockBar(column, id, mine) : nothing}
        ${this._customizing && id !== "lights" ? nothing : this._renderBlock(id, model)}
      </div>`,
    );
  }

  private _renderBlockBar(column: ColumnId, id: BlockId, mine: BlockId[]) {
    const title = BLOCK_TITLES[id];
    const hidden = this._layout.hidden.includes(id);
    const index = mine.indexOf(id);
    return html`<div class="block-bar ${hidden ? "off" : ""}" data-block=${id}>
      <span class="block-title">${title}${hidden ? " (hidden)" : ""}</span>
      <button
        class="move-btn"
        data-dir="up"
        ?disabled=${index === 0}
        aria-label="Move ${title} up"
        @click=${() => this._moveBlock(column, id, "up", mine)}
      >
        ▲
      </button>
      <button
        class="move-btn"
        data-dir="down"
        ?disabled=${index === mine.length - 1}
        aria-label="Move ${title} down"
        @click=${() => this._moveBlock(column, id, "down", mine)}
      >
        ▼
      </button>
      ${canHide(id)
        ? html`<button
            class="move-btn block-hide"
            aria-label="${hidden ? "Show" : "Hide"} ${title}"
            @click=${() => this._setLayout(toggleHidden(this._layout, id))}
          >
            ${hidden ? "Show" : "Hide"}
          </button>`
        : html`<span class="muted block-hide">Always shown</span>`}
    </div>`;
  }

  private _setLayout(layout: PanelLayout): void {
    this._layout = layout;
    this._followLayout();
    void saveLayout(this.hass, layout);
  }

  private async _moveBlock(column: ColumnId, id: BlockId, direction: "up" | "down", mine: BlockId[]) {
    this._setLayout(moveBlock(this._layout, column, id, direction, mine));
    // Keep the keyboard on the block that moved, so it can move again.
    await this.updateComplete;
    const buttons = [
      ...this.renderRoot.querySelectorAll<HTMLButtonElement>(`.block-bar[data-block="${id}"] [data-dir]`),
    ].filter((button) => !button.disabled);
    (buttons.find((button) => button.dataset.dir === direction) ?? buttons[0])?.focus();
  }

  private _resetLayout(): void {
    const { order, hidden } = defaultLayout();
    this._setLayout({ ...this._layout, order, hidden, theme: "native", accent: null });
  }

  /** Pick a starting layout, a theme and an accent color. */
  private _renderLooks() {
    const layout = this._layout;
    return html`<div class="looks">
      <h3>Start from a layout</h3>
      <div class="look-row">
        ${STARTERS.map(
          (starter) => html`<button
            class="look-btn"
            aria-pressed=${matchesStarter(layout, starter.layout) ? "true" : "false"}
            @click=${() => this._setLayout(useStarter(this._layout, starter.layout))}
          >
            <b>${starter.name}</b><span>${starter.about}</span>
          </button>`,
        )}
      </div>
      <h3>Colors</h3>
      <div class="look-row">
        ${PRESET_IDS.map(
          (id) => html`<button
            class="look-btn"
            aria-pressed=${this._themePreset === id ? "true" : "false"}
            @click=${() => this._setLayout({ ...this._layout, theme: id })}
          >
            <b>${PRESET_LABELS[id]}</b>
          </button>`,
        )}
      </div>
      <h3>Accent color</h3>
      <div class="look-row">
        <button
          class="look-btn"
          aria-pressed=${layout.accent === null ? "true" : "false"}
          @click=${() => this._setLayout({ ...this._layout, accent: null })}
        >
          <b>From the theme</b>
        </button>
        ${(Object.keys(PANEL_ACCENTS) as PanelAccent[]).map(
          (id) => html`<button
            class="look-dot"
            style="background: ${PANEL_ACCENTS[id]}"
            title=${id}
            aria-label="${id} accent"
            aria-pressed=${layout.accent === id ? "true" : "false"}
            @click=${() => this._setLayout({ ...this._layout, accent: id })}
          >
            ${layout.accent === id ? "✓" : ""}
          </button>`,
        )}
      </div>
    </div>`;
  }

  /** GitHub's bug form with the versions filled in. Opens in the user's
   * browser; nothing is sent until they choose to submit it there. */
  private _reportProblemUrl(): string {
    const params = new URLSearchParams({ template: "bug_report.yml" });
    const version = this._panelVersion();
    if (version) params.set("chromacal_version", version);
    const haVersion = this.hass?.config?.version;
    if (haVersion) params.set("ha_version", haVersion);
    return `https://github.com/TheRealApollyon/ChromaCal/issues/new?${params.toString()}`;
  }

  private _renderColorModal() {
    const eventName = this._colorModalEvent!;
    const colors = this._colorModalColors;
    return html`
      <div class="modal-overlay" @click=${this._closeColorModal}>
        <div class="modal-dialog" @click=${(e: Event) => e.stopPropagation()}>
          <h3>Customize colors</h3>
          <p class="modal-event-name">${eventName}</p>

          ${this._renderColorEditor(
            colors,
            this._colorModalPickerValue,
            (next) => (this._colorModalColors = next),
            (value) => (this._colorModalPickerValue = value),
          )}

          <div class="modal-actions">
            <button class="control-btn" @click=${this._resetColorOverride}>Reset to default</button>
            <div class="modal-actions-right">
              <button class="control-btn" @click=${this._closeColorModal}>Cancel</button>
              <button
                class="control-btn control-btn-primary"
                ?disabled=${colors.length === 0}
                @click=${this._saveColorOverride}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /** Lights this event runs on that have effects, or had one chosen. */
  private _effectLights(event: UpcomingEventModel, model: PanelViewModel): EffectLight[] {
    return model.lights
      .filter((l) => event.allLights || event.lights.includes(l.lightEntity))
      .filter((l) => event.effects[l.lightEntity] || effectList(this.hass, l.lightEntity).length > 0)
      .map((l) => ({
        entity: l.lightEntity,
        name: l.lightName,
        trying: l.overrideSource === "color_override",
      }));
  }

  private _renderEffectPicker(model: PanelViewModel) {
    const event = model.upcomingEvents.find((e) => e.name === this._effectEvent);
    if (!event) return nothing;
    return html`<chromacal-effect-picker
      .hass=${this.hass}
      .eventName=${event.name}
      .lights=${this._effectLights(event, model)}
      .saved=${event.effects}
      @close=${() => (this._effectEvent = null)}
    ></chromacal-effect-picker>`;
  }

  /** The chip list + picker shared by the 🎨 built-in color modal and the
   * custom-event modal's Colors section. */
  private _renderColorEditor(
    colors: string[],
    pickerValue: string,
    onChange: (colors: string[]) => void,
    onPicker: (value: string) => void,
  ) {
    const move = (index: number, direction: -1 | 1) => {
      const target = index + direction;
      if (target < 0 || target >= colors.length) return;
      const next = [...colors];
      [next[index], next[target]] = [next[target], next[index]];
      onChange(next);
    };
    return html`
      <div class="modal-chip-row">
        ${colors.length === 0
          ? html`<p class="muted">No colors yet. Add at least one below.</p>`
          : colors.map(
              (color, index) => html`
                <div class="modal-chip-item">
                  <span class="modal-chip" style="background:${color}" title=${color}></span>
                  <div class="modal-chip-btns">
                    <button
                      class="chip-move-btn"
                      ?disabled=${index === 0}
                      @click=${() => move(index, -1)}
                      title="Move left"
                    >
                      ‹
                    </button>
                    <button
                      class="chip-move-btn chip-remove-btn"
                      @click=${() => onChange(colors.filter((_, i) => i !== index))}
                      title="Remove"
                    >
                      ×
                    </button>
                    <button
                      class="chip-move-btn"
                      ?disabled=${index === colors.length - 1}
                      @click=${() => move(index, 1)}
                      title="Move right"
                    >
                      ›
                    </button>
                  </div>
                </div>
              `,
            )}
      </div>

      <div class="modal-add-row">
        <input
          type="color"
          .value=${pickerValue}
          @input=${(e: Event) => onPicker((e.target as HTMLInputElement).value)}
        />
        <button
          class="control-btn"
          ?disabled=${colors.length >= ChromaCalPanel.MAX_COLORS}
          @click=${() => onChange([...colors, pickerValue])}
        >
          Add color
        </button>
      </div>
    `;
  }

  // ── Custom Events ────────────────────────────────────────────────────

  private _newCustomDraft(): CustomEventDraft {
    const today = new Date();
    const month = today.getMonth() + 1;
    const day = today.getDate();
    return {
      id: null,
      name: "",
      eventType: "personal",
      colors: [],
      pickerValue: "#ff69b4",
      startMonth: month,
      startDay: day,
      endMonth: month,
      endDay: day,
      endTouched: false,
      repeat: "yearly",
      year: today.getFullYear(),
      startTime: null,
      endTime: null,
      allLights: true,
      lights: [],
      mode: "fallback",
      overrideFill: "warm",
      priority: 5,
    };
  }

  private _openCustomModal(event: CustomEventModel | null, focusColors = false): void {
    this._customError = null;
    this._customSaving = false;
    this._customDraft = event
      ? {
          id: event.id,
          name: event.name,
          eventType: event.eventType,
          colors: [...event.colors],
          pickerValue: event.colors[0] ?? "#ff69b4",
          startMonth: event.startMonth,
          startDay: event.startDay,
          endMonth: event.endMonth,
          endDay: event.endDay,
          endTouched: true,
          repeat: event.repeat,
          year: event.year ?? new Date().getFullYear(),
          startTime: event.startTime,
          endTime: event.endTime,
          allLights: event.allLights,
          lights: [...event.lights],
          mode: event.mode,
          overrideFill: event.overrideFill,
          priority: event.priority,
        }
      : this._newCustomDraft();
    if (focusColors) {
      void this.updateComplete.then(() =>
        this.renderRoot.querySelector("#ce-colors")?.scrollIntoView({ block: "center" }),
      );
    }
  }

  private _closeCustomModal(): void {
    this._customDraft = null;
    this._customError = null;
  }

  private _updateDraft(changes: Partial<CustomEventDraft>): void {
    if (!this._customDraft) return;
    const next = { ...this._customDraft, ...changes };
    // The end date follows the start date until the user sets it themselves.
    if (!next.endTouched && ("startMonth" in changes || "startDay" in changes)) {
      next.endMonth = next.startMonth;
      next.endDay = next.startDay;
    }
    this._customDraft = next;
  }

  private async _saveCustomEvent(): Promise<void> {
    const d = this._customDraft;
    if (!d) return;
    const fields: Record<string, unknown> = {
      name: d.name,
      event_type: d.eventType,
      colors: d.colors,
      mode: d.mode,
      override_fill: d.overrideFill,
      priority: d.priority,
      repeat: d.repeat,
      start_month: d.startMonth,
      start_day: d.startDay,
      end_month: d.endMonth,
      end_day: d.endDay,
      year: d.repeat === "once" ? d.year : null,
      start_time: d.startTime,
      end_time: d.endTime,
      all_lights: d.allLights,
      lights: d.allLights ? [] : d.lights,
    };
    this._customSaving = true;
    this._customError = null;
    try {
      if (d.id) {
        await this.hass.callService("chromacal", "update_custom_event", { event_id: d.id, ...fields });
      } else {
        await this.hass.callService("chromacal", "create_custom_event", fields);
      }
      this._closeCustomModal();
    } catch (err) {
      this._customError = (err as { message?: string })?.message ?? String(err);
    } finally {
      this._customSaving = false;
    }
  }

  private async _deleteCustomEvent(event: { id: string; name: string }): Promise<boolean> {
    if (!confirm(`Delete "${event.name}"? This can't be undone.`)) return false;
    try {
      await this.hass.callService("chromacal", "delete_custom_event", { event_id: event.id });
      return true;
    } catch (err) {
      alert((err as { message?: string })?.message ?? String(err));
      return false;
    }
  }

  private _customDateSummary(event: CustomEventModel): string {
    const fmt = (m: number, d: number) => `${MONTH_NAMES[m - 1].slice(0, 3)} ${d}`;
    const start = fmt(event.startMonth, event.startDay);
    const end = fmt(event.endMonth, event.endDay);
    const range = start === end ? start : `${start} – ${end}`;
    return event.repeat === "once" ? `${range}, ${event.year}` : `${range} · yearly`;
  }

  private _renderLightsBadge(allLights: boolean, lights: string[], model: PanelViewModel) {
    if (allLights) return nothing;
    const names = lights.map(
      (entity) => model.lights.find((l) => l.lightEntity === entity)?.lightName ?? entity,
    );
    const label = names.length === 0 ? "No lights" : names.length === 1 ? names[0] : `${names.length} lights`;
    return html`<span class="up-badge custom-badge" title=${names.join(", ")}>${label}</span>`;
  }

  private _renderCustomEventList(model: PanelViewModel) {
    const events = model.customEvents;
    return html`
      <details
        class="collapsible-section custom-events-section"
        ?open=${this._customListOpen}
        @toggle=${(e: Event) => (this._customListOpen = (e.target as HTMLDetailsElement).open)}
      >
        <summary>Custom Events (${events.length})</summary>
        ${events.length === 0
          ? html`<p class="muted">No custom events yet.</p>`
          : html`<div class="custom-list">
              ${events.map(
                (event) => html`
                  <div class="custom-row ${event.expired ? "expired" : ""}">
                    <span class="up-icon">${CUSTOM_EVENT_ICONS[event.eventType] ?? "🎂"}</span>
                    <span class="up-name">${event.name}</span>
                    <span class="custom-dates">${this._customDateSummary(event)}</span>
                    <span class="up-badge custom-badge">${CUSTOM_MODE_BADGES[event.mode]}</span>
                    ${this._renderLightsBadge(event.allLights, event.lights, model)}
                    <span class="up-chips">
                      ${event.colors.map((c) => html`<span class="up-chip" style="background:${c}"></span>`)}
                    </span>
                    ${this._isAdmin
                      ? html`<button class="up-action-btn" title="Edit" @click=${() => this._openCustomModal(event)}>
                            ✏️
                          </button>
                          <button class="up-action-btn" title="Delete" @click=${() => this._deleteCustomEvent(event)}>
                            🗑
                          </button>`
                      : nothing}
                  </div>
                `,
              )}
            </div>`}
      </details>
    `;
  }

  private _renderCustomModal(model: PanelViewModel) {
    const d = this._customDraft!;
    const monthSelect = (value: number, onPick: (m: number) => void) => html`
      <select .value=${String(value)} @change=${(e: Event) => onPick(Number((e.target as HTMLSelectElement).value))}>
        ${MONTH_NAMES.map(
          (name, i) => html`<option value=${i + 1} ?selected=${i + 1 === value}>${name}</option>`,
        )}
      </select>
    `;
    const dayInput = (value: number, onPick: (d: number) => void) => html`
      <input
        type="number"
        min="1"
        max="31"
        class="ce-day"
        .value=${String(value)}
        @input=${(e: Event) => onPick(Number((e.target as HTMLInputElement).value))}
      />
    `;
    const modeOption = (mode: CustomEventMode, title: string, desc: string) => html`
      <label class="ce-radio">
        <input
          type="radio"
          name="ce-mode"
          .checked=${d.mode === mode}
          @change=${() => this._updateDraft({ mode })}
        />
        <span><strong>${title}</strong><br /><span class="muted">${desc}</span></span>
      </label>
    `;
    return html`
      <div class="modal-overlay" @click=${this._closeCustomModal}>
        <div class="modal-dialog custom-modal" @click=${(e: Event) => e.stopPropagation()}>
          <h3>${d.id ? "Edit custom event" : "New custom event"}</h3>
          <p class="modal-event-name">Your own lighting event, on the dates and lights you choose.</p>

          <div class="ce-field">
            <label for="ce-name">Name</label>
            <input
              id="ce-name"
              type="text"
              maxlength="40"
              placeholder="Game Night"
              .value=${d.name}
              @input=${(e: Event) => this._updateDraft({ name: (e.target as HTMLInputElement).value })}
            />
          </div>

          <div class="ce-field">
            <label for="ce-type">Type</label>
            <select
              id="ce-type"
              .value=${d.eventType}
              @change=${(e: Event) => this._updateDraft({ eventType: (e.target as HTMLSelectElement).value })}
            >
              ${CUSTOM_EVENT_TYPE_OPTIONS.map(
                (opt) => html`<option value=${opt.value} ?selected=${opt.value === d.eventType}>${opt.label}</option>`,
              )}
            </select>
          </div>

          <div class="ce-field" id="ce-colors">
            <label>Colors (up to ${ChromaCalPanel.MAX_COLORS}; several cycle every 60 seconds)</label>
            ${this._renderColorEditor(
              d.colors,
              d.pickerValue,
              (colors) => this._updateDraft({ colors }),
              (pickerValue) => this._updateDraft({ pickerValue }),
            )}
          </div>

          <div class="ce-field">
            <label>Dates</label>
            <div class="ce-inline">
              ${monthSelect(d.startMonth, (startMonth) => this._updateDraft({ startMonth }))}
              ${dayInput(d.startDay, (startDay) => this._updateDraft({ startDay }))}
              <span class="muted">to</span>
              ${monthSelect(d.endMonth, (endMonth) => this._updateDraft({ endMonth, endTouched: true }))}
              ${dayInput(d.endDay, (endDay) => this._updateDraft({ endDay, endTouched: true }))}
            </div>
            <div class="ce-inline">
              <label class="ce-radio-inline">
                <input
                  type="radio"
                  name="ce-repeat"
                  .checked=${d.repeat === "yearly"}
                  @change=${() => this._updateDraft({ repeat: "yearly" })}
                />
                Repeats every year
              </label>
              <label class="ce-radio-inline">
                <input
                  type="radio"
                  name="ce-repeat"
                  .checked=${d.repeat === "once"}
                  @change=${() => this._updateDraft({ repeat: "once" })}
                />
                One time
              </label>
              ${d.repeat === "once"
                ? html`<input
                    type="number"
                    class="ce-year"
                    min="2000"
                    max="2200"
                    .value=${String(d.year)}
                    @input=${(e: Event) => this._updateDraft({ year: Number((e.target as HTMLInputElement).value) })}
                  />`
                : nothing}
            </div>
          </div>

          <div class="ce-field">
            <label>Time</label>
            <div class="ce-inline">
              <span class="ce-time-lbl">Start</span>
              <select
                .value=${d.startTime === null ? "sunset" : "time"}
                @change=${(e: Event) =>
                  this._updateDraft({
                    startTime: (e.target as HTMLSelectElement).value === "sunset" ? null : "19:00",
                  })}
              >
                <option value="sunset" ?selected=${d.startTime === null}>At color start (sunset)</option>
                <option value="time" ?selected=${d.startTime !== null}>At a time</option>
              </select>
              ${d.startTime !== null
                ? html`<input
                    type="time"
                    .value=${d.startTime}
                    @change=${(e: Event) => this._updateDraft({ startTime: (e.target as HTMLInputElement).value || null })}
                  />`
                : nothing}
            </div>
            <div class="ce-inline">
              <span class="ce-time-lbl">End</span>
              <select
                .value=${d.endTime === null ? "warm" : "time"}
                @change=${(e: Event) =>
                  this._updateDraft({
                    endTime: (e.target as HTMLSelectElement).value === "warm" ? null : "21:00",
                  })}
              >
                <option value="warm" ?selected=${d.endTime === null}>At Warm White</option>
                <option value="time" ?selected=${d.endTime !== null}>At a time</option>
              </select>
              ${d.endTime !== null
                ? html`<input
                    type="time"
                    .value=${d.endTime}
                    @change=${(e: Event) => this._updateDraft({ endTime: (e.target as HTMLInputElement).value || null })}
                  />`
                : nothing}
            </div>
            <p class="ce-help">Can run past Warm White, never past Lights Off.</p>
          </div>

          <div class="ce-field">
            <label>Lights</label>
            <label class="ce-radio-inline">
              <input
                type="checkbox"
                .checked=${d.allLights}
                @change=${(e: Event) => this._updateDraft({ allLights: (e.target as HTMLInputElement).checked })}
              />
              All lights
            </label>
            ${d.allLights
              ? nothing
              : html`<div class="ce-light-list">
                  ${model.lights.map(
                    (light) => html`<label class="ce-radio-inline">
                      <input
                        type="checkbox"
                        .checked=${d.lights.includes(light.lightEntity)}
                        @change=${(e: Event) => {
                          const on = (e.target as HTMLInputElement).checked;
                          const others = d.lights.filter((l) => l !== light.lightEntity);
                          this._updateDraft({ lights: on ? [...others, light.lightEntity] : others });
                        }}
                      />
                      ${light.lightName}
                    </label>`,
                  )}
                </div>`}
          </div>

          <div class="ce-field">
            <label>How it plays with other events</label>
            ${modeOption(
              "override",
              "Override everything",
              "Beats every built-in event, including sacred and vigil nights.",
            )}
            ${d.mode === "override"
              ? html`<div class="ce-sub">
                  <span class="ce-time-lbl">Outside this event's time</span>
                  <select
                    .value=${d.overrideFill}
                    @change=${(e: Event) =>
                      this._updateDraft({ overrideFill: (e.target as HTMLSelectElement).value as "warm" | "normal" })}
                  >
                    <option value="warm" ?selected=${d.overrideFill === "warm"}>Warm white — nothing else runs tonight</option>
                    <option value="normal" ?selected=${d.overrideFill === "normal"}>
                      Normal schedule — tonight's events keep their usual times
                    </option>
                  </select>
                </div>`
              : nothing}
            ${modeOption(
              "with",
              "Share the night",
              "Your event runs in its time window; tonight's other events share the rest.",
            )}
            ${modeOption("fallback", "Only on quiet nights", "Runs only when nothing else is scheduled that night.")}
          </div>

          <div class="ce-field">
            <label for="ce-priority">Priority</label>
            <input
              id="ce-priority"
              type="number"
              min="1"
              max="10"
              class="ce-day"
              .value=${String(d.priority)}
              @input=${(e: Event) => this._updateDraft({ priority: Number((e.target as HTMLInputElement).value) })}
            />
            <p class="ce-help">Only matters when two of your custom events overlap. 1 wins.</p>
          </div>

          ${this._customError ? html`<div class="ce-error" role="alert">${this._customError}</div>` : nothing}

          <div class="modal-actions">
            ${d.id
              ? html`<button
                  class="control-btn"
                  @click=${async () => {
                    if (await this._deleteCustomEvent({ id: d.id!, name: d.name })) this._closeCustomModal();
                  }}
                >
                  Delete
                </button>`
              : html`<span></span>`}
            <div class="modal-actions-right">
              <button class="control-btn" @click=${this._closeCustomModal}>Cancel</button>
              <button
                class="control-btn control-btn-primary"
                ?disabled=${this._customSaving || d.colors.length === 0 || d.name.trim() === ""}
                @click=${this._saveCustomEvent}
              >
                ${d.id ? "Save" : "Create"}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private _formatEventDate(isoDate: string): string {
    // "T00:00:00" avoids the UTC-midnight-rolls-back-a-day trap of parsing
    // a bare YYYY-MM-DD string, which JS treats as UTC while
    // toLocaleDateString renders in the browser's local zone.
    return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }

  /** On This Day: a short note about today's holiday. Hidden unless the
   * On This Day Notes switch is on and today has a note. */
  private _renderNotes(model: PanelViewModel) {
    const { notes } = model;
    if (!notes.enabled || notes.notes.length === 0) return nothing;
    return html`
      <section class="notes-card" aria-label="On this day">
        <div class="notes-header">
          <h2>On This Day</h2>
          ${this._isAdmin
            ? html`<button
                class="link-btn"
                @click=${() => this._toggleSwitch(notes.switchEntityId, true)}
                title="Stop showing daily notes"
              >
                Hide notes
              </button>`
            : nothing}
        </div>
        ${notes.notes.map(
          (note) => html`<div class="note">
            <div class="note-event"><span aria-hidden="true">${note.icon}</span> ${note.event}</div>
            <p class="note-text">${note.text}</p>
          </div>`,
        )}
      </section>
    `;
  }

  /** The one line that tells people notes exist, for admins, while off. */
  private _renderNotesOffer(model: PanelViewModel) {
    const { notes } = model;
    if (notes.enabled || !notes.switchEntityId || !this._isAdmin) return nothing;
    return html`<button
      class="link-btn notes-offer"
      @click=${() => this._toggleSwitch(notes.switchEntityId, false)}
    >
      📖 Show a short note about each holiday
    </button>`;
  }

  /** What shows tonight instead of today's `event`: "" when the event does
   * run on some light, or when no light has a schedule yet. */
  private _showingInstead(event: UpcomingEventModel, model: PanelViewModel): string {
    if (!event.isToday || event.permanentSkip?.isOn || event.tonightSkip?.isOn) return "";
    const segments = model.lights.flatMap((l) => l.segments);
    if (segments.some((s) => s.name === event.name)) return "";
    return [...new Set(segments.map((s) => s.name))].join(", ");
  }

  private _renderUpcomingRow(event: UpcomingEventModel, model: PanelViewModel) {
    const instead = this._showingInstead(event, model);
    // Sacred and vigil nights can't be swapped for another event.
    const fixedNight =
      instead !== "" &&
      model.lights.some((l) => l.segments.some((s) => ["sacred", "vigil"].includes(s.eventType)));
    const permSkip = event.permanentSkip;
    const nightSkip = event.tonightSkip;
    const custom = event.customId
      ? (model.customEvents.find((c) => c.id === event.customId) ?? null)
      : null;
    return html`
      <div class="upcoming-row ${event.isToday ? "today" : ""} ${permSkip?.isOn ? "skipped" : ""}">
        <span class="up-date">${event.isToday ? "TODAY" : this._formatEventDate(event.date)}</span>
        <span class="up-icon">${event.icon}</span>
        <span class="up-name"
          >${event.name}${instead
            ? html`<span class="up-instead">Not showing tonight: ${instead} is on instead</span>`
            : nothing}</span
        >
        ${custom
          ? html`<span class="up-badge custom-badge">${CUSTOM_MODE_BADGES[custom.mode]}</span>
              ${this._renderLightsBadge(custom.allLights, custom.lights, model)}`
          : html`<span class="up-badge">${event.category}</span>`}
        <span class="up-chips">
          ${event.colors.map((c) => html`<span class="up-chip" style="background:${c}"></span>`)}
        </span>
        ${event.isToday && !custom && !fixedNight && !permSkip?.isOn && !nightSkip?.isOn
          ? html`<button
              class="up-action-btn ${event.isPicked ? "active" : ""}"
              @click=${() => this._setTonightPick(event.name)}
              title=${event.isPicked ? "Clear this and go back to the normal night" : "Show this event tonight"}
            >
              ${event.isPicked ? "★" : "☆"}
            </button>`
          : nothing}
        ${!this._isAdmin
          ? nothing
          : custom
          ? html`<button
              class="up-action-btn"
              @click=${() => this._openCustomModal(custom, true)}
              title="Edit this event's colors"
            >
              🎨
            </button>`
          : html`<button
              class="up-action-btn ${event.overrideColors ? "active" : ""}"
              @click=${() => this._openColorModal(event)}
              title=${event.overrideColors ? "Customized. Click to edit" : "Customize colors for this event"}
            >
              🎨
            </button>`}
        ${this._isAdmin && this._effectLights(event, model).length > 0
          ? html`<button
              class="up-action-btn ${Object.keys(event.effects).length > 0 ? "active" : ""}"
              @click=${() => (this._effectEvent = event.name)}
              title=${Object.values(event.effects).join(", ") || "Run a light effect for this event"}
              aria-label="Light effect for ${event.name}"
            >
              ✨
            </button>`
          : nothing}
        ${nightSkip
          ? html`<button
              class="up-action-btn ${nightSkip.isOn ? "active" : ""}"
              @click=${() => this._toggleSwitch(nightSkip.entityId, nightSkip.isOn)}
              title=${nightSkip.isOn
                ? "Skipped tonight. Click to restore"
                : "Skip for tonight only (resets at midnight)"}
            >
              🌙
            </button>`
          : nothing}
        ${permSkip && (this._isAdmin || permSkip.isOn)
          ? html`<button
              class="up-action-btn ${permSkip.isOn ? "active" : ""}"
              ?disabled=${!this._isAdmin}
              @click=${() => this._toggleSwitch(permSkip.entityId, permSkip.isOn)}
              title=${!this._isAdmin
                ? "Skipped permanently. An admin can turn it back on"
                : permSkip.isOn
                ? "Turn back on, so this event runs again"
                : "Permanently skip this event"}
            >
              ${permSkip.isOn ? "⊘" : "○"}
            </button>`
          : nothing}
        ${custom && this._isAdmin
          ? html`<button class="up-action-btn" title="Edit" @click=${() => this._openCustomModal(custom)}>
                ✏️
              </button>
              <button class="up-action-btn" title="Delete" @click=${() => this._deleteCustomEvent(custom)}>
                🗑
              </button>`
          : nothing}
      </div>
    `;
  }

  private _renderSkipChip(skip: SkipModel) {
    return html`
      <button
        class="chip ${skip.isOn ? "skipped" : ""}"
        @click=${() => this._toggleSwitch(skip.entityId, skip.isOn)}
        title=${skip.isOn ? "Skipped. Click to restore" : "Click to skip"}
      >
        ${skip.eventName}
      </button>
    `;
  }

  /** The orb shows what the light is really showing whenever it's on --
   * read from the light's own state, like the house view -- so Force White,
   * Warm White, Emergency Mode and manual changes all show up. While the
   * light is off it previews tonight's scheduled color, dimmed so it never
   * reads as "on". With no color at all it falls back to a neutral fill
   * with a themed ring (--cc-accent), never a hardcoded hue. */
  private _orbColor(light: LightCardModel): { color: string | undefined; isOn: boolean } {
    const state = this.hass?.states[light.lightEntity];
    const isOn = state?.state === "on";
    if (isOn) {
      // A light group (ZHA groups included) can report the color it was
      // just told to show before its bulbs get there, so the orb ran ahead
      // of the house view during a change. Read the first member bulb
      // that's on instead, like the house view's markers do.
      const member = groupMembers(this.hass, light.lightEntity)
        .map((id) => this.hass?.states[id])
        .find((s) => s?.state === "on");
      const source = member ?? state;
      const rgb = source.attributes.rgb_color as number[] | undefined;
      if (Array.isArray(rgb) && rgb.length === 3) return { color: rgbToHex(rgb), isOn };
      const kelvin = source.attributes.color_temp_kelvin as number | null | undefined;
      if (kelvin != null) return { color: kelvinToHex(kelvin), isOn };
    }
    // The color the schedule says is firing; otherwise the event's first color.
    const liveIndex = light.activeColorEvent === light.currentEventName ? light.activeColorIndex : null;
    return { color: light.currentColors[liveIndex ?? 0], isOn };
  }

  /** The scheduled colors showing at once on a group split into color
   * sets; [] when it shows a single color or something else owns it. */
  private _splitColors(light: LightCardModel): string[] {
    if (light.currentEffect || light.overrideSource || light.activeColorEvent !== light.currentEventName) return [];
    const colors = light.activeColorIndexes.map((i) => light.currentColors[i]).filter(Boolean);
    return colors.length > 1 ? colors : [];
  }

  protected _renderOrb(light: LightCardModel, size: "full" | "compact") {
    const { color: activeColor, isOn } = this._orbColor(light);
    const split = isOn ? this._splitColors(light) : [];
    // A group in color sets: a slice of the orb per color, under the shine.
    const slices = split
      .map((hex, i) => `${hex} ${(i * 360) / split.length}deg ${((i + 1) * 360) / split.length}deg`)
      .join(", ");
    const fill = split.length
      ? `radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, transparent 45%, rgba(0,0,0,.4) 100%), conic-gradient(${slices})`
      : `radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, ${activeColor} 45%, rgba(0,0,0,.5) 100%)`;
    const spinning = isOn && !light.overrideSource && light.currentColors.length >= SPINNING_COLOR_THRESHOLD;
    // Highlight opacity and glow alpha/blur values are pulled directly from
    // v1's own setOrb(), scaled down from its 84px
    // orb to this component's 64px/32px sizes -- real rendered ground
    // truth, not a guessed approximation.
    const style = activeColor
      ? `background: ${fill}; box-shadow: 0 0 ${
          size === "full" ? "24px" : "12px"
        } ${hexToRgba(activeColor, 0.627)}, 0 0 ${size === "full" ? "46px" : "23px"} ${hexToRgba(
          activeColor,
          0.208,
        )};`
      : "";
    return html`<div
      class="orb ${size} ${spinning ? "spinning" : ""} ${isOn ? "" : "idle"}"
      style=${style}
      title=${isOn ? "What this light is showing now" : "Light is off. This is tonight's color"}
    ></div>`;
  }

  /** Shared by the full panel and the compact card (ChromaCalCard below) --
   * the only piece of the panel a dashboard card actually wants. */
  protected _renderLightGrid(model: PanelViewModel) {
    if (model.lights.length === 0) {
      return html`<div class="empty-state">
        <p>No lights configured yet.</p>
        <p class="muted">Add a light from ChromaCal's settings to see it here.</p>
      </div>`;
    }
    return html`<section class="light-grid ${this.narrow ? "narrow" : ""}">
      ${model.lights.map((light) => this._renderLightCard(light))}
    </section>`;
  }

  /** Orb + light name + current event -- every light's row in the panel
   * (tap to open its full card) and the dashboard card's rows. The panel
   * also shows the event's time, which the fixed-height card rows skip. */
  private _renderCompactContent(light: LightCardModel) {
    const showTime = this._canExpandLights && light.currentStart && light.currentEnd;
    return html`
      ${this._renderOrb(light, "compact")}
      <div class="compact-info">
        <span class="light-name-eyebrow">${light.lightName}</span>
        <span class="event-name-headline compact">${light.currentEventName ?? "—"}</span>
        ${showTime
          ? html`<span class="compact-time">${displayRange(light.currentStart!, light.currentEnd!)}</span>`
          : nothing}
      </div>
    `;
  }

  /** The panel's lights, split into Groups and Single lights. These two
   * sections can't be folded away, because that would hide Force White.
   * With only one kind of light it's one "Lights" section. */
  private _renderLightSections(model: PanelViewModel) {
    if (model.lights.length === 0) return this._renderLightGrid(model);
    const groups = model.lights.filter((light) => light.isGroup);
    const singles = model.lights.filter((light) => !light.isGroup);
    const both = groups.length > 0 && singles.length > 0;
    const sections = both
      ? [
          { title: "Groups", lights: groups },
          { title: "Single lights", lights: singles },
        ]
      : [{ title: "Lights", lights: model.lights }];
    return sections.map(
      ({ title, lights }) => html`<section class="light-section">
        <h2>${title} <span class="section-count">${lights.length}</span></h2>
        <div class="light-grid sectioned ${this.narrow ? "narrow" : ""}">
          ${lights.map((light, index) => this._renderLightCard(light, lights, index))}
        </div>
      </section>`,
    );
  }

  /** Move up/down inside a section. The shared order (chromacal.move_light)
   * is one list across both sections, so this steps past lights of the
   * other kind until it passes the neighbor in this section. */
  private async _moveLightInSection(light: LightCardModel, sectionLights: LightCardModel[], direction: "up" | "down") {
    if (this._movingLight) return; // a second tap mid-move would count from a stale order
    const index = sectionLights.indexOf(light);
    const neighbor = sectionLights[direction === "up" ? index - 1 : index + 1];
    if (!neighbor) return;
    const all = buildViewModel(this.hass).lights.map((l) => l.lightEntity);
    const steps = Math.abs(all.indexOf(neighbor.lightEntity) - all.indexOf(light.lightEntity));
    this._movingLight = light.lightEntity;
    try {
      for (let step = 0; step < steps; step++) {
        await this.hass.callService("chromacal", "move_light", { light_entity: light.lightEntity, direction });
      }
    } finally {
      this._movingLight = null;
    }
  }

  @state() private _movingLight: string | null = null;

  /** Lights opened into their full card (tapped open). */
  @state() private _expandedLights: string[] = [];

  /** The dashboard card stays compact rows only; in the panel every light
   * is a row that opens into its full card. */
  protected get _canExpandLights(): boolean {
    return true;
  }

  private _toggleExpanded(lightEntity: string): void {
    this._expandedLights = this._expandedLights.includes(lightEntity)
      ? this._expandedLights.filter((e) => e !== lightEntity)
      : [...this._expandedLights, lightEntity];
  }

  /** The one-tap white, or Stop White while it holds. On every row and at
   * the top of an opened card: it must never need scrolling or unfolding. */
  private _renderForceWhite(light: LightCardModel) {
    if (!light.forceWhiteEntityId) return nothing;
    return light.overrideSource === "force_white"
      ? html`<button class="force-white-btn active" @click=${() => this._resumeLight(light.lightEntity)}>
          Stop White
        </button>`
      : html`<button class="force-white-btn" @click=${() => this._fireForceWhiteCustom(light.lightEntity)}>
          Force White
        </button>`;
  }

  private _renderLightCard(light: LightCardModel, sectionLights: LightCardModel[] = [], index = 0) {
    const expandable = this._canExpandLights;
    const expanded = expandable && this._expandedLights.includes(light.lightEntity);
    if (!expanded) {
      // Force White stays one tap away on a phone and on the dashboard
      // card -- it's the button you reach for standing in the driveway.
      return html`<div class="light-card compact" data-light-entity=${light.lightEntity}>
        ${expandable
          ? html`<button
              class="compact-open"
              title="Show schedule and controls"
              aria-expanded="false"
              @click=${() => this._toggleExpanded(light.lightEntity)}
            >
              ${this._renderCompactContent(light)}<span class="compact-chevron">▾</span>
            </button>`
          : this._renderCompactContent(light)}
        ${this._renderForceWhite(light)}
      </div>`;
    }

    const nowHour = new Date().getHours() + new Date().getMinutes() / 60;
    const view = timelineView(light, nowHour);
    const marks = buildTimelineMarks(light, nowHour, view, this._timelineGapPct(light.lightEntity));
    const twoRows = marks.some((mark) => mark.row === 1 && !mark.bare);
    const fade = fadeInSpan(light);
    const warmSpan = warmWhiteSpan(light);
    const nowWindowMin = nightNowMinutes(light, nowHour);

    return html`
      <div class="light-card expanded" data-light-entity=${light.lightEntity}>
        <div class="expanded-bar">
          ${this._isAdmin && sectionLights.length > 1
            ? html`<div class="move-buttons">
                <button
                  class="move-btn"
                  ?disabled=${index === 0 || this._movingLight !== null}
                  aria-label="Move ${light.lightName} up"
                  @click=${() => this._moveLightInSection(light, sectionLights, "up")}
                >
                  ▲ Move up
                </button>
                <button
                  class="move-btn"
                  ?disabled=${index === sectionLights.length - 1 || this._movingLight !== null}
                  aria-label="Move ${light.lightName} down"
                  @click=${() => this._moveLightInSection(light, sectionLights, "down")}
                >
                  ▼ Move down
                </button>
              </div>`
            : nothing}
          <button
            class="compact-close"
            aria-expanded="true"
            @click=${() => this._toggleExpanded(light.lightEntity)}
          >
            ▴ Show less
          </button>
        </div>
        <div class="card-top">
          ${this._renderOrb(light, "full")}
          <div class="card-info">
            <span class="light-name-eyebrow">${light.lightName}</span>
            <span class="event-name-headline">${light.currentEventName ?? "No active event"}</span>
            ${light.currentStart && light.currentEnd
              ? html`<span class="event-time-range"
                  >${displayRange(light.currentStart, light.currentEnd)}</span
                >`
              : nothing}
          </div>
          ${this._renderForceWhite(light)}
        </div>
        ${this._renderColorBreakdown(light)}
        ${light.segments.length > 0
          ? html`<div class="timeline-wrapper ${twoRows ? "two-rows" : ""}">
              <div class="timeline">
                ${fade
                  ? (() => {
                      const { leftPct, widthPct } = segmentPosition(fade.startTime, fade.endTime, view);
                      return widthPct > 0
                        ? html`<div
                            class="timeline-seg fade-in"
                            style="left:${leftPct}%; width:${widthPct}%; background:linear-gradient(to right, transparent, ${fade.color})"
                            title="Fading in (${displayRange(fade.startTime, fade.endTime)})"
                          ></div>`
                        : nothing;
                    })()
                  : nothing}
                ${warmSpan
                  ? (() => {
                      const { leftPct, widthPct } = segmentPosition(warmSpan.startTime, warmSpan.endTime, view);
                      const isCurrent =
                        nowWindowMin >= hhmmToWindowMinutes(warmSpan.startTime) &&
                        nowWindowMin < hhmmToWindowMinutes(warmSpan.endTime);
                      return html`<div
                        class="timeline-seg warm ${isCurrent ? "current" : ""}"
                        style="left:${leftPct}%; width:${widthPct}%; background:${warmWhitePreview(light).color}"
                        title="${warmWhitePreview(light).label} (${displayRange(warmSpan.startTime, warmSpan.endTime)})"
                      ></div>`;
                    })()
                  : nothing}
                ${light.segments.map((segment) => {
                  const { leftPct, widthPct } = segmentPosition(segment.startTime, segment.endTime, view);
                  const isCurrent = segment.name === light.currentEventName;
                  return html`<div
                    class="timeline-seg ${isCurrent ? "current" : ""}"
                    style="left:${leftPct}%; width:${widthPct}%; background:${segment.colors[0] ??
                    "var(--cc-s2)"}"
                    title="${segment.name} (${displayRange(segment.startTime, segment.endTime)})"
                  ></div>`;
                })}
              </div>
              <div class="timeline-marks">
                ${marks.map(
                  (mark) => html`
                    <div
                      class="tl-mark ${mark.align} ${mark.label === "NOW" ? "now" : ""} ${mark.row === 1 ? "row1" : ""}"
                      style="left:${mark.leftPct}%"
                    >
                      <div class="tl-mark-line"></div>
                      ${!mark.bare
                        ? html`<span class="tl-mark-lbl ${mark.emphasize ? "hl" : ""}"
                              >${mark.label}</span
                            ><span class="tl-mark-lbl ${mark.emphasize ? "hl" : ""}">${displayTime(mark.time)}</span>`
                        : nothing}
                    </div>
                  `,
                )}
              </div>
            </div>
            ${light.fadeOut !== null && light.fadeOut > 0
              ? html`<div class="tl-fade-row">
                  <span class="tl-fi-in"></span>
                  <span class="tl-fi-out" title="Lights dim to off over this duration"
                    >Fades off over ${formatFadeSeconds(light.fadeOut)}</span
                  >
                </div>`
              : nothing}`
          : nothing}
        ${this._renderScheduleList(light, nowHour)}
        ${this._renderQuickControls(light)}
      </div>
    `;
  }

  /** Active State: one row per color in tonight's current event, ON for
   * the one actually firing. The index comes from the backend, never
   * re-derived here, and only counts when it belongs to the event this
   * card is showing (the cached schedule can trail a segment change). */
  private _renderColorBreakdown(light: LightCardModel) {
    if (light.currentEffect && !light.overrideSource) {
      return html`<div class="color-breakdown">
        <div class="cb-row on">
          <span class="cb-hex">✨ ${light.currentEffect}</span>
          <span class="cb-state">ON</span>
        </div>
      </div>`;
    }
    if (light.currentColors.length === 0) return nothing;
    const live = light.activeColorEvent === light.currentEventName ? light.activeColorIndexes : [];
    return html`
      <div class="color-breakdown">
        ${light.currentColors.map((hex, i) => {
          const on = live.includes(i);
          const value = parseInt(hex.replace("#", ""), 16);
          const rgb = `${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}`;
          return html`<div class="cb-row ${on ? "on" : ""}">
            <span class="cb-swatch" style="background:${hex}"></span>
            <span class="cb-hex">${hex.toUpperCase()}</span>
            <span class="cb-rgb">rgb(${rgb})</span>
            <span class="cb-state">${on ? "ON" : "OFF"}</span>
          </div>`;
        })}
      </div>
    `;
  }

  /** Quick Controls -- matches v1.1.0's own card exactly (lines
   * 1759-1782): Test Tonight's Color, Color Override, Force White (with
   * its full 6-option Kelvin dropdown), Turn Off Now. Per-light, unlike
   * v1's single card -- v1 only ever showed one light at a time, so its
   * one card was implicitly "the active light"'s; here every light gets
   * its own. Catch Up/Sync and Emergency Mode are deliberately NOT here
   * (already global, in the header toolbar). */
  private _renderQuickControls(light: LightCardModel) {
    const testRunning = light.overrideSource === "test_tonight";
    const colorOverrideRunning = light.overrideSource === "color_override";
    const forceWhiteRunning = light.overrideSource === "force_white";
    const kelvin = this._forceWhiteKelvin[light.lightEntity] ?? FORCE_WHITE_KELVIN_OPTIONS[1].value;
    const hold = this._forceWhiteHold[light.lightEntity] ?? FORCE_WHITE_DEFAULT_HOLD;
    return html`
      <div class="quick-controls">
        <div class="quick-controls-label">▸ Quick Controls</div>
        <div class="qc-grid">
          <button
            class="qc-btn ${testRunning ? "active" : ""}"
            ?disabled=${!light.testTonightEntityId}
            @click=${() => this._pressButton(light.testTonightEntityId)}
          >
            <span class="qc-icon">${testRunning ? "⏹️" : "▶️"}</span>${testRunning
              ? "Stop Test"
              : "Test Tonight's Color"}
          </button>
          <button
            class="qc-btn ${colorOverrideRunning ? "active" : ""}"
            @click=${() =>
              colorOverrideRunning
                ? this._resumeLight(light.lightEntity)
                : this._openQuickColorOverride(light.lightEntity)}
          >
            <span class="qc-icon">${colorOverrideRunning ? "⏹️" : "🎨"}</span>${colorOverrideRunning
              ? "Stop Override"
              : "Color Override"}
          </button>
          <button
            class="qc-btn qc-btn-force-white ${forceWhiteRunning ? "active" : ""}"
            @click=${() =>
              forceWhiteRunning
                ? this._resumeLight(light.lightEntity)
                : this._fireForceWhiteCustom(light.lightEntity)}
          >
            <span class="qc-icon">${forceWhiteRunning ? "⏹️" : "💡"}</span>
            <span>${forceWhiteRunning ? "Stop White" : "Force White"}</span>
            <select
              class="qc-kelvin-sel"
              @click=${(e: Event) => e.stopPropagation()}
              @change=${(e: Event) => this._onForceWhiteKelvinChange(light.lightEntity, e)}
              .value=${String(kelvin)}
            >
              ${FORCE_WHITE_KELVIN_OPTIONS.map(
                (opt) =>
                  html`<option value=${opt.value} ?selected=${opt.value === kelvin}>${opt.label}</option>`,
              )}
            </select>
            <select
              class="qc-kelvin-sel"
              title="How long to hold white before the schedule resumes"
              @click=${(e: Event) => e.stopPropagation()}
              @change=${(e: Event) => this._onForceWhiteHoldChange(light.lightEntity, e)}
              .value=${String(hold)}
            >
              ${COLOR_OVERRIDE_DURATION_OPTIONS.map(
                (opt) =>
                  html`<option value=${opt.value} ?selected=${opt.value === hold}>Hold: ${opt.label}</option>`,
              )}
            </select>
          </button>
          <button
            class="qc-btn"
            ?disabled=${!light.turnOffNowEntityId}
            @click=${() => this._pressButton(light.turnOffNowEntityId)}
          >
            <span class="qc-icon">⏹️</span>Turn Off Now
          </button>
        </div>
      </div>
    `;
  }

  private _renderQuickColorOverrideModal() {
    const state = this._quickColorOverride!;
    return html`
      <div class="modal-overlay" @click=${this._closeQuickColorOverride}>
        <div class="modal-dialog" @click=${(e: Event) => e.stopPropagation()}>
          <h3>Color Override</h3>
          <p class="modal-event-name">Set a custom color for a duration, then automatically resume the schedule.</p>

          <div class="modal-add-row">
            <input
              type="color"
              .value=${state.color}
              @input=${(e: Event) =>
                (this._quickColorOverride = { ...state, color: (e.target as HTMLInputElement).value })}
            />
            <select
              .value=${String(state.duration)}
              @change=${(e: Event) =>
                (this._quickColorOverride = {
                  ...state,
                  duration: Number((e.target as HTMLSelectElement).value),
                })}
            >
              ${COLOR_OVERRIDE_DURATION_OPTIONS.map(
                (opt) =>
                  html`<option value=${opt.value} ?selected=${opt.value === state.duration}>
                    ${opt.label}
                  </option>`,
              )}
            </select>
          </div>

          <div class="modal-actions">
            <div class="modal-actions-right">
              <button class="control-btn" @click=${this._closeQuickColorOverride}>Cancel</button>
              <button class="control-btn control-btn-primary" @click=${this._applyQuickColorOverride}>
                Apply Override
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private _renderScheduleList(light: LightCardModel, nowHour: number) {
    const nowWindowMin = nightNowMinutes(light, nowHour);
    const point = (label: string, time: string): ScheduleRow => ({
      kind: "point",
      label,
      time: displayTime(time),
      done: nowWindowMin >= hhmmToWindowMinutes(time),
    });

    const rows: ScheduleRow[] = [];

    if (light.sunsetHour !== null) {
      rows.push(point("Lights On", formatHour(light.sunsetHour)));
    }
    // Row order matches v1: "HA Fade-In
    // Starts" renders AFTER "Lights On" even though its own instant is
    // chronologically earlier (sunset minus the offset) -- a faithfully-
    // ported quirk, not a bug. Gated on sunsetFadeEnabled, not v1's
    // startOffset -- this is the new, opt-in replacement for the old
    // external automation, not a display-only port of v1's fadeInBefore.
    if (light.sunsetFadeEnabled && light.sunsetHour !== null && light.sunsetFadeOffsetMin !== null) {
      rows.push(point("HA Fade-In Starts", formatHour(light.sunsetHour - light.sunsetFadeOffsetMin / 60)));
    }
    const firstSegment = light.segments[0];
    if (firstSegment) {
      rows.push(point("ChromaCal Colors Fire", firstSegment.startTime));
    }
    // Feature-toggle rows (v1's featRow()): a config value with its own
    // on/off pill, independent of the schedule-event rows above/below.
    if (light.fadeIn !== null) {
      rows.push({
        kind: "feature",
        label: "Color Fade-In",
        value: formatFadeSeconds(light.fadeIn),
        isOn: light.fadeIn > 0,
      });
    }
    for (const segment of light.segments) {
      const startWin = hhmmToWindowMinutes(segment.startTime);
      const endWin = hhmmToWindowMinutes(segment.endTime);
      rows.push({
        kind: "segment",
        label: segment.name,
        time: displayRange(segment.startTime, segment.endTime),
        done: nowWindowMin >= endWin,
        active: nowWindowMin >= startWin && nowWindowMin < endWin,
        color: segment.colors[0] ?? null,
      });
    }
    const warmCutover = effectiveWarmwhiteTime(light);
    if (light.warmwhiteEnabled && warmCutover !== null) {
      rows.push(point("Warm White", warmCutover));
    }
    // Always shown, unlike the point row above which only appears when
    // enabled -- matches v1's own featRow() for Warm White, which renders
    // unconditionally right after its conditional schedRow(). Labeled
    // with the light's own Kelvin (and brightness when dimmed), like v1's
    // "Warm White (2700K)".
    rows.push({
      kind: "feature",
      label: warmWhitePreview(light).label,
      value: light.warmwhiteTime !== null ? displayTime(light.warmwhiteTime) : "—",
      isOn: light.warmwhiteEnabled,
    });
    if (light.fadeOut !== null) {
      rows.push({
        kind: "feature",
        label: "Dim Out",
        value: formatFadeSeconds(light.fadeOut),
        isOn: light.fadeOut > 0,
      });
    }
    if (light.scheduleEndTime !== null) {
      rows.push(point("Lights Off", light.scheduleEndTime));
    }
    // Value is always the computed check time (matches v1's verifyStr =
    // fmtH(cfgEnd + 0.5)), independent of the isOn pill -- previously this
    // folded enabled-state into the value text itself ("Enabled -- checks
    // HH:MM" / "Disabled"), unlike every other feature row.
    rows.push({
      kind: "feature",
      label: "Verify Off",
      value: light.scheduleEndTime !== null ? displayTime(addMinutesToHHMM(light.scheduleEndTime, 30)) : "—",
      isOn: light.verifyOffEnabled,
    });

    const untilWarm = light.warmwhiteEnabled ? formatCountdown(nowWindowMin, warmCutover) : null;
    const untilOff = formatCountdown(nowWindowMin, light.scheduleEndTime);

    return html`
      <div class="schedule-list">
        ${light.overrideSource
          ? html`<div class="schedule-override-banner">
              ${OVERRIDE_LABELS[light.overrideSource] ?? light.overrideSource} active — overriding
              the schedule below
            </div>`
          : nothing}
        ${untilWarm || untilOff
          ? html`<div class="schedule-countdowns">
              ${untilWarm ? html`<span>${untilWarm} until ${displayTime(warmCutover!)}</span>` : nothing}
              ${untilOff ? html`<span>${untilOff} until ${displayTime(light.scheduleEndTime!)}</span>` : nothing}
            </div>`
          : nothing}
        ${rows.map((row) => this._renderScheduleRow(row))}
      </div>
    `;
  }

  private _renderScheduleRow(row: ScheduleRow) {
    if (row.kind === "feature") {
      // v1's featRow(): a "──" separator, label, current value, and an
      // on/off pill -- not clickable here (see ScheduleRow's docstring).
      return html`<div class="sched-row sched-feat">
        <span class="sched-sep">──</span>
        <span class="sched-feat-lbl">${row.label}</span>
        <span class="sched-feat-val">${row.value}</span>
        <span class="feat-tog ${row.isOn ? "on" : ""}">${row.isOn ? "ON" : "OFF"}</span>
      </div>`;
    }
    const active = row.kind === "segment" && row.active;
    // ✅, not a bare "✓" -- matches v1's schedRow() exactly.
    const icon = row.done ? "✅" : active ? "▶" : "○";
    return html`<div class="sched-row ${active ? "active" : ""}">
      <span class="sched-row-icon">${icon}</span>
      ${row.kind === "segment" && row.color
        ? html`<span class="sched-row-swatch" style="background:${row.color}"></span>`
        : nothing}
      <span class="sched-row-label">${row.label}</span>
      <span class="sched-row-time">${row.time}</span>
      ${active ? html`<span class="sched-now">◀ NOW</span>` : nothing}
    </div>`;
  }

  static styles = [
    nativeThemeVars,
    presetThemeVars,
    css`
      :host {
        display: block;
        font-family: var(--cc-font);
        color: var(--cc-text);
        background: var(--cc-bg);
        padding: 16px;
        box-sizing: border-box;
      }

      * {
        box-sizing: border-box;
      }

      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
      }

      /* ── Hero (v1's logo/wordmark/tagline) -- full-bleed within the panel's own padded
         bounds via negative margins, matching v1's edge-to-edge look. */
      .hero {
        text-align: center;
        padding: 20px 16px 14px;
        margin: -16px -16px 16px;
        border-bottom: 1.5px solid var(--cc-border);
        background: var(--cc-s1);
      }

      .hero-logo {
        /* Grows with the wordmark: about 36px on a phone, about 70px on a
           wide screen (the image is 256px, so it stays sharp). Matches
           the wordmark's height, never smaller than 36px. */
        height: max(36px, 1.15em);
        width: max(36px, 1.15em);
        vertical-align: middle;
        margin-right: 0.3em;
      }

      .hero-brand {
        font-family: var(--cc-font);
        font-size: clamp(22px, 5vw, 74px);
        font-weight: 900;
        letter-spacing: 6px;
      }

      .logo-c {
        display: inline-block;
        transition: opacity 0.3s;
        text-shadow: 0 0 16px currentColor;
      }

      .hero-brand:hover .logo-c {
        opacity: 0.8;
      }

      .hero-line1 {
        font-family: var(--cc-font);
        font-size: clamp(13px, 2.8vw, 24px);
        font-weight: 700;
        letter-spacing: 0.5px;
        color: var(--cc-text);
        line-height: 1.3;
      }

      .hero-line2 {
        font-family: var(--cc-font);
        font-size: clamp(12px, 2.4vw, 20px);
        font-weight: 600;
        color: var(--cc-accent);
        margin-top: 3px;
      }

      footer {
        text-align: center;
        padding: 14px 16px;
        color: var(--cc-muted);
        font-size: 13px;
        border-top: 1.5px solid var(--cc-border);
        margin: 16px -16px -16px;
      }

      footer a {
        color: var(--cc-text);
        text-decoration: none;
        font-weight: 700;
        border-bottom: 1.5px solid var(--cc-border);
        padding-bottom: 1px;
        transition: color 0.2s, border-color 0.2s;
      }

      footer a:hover {
        color: var(--cc-accent);
        border-color: var(--cc-accent);
      }

      /* Everyday buttons first; the ones for setting things up are quieter
         and sit at the other end. */
      header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 16px;
      }

      .header-group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      .header-group button,
      .header-group a,
      .header-group select {
        box-sizing: border-box;
        min-height: 40px;
        font-size: 14px;
      }

      .header-group a {
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      /* Phone: even rows instead of a ragged pile of buttons. */
      .root.narrow .header-group {
        display: grid;
        grid-template-columns: 1fr 1fr;
        width: 100%;
        align-items: stretch;
        text-align: center;
      }

      .root.narrow .header-group .emergency-toggle,
      .root.narrow .header-group .theme-picker {
        grid-column: 1 / -1;
      }

      .root.narrow .theme-picker select {
        width: 100%;
      }

      /* Link out to Settings > Devices & Services > ChromaCal -- not a
         new settings surface, just discoverability for the Reconfigure/
         subentry flows that live there. */
      .settings-link {
        color: var(--cc-muted);
        font-size: 13px;
        text-decoration: none;
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        padding: 6px 12px;
        background: none;
        font-family: inherit;
        cursor: pointer;
      }

      .settings-link:hover {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
      }

      h1 {
        font-size: 22px;
        margin: 0;
        color: var(--cc-accent);
      }

      .emergency-toggle {
        background: var(--cc-s1);
        border: 1px solid var(--cc-red);
        color: var(--cc-red);
        font-weight: 600;
        border-radius: var(--cc-radius);
        padding: 6px 14px;
        font-family: inherit;
        font-size: 13px;
        cursor: pointer;
      }

      .emergency-toggle:disabled {
        opacity: 0.5;
        cursor: default;
      }

      .emergency-toggle.active {
        background: var(--cc-red);
        color: var(--cc-s1);
      }

      h2 {
        font-size: 16px;
        margin: 0 0 8px;
      }

      select,
      input[type="search"] {
        background: var(--cc-s2);
        color: var(--cc-text);
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        padding: 6px 10px;
        font-family: inherit;
      }

      .muted {
        color: var(--cc-muted);
        font-size: 13px;
      }

      /* ── Page composition: main content wide/left, secondary controls
         narrow/right -- the same "primary destination first" tiering the
         backend design already follows, reinforced spatially here. ── */
      .page-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(260px, 320px);
        gap: 20px;
        align-items: start;
      }

      .page-grid.narrow {
        grid-template-columns: 1fr;
      }

      .main-col {
        min-width: 0;
      }

      .side-col {
        min-width: 0;
      }

      .controls-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 20px;
      }

      .control-btn {
        background: var(--cc-s1);
        color: var(--cc-text);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        padding: 10px 16px;
        font-family: inherit;
        font-size: 14px;
        cursor: pointer;
      }

      .control-btn:hover:not(:disabled) {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
      }

      .control-btn:disabled {
        opacity: 0.5;
        cursor: default;
      }

      .empty-state {
        background: var(--cc-s1);
        border: 1px dashed var(--cc-border);
        border-radius: var(--cc-radius);
        padding: 32px;
        text-align: center;
        margin-bottom: 20px;
      }

      .light-grid {
        display: grid;
        /* auto-fit, not auto-fill: auto-fill reserves a full track's worth
           of width for every track the container COULD hold, even ones
           with no card in them, leaving real cards squeezed into a
           fraction of the row with dead space beside them. auto-fit
           collapses those empty tracks so populated ones actually expand
           to fill the row. */
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 14px;
      }

      .light-grid.narrow {
        grid-template-columns: minmax(0, 1fr);
      }

      /* ── Light sections (Groups / Single lights) ── styled like HA's own
         Sections view: a plain heading over a grid of rounded tiles, the
         way Mushroom and Tile cards look, rather than a box inside a box. */
      .light-section {
        margin-bottom: 18px;
      }

      .light-section > h2 {
        padding: 6px 2px;
        margin: 0;
      }

      .section-count {
        color: var(--cc-muted);
        font-size: 13px;
        font-weight: 400;
      }

      .light-grid.sectioned {
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 10px;
      }

      .light-grid.sectioned.narrow {
        grid-template-columns: 1fr;
      }

      /* An opened light takes the whole row so its timeline has room. */
      .light-grid.sectioned .light-card.expanded {
        grid-column: 1 / -1;
      }

      .light-grid.sectioned .light-card.compact {
        border-radius: 12px;
        padding: 10px 12px;
        transition: border-color 0.15s;
      }

      .light-grid.sectioned .light-card.compact:hover {
        border-color: color-mix(in srgb, var(--cc-accent) 60%, var(--cc-border));
      }

      /* In the panel a long light name wraps instead of being cut off next
         to Force White. The dashboard card keeps one line so its rows stay
         the same height. */
      .light-grid.sectioned .light-name-eyebrow {
        white-space: normal;
        overflow-wrap: anywhere;
      }

      .compact-time {
        color: var(--cc-muted);
        font-size: 12px;
        margin-top: 2px;
      }

      .expanded-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: -4px 0 8px;
      }

      .expanded-bar .compact-close {
        margin: 0 0 0 auto;
      }

      .move-buttons {
        display: flex;
        gap: 6px;
      }

      .move-btn {
        background: var(--cc-s2);
        color: var(--cc-text);
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        padding: 4px 10px;
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }

      .move-btn:hover:not(:disabled) {
        border-color: var(--cc-accent);
      }

      .move-btn:disabled {
        opacity: 0.4;
        cursor: default;
      }

      .light-card[data-light-entity] {
        scroll-margin-top: 16px;
      }

      .light-card {
        background: var(--cc-s1);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        padding: 16px;
      }

      .light-card.compact {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 14px;
      }

      .compact-open {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 12px;
        background: none;
        border: none;
        padding: 0;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
      }

      .light-card.compact .force-white-btn,
      .card-top .force-white-btn {
        align-self: center;
        min-height: 40px;
        padding: 8px 12px; /* thumb-sized */
      }

      .compact-chevron {
        margin-left: auto;
        color: var(--cc-muted);
        font-size: 14px;
      }

      .compact-close {
        display: block;
        margin: -4px 0 8px auto;
        padding: 6px 4px;
        background: none;
        border: none;
        color: var(--cc-muted);
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }

      .card-top {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 14px;
      }

      .card-info {
        flex: 1;
        min-width: 0;
      }

      .compact-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }

      /* ── Hierarchy: the light's own name is the quiet label; the current
         event is the loud headline -- inverted from the original layout,
         which had it backwards. ── */
      .light-name-eyebrow {
        display: block;
        font-size: 11px;
        letter-spacing: 1.5px;
        text-transform: uppercase;
        color: var(--cc-muted);
        margin-bottom: 4px;
        /* Unlike .event-name-headline, this one truncates instead of
           wrapping -- it's the quiet label, not the thing worth a second
           line. Found live in a real Sections-view dashboard column
           (narrower than the light-grid's own 300px minmax): a longer
           light name wrapped to two lines here, making that row visibly
           taller than its neighbors instead of staying a compact single
           line -- exactly the readability check a DOM-only pass wouldn't
           have caught. */
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .event-name-headline {
        display: block;
        font-size: 19px;
        font-weight: 700;
        color: var(--cc-accent);
        text-shadow: 0 0 12px color-mix(in srgb, var(--cc-accent) 45%, transparent);
        line-height: 1.25;
        /* Never truncate -- this is the single most important text on the
           card, so it wraps onto a second line instead of clipping. */
        white-space: normal;
        overflow-wrap: break-word;
      }

      .event-name-headline.compact {
        font-size: 15px;
      }

      .event-time-range {
        display: block;
        color: var(--cc-muted);
        font-size: 12px;
        margin-top: 4px;
      }

      .force-white-btn {
        background: var(--cc-s2);
        color: var(--cc-text);
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        padding: 4px 10px;
        font-size: 12px;
        cursor: pointer;
        font-family: inherit;
        align-self: flex-start;
        flex-shrink: 0;
      }

      .force-white-btn:hover,
      .force-white-btn.active {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
      }

      .force-white-btn.active {
        box-shadow: 0 0 0 1px var(--cc-accent) inset;
      }

      /* ── Signature orb -- see _renderOrb()'s comment for the real-color-
         vs-themed-idle-glow split. ── */
      .orb {
        border-radius: 50%;
        background: var(--cc-s2);
        flex-shrink: 0;
        transition: background 0.8s, box-shadow 0.8s;
        box-shadow: 0 0 0 2px var(--cc-accent) inset;
      }

      .orb.idle {
        opacity: 0.4;
        filter: saturate(0.6);
      }

      .orb.full {
        width: 64px;
        height: 64px;
      }

      .orb.compact {
        width: 32px;
        height: 32px;
        box-shadow: 0 0 0 1.5px var(--cc-accent) inset;
      }

      .orb.spinning {
        animation: orb-pulse 3s ease-in-out infinite alternate;
      }

      @keyframes orb-pulse {
        from {
          filter: brightness(1);
        }
        to {
          filter: brightness(1.3);
        }
      }

      .timeline-wrapper {
        position: relative;
        padding-bottom: 34px;
      }

      .timeline {
        /* Height/radius scaled up from an earlier 10px pass to match v1's
           actual rendered bar, which
           reads as noticeably more present/legible at this size. */
        position: relative;
        height: 16px;
        background: var(--cc-s2);
        border-radius: 8px;
        overflow: hidden;
      }

      .timeline-seg {
        position: absolute;
        top: 0;
        bottom: 0;
        opacity: 0.65;
      }

      /* Fading up into tonight's first color. */
      .timeline-seg.fade-in {
        opacity: 0.85;
      }

      .timeline-wrapper.two-rows {
        padding-bottom: 62px;
      }

      /* A label moved to a second line so it doesn't overlap its neighbor:
         a longer tick reaches down to it. */
      .tl-mark.row1 .tl-mark-line {
        height: 35px;
      }

      .timeline-seg.current {
        opacity: 1;
        box-shadow: 0 0 0 1px var(--cc-accent) inset;
      }

      .timeline-marks {
        position: absolute;
        left: 0;
        right: 0;
        top: 20px;
      }

      .tl-mark {
        position: absolute;
        transform: translateX(-50%);
        text-align: center;
        white-space: nowrap;
      }

      .tl-mark-line {
        width: 1.5px;
        height: 7px;
        background: var(--cc-border);
        margin: 0 auto 4px;
      }

      /* Labels at the ends of the bar hang inward so they stay on the card. */
      .tl-mark.start {
        transform: none;
        text-align: left;
      }

      .tl-mark.start .tl-mark-line {
        margin-left: 0;
      }

      .tl-mark.end {
        transform: translateX(-100%);
        text-align: right;
      }

      .tl-mark.end .tl-mark-line {
        margin-right: 0;
      }

      .tl-mark.now .tl-mark-line {
        background: var(--cc-accent);
      }

      .house-view-reload {
        margin: 12px 0 4px;
        color: var(--cc-muted);
        font-size: 13px;
      }

      .tl-mark.now .tl-mark-lbl {
        color: var(--cc-accent);
      }

      .tl-mark-lbl {
        font-size: 10px;
        color: var(--cc-muted);
        line-height: 1.4;
        display: block;
      }

      .tl-mark-lbl.hl {
        color: var(--cc-text);
        font-weight: 700;
        font-size: 11px;
      }

      /* ── Tonight's Schedule -- countdown lines + phase list,
         below the timeline bar above. ── */
      .schedule-list {
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid var(--cc-border);
      }

      .schedule-override-banner {
        background: color-mix(in srgb, var(--cc-red) 15%, transparent);
        border: 1px solid var(--cc-red);
        color: var(--cc-red);
        border-radius: var(--cc-radius);
        padding: 6px 10px;
        font-size: 12px;
        font-weight: 600;
        margin-bottom: 10px;
      }

      .schedule-countdowns {
        display: flex;
        gap: 16px;
        color: var(--cc-muted);
        font-size: 12px;
        margin-bottom: 10px;
      }

      .sched-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 5px 0;
        font-size: 13px;
      }

      .sched-row.active {
        color: var(--cc-accent);
        font-weight: 600;
      }

      .sched-row-icon {
        width: 16px;
        flex-shrink: 0;
        text-align: center;
        color: var(--cc-muted);
      }

      .sched-row.active .sched-row-icon {
        color: var(--cc-accent);
      }

      .sched-row-swatch {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .sched-row-label {
        flex: 1;
        min-width: 0;
      }

      .sched-row-time {
        color: var(--cc-muted);
        font-size: 12px;
        flex-shrink: 0;
      }

      .sched-row.active .sched-row-time {
        color: inherit;
      }

      /* "◀ NOW" tag on whichever row is currently active -- v1's
         .sched-now, same green/weight/letter-spacing. */
      .sched-now {
        font-size: 10px;
        color: var(--cc-green);
        font-weight: 700;
        letter-spacing: 0.3px;
        flex-shrink: 0;
      }

      /* Feature-toggle rows (Color Fade-In, Warm White, Dim Out, Verify
         Off) -- v1's .sched-feat/.sched-sep/.sched-feat-lbl/.sched-feat-val/
         .feat-tog, adapted onto --cc-* tokens. The pill is a static span,
         not a button -- see ScheduleRow's docstring for why it isn't
         clickable here. */
      .sched-feat {
        background: var(--cc-s2);
        border-top: none !important;
        padding: 4px 6px;
      }

      .sched-sep {
        font-size: 11px;
        color: var(--cc-muted);
        width: 16px;
        flex-shrink: 0;
        text-align: center;
      }

      .sched-feat-lbl {
        flex: 1;
        color: var(--cc-muted);
        font-size: 12px;
        font-weight: 400;
      }

      .sched-feat-val {
        font-size: 11px;
        color: var(--cc-text);
        font-family: monospace;
        flex-shrink: 0;
        opacity: 0.65;
      }

      .feat-tog {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.5px;
        padding: 3px 10px;
        border-radius: 10px;
        flex-shrink: 0;
        border: 1.5px solid var(--cc-border);
        background: transparent;
        color: var(--cc-muted);
        min-width: 40px;
        text-align: center;
      }

      .feat-tog.on {
        border-color: var(--cc-green);
        color: var(--cc-green);
        background: color-mix(in srgb, var(--cc-green) 10%, transparent);
      }

      /* Dim-out annotation below the timeline bar -- v1's .tl-fade-row,
         a plain two-column flex row (the empty .tl-fi-in slot is kept for
         the same space-between layout v1 uses, even though v1 itself
         never populates it either). */
      .tl-fade-row {
        display: flex;
        justify-content: space-between;
        margin-top: 20px; /* clear of the OFF time above it */
        min-height: 20px;
      }

      .tl-fi-out {
        font-size: 12px;
        color: var(--cc-accent2);
        font-weight: 500;
      }

      /* ── Quick Controls -- v1.1.0's own card (lines
         1008-1029), adapted onto --cc-* tokens and this file's existing
         section-spacing convention instead of a separate card. ── */
      .quick-controls {
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid var(--cc-border);
      }

      .quick-controls-label {
        font-family: var(--cc-font);
        font-size: 11px;
        letter-spacing: 2.5px;
        color: var(--cc-muted);
        margin-bottom: 10px;
        text-transform: uppercase;
      }

      .qc-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }

      .qc-btn {
        padding: 14px 10px;
        border-radius: var(--cc-radius);
        border: 1.5px solid var(--cc-border);
        background: var(--cc-s2);
        color: var(--cc-text);
        font-size: 13px;
        font-weight: 500;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        min-height: 72px;
        cursor: pointer;
        transition: border-color 0.2s, background 0.2s;
      }

      .qc-btn:hover {
        border-color: var(--cc-accent);
      }

      .qc-btn:disabled {
        opacity: 0.5;
        cursor: default;
      }

      /* A running override: the same button stops it. */
      .qc-btn.active {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
        box-shadow: 0 0 0 1px var(--cc-accent) inset;
      }

      .qc-icon {
        font-size: 22px;
      }

      .qc-kelvin-sel {
        font-size: 10px;
        font-weight: 600;
        color: var(--cc-muted);
        background: var(--cc-s1);
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        padding: 3px 4px;
        width: 100%;
        max-width: 150px;
        text-align: center;
        cursor: pointer;
      }

      .notes-card {
        margin-top: 20px;
        padding: 16px;
        border: 1px solid var(--cc-border);
        border-left: 4px solid var(--cc-accent2);
        border-radius: var(--cc-radius);
        background: var(--cc-s1);
      }

      .notes-header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
      }

      .notes-header h2 {
        margin: 0 0 8px;
      }

      .note + .note {
        margin-top: 12px;
      }

      .note-event {
        font-weight: 600;
      }

      .note-text {
        margin: 4px 0 0;
        line-height: 1.5;
        font-size: 15px;
      }

      .link-btn {
        background: none;
        border: none;
        padding: 4px 0;
        color: var(--cc-accent);
        font: inherit;
        font-size: 14px;
        cursor: pointer;
        text-decoration: underline;
      }

      .notes-offer {
        margin-top: 10px;
      }

      .upcoming-section {
        margin-top: 20px;
      }

      .upcoming-list {
        display: flex;
        flex-direction: column;
        gap: 1px;
        background: var(--cc-border);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        overflow: hidden;
      }

      .upcoming-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 12px;
        background: var(--cc-s1);
        font-size: 13px;
      }

      .upcoming-row.today {
        background: var(--cc-s2);
      }

      /* Phone: the name gets the first line to itself; the category,
         colors and buttons go on a second line, right-aligned. */
      .page-grid.narrow .upcoming-row {
        flex-wrap: wrap;
        row-gap: 6px;
      }

      .page-grid.narrow .up-name {
        flex-basis: calc(100% - 130px);
        white-space: normal;
      }

      .page-grid.narrow .up-badge {
        margin-left: auto;
      }

      .upcoming-row.skipped {
        opacity: 0.5;
      }

      .up-date {
        width: 78px;
        flex-shrink: 0;
        color: var(--cc-muted);
        font-size: 12px;
      }

      .upcoming-row.today .up-date {
        color: var(--cc-accent);
        font-weight: 700;
      }

      .up-icon {
        flex-shrink: 0;
      }

      .up-name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .up-instead {
        display: block;
        color: var(--cc-muted);
        font-size: 11px;
        white-space: normal;
      }

      .up-badge {
        flex-shrink: 0;
        background: var(--cc-s2);
        color: var(--cc-muted);
        border-radius: 999px;
        padding: 2px 8px;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .up-chips {
        display: flex;
        gap: 2px;
        flex-shrink: 0;
      }

      .up-chip {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        border: 1px solid var(--cc-border);
      }

      .up-action-btn {
        flex-shrink: 0;
        background: none;
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        width: 26px;
        height: 26px;
        color: var(--cc-muted);
        cursor: pointer;
        font-size: 13px;
        line-height: 1;
      }

      .up-action-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .up-action-btn:hover:not(:disabled) {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
      }

      .up-action-btn.active {
        background: var(--cc-accent2);
        color: var(--cc-s1);
        border-color: var(--cc-accent2);
      }

      .skip-section {
        margin-bottom: 16px;
      }

      .chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
      }

      .chip {
        background: var(--cc-s2);
        color: var(--cc-muted);
        border: 1px solid var(--cc-border);
        border-radius: 999px;
        padding: 4px 12px;
        font-size: 12px;
        cursor: pointer;
        font-family: inherit;
      }

      .chip:hover {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
      }

      .chip.skipped {
        background: var(--cc-accent2);
        color: var(--cc-s1);
        border-color: var(--cc-accent2);
      }

      /* Giving a direct child its own display:flex/block here defeats the
       * browser's native closed-<details> hiding (author styles beat the UA
       * stylesheet regardless of specificity) -- add a matching
       * :not([open]) override below whenever a new child gets one. */
      /* ── Needs attention ── */
      .alerts {
        margin-bottom: 16px;
        padding: 4px 14px;
        background: var(--cc-s1);
        border: 1px solid var(--cc-red);
        border-radius: var(--cc-radius);
      }

      .alert-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 0;
      }

      .alert-row + .alert-row {
        border-top: 1px solid var(--cc-border);
      }

      .alert-text {
        flex: 1;
        min-width: 0;
      }

      .alert-row .move-btn {
        min-width: 40px;
        min-height: 40px;
      }

      /* ── Customize layout ── */
      .looks {
        margin-bottom: 16px;
        padding: 4px 14px 14px;
        background: var(--cc-s1);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
      }

      .looks h3 {
        margin: 12px 0 8px;
        font-size: 14px;
      }

      .look-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      .look-btn {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 2px;
        min-height: 44px;
        padding: 6px 14px;
        font: inherit;
        text-align: left;
        color: var(--cc-text);
        background: var(--cc-s2);
        border: 2px solid var(--cc-border);
        border-radius: 10px;
        cursor: pointer;
      }

      .look-btn span {
        font-size: 13px;
        opacity: 0.85;
      }

      .look-btn[aria-pressed="true"] {
        border-color: var(--cc-accent);
        box-shadow: 0 0 0 1px var(--cc-accent);
      }

      .look-dot {
        width: 44px;
        height: 44px;
        font-size: 20px;
        color: #fff;
        border: 2px solid var(--cc-border);
        border-radius: 50%;
        cursor: pointer;
      }

      .look-dot[aria-pressed="true"] {
        border-color: var(--cc-text);
      }

      .customize-note,
      .block-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 14px;
        margin-bottom: 12px;
        background: var(--cc-s1);
        border: 1px dashed var(--cc-accent);
        border-radius: var(--cc-radius);
      }

      .customize-note span,
      .block-title {
        flex: 1;
        min-width: 0;
      }

      .block-title {
        font-weight: 600;
      }

      .block-bar.off {
        border-color: var(--cc-border);
      }

      .block-bar.off .block-title {
        color: var(--cc-muted);
      }

      .block-bar .move-btn {
        min-width: 40px;
        min-height: 40px;
      }

      .block-hide {
        min-width: 56px;
        text-align: center;
      }

      .collapsible-section {
        background: var(--cc-s1);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        padding: 12px 14px;
        margin-bottom: 12px;
      }

      .collapsible-section summary {
        cursor: pointer;
        font-weight: 600;
      }

      .collapsible-section[open] summary {
        margin-bottom: 8px;
      }

      .collapsible-section .controls-bar {
        margin-bottom: 0;
      }

      .collapsible-section input[type="search"] {
        display: block;
        width: 100%;
        margin: 10px 0;
      }

      /* Author-origin display rules (flex/block above) otherwise defeat the
       * browser's own "hide contents while closed" UA rule for <details> --
       * origin beats specificity in the cascade, so author styles win over
       * the UA stylesheet regardless of selector weight. Restore the
       * closed-state hiding explicitly rather than relying on the default. */
      .collapsible-section:not([open]) > :not(summary),
      .collapsible-section:not([open]) .controls-bar,
      .collapsible-section:not([open]) .chip-row,
      .collapsible-section:not([open]) input[type="search"] {
        display: none;
      }

      .control-btn-primary {
        background: var(--cc-accent);
        color: var(--cc-on-accent, var(--cc-s1));
        border-color: var(--cc-accent);
      }

      .control-btn-primary:hover:not(:disabled) {
        color: var(--cc-s1);
        opacity: 0.9;
      }

      .modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }

      .modal-dialog {
        background: var(--cc-bg);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        padding: 20px;
        width: min(420px, 90vw);
        max-height: 85vh;
        overflow-y: auto;
      }

      .modal-dialog h3 {
        margin: 0 0 4px;
      }

      .modal-event-name {
        color: var(--cc-muted);
        margin: 0 0 16px;
      }

      .modal-chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        min-height: 32px;
        margin-bottom: 16px;
      }

      .modal-chip-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
      }

      .modal-chip {
        display: block;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1px solid var(--cc-border);
      }

      .modal-chip-btns {
        display: flex;
        gap: 2px;
      }

      .chip-move-btn {
        background: none;
        border: 1px solid var(--cc-border);
        border-radius: 4px;
        color: var(--cc-muted);
        cursor: pointer;
        font-size: 11px;
        line-height: 1;
        width: 20px;
        height: 20px;
      }

      .chip-move-btn:hover:not(:disabled) {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
      }

      .chip-move-btn:disabled {
        opacity: 0.35;
        cursor: default;
      }

      .chip-remove-btn:hover:not(:disabled) {
        border-color: var(--cc-red);
        color: var(--cc-red);
      }

      .modal-add-row {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 20px;
      }

      .modal-add-row input[type="color"] {
        width: 40px;
        height: 36px;
        padding: 0;
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        background: none;
        cursor: pointer;
      }

      .modal-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
      }

      .modal-actions-right {
        display: flex;
        gap: 10px;
      }

      /* ── Active State per-color breakdown ── */
      .color-breakdown {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin: 12px 0 4px;
      }

      .cb-row {
        display: grid;
        grid-template-columns: 18px 78px 1fr auto;
        align-items: center;
        gap: 10px;
        font-size: 12px;
        color: var(--cc-muted);
        font-variant-numeric: tabular-nums;
      }

      .cb-row.on {
        color: var(--cc-text);
      }

      .cb-swatch {
        width: 18px;
        height: 18px;
        border-radius: 4px;
        border: 1px solid var(--cc-border);
      }

      .cb-state {
        font-size: 10px;
        letter-spacing: 1px;
      }

      .cb-row.on .cb-state {
        font-weight: 700;
        color: var(--cc-accent);
      }

      /* ── Custom Events ── */
      .upcoming-header {
        margin: 10px 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }

      .custom-events-section {
        margin-bottom: 12px;
      }

      .custom-list {
        display: flex;
        flex-direction: column;
        gap: 1px;
        margin-top: 8px;
        background: var(--cc-border);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        overflow: hidden;
      }

      .custom-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        padding: 8px 12px;
        background: var(--cc-s1);
        font-size: 13px;
      }

      .custom-row.expired {
        opacity: 0.45;
      }

      .custom-dates {
        color: var(--cc-muted);
        font-size: 12px;
      }

      .up-badge.custom-badge {
        color: var(--cc-accent);
        text-transform: none;
        letter-spacing: 0;
      }

      .custom-modal {
        width: min(520px, 92vw);
      }

      .ce-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-bottom: 16px;
      }

      .ce-field > label:first-child {
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 1.5px;
        color: var(--cc-muted);
      }

      .ce-field input[type="text"],
      .ce-field input[type="number"],
      .ce-field input[type="time"],
      .ce-field select {
        background: var(--cc-s1);
        color: var(--cc-text);
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        padding: 6px 8px;
        font: inherit;
        min-width: 0;
      }

      .ce-field .modal-chip-row,
      .ce-field .modal-add-row {
        margin-bottom: 0;
      }

      .ce-inline {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      .ce-day {
        width: 64px;
      }

      .ce-year {
        width: 84px;
      }

      .ce-time-lbl {
        min-width: 40px;
        color: var(--cc-muted);
        font-size: 12px;
      }

      .ce-radio,
      .ce-radio-inline {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        cursor: pointer;
        font-size: 13px;
      }

      .ce-radio-inline {
        align-items: center;
      }

      .ce-radio .muted {
        font-size: 12px;
      }

      .ce-sub {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-left: 26px;
      }

      .ce-light-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin-left: 4px;
      }

      .ce-help {
        margin: 0;
        color: var(--cc-muted);
        font-size: 12px;
      }

      .ce-error {
        margin-bottom: 12px;
        padding: 8px 10px;
        border: 1px solid var(--cc-red);
        border-radius: 6px;
        color: var(--cc-red);
        font-size: 13px;
      }

      /* ── Compact card mode (ChromaCalCard) -- <ha-card> supplies the
         chrome (background/border/radius/elevation), just needs its own
         content padding; .light-grid/.light-card.compact are unchanged
         from the panel's own narrow-mode styles above. ── */
      .card-content {
        padding: 0 16px 16px;
      }
    `,
  ];
}

/** Compact card mode -- a second entry point into the same component
 * not a separate build: same class hierarchy,
 * same esbuild entry point/output file, registered under its own tag
 * alongside the panel's. Reuses _renderLightGrid()/_renderLightCard()
 * unchanged -- the narrow-mode compact row layout was already built for
 * the panel's own mobile view, and is exactly what a dashboard card
 * wants.
 *
 * Zero-config by design: buildViewModel() already self-discovers every
 * configured light from hass.entities, so there's nothing for a user to
 * pick. Only the light-grid renders here -- Upcoming Events and the skip
 * sidebar stay full-panel-only content, reachable via the same "Manage
 * Lights & Categories" link pattern already used elsewhere, not
 * duplicated into a card.
 *
 * Always compact rows, however wide the card is (`narrow` is set in the
 * constructor). In a narrow column, container queries in its styles move
 * Force White under the light's name.
 */
@customElement("chromacal-card")
export class ChromaCalCard extends ChromaCalPanel {
  constructor() {
    super();
    this.narrow = true;
  }

  // Required by the card contract (HA calls this on every config change),
  // but there's nothing to store -- zero-config by design, see the class
  // docstring. The parameter still has to be typed/accepted, not omitted,
  // or Lovelace's own config validation for this card would reject any
  // config object at all, including the {} getStubConfig() returns.
  setConfig(_config: ChromaCalCardConfig): void {}

  protected get _isPanel(): boolean {
    return false;
  }

  protected get _canExpandLights(): boolean {
    return false; // a dashboard card stays one compact row per light
  }

  protected get _usesSavedLayout(): boolean {
    return false; // no sections on the card, so nothing to remember
  }

  static getStubConfig(): Partial<ChromaCalCardConfig> {
    return {};
  }

  getCardSize(): number {
    if (!this.hass) return 1;
    return Math.max(1, buildViewModel(this.hass).lights.length);
  }

  /** Sections view: a section's full width (12 columns), and as tall as its
   * rows need. People can still resize it; it stays readable at half width. */
  getGridOptions(): { rows: "auto"; columns: number | "full"; min_columns: number } {
    return { rows: "auto", columns: 12, min_columns: 6 };
  }

  static styles = [
    ...ChromaCalPanel.styles,
    css`
      /* The dashboard already spaces its cards: no panel margin around ours. */
      :host {
        padding: 0;
        background: none;
      }

      .card-content {
        container-type: inline-size;
      }

      /* Too narrow for one line: the button goes under the name, full width. */
      @container (max-width: 280px) {
        .light-card.compact {
          flex-wrap: wrap;
        }

        .light-card.compact .force-white-btn {
          flex: 1 0 100%;
          min-height: 40px;
        }
      }

      @container (max-width: 180px) {
        .light-grid.narrow {
          margin: 0 -8px;
        }

        .light-card.compact {
          gap: 8px;
          padding: 10px;
        }

        .orb.compact {
          width: 24px;
          height: 24px;
        }

        .event-name-headline.compact {
          font-size: 13px;
        }
      }
    `,
  ];

  render() {
    if (!this.hass) return nothing;
    // Times follow the Time format in the user's HA profile (12 or 24 hour).
    setUse12Hour(resolveUse12Hour(this.hass.locale));
    const model = buildViewModel(this.hass);
    return html`
      <ha-card header="ChromaCal">
        <div class="card-content">${this._renderLightGrid(model)}</div>
      </ha-card>
    `;
  }
}

/** What getConfigForm() gives Home Assistant to draw a card's settings. */
interface CardForm {
  schema: Field[] | FieldSection[];
  computeLabel: (field: { name: string }) => string;
  computeHelper?: (field: { name: string }) => string | undefined;
}

/** The house on a dashboard: House View's picture or 3D model with its
 * markers in live color, and none of the setup controls. Add it to a "Panel
 * (single card)" view and it fills the screen, to leave up on a wall tablet.
 * Placing lights stays in the ChromaCal panel. */
@customElement("chromacal-house-card")
export class ChromaCalHouseCard extends ChromaCalCard {
  @state() protected _config: ChromaCalHouseCardConfig = { type: "custom:chromacal-house-card" };

  connectedCallback(): void {
    super.connectedCallback();
    this._loadHouseView();
  }

  setConfig(config: ChromaCalHouseCardConfig): void {
    if (config.view && !["auto", "2d", "3d"].includes(config.view)) {
      throw new Error('"view" must be auto, 2d or 3d.');
    }
    this._config = config;
  }

  /** Home Assistant builds the card's settings form from this. */
  static getConfigForm(): CardForm {
    const labels: Record<string, string> = {
      view: "What to show",
      still: "Keep the house still (can't be turned by touch)",
      show_lights: "Show each light and Force White under the house",
    };
    return {
      schema: [
        {
          name: "view",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "auto", label: "Whichever I picked last" },
                { value: "3d", label: "3D model" },
                { value: "2d", label: "2D picture" },
              ],
            },
          },
        },
        { name: "still", selector: { boolean: {} } },
        { name: "show_lights", selector: { boolean: {} } },
      ],
      computeLabel: (field: { name: string }) => labels[field.name] ?? field.name,
    };
  }

  static getStubConfig(): Partial<ChromaCalHouseCardConfig> {
    return { view: "auto", show_lights: true };
  }

  getCardSize(): number {
    return 6 + (this._config.show_lights ? super.getCardSize() : 0);
  }

  static styles = [
    ...ChromaCalCard.styles,
    css`
      ha-card {
        overflow: hidden;
      }

      .house-lights {
        container-type: inline-size;
        padding: 12px;
      }
    `,
  ];

  protected _renderHouse(model: PanelViewModel, as: { look?: "hologram" | "pixel" | "clear" | "toon"; tint?: string; calm?: boolean; sway?: boolean; fill?: boolean; zoom?: number; paper?: string; glow?: number } = {}) {
    const view = this._config.view;
    return this._houseViewLoadFailed
      ? html`<p class="house-view-reload">
          ChromaCal was updated since this page loaded. Reload the page to see your house.
        </p>`
      : html`<chromacal-house-view
          display
          .look=${as.look ?? ""}
          .tint=${as.tint ?? ""}
          .paper=${as.paper ?? ""}
          ?calm=${as.calm ?? false}
          ?sway=${as.sway ?? false}
          ?fill=${as.fill ?? false}
          .zoom=${as.zoom ?? 100}
          .glow=${as.glow ?? 100}
          ?still=${this._config.still ?? false}
          .view=${view === "2d" || view === "3d" ? view : ""}
          .hass=${this.hass}
          .model=${model.houseView}
          .lights=${model.lights}
        ></chromacal-house-view>`;
  }

  render() {
    if (!this.hass) return nothing;
    setUse12Hour(resolveUse12Hour(this.hass.locale));
    const model = buildViewModel(this.hass);
    return html`
      <ha-card>
        ${this._renderHouse(model)}
        ${this._config.show_lights
          ? html`<div class="house-lights">${this._renderLightGrid(model)}</div>`
          : nothing}
      </ha-card>
    `;
  }
}

/** As wide as a browser's scrollbar gets, in px. */
const SCROLLBAR_WIDTH = 24;

/** Full screen for a wall tablet: the time, tonight's holiday, the house in
 * its live colors, what's next, and one big Force White for every light. */
@customElement("chromacal-tonight-card")
export class ChromaCalTonightCard extends ChromaCalHouseCard {
  /** Set by Home Assistant: "panel" when the card has the whole view. */
  @property({ reflect: true }) layout?: string;
  @state() private _now = new Date();
  @state() private _awakeUntil = 0;
  private _tick?: ReturnType<typeof setInterval>;
  @state() private _options: TonightOptions = readOptions({ type: "custom:chromacal-tonight-card" });
  /** Set by Home Assistant while the card is being edited (older versions
   * call it editMode). */
  @property({ type: Boolean }) preview = false;
  @property({ type: Boolean }) editMode = false;
  /** Side by side (a landscape space) or stacked (a tall one). */
  @state() private _wide = false;
  private _space = { width: 0, height: 0 };
  private _fitted = "";
  @state() private _emergencyArmed = false;
  private _armTimer?: ReturnType<typeof setTimeout>;
  private _watched: Element | null = null;
  private _sizeWatch = new ResizeObserver(() => this._measure());
  /** The room this card really has: its width, and the screen below its top
   * edge, whatever kind of dashboard view it's in. */
  private _measure = (): void => {
    const box = this._watched;
    if (!box?.clientWidth) return;
    const screen = window.innerHeight;
    const panel = this.layout === "panel";
    const top = box.getBoundingClientRect().top + window.scrollY;
    // Near the top of the page it fits what's left of the screen. Further
    // down, it fits one screenful once it's scrolled to.
    const above = top >= 0 && top < screen * 0.4 ? top : 80;
    // Android's own button bar covers the bottom of the app.
    const covered = parseFloat(getComputedStyle(box).scrollMarginBottom) || 0;
    const room = Math.min(screen - above - covered, this._previewRoom() ?? Infinity);
    const height = Math.max(300, Math.floor(room - (panel ? 0 : 16)));
    let width = box.clientWidth;
    // A scrollbar makes the card a little narrower while it shows. Fitting
    // the card to that extra width again when the bar goes away can bring the
    // bar straight back, over and over, so such a small gain is left unused.
    const gain = width - this._space.width;
    if (gain > 0 && gain <= SCROLLBAR_WIDTH) width = this._space.width;
    this._space = { width, height };
    this._wide = width >= 600 && width > height * 1.05;
    this._settle();
  };

  /** While it's being edited: the height of the scrolling box around the
   * preview, which is smaller than the screen. */
  private _previewRoom(): number | null {
    if (!this.preview && !this.editMode) return null;
    let node: Node | null = this;
    while ((node = (node as Element).assignedSlot ?? (node instanceof ShadowRoot ? node.host : node.parentNode))) {
      if (!(node instanceof HTMLElement)) continue;
      const style = getComputedStyle(node);
      if (!/auto|scroll/.test(style.overflowY)) continue;
      return node.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    }
    return null;
  }

  /** Sizes everything to that room: as large as fits, and the house gets
   * whatever the rest leaves. Measured, not guessed, because names, alerts
   * and languages change how much space the words take. */
  private _settle(): void {
    const box = this._watched as HTMLElement | null;
    const { width, height } = this._space;
    if (!box || !width || box.classList.contains("wide") !== this._wide) return; // drawn again first
    const words = [...box.querySelectorAll(".tn-title, .alert-text, .tn-note, .tn-white, .tn-next, .hud-light .name")];
    const now = [width, height, this._options.size, box.className, ...words.map((el) => el.textContent)].join("|");
    if (now === this._fitted) return;
    this._fitted = now;

    const set = (name: string, value: number) => box.style.setProperty(name, `${value.toFixed(3)}px`);
    const between = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value));
    const smallestHouse = (px: number) => (this._wide ? 200 : 170) * px;
    /** How tall it all is with the house at its smallest. */
    const tall = (px: number) => {
      set("--px", px);
      set("--fit", 0);
      set("--house", smallestHouse(px));
      return box.offsetHeight;
    };

    let px = this._wide
      ? between(0.6, Math.min(width / 1280, height / 744), 5)
      : between(0.6, Math.min(width / 390, height / 700), 3);
    for (let tries = 0; tries < 5 && px > 0.6; tries++) {
      const needs = tall(px);
      if (needs <= height) break;
      px = Math.max(0.6, px * Math.min(0.96, height / needs));
    }
    // Someone who picks a bigger size wants it bigger, even if it scrolls.
    px *= this._options.size / 100;
    const spare = height - tall(px);
    const panel = this.layout === "panel";
    const flat = box.querySelector(".tn-house.flat") !== null;
    const largest = width * (flat ? 9 / 16 : panel ? 1 : 2 / 3);
    set("--house", between(smallestHouse(px), smallestHouse(px) + spare, Math.max(smallestHouse(px), largest)));
    set("--fit", panel ? height : this._wide ? Math.min(height, width * 0.62) : 0);
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._now = new Date();
    this._tick = setInterval(() => (this._now = new Date()), 5000);
    window.addEventListener("resize", this._measure);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this._tick);
    clearTimeout(this._armTimer);
    this._emergencyArmed = false;
    window.removeEventListener("resize", this._measure);
    this._sizeWatch.disconnect();
    this._watched = null;
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    super.updated(changed);
    const box = this.renderRoot.querySelector(".tn");
    if (box !== this._watched) {
      this._sizeWatch.disconnect();
      this._watched = box;
      this._fitted = "";
      if (box) this._sizeWatch.observe(box);
      this._measure();
    } else {
      this._settle();
    }
  }

  /** In a Sections view: the whole width of its section. */
  getGridOptions(): { rows: "auto"; columns: number | "full"; min_columns: number } {
    return { rows: "auto", columns: "full", min_columns: 6 };
  }

  setConfig(config: ChromaCalTonightCardConfig): void {
    const options = readOptions(config);
    super.setConfig(config);
    this._options = options;
  }

  static getConfigForm(): CardForm {
    const form = ChromaCalHouseCard.getConfigForm();
    return {
      schema: settingsForm((form.schema as Field[]).filter((field) => field.name !== "show_lights")),
      computeLabel: (field: { name: string }) => OPTION_LABELS[field.name] ?? form.computeLabel(field),
      computeHelper: (field: { name: string }) => OPTION_HELP[field.name],
    };
  }

  static getStubConfig(): Partial<ChromaCalTonightCardConfig> {
    // Named here, or these menus would look blank on a new card.
    return { look: "classic", accent: "look", backdrop: "auto", view: "auto", size: 100, house_size: 100, motion: "auto", dim: true };
  }

  getCardSize(): number {
    return 10;
  }

  private _isMoving(dim: boolean): boolean {
    if (dim || this._options.motion === "off" || this._options.look === "eink") return false;
    return this._options.motion === "on" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  private _isDim(model: PanelViewModel, nowHour: number): boolean {
    // Black on paper is already easy on the eyes, and E-ink has no light.
    if (this._options.look === "eink" || !this._options.dim || this._now.getTime() < this._awakeUntil || model.lights.length === 0) return false;
    const sun = this.hass.states["sun.sun"]?.state;
    const dark = sun ? sun === "below_horizon" : nowHour < 6 || nowHour >= 21;
    return (
      dark &&
      model.lights.every(
        (light) => outsideHours(light, nowHour) && this.hass.states[light.lightEntity]?.state !== "on",
      )
    );
  }

  /** What's happening, in one plain line above the big name. */
  private _headline(model: PanelViewModel, nowHour: number): { label: string; title: string; colors: string[] } {
    const light = model.lights.find((l) => l.currentEventName) ?? model.lights[0];
    if (!light) return { label: "ChromaCal", title: "No lights yet", colors: [] };
    if (model.globals.emergencyOn) return { label: "Right now", title: "Emergency Mode", colors: ["#ff0000", "#0000ff"] };
    if (model.lights.every((l) => l.overrideSource === "force_white")) {
      return { label: "Right now", title: "Force White", colors: ["#ffd9a8"] };
    }
    const title =
      light.currentEventType === "default" ? "Everyday lights" : (light.currentEventName ?? "Nothing planned");
    const colors = light.currentColors;
    if (outsideHours(light, nowHour)) {
      const over = light.scheduleEndTime !== null && nightNowMinutes(light, nowHour) >= hhmmToWindowMinutes(light.scheduleEndTime);
      return over ? { label: "Lights are off for the night", title, colors } : { label: "Tonight", title, colors };
    }
    const warm = warmWhiteSpan(light);
    if (warm && nightNowMinutes(light, nowHour) >= hhmmToWindowMinutes(warm.startTime)) {
      return { label: `Until ${displayTime(warm.endTime)}`, title: "Warm white", colors: [warmWhitePreview(light).color] };
    }
    return { label: "Right now", title, colors };
  }

  private _renderNext(model: PanelViewModel, nowHour: number) {
    const next = model.upcomingEvents.find((e) => !e.isToday && !e.permanentSkip?.isOn);
    const light = lastLightOff(model.lights);
    const off = light?.scheduleEndTime;
    const stillAhead = light && off && nightNowMinutes(light, nowHour) < hhmmToWindowMinutes(off);
    return html`<div class="tn-next">
      ${stillAhead ? html`<div>Lights off at ${displayTime(off)}</div>` : nothing}
      ${next
        ? html`<div>
            Next: ${next.icon} ${next.name},
            ${new Date(`${next.date}T00:00`).toLocaleDateString(this.hass.locale?.language, {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </div>`
        : nothing}
    </div>`;
  }

  /** Every light at once. With only some of them white, both buttons show,
   * so white is still one tap away for the rest. */
  private _renderBigWhite(model: PanelViewModel) {
    const lights = model.lights.filter((light) => light.forceWhiteEntityId);
    if (lights.length === 0) return nothing;
    const white = lights.filter((light) => light.overrideSource === "force_white");
    return html`<div class="tn-white">
      ${white.length < lights.length
        ? html`<button @click=${() => lights.forEach((l) => this._fireForceWhiteCustom(l.lightEntity))}>
            Force White
          </button>`
        : nothing}
      ${white.length > 0
        ? html`<button class="on" @click=${() => white.forEach((l) => this._resumeLight(l.lightEntity))}>
            Stop White
          </button>`
        : nothing}
    </div>`;
  }

  /** Every look but Classic. They share these parts, and the styles in
   * hud.ts and looks.ts arrange them. */
  private _renderStage(
    model: PanelViewModel,
    nowHour: number,
    dim: boolean,
    glow: string,
    colors: string[],
    { label, title }: { label: string; title: string },
    accent: string | null,
    frame: string,
  ) {
    const { hide } = this._options;
    const look = this._options.look as Exclude<Look, "classic">;
    const kit = LOOK_KITS[look];
    // Any accent is made bright, for dark screens: it would vanish on paper.
    if (kit.parts.includes("light") && !model.globals.emergencyOn) accent = null;
    const moving = this._isMoving(dim);
    const language = this.hass.locale?.language;
    const parts = new Intl.DateTimeFormat(language, {
      hour: "numeric",
      minute: "2-digit",
      hour12: isUse12Hour(),
    }).formatToParts(this._now);
    const ampm = parts.find((part) => part.type === "dayPeriod")?.value;
    const time = parts
      .filter((part) => part.type !== "dayPeriod")
      .map((part) => part.value)
      .join("")
      .trim();
    const count = hide.has("countdown") ? null : countdown(model.lights, nowHour);
    const sun = this.hass.states["sun.sun"]?.state;
    const day = sun ? sun === "above_horizon" : nowHour >= 7 && nowHour < 18;
    const set = this._backdrop(model);
    const showHouse = look !== "clock" && !hide.has("house");
    return html`<ha-card>
      <div
        class="tn hud ${look} ${kit.parts} ${day ? "day" : ""} ${frame} ${model.globals.emergencyOn ? "alarm" : ""}"
        style=${styleMap(accent ? { "--hud": accent, "--hud-soft": `${accent}47` } : {})}
        @pointerdown=${() => (this._awakeUntil = Date.now() + 60_000)}
      >
        ${glow ? html`<div class="tn-glow" style="background: ${glow}"></div>` : nothing}
        ${set ? renderScene(set.scene, set.quiet, day) : renderArt(look, day)}
        <div class="hud-floor"></div>
        <div class="hud-stars"></div>
        <div class="hud-visor"></div>
        ${this._renderFx(model, dim, colors)}
        <div class="hud-grid">
          ${showHouse
            ? html`<div class="tn-house ${this._shows2d(model) ? "flat" : ""}">
                ${model.houseView.path2d || model.houseView.path3d
                  ? html`${look === "globe" && moving ? renderEffect("snow", []) : nothing}
                      ${this._renderHouse(model, {
                        look: kit.house,
                        tint: (kit.house === "toon" ? null : accent) ?? kit.tint ?? "",
                        paper: kit.paper,
                        calm: !moving,
                        sway: this._options.sway && look !== "eink",
                        fill: true,
                        zoom: this._options.houseSize,
                        glow: look === "eink" ? 0 : this._options.lightGlow,
                      })}
                      ${look === "hud" ? html`<div class="hud-scan"></div>` : nothing}`
                  : html`<div class="tn-orbs in-stage">
                      ${model.lights.map(
                        (light) => html`<div>${this._renderOrb(light, "full")}<span>${light.lightName}</span></div>`,
                      )}
                    </div>`}
              </div>`
            : nothing}
          <div class="hud-left">
            <div class="hud-dial">
              <div class="hud-time">
                ${renderRing(count, colors)}
                <div class="hud-clock">
                  <div class="time">${time}</div>
                  ${ampm ? html`<div class="ampm">${ampm}</div>` : nothing}
                  <div class="date">
                    ${this._now.toLocaleDateString(language, { weekday: "short", month: "short", day: "numeric" })}
                  </div>
                </div>
              </div>
              ${renderBar(count, colors)}
              ${count ? html`<div class="hud-count">${countdownText(count)}</div>` : nothing}
            </div>
            ${hide.has("lights") || look === "clock"
              ? nothing
              : renderLightRows(
                  model,
                  (light) => this.hass.states[light.lightEntity]?.state,
                  (light) => this._renderOrb(light, "full"),
                )}
            ${this._renderEmergency(model)}
          </div>
          <div class="hud-mid">${this._renderAlerts(model)}${this._renderEffectNote(model)}</div>
          <div class="hud-right">
            <div class="hud-box hud-event tn-event">
              <div class="tn-label">${label}</div>
              <div class="tn-title">${title}</div>
              ${this._renderChips(colors)}
            </div>
            ${hide.has("next")
              ? nothing
              : html`<div class="hud-box hud-next">${this._renderNext(model, nowHour)}</div>`}
            ${this._renderBigWhite(model)}
          </div>
        </div>
        <div class="tn-dim"></div>
      </div>
    </ha-card>`;
  }

  private _shows2d(model: PanelViewModel): boolean {
    const view = this._config.view;
    if (view === "2d" || view === "3d") return view === "2d";
    return (this.renderRoot.querySelector("chromacal-house-view")?.shownView ?? model.houseView.mode) === "2d";
  }

  /** Two taps to start, so a brush against a wall tablet can't set the house
   * flashing; one tap to stop. Shown while it's on even if hidden. */
  private _renderEmergency(model: PanelViewModel) {
    const { emergencyEntityId, emergencyOn } = model.globals;
    if (!emergencyEntityId || (this._options.hide.has("emergency") && !emergencyOn)) return nothing;
    const armed = this._emergencyArmed && !emergencyOn;
    return html`<button
      class="tn-emergency ${emergencyOn ? "on" : ""} ${armed ? "armed" : ""}"
      title="Flashes an alert pattern on every light until you stop it"
      aria-live="polite"
      @click=${() => {
        clearTimeout(this._armTimer);
        if (emergencyOn || armed) {
          this._emergencyArmed = false;
          this._toggleSwitch(emergencyEntityId, emergencyOn);
          return;
        }
        this._emergencyArmed = true;
        this._armTimer = setTimeout(() => (this._emergencyArmed = false), 5000);
      }}
    >
      ${emergencyOn ? "Stop Emergency Mode" : armed ? "Tap again to start" : "Emergency Mode"}
    </button>`;
  }

  /** While editing: why a chosen effect isn't showing. */
  private _renderEffectNote(model: PanelViewModel) {
    const { effect, motion } = this._options;
    if (!(this.preview || this.editMode) || effect === "off") return nothing;
    const why = !this._isMoving(false)
      ? this._options.look === "eink"
        ? "The E-ink style never moves, so holiday effects don't show in it."
        : motion === "off"
        ? "Holiday effects need Movement. Change Movement from Hold still to see them."
        : "This device asks for less motion, so holiday effects are off here. Set Movement to Always move to see them."
      : this._effectNow(model)
        ? null
        : "No effect matches tonight. It will show on holidays like Christmas and Halloween.";
    return why ? html`<div class="tn-note" role="status">${why}</div>` : nothing;
  }

  private _renderChips(colors: string[]) {
    if (this._options.hide.has("colors")) return nothing;
    return html`<div class="tn-colors">${colors.map((color) => html`<span style="background: ${color}"></span>`)}</div>`;
  }

  /** The scene behind the house, in the Holidays and seasons style. */
  private _backdrop(model: PanelViewModel) {
    if (this._options.look !== "holiday") return null;
    const event = model.lights.find((light) => light.currentEventName);
    return sceneFor(
      this._options.backdrop,
      event?.currentEventName ?? null,
      !event || event.currentEventType === "default",
      this._now,
      this.hass.config?.latitude,
    );
  }

  /** The chosen holiday effect. "Match the holiday" means the backdrop's own
   * when there's a backdrop, so a kept Christmas scene has its snow. */
  private _effectNow(model: PanelViewModel): Effect | null {
    const { effect } = this._options;
    const set = effect === "auto" ? this._backdrop(model) : null;
    if (set) return set.quiet ? null : (set.scene.effect ?? null);
    return effectFor(effect, model.lights.find((light) => light.currentEventName)?.currentEventName ?? null);
  }

  private _renderFx(model: PanelViewModel, dim: boolean, colors: string[]) {
    if (!this._isMoving(dim) || model.globals.emergencyOn) return nothing;
    return renderEffect(this._effectNow(model), colors);
  }

  static styles = [
    ...ChromaCalHouseCard.styles,
    css`
      .tn {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 12px;
        box-sizing: border-box;
        --px: 1px;
        --house: 200px;
        /* Only read by _measure(). */
        scroll-margin-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
        min-height: var(--fit, 0px);
        padding: calc(20 * var(--px));
        overflow: hidden;
        overflow: clip; /* unlike hidden, lets Force White stick to the screen */
        color: #fff;
        background: #05070d;
        --tn-header: var(--header-height, 56px);
      }

      ha-card {
        overflow: clip;
      }

      :host([layout="panel"]) ha-card {
        border: 0;
        border-radius: 0;
      }

      /* Tonight's colors drifting slowly behind everything. */
      .tn-glow {
        position: absolute;
        inset: -30%;
        filter: blur(70px);
        opacity: 0.38;
        pointer-events: none;
      }

      .tn.moving .tn-glow {
        animation: tn-drift 40s ease-in-out infinite alternate;
      }

      @keyframes tn-drift {
        from {
          transform: translate(-7%, -4%) rotate(-5deg);
        }
        to {
          transform: translate(7%, 5%) rotate(7deg) scale(1.12);
        }
      }

      .tn > :where(:not(.tn-glow):not(.tn-dim):not(.tn-fx)) {
        position: relative;
      }

      .tn-top,
      .tn-bottom,
      .tn .alerts {
        z-index: 1;
      }

      .tn-label {
        color: var(--tn-accent, rgba(255, 255, 255, 0.82));
      }

      .tn-top,
      .tn-bottom {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 12px 24px;
      }

      .tn-clock {
        font-size: calc(46 * var(--px));
        font-weight: 300;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }

      .tn-date,
      .tn-label,
      .tn-next {
        font-size: max(14px, calc(16 * var(--px)));
      }

      .tn-date,
      .tn-next {
        color: rgba(255, 255, 255, 0.82);
      }

      .tn-event {
        text-align: right;
        margin-left: auto;
      }

      .tn-title {
        font-size: calc(28 * var(--px));
        font-weight: 700;
        line-height: 1.15;
      }

      .tn-colors {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 8px;
      }

      .tn-colors span {
        width: 34px;
        height: 10px;
        border-radius: 5px;
      }

      .tn-house {
        flex: 1;
        display: flex;
        /* Its room is kept before the house has loaded, so nothing jumps. */
        min-height: var(--house);
        align-items: center;
        /* House View keeps its picture this much shorter than the screen. */
        --header-height: calc(100vh - var(--house));
      }

      .tn-house chromacal-house-view {
        display: block;
        width: 100%;
        --hv-display-radius: 16px;
      }

      .tn:not(.hud) .tn-house:not(.flat) chromacal-house-view {
        height: var(--house);
      }

      /* The 3D house takes the whole card, with the words around it. */
      .tn.wide.roomy .tn-house {
        position: absolute;
        inset: calc(50 * var(--px)) calc(90 * var(--px)) calc(20 * var(--px));
        min-height: 0;
      }

      .tn.wide.roomy .tn-house chromacal-house-view {
        height: 100%;
      }

      .tn.wide.roomy .tn-bottom {
        margin-top: auto;
      }

      .tn.wide.roomy .tn-top,
      .tn.wide.roomy .tn-bottom {
        pointer-events: none;
      }

      .tn.wide.roomy .tn-bottom button {
        pointer-events: auto;
      }

      /* No picture of the house yet: the lights themselves, big. */
      .tn-orbs {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 32px;
        width: 100%;
      }

      .tn-orbs div {
        text-align: center;
      }

      .tn.wide:not(.hud) .tn-clock {
        font-size: calc(88 * var(--px));
      }

      .tn.wide:not(.hud) .tn-title {
        font-size: calc(48 * var(--px));
      }

      .tn.wide .tn-date,
      .tn.wide .tn-label,
      .tn.wide .tn-next {
        font-size: max(14px, calc(19 * var(--px)));
      }

      .tn-emergency {
        min-height: calc(44 * var(--px));
        margin-top: calc(8 * var(--px));
        padding: 0 calc(16 * var(--px));
        font: inherit;
        font-size: max(14px, calc(15 * var(--px)));
        color: #ffb3b3;
        background: rgba(40, 6, 10, 0.75);
        border: 1px solid #ff6b6b;
        border-radius: calc(10 * var(--px));
        cursor: pointer;
      }

      .tn-emergency.armed,
      .tn-emergency.on {
        font-weight: 700;
        color: #fff;
        background: #b3261e;
      }

      .tn-note {
        padding: 10px 14px;
        font-size: 15px;
        color: #1a1206;
        background: #ffd98a;
        border-radius: 8px;
      }

      .tn .alerts {
        font-size: max(14px, calc(15 * var(--px)));
      }

      .tn-orbs .orb {
        width: calc(110 * var(--px));
        height: calc(110 * var(--px));
        margin: 0 auto 14px;
      }

      .tn-white {
        display: flex;
        gap: 10px;
        margin-left: auto;
      }

      /* However long the page gets (a phone, a list of alerts), Force White
       * stays on the screen. */
      .tn .tn-white {
        position: sticky;
        top: calc(var(--tn-header) + 8px);
        bottom: calc(12px + var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)));
        z-index: 2;
      }

      .tn.wide:not(.hud) .tn-bottom {
        position: sticky;
        bottom: calc(12px + var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)));
        z-index: 2;
      }

      /* Out of its row, so it can stick to the whole card's height. */
      .tn:not(.hud):not(.wide) .tn-bottom {
        display: contents;
      }

      .tn-white button {
        min-height: calc(64 * var(--px));
        padding: 0 calc(32 * var(--px));
        font: inherit;
        font-size: calc(20 * var(--px));
        font-weight: 700;
        color: #1a1206;
        background: #ffe2b8;
        border: 0;
        border-radius: 16px;
        cursor: pointer;
      }

      .tn-white button.on {
        color: #fff;
        background: #33363d;
        box-shadow: 0 0 0 2px #ffe2b8 inset;
      }

      /* Shade only: taps go straight through it to the buttons. */
      .tn-dim {
        position: absolute;
        inset: 0;
        background: #000;
        opacity: 0;
        transition: opacity 1.5s;
        pointer-events: none;
      }

      .tn.dim .tn-dim {
        opacity: 0.72;
      }

      .tn .alerts {
        margin: 0;
        color: var(--cc-text);
      }

      @media (max-width: 600px) {
        .tn:not(.hud) .tn-event,
        .tn-white {
          margin-left: 0;
          text-align: left;
        }

        .tn-colors {
          justify-content: flex-start;
        }

        .tn-white,
        .tn-white button {
          flex: 1 1 100%;
        }
      }
    `,
    hudStyles,
    lookStyles,
    moreLookStyles,
    sceneStyles,
    artStyles,
    effectStyles,
  ];

  render() {
    if (!this.hass) return nothing;
    setUse12Hour(resolveUse12Hour(this.hass.locale));
    const model = buildViewModel(this.hass);
    const nowHour = this._now.getHours() + this._now.getMinutes() / 60;
    const { label, title, colors } = this._headline(model, nowHour);
    const language = this.hass.locale?.language;
    // Only real hex colors reach the style attribute.
    const safe = colors.filter((color) => /^#[0-9a-f]{6}$/i.test(color));
    const spots = [
      "25% 30%",
      "75% 35%",
      "50% 80%",
      "15% 75%",
    ].map((at, i) => (safe.length ? `radial-gradient(circle at ${at}, ${safe[i % safe.length]}, transparent 38%)` : ""));
    const { look, hide, flip } = this._options;
    const glow = hide.has("glow") ? "" : spots.filter(Boolean).join(", ");
    const dim = this._isDim(model, nowHour);
    // Emergency Mode keeps its own red, whatever accent was picked.
    const accent = model.globals.emergencyOn ? null : accentColor(this._options.accent, safe);
    const frame = [dim && "dim", this._isMoving(dim) && "moving", this._wide && "wide", flip && "flip"]
      .filter(Boolean)
      .join(" ");
    if (look !== "classic") {
      return this._renderStage(model, nowHour, dim, glow, safe, { label, title }, accent, frame);
    }
    const hasHouse = !hide.has("house") && Boolean(model.houseView.path2d || model.houseView.path3d);
    const flat = this._shows2d(model);
    return html`
      <ha-card>
        <div
          class="tn ${frame} ${hasHouse && !flat ? "roomy" : ""}"
          style=${styleMap(accent ? { "--tn-accent": accent } : {})}
          @pointerdown=${() => (this._awakeUntil = Date.now() + 60_000)}
        >
          ${glow ? html`<div class="tn-glow" style="background: ${glow}"></div>` : nothing}
          ${this._renderFx(model, dim, safe)}
          <div class="tn-top">
            <div>
              <div class="tn-clock">
                ${this._now.toLocaleTimeString(language, {
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: isUse12Hour(),
                })}
              </div>
              <div class="tn-date">
                ${this._now.toLocaleDateString(language, { weekday: "long", month: "long", day: "numeric" })}
              </div>
            </div>
            <div class="tn-event">
              <div class="tn-label">${label}</div>
              <div class="tn-title">${title}</div>
              ${this._renderChips(safe)}
            </div>
          </div>
          ${this._renderAlerts(model)} ${this._renderEffectNote(model)}
          <div class="tn-house ${flat ? "flat" : ""}">
            ${hide.has("house")
              ? nothing
              : hasHouse
              ? this._renderHouse(model, {
                  look: "clear",
                  calm: !this._isMoving(dim),
                  sway: this._options.sway,
                  fill: true,
                  zoom: this._options.houseSize,
                  glow: this._options.lightGlow,
                })
              : html`<div class="tn-orbs">
                  ${model.lights.map(
                    (light) => html`<div>${this._renderOrb(light, "full")}<span>${light.lightName}</span></div>`,
                  )}
                </div>`}
          </div>
          <div class="tn-bottom">
            <div>${hide.has("next") ? nothing : this._renderNext(model, nowHour)} ${this._renderEmergency(model)}</div>
            ${this._renderBigWhite(model)}
          </div>
          <div class="tn-dim"></div>
        </div>
      </ha-card>
    `;
  }
}

function readHiddenAlerts(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(HIDDEN_ALERTS_STORAGE_KEY) ?? "null");
    if (saved?.day !== new Date().toDateString() || !Array.isArray(saved.ids)) return [];
    return saved.ids.filter((id: unknown): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

/** Offers a card in Home Assistant's "By entity" card picker (2026.6+), only
 * for lights ChromaCal runs, their bulbs, and ChromaCal's own sensors. */
function suggestFor(type: string, needsHouse: boolean) {
  return (hass: HomeAssistant, entityId: string): CardSuggestion | null => {
    try {
      const model = buildViewModel(hass);
      if (needsHouse && !model.houseView.path2d && !model.houseView.path3d) return null;
      const ours = model.lights.some(
        (light) =>
          light.lightEntity === entityId ||
          light.scheduleEntityId === entityId ||
          groupMembers(hass, light.lightEntity).includes(entityId),
      );
      return ours ? { config: { type: `custom:${type}` } } : null;
    } catch {
      return null; // never break Home Assistant's own card picker
    }
  };
}

// Bare tag name here, NOT "custom:chromacal-card" -- the custom: prefix
// is a Lovelace YAML/UI-config convention users type to disambiguate from
// HA's own built-in card types, not part of this registration object
// (confirmed against HA's own minimal custom-card example).
window.customCards = window.customCards || [];
window.customCards.push({
  type: "chromacal-card",
  name: "ChromaCal",
  description: "Compact status for your ChromaCal lights.",
  getEntitySuggestion: suggestFor("chromacal-card", false),
});
window.customCards.push({
  type: "chromacal-house-card",
  name: "ChromaCal House",
  description: "Your house in 2D or 3D, glowing in your lights' live colors.",
  getEntitySuggestion: suggestFor("chromacal-house-card", true),
});
window.customCards.push({
  type: "chromacal-tonight-card",
  name: "ChromaCal Tonight",
  description: "Full screen for a wall tablet: the time, tonight's holiday, your house and a big Force White.",
  getEntitySuggestion: suggestFor("chromacal-tonight-card", false),
});

declare global {
  interface HTMLElementTagNameMap {
    "chromacal-panel": ChromaCalPanel;
    "chromacal-card": ChromaCalCard;
    "chromacal-house-card": ChromaCalHouseCard;
    "chromacal-tonight-card": ChromaCalTonightCard;
  }
  interface Window {
    customCards?: Array<{
      type: string;
      name: string;
      description?: string;
      getEntitySuggestion?: (hass: HomeAssistant, entityId: string) => CardSuggestion | null;
    }>;
  }
}
