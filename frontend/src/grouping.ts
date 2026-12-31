import type { HomeAssistant } from "./types";

/**
 * Translates ChromaCal's entity set into a view model for rendering,
 * grouping by the role/scope/light_entity attributes the backend exposes
 * (see switch.py/button.py/sensor.py) rather than by parsing display
 * names -- a user renaming an entity in the HA UI must not break this.
 */

export interface SegmentModel {
  name: string;
  eventType: string;
  colors: string[];
  icon: string;
  startTime: string;
  endTime: string;
  isCustom: boolean;
}

/** The wire shape sensor.py actually emits (see its extra_state_attributes)
 * -- snake_case, straight out of Python. Kept distinct from SegmentModel
 * (camelCase, used everywhere else in this component) so the one place
 * that translates between them is obvious and can't silently drift. */
interface RawSegment {
  name: string;
  event_type: string;
  colors: string[];
  icon: string;
  start_time: string;
  end_time: string;
  is_custom?: boolean;
}

function mapSegment(raw: RawSegment): SegmentModel {
  return {
    name: raw.name,
    eventType: raw.event_type,
    colors: raw.colors,
    icon: raw.icon,
    startTime: raw.start_time,
    endTime: raw.end_time,
    isCustom: Boolean(raw.is_custom),
  };
}

export interface LightCardModel {
  lightEntity: string;
  lightName: string;
  scheduleEntityId: string;
  /** True for a light group (HA's light groups, and most integrations'
   * room/zone groups, list their members in an `entity_id` attribute).
   * Only decides which panel section the light is shown in. */
  isGroup: boolean;
  forceWhiteEntityId: string | null;
  /** Quick Controls -- Turn Off Now and Test Tonight's Color are
   * both per-light buttons, same discovery pattern as forceWhiteEntityId
   * above. Force White's own kelvin dropdown and Color Override are
   * services instead (they need parameters a button can't carry), called
   * directly with this light's entity id -- no button lookup needed. */
  turnOffNowEntityId: string | null;
  testTonightEntityId: string | null;
  currentEventName: string | null;
  currentEventType: string | null;
  currentColors: string[];
  /** Which of currentColors is live right now, from the backend's own
   * fire-path math (sensor.py's active_color_*). Only trust the index when
   * activeColorEvent matches currentEventName. */
  activeColorEvent: string | null;
  activeColorIndex: number | null;
  /** Every color showing now; more than one when a group is split into
   * color sets. Same trust rule as activeColorIndex. */
  activeColorIndexes: number[];
  /** The light effect running instead of the current event's colors. */
  currentEffect: string | null;
  /** 0-based display rank (sensor.py's `position`). Null only
   * before the backend publishes it. */
  position: number | null;
  currentIcon: string | null;
  currentStart: string | null;
  currentEnd: string | null;
  segments: SegmentModel[];
  sunsetHour: number | null;
  /** The light's configured off-time ("HH:MM"), for the OFF/DAWN timeline
   * marker -- see engine.py's resolve_cfg_end_hour and sensor.py. */
  scheduleEndTime: string | null;
  // ── Tonight's Schedule -- the light's own configured values,
  // read-only display this pass, not live-editable from this card (see
  // sensor.py's extra_state_attributes for where these come from). ──
  fadeIn: number | null;
  fadeOut: number | null;
  warmwhiteTime: string | null;
  warmwhiteEnabled: boolean;
  /** Warm White's own color temperature and brightness (percent); null
   * when the schedule sensor predates the per-light setting. */
  warmwhiteKelvin: number | null;
  warmwhiteBrightness: number | null;
  verifyEnabled: boolean;
  /** Fixed clock-time off-check (distinct from verifyEnabled above, which
   * checks shortly after any fire) -- this pass only displays the toggle
   * state and a computed timestamp, no check logic behind it yet. */
  verifyOffEnabled: boolean;
  /** Sunset-synced fade-in -- see engine.py's get_desired_fire_key for
   * why this replaces (not supplements) an external "Sunset Fade In"
   * automation. sunsetFadeOffsetMin is how many minutes BEFORE
   * sunsetHour the fade-in starts, driving the "HA Fade-In Starts" row. */
  sunsetFadeEnabled: boolean;
  sunsetFadeOffsetMin: number | null;
  /** Who currently owns this light's manual override, if anyone --
   * "force_white" | "salute" | "emergency" | null. See coordinator.py's
   * ManualOverride/_OVERRIDE_SOURCE_* and override_for(). */
  overrideSource: string | null;
  /** The verify-and-retry outcome for the most recent fire, if any
   * has happened yet since this coordinator started. */
  verifyResult: string | null;
  verifyCheckedAt: string | null;
  verifyAttemptsUsed: number | null;
}

