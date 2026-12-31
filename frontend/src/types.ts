/**
 * Deliberately hand-written, minimal subset of Home Assistant's frontend
 * `HomeAssistant` interface -- just the fields this panel actually reads,
 * rather than depending on the full `home-assistant-frontend` npm package
 * (a large, fast-moving dependency we'd otherwise have to pin/update).
 *
 * Field shapes confirmed directly against the real frontend source
 * (home-assistant/frontend, `src/types.ts` and
 * `src/data/entity/entity_registry.ts`) at the time this was written --
 * see frontend/README.md for how to re-verify if HA's frontend contract
 * ever changes.
 */

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

/** Matches EntityRegistryDisplayEntry -- the trimmed shape actually handed
 * to panels/cards via hass.entities, NOT the full backend registry entry
 * (no unique_id or config_entry_id here; platform + device_id are what we
 * rely on). */
export interface EntityRegistryDisplayEntry {
  entity_id: string;
  name?: string;
  icon?: string;
  device_id?: string;
  area_id?: string;
  platform?: string;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  entities: Record<string, EntityRegistryDisplayEntry>;
  language?: string;
  /** The signed-in user's profile formats. time_format is "12", "24",
   * "language" (follow the language) or "system" (follow the browser). */
  locale?: { language?: string; time_format?: string };
  /** The signed-in HA user. Configuration-changing ChromaCal services are
   * admin-only on the backend, so their controls are hidden for others. */
  user?: { is_admin: boolean };
  /** Home Assistant's own version, for the bug report link. */
  config?: { version?: string; latitude?: number };
  /** fetch() with the signed-in user's token -- for ChromaCal's own
   * House View file endpoints, which need a logged-in user. */
  fetchWithAuth?(path: string, init?: RequestInit): Promise<Response>;
  /** A websocket command as the signed-in user -- used for HA's per-user
   * frontend storage (frontend/get_user_data and set_user_data). */
  callWS?<T = unknown>(msg: Record<string, unknown>): Promise<T>;
  callService(
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: Record<string, unknown>,
  ): Promise<unknown>;
}

/** The `panel` object HA hands a built-in panel's custom element -- only
 * `config` (what we pass at registration time in frontend.py) matters here. */
export interface PanelInfo {
  config?: Record<string, unknown> | null;
}

/** setConfig()'s argument for the compact Lovelace card -- deliberately
 * just `type` (the "custom:chromacal-card" string Lovelace itself always
 * sends). No other fields: the card is zero-config by design, showing
 * every configured light the same way buildViewModel() already
 * self-discovers them for the panel. */
export interface ChromaCalCardConfig {
  type: string;
}

export interface ChromaCalHouseCardConfig extends ChromaCalCardConfig {
  /** "auto" (or missing) shows whichever view was last picked. */
  view?: "auto" | "2d" | "3d";
  /** Keep the view still: no turning, and touches scroll the page. */
  still?: boolean;
  /** Each light's row, with Force White, under the house. */
  show_lights?: boolean;
}

export interface ChromaCalTonightCardConfig extends ChromaCalHouseCardConfig {
  /** Dim the screen once the lights are off for the night (default true). */
  dim?: boolean;
  /** The rest are checked by readOptions (tonight-options.ts). */
  look?: string;
  motion?: string;
  effect?: string;
  /** Percent. */
  size?: number;
  /** Percent. */
  house_size?: number;
  light_glow?: number;
  backdrop?: string;
  /** The betas' name for backdrop. */
  scene?: string;
  sway?: boolean;
  accent?: string;
  /** [red, green, blue], for the accent "custom". */
  accent_color?: number[];
  flip?: boolean;
  hide?: string[];
}

/** What a card's getEntitySuggestion returns to Home Assistant's card picker. */
export interface CardSuggestion {
  config: ChromaCalCardConfig;
  label?: string;
}