export interface SkipModel {
  entityId: string;
  eventName: string;
  isOn: boolean;
}

export interface UpcomingEventModel {
  date: string;
  name: string;
  category: string;
  eventType: string;
  icon: string;
  colors: string[];
  isToday: boolean;
  isPersonalRange: boolean;
  permanentSkip: SkipModel | null;
  /** Only set for today's events with a real tonight-skip switch --
   * "tonight" has no meaning for a future date, same restriction the
   * backend itself already enforces (tonight-skip switches only exist
   * for today's candidates). */
  tonightSkip: SkipModel | null;
  /** True if this is today's event AND it's the one currently picked
   * (all-lights -- see coordinator.py's tonight_pick field docstring).
   * Only meaningful for today, same restriction as tonightSkip above. */
  isPicked: boolean;
  /** This event's current color override, or null if it's running its
   * built-in default colors. Present regardless of date (v1's 🎨 button
   * works on any day, not just today -- see chromacal-panel.ts). */
  overrideColors: string[] | null;
  /** Light effects chosen for this event: light entity -> effect name. */
  effects: Record<string, string>;
  /** Custom events only (null for built-ins) -- see engine.py's CustomEvent. */
  customId: string | null;
  mode: CustomEventMode | null;
  allLights: boolean;
  lights: string[];
}

export type CustomEventMode = "override" | "with" | "fallback";

/** One stored custom event, as the Upcoming Events sensor's
 * `custom_events` attribute lists them (every event, not just upcoming). */
export interface CustomEventModel {
  id: string;
  name: string;
  colors: string[];
  eventType: string;
  mode: CustomEventMode;
  overrideFill: "warm" | "normal";
  priority: number;
  repeat: "yearly" | "once";
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  year: number | null;
  startTime: string | null;
  endTime: string | null;
  allLights: boolean;
  lights: string[];
  expired: boolean;
}

interface RawCustomEvent {
  id: string;
  name: string;
  colors: string[];
  event_type: string;
  mode: CustomEventMode;
  override_fill: "warm" | "normal";
  priority: number;
  repeat: "yearly" | "once";
  start_month: number;
  start_day: number;
  end_month: number;
  end_day: number;
  year: number | null;
  start_time: string | null;
  end_time: string | null;
  all_lights: boolean;
  lights: string[];
  expired: boolean;
}

/** The wire shape of one entry in the Upcoming Events sensor's `events`
 * attribute -- see sensor.py's ChromaCalUpcomingEventsSensor. */
interface RawUpcomingEvent {
  date: string;
  name: string;
  category: string;
  event_type: string;
  icon: string;
  colors: string[];
  is_today: boolean;
  is_personal_range: boolean;
  custom_id?: string | null;
  mode?: CustomEventMode | null;
  all_lights?: boolean;
  lights?: string[];
}

/** Wire shape of the Upcoming Events sensor's own top-level attributes
 * (siblings of `events`, not per-event) -- see sensor.py. */
interface RawUpcomingAttrs {
  events?: RawUpcomingEvent[];
  tonight_pick?: string | null;
  color_overrides?: Record<string, string[]>;
  event_effects?: Record<string, Record<string, string>>;
  custom_events?: RawCustomEvent[];
}

/** A marker placed on House View's 2D image or 3D model -- see sensor.py's
 * ChromaCalHouseViewSensor. Keyed by a generated `id` (and `lightEntity`
 * for assignment), NOT list position -- see coordinator.py's
 * CONF_HOUSE_VIEW_MARKERS for why that matters here specifically. */
export interface HouseViewMarker {
  id: string;
  mode: "2d" | "3d";
  x: number;
  y: number;
  z: number | null;
  lightEntity: string | null;
  /** Multiplier of the default dot size (1 = default). */
  size: number;
  /** 3D only: the model part this marker lights up, or null for a dot. */
  part: string | null;
  /** 2D only: the corners of a line (a roofline), or null for a dot. */
  points: LinePoint[] | null;
}

/** One corner of a line, as shares of the picture's width and height. */
export type LinePoint = [number, number];

/** The wire shape of one entry in the House View sensor's `markers`
 * attribute -- see sensor.py's ChromaCalHouseViewSensor. */
interface RawHouseViewMarker {
  id: string;
  mode: "2d" | "3d";
  x: number;
  y: number;
  z: number | null;
  light_entity: string | null;
  size?: number;
  part?: string | null;
  points?: LinePoint[];
}

export interface HouseViewModel {
  /** The default view, for a screen that hasn't picked its own. */
  mode: "2d" | "3d";
  path: string;
  /** Each view's own saved file. */
  path2d: string;
  path3d: string;
  /** Markers on the picture and the model in use now. */
  markers: HouseViewMarker[];
  /** Other files with markers saved, to offer copying them. */
  otherMarkerFiles: { mode: "2d" | "3d"; path: string; count: number }[];
}

export interface GlobalControlsModel {
  saluteEntityId: string | null;
  saluteRunning: boolean;
  catchUpEntityId: string | null;
  stopEntityId: string | null;
  emergencyEntityId: string | null;
  emergencyOn: boolean;
}


export interface DayNoteModel {
  event: string;
  icon: string;
  text: string;
}

/** On This Day: the switch (off by default) and today's notes. */
export interface NotesModel {
  switchEntityId: string | null;
  enabled: boolean;
  notes: DayNoteModel[];
}

export interface PanelViewModel {
  globals: GlobalControlsModel;
  lights: LightCardModel[];
  tonightSkips: SkipModel[];
  permanentSkips: SkipModel[];
  upcomingEvents: UpcomingEventModel[];
  customEvents: CustomEventModel[];
  houseView: HouseViewModel;
  notes: NotesModel;
}

function ownEntityIds(hass: HomeAssistant): string[] {
  return Object.values(hass.entities)
    .filter((entry) => entry.platform === "chromacal")
    .map((entry) => entry.entity_id);
}

function domainOf(entityId: string): string {
  return entityId.split(".", 1)[0];
}

/** A light whose state lists member lights is a group. Anything else,
 * including a light that's unavailable right now, counts as a single light. */
export function isLightGroup(attributes: Record<string, unknown> | undefined): boolean {
  const members = attributes?.entity_id;
  return Array.isArray(members) && members.length > 0;
}

export function buildViewModel(hass: HomeAssistant): PanelViewModel {
  const ids = ownEntityIds(hass);

  const globals: GlobalControlsModel = {
    saluteEntityId: null,
    saluteRunning: false,
    catchUpEntityId: null,
    stopEntityId: null,
    emergencyEntityId: null,
    emergencyOn: false,
  };

  const scheduleByLight = new Map<string, string>();
  const forceWhiteByLight = new Map<string, string>();
  const turnOffNowByLight = new Map<string, string>();
  const testTonightByLight = new Map<string, string>();
  const tonightSkips: SkipModel[] = [];
  const permanentSkips: SkipModel[] = [];
  let upcomingEventsEntityId: string | null = null;
  let houseViewEntityId: string | null = null;
  const notes: NotesModel = { switchEntityId: null, enabled: false, notes: [] };

  for (const entityId of ids) {
    const state = hass.states[entityId];
    if (!state) continue;
    const attrs = state.attributes;
    const domain = domainOf(entityId);

    if (domain === "button") {
      const role = attrs.role as string | undefined;
      if (role === "salute") {
        globals.saluteEntityId = entityId;
        globals.saluteRunning = Boolean(attrs.running);
      } else if (role === "catch_up_sync") {
        globals.catchUpEntityId = entityId;
      } else if (role === "stop") {
        globals.stopEntityId = entityId;
      } else if (role === "force_white" && typeof attrs.light_entity === "string") {
        forceWhiteByLight.set(attrs.light_entity, entityId);
      } else if (role === "turn_off_now" && typeof attrs.light_entity === "string") {
        turnOffNowByLight.set(attrs.light_entity, entityId);
      } else if (role === "test_tonight" && typeof attrs.light_entity === "string") {
        testTonightByLight.set(attrs.light_entity, entityId);
      }
      continue;
    }

    if (domain === "switch") {
      const role = attrs.role as string | undefined;
      if (role === "notes") {
        notes.switchEntityId = entityId;
        notes.enabled = state.state === "on";
      } else if (role === "emergency_mode") {
        globals.emergencyEntityId = entityId;
        globals.emergencyOn = state.state === "on";
      } else if (role === "skip" && typeof attrs.event_name === "string") {
        const skip: SkipModel = {
          entityId,
          eventName: attrs.event_name,
          isOn: state.state === "on",
        };
        if (attrs.scope === "tonight") tonightSkips.push(skip);
        else permanentSkips.push(skip);
      }
      continue;
    }

    if (domain === "sensor") {
      if (attrs.role === "upcoming_events") {
        upcomingEventsEntityId = entityId;
      } else if (attrs.role === "today_note") {
        const raw = Array.isArray(attrs.notes) ? (attrs.notes as Partial<DayNoteModel>[]) : [];
        notes.notes = raw
          .filter((n) => typeof n.event === "string" && typeof n.text === "string")
          .map((n) => ({ event: String(n.event), icon: String(n.icon ?? ""), text: String(n.text) }));
      } else if (attrs.role === "house_view") {
        houseViewEntityId = entityId;
      } else if (typeof attrs.light_entity === "string") {
        scheduleByLight.set(attrs.light_entity, entityId);
      }
    }
  }

  const lights: LightCardModel[] = [];
  for (const [lightEntity, scheduleEntityId] of scheduleByLight) {
    const scheduleState = hass.states[scheduleEntityId];
    const scheduleAttrs = scheduleState?.attributes ?? {};
    // ChromaCal's own configured name (sensor.py's light_name attribute),
    // NOT the underlying light entity's own friendly_name -- those can
    // freely differ (e.g. a light named "Kitchen Lights" by its own
    // integration, configured in ChromaCal as "Living Room Overhead
    // Lights"). Reading the entity's friendly_name here silently showed
    // the wrong name for any light renamed away from its entity's own
    // name. Falls back to the entity id only if the sensor hasn't
    // reported yet, same as every other scheduleAttrs read below.
    const lightName = (scheduleAttrs.light_name as string | undefined) ?? lightEntity;

    lights.push({
      lightEntity,
      lightName,
      scheduleEntityId,
      isGroup: isLightGroup(hass.states[lightEntity]?.attributes),
      forceWhiteEntityId: forceWhiteByLight.get(lightEntity) ?? null,
      turnOffNowEntityId: turnOffNowByLight.get(lightEntity) ?? null,
      testTonightEntityId: testTonightByLight.get(lightEntity) ?? null,
      currentEventName: (scheduleState?.state as string) || null,
      currentEventType: (scheduleAttrs.event_type as string) ?? null,
      currentColors: (scheduleAttrs.colors as string[]) ?? [],
      activeColorEvent: (scheduleAttrs.active_color_event as string) ?? null,
      activeColorIndex: (scheduleAttrs.active_color_index as number) ?? null,
      currentEffect:
        (scheduleAttrs.effects as Record<string, string> | undefined)?.[
          scheduleState?.state ?? ""
        ] ?? null,
      activeColorIndexes: (scheduleAttrs.active_color_indexes as number[]) ?? [],
      position: (scheduleAttrs.position as number) ?? null,
      currentIcon: (scheduleAttrs.icon as string) ?? null,
      currentStart: (scheduleAttrs.start_time as string) ?? null,
      currentEnd: (scheduleAttrs.end_time as string) ?? null,
      segments: ((scheduleAttrs.segments as RawSegment[] | undefined) ?? []).map(mapSegment),
      sunsetHour: (scheduleAttrs.sunset_hour as number) ?? null,
      scheduleEndTime: (scheduleAttrs.schedule_end_time as string) ?? null,
      fadeIn: (scheduleAttrs.fade_in as number) ?? null,
      fadeOut: (scheduleAttrs.fade_out as number) ?? null,
      warmwhiteTime: (scheduleAttrs.warmwhite_time as string) ?? null,
      warmwhiteEnabled: (scheduleAttrs.warmwhite_enabled as boolean) ?? false,
      warmwhiteKelvin: (scheduleAttrs.warmwhite_kelvin as number) ?? null,
      warmwhiteBrightness: (scheduleAttrs.warmwhite_brightness as number) ?? null,
      verifyEnabled: (scheduleAttrs.verify_enabled as boolean) ?? false,
      verifyOffEnabled: (scheduleAttrs.verify_off_enabled as boolean) ?? false,
      sunsetFadeEnabled: (scheduleAttrs.sunset_fade_enabled as boolean) ?? false,
      sunsetFadeOffsetMin: (scheduleAttrs.sunset_fade_offset_min as number) ?? null,
      overrideSource: (scheduleAttrs.override_source as string) ?? null,
      verifyResult: (scheduleAttrs.verify_result as string) ?? null,
      verifyCheckedAt: (scheduleAttrs.verify_checked_at as string) ?? null,
      verifyAttemptsUsed: (scheduleAttrs.verify_attempts_used as number) ?? null,
    });
  }
  // The user's own order; name only breaks ties / fills gaps.
  lights.sort(
    (a, b) =>
      (a.position ?? Number.MAX_SAFE_INTEGER) - (b.position ?? Number.MAX_SAFE_INTEGER) ||
      a.lightName.localeCompare(b.lightName),
  );

  tonightSkips.sort((a, b) => a.eventName.localeCompare(b.eventName));
  permanentSkips.sort((a, b) => a.eventName.localeCompare(b.eventName));

  const permanentSkipByName = new Map(permanentSkips.map((s) => [s.eventName, s]));
  const tonightSkipByName = new Map(tonightSkips.map((s) => [s.eventName, s]));
  const upcomingAttrs = (upcomingEventsEntityId
    ? hass.states[upcomingEventsEntityId]?.attributes
    : undefined) as RawUpcomingAttrs | undefined;
  const rawEvents = upcomingAttrs?.events ?? [];
  const tonightPick = upcomingAttrs?.tonight_pick ?? null;
  const colorOverrides = upcomingAttrs?.color_overrides ?? {};
  const upcomingEvents: UpcomingEventModel[] = rawEvents.map((e) => ({
    date: e.date,
    name: e.name,
    category: e.category,
    eventType: e.event_type,
    icon: e.icon,
    colors: e.colors,
    isToday: e.is_today,
    isPersonalRange: e.is_personal_range,
    permanentSkip: permanentSkipByName.get(e.name) ?? null,
    tonightSkip: e.is_today ? (tonightSkipByName.get(e.name) ?? null) : null,
    isPicked: e.is_today && tonightPick === e.name,
    overrideColors: colorOverrides[e.name] ?? null,
    effects: upcomingAttrs?.event_effects?.[e.name] ?? {},
    customId: e.custom_id ?? null,
    mode: e.mode ?? null,
    allLights: e.all_lights ?? true,
    lights: e.lights ?? [],
  }));
  const customEvents: CustomEventModel[] = (upcomingAttrs?.custom_events ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    colors: c.colors,
    eventType: c.event_type,
    mode: c.mode,
    overrideFill: c.override_fill,
    priority: c.priority,
    repeat: c.repeat,
    startMonth: c.start_month,
    startDay: c.start_day,
    endMonth: c.end_month,
    endDay: c.end_day,
    year: c.year,
    startTime: c.start_time,
    endTime: c.end_time,
    allLights: c.all_lights,
    lights: c.lights,
    expired: c.expired,
  }));

  const houseViewAttrs = (houseViewEntityId
    ? hass.states[houseViewEntityId]?.attributes
    : undefined) as
    | { mode?: "2d" | "3d"; path?: string; path_2d?: string; path_3d?: string; markers?: RawHouseViewMarker[]; other_marker_files?: HouseViewModel["otherMarkerFiles"] }
    | undefined;
  const houseView: HouseViewModel = {
    mode: houseViewAttrs?.mode ?? "2d",
    path: houseViewAttrs?.path ?? "",
    // Older backends only send `path`, for the default view.
    path2d: houseViewAttrs?.path_2d ?? (houseViewAttrs?.mode !== "3d" ? (houseViewAttrs?.path ?? "") : ""),
    path3d: houseViewAttrs?.path_3d ?? (houseViewAttrs?.mode === "3d" ? (houseViewAttrs?.path ?? "") : ""),
    otherMarkerFiles: houseViewAttrs?.other_marker_files ?? [],
    markers: (houseViewAttrs?.markers ?? []).map((m) => ({
      id: m.id,
      mode: m.mode,
      x: m.x,
      y: m.y,
      z: m.z,
      lightEntity: m.light_entity,
      size: typeof m.size === "number" && m.size > 0 ? m.size : 1,
      part: typeof m.part === "string" ? m.part : null,
      points: Array.isArray(m.points) && m.points.length > 1 ? m.points : null,
    })),
  };

  return {
    globals,
    lights,
    tonightSkips,
    permanentSkips,
    upcomingEvents,
    customEvents,
    houseView,
    notes,
  };
}

/** The single lights inside a light group, or [] for a single light. Home
 * Assistant's own list first (ZHA groups have it), then the older attribute
 * that light groups and Hue rooms use. */
export function groupMembers(hass: HomeAssistant | undefined, entityId: string): string[] {
  const attributes = hass?.states[entityId]?.attributes;
  for (const list of [attributes?.group_entities, attributes?.entity_id]) {
    if (!Array.isArray(list)) continue;
    const lights = list.filter(
      (m): m is string => typeof m === "string" && m.startsWith("light.") && m !== entityId,
    );
    if (lights.length) return lights;
  }
  return [];
}
