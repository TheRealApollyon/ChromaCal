import type { LightCardModel } from "./grouping";

/** 16:00 today through 08:00 tomorrow -- the window every night-schedule
 * segment chromacal produces should fall inside (see get_night_segments). */
export const WINDOW_START_MIN = 16 * 60;
export const WINDOW_SPAN_MIN = 16 * 60;

export function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** Wraps a raw minutes-of-day value (0-1439) into the fixed night window's
 * basis, so anything before 16:00 is treated as "the next day" -- this is
 * what lets a segment or marker crossing midnight compare/position
 * correctly against ones that don't. */
function toWindowMinutes(rawMinutes: number): number {
  return rawMinutes >= WINDOW_START_MIN ? rawMinutes : rawMinutes + 24 * 60;
}

/** Exported alongside hhmmToWindowMinutes below so callers outside this
 * module (Tonight's Schedule's phase-list done/active comparisons) use
 * the same midnight-wrapping semantics as the timeline marks themselves,
 * instead of a second, potentially-inconsistent HH:MM comparison. */
export function hourToWindowMinutes(hour: number): number {
  return toWindowMinutes(Math.round(hour * 60));
}

export function hhmmToWindowMinutes(hhmm: string): number {
  return toWindowMinutes(hhmmToMinutes(hhmm));
}

/** The slice of the night the timeline bar shows, in window minutes. */
export interface TimelineView {
  startMin: number;
  spanMin: number;
  /** When set, the bar is drawn in two scales: now through breakMin (the
   * quiet daytime before the evening) is squeezed into the first breakPct
   * of the bar, and the evening gets the rest. */
  breakMin?: number;
  breakPct?: number;
}

/** Time left on the bar after the last thing tonight, and the bar's length
 * when there's no Lights Off time to run to. */
const VIEW_TAIL_MIN = 20;
/** The quiet time before the evening takes VIEW_QUIET_BASE_PCT of the bar
 * plus VIEW_QUIET_PCT_PER_HOUR for each hour still to go (about 30% at
 * midnight, 14% early afternoon), so the evening slides in through the day
 * instead of sitting in a thin strip. The evening's part of the bar starts
 * VIEW_LEAD_MIN before its first event. */
const VIEW_QUIET_BASE_PCT = 10;
const VIEW_QUIET_PCT_PER_HOUR = 1.25;
const VIEW_LEAD_MIN = 20;
const VIEW_MAX_SPAN_MIN = 12 * 60;
const VIEW_MIN_SPAN_MIN = 30;

/** "Now", in window minutes, for the night this card is showing.
 *
 * The window basis treats anything before 16:00 as "after midnight". That
 * is only right while last night's lights are still running (Lights Off
 * after midnight). Once they're off, the schedule the backend sends is
 * already tonight's (it's built from today's date), so the morning and
 * the daytime read as plain minutes, before everything on tonight's bar. */
export function nightNowMinutes(light: LightCardModel, nowHour: number): number {
  const clockMin = Math.round(nowHour * 60) % (24 * 60);
  if (clockMin >= WINDOW_START_MIN) return clockMin;
  const wrapped = clockMin + 24 * 60;
  const endMin = light.scheduleEndTime !== null ? hhmmToWindowMinutes(light.scheduleEndTime) : null;
  return endMin !== null && wrapped < endMin ? wrapped : clockMin;
}

/** Verify Off checks this long after Lights Off (matches the backend). */
export const VERIFY_OFF_DELAY_MIN = 30;

/** The last thing on tonight's bar: the Verify Off check when that's on,
 * otherwise Lights Off. Null when there's no Lights Off time. */
function lastEventMinutes(light: LightCardModel): number | null {
  if (light.scheduleEndTime === null) return null;
  const endMin = hhmmToWindowMinutes(light.scheduleEndTime);
  return light.verifyOffEnabled ? endMin + VERIFY_OFF_DELAY_MIN : endMin;
}

/** Like v1: the bar always starts at now and runs to just past the last
 * thing tonight (the Verify Off check, or Lights Off), so the day slides
 * off the left edge as it goes -- in the morning the evening sits at the
 * right and moves left through the day. Once that last thing has passed
 * (before midnight) there is nothing left to slide through, so the bar
 * shows tonight as it ran. */
export function timelineView(light: LightCardModel, nowHour: number): TimelineView {
  const nowMin = nightNowMinutes(light, nowHour);
  const endMin = light.scheduleEndTime !== null ? hhmmToWindowMinutes(light.scheduleEndTime) : null;
  const lastMin = lastEventMinutes(light);

  if (endMin !== null && lastMin !== null && nowMin >= lastMin && light.segments.length > 0) {
    const firstMin = Math.min(...light.segments.map((s) => hhmmToWindowMinutes(s.startTime)));
    return { startMin: firstMin, spanMin: Math.max(endMin - firstMin, VIEW_MIN_SPAN_MIN) };
  }

  const spanMin = Math.max(lastMin !== null ? lastMin + VIEW_TAIL_MIN - nowMin : VIEW_MAX_SPAN_MIN, VIEW_MIN_SPAN_MIN);
  const view: TimelineView = { startMin: nowMin, spanMin };

  // Hours of nothing before the evening would push the evening into a thin
  // strip at the right. Squeeze that quiet stretch instead; as the evening
  // gets close the squeeze fades out and the bar is one scale again.
  const fade = fadeInSpan(light);
  const firstEvent = fade?.startTime ?? light.segments[0]?.startTime;
  if (firstEvent !== undefined) {
    const breakMin = hhmmToWindowMinutes(firstEvent) - VIEW_LEAD_MIN;
    const quietPct = ((breakMin - nowMin) / spanMin) * 100;
    const maxPct = VIEW_QUIET_BASE_PCT + VIEW_QUIET_PCT_PER_HOUR * ((breakMin - nowMin) / 60);
    if (breakMin > nowMin && quietPct > maxPct) {
      view.breakMin = breakMin;
      view.breakPct = maxPct;
    }
  }
  return view;
}

function windowMinutesToPct(windowMinutes: number, view: TimelineView): number {
  const endMin = view.startMin + view.spanMin;
  let pct: number;
  if (view.breakMin !== undefined && view.breakPct !== undefined) {
    pct =
      windowMinutes <= view.breakMin
        ? ((windowMinutes - view.startMin) / (view.breakMin - view.startMin)) * view.breakPct
        : view.breakPct + ((windowMinutes - view.breakMin) / (endMin - view.breakMin)) * (100 - view.breakPct);
  } else {
    pct = ((windowMinutes - view.startMin) / view.spanMin) * 100;
  }
  return Math.max(0, Math.min(100, pct));
}

/** Positions a HH:MM-HH:MM segment inside the view, wrapping anything
 * before 16:00 to "the next day" so a segment crossing midnight still
 * renders as one continuous span. Anything already passed has zero width. */
export function segmentPosition(
  startTime: string,
  endTime: string,
  view: TimelineView,
): { leftPct: number; widthPct: number } {
  const leftPct = windowMinutesToPct(hhmmToWindowMinutes(startTime), view);
  const rightPct = windowMinutesToPct(hhmmToWindowMinutes(endTime), view);
  return { leftPct, widthPct: Math.max(0, rightPct - leftPct) };
}

let use12Hour = false;

/** Whether times show as 12-hour ("4:56 PM") or 24-hour ("16:56"),
 * following the Time format in the user's Home Assistant profile. */
export function resolveUse12Hour(locale: { language?: string; time_format?: string } | undefined): boolean {
  const format = locale?.time_format;
  if (format === "12") return true;
  if (format === "24") return false;
  const language = format === "system" ? undefined : locale?.language;
  try {
    return new Intl.DateTimeFormat(language, { hour: "numeric" }).resolvedOptions().hour12 ?? false;
  } catch {
    return false;
  }
}

export function setUse12Hour(value: boolean): void {
  use12Hour = value;
}

export function isUse12Hour(): boolean {
  return use12Hour;
}

/** A stored "HH:MM" time as the user wants to read it. Anything that
 * isn't an HH:MM time (e.g. "—") is returned unchanged. */
export function displayTime(hhmm: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  if (!use12Hour || !match) return hhmm;
  const h = Number(match[1]) % 24;
  const suffix = h < 12 ? "AM" : "PM";
  return `${h % 12 === 0 ? 12 : h % 12}:${match[2]} ${suffix}`;
}

/** An "HH:MM–HH:MM" range, each end shown as the user wants. */
export function displayRange(start: string, end: string): string {
  return `${displayTime(start)}–${displayTime(end)}`;
}

export function formatHour(hour: number): string {
  const totalMinutes = Math.round(hour * 60) % (24 * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** "Xh Xm until 22:00"-style countdown, for Tonight's Schedule's two
 * countdown lines above the phase list. null if there's no target (the
 * relevant toggle is off) or it's already passed for tonight -- callers
 * render nothing in either case, not a stale/negative countdown. */
export function formatCountdown(nowMin: number, targetHHMM: string | null): string | null {
  if (targetHHMM === null) return null;
  const diffMin = hhmmToWindowMinutes(targetHHMM) - nowMin;
  if (diffMin <= 0) return null;
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/** A "HH:MM" time plus some minutes, wrapping past midnight -- e.g.
 * Verify Off's fixed off-time + 30 minutes. Pure clock math, not
 * night-window-relative like the timeline helpers above (those compare
 * two points; this computes a new one from a single starting point). */
export function addMinutesToHHMM(hhmm: string, minutes: number): string {
  const wrapped = (((hhmmToMinutes(hhmm) + minutes) % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Ports v1's fmtFade()/fmtFS() -- "2m 5s", "2m", "45s" -- for the Color
 * Fade-In/Dim Out feature rows and the dim-out bar annotation. One
 * deliberate deviation from v1: this returns "0 sec" honestly for a real
 * configured 0 rather than v1's `fmtFade(0) || '30s'` fallback, which
 * silently relabeled an explicit "no fade" as its unrelated 30s default
 * at the call site -- this project's fade_in/fade_out are always real
 * resolved values by the time they reach the frontend, never missing. */
export function formatFadeSeconds(seconds: number): string {
  if (seconds <= 0) return "0 sec";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m} min${s > 0 ? ` ${s} sec` : ""}` : `${s} sec`;
}

export interface TimelineMark {
  label: string;
  time: string;
  windowMinutes: number;
  leftPct: number;
  emphasize: boolean;
  /** Set during collision resolution -- render the tick line only, no label. */
  bare: boolean;
  /** 0 = labels right under the bar; 1 = a second line, used when a label
   * would overlap one on the first line (instead of hiding it). */
  row: 0 | 1;
  /** Labels at the very ends of the bar hang inward instead of centering
   * on the tick, so they don't spill off the card. */
  align: "start" | "center" | "end";
}

/**
 * Ports v1's mkr()/markers array: WARM/OFF (whichever applies), NOW,
 * SUNSET/COLORS (only shown if still ahead of now). FADE IN is
 * deliberately not ported -- it needs fade_in/start_offset data the
 * sensor doesn't expose yet, and wasn't part of the explicit
 * NOW/COLORS/WARM/OFF ask this was scoped against.
 *
 * schedule_end_time (light.scheduleEndTime) is what makes WARM vs OFF
 * distinguishable: get_night_segments caps a light's last segment at
 * warm-white's start whenever warm-white is enabled and earlier than the
 * light's real off-time, so "last segment end < schedule end" is exactly
 * "warm-white is active before off" -- see engine.py's resolve_cfg_end_hour.
 *
 * Collision resolution is priority-based, not time-order-based -- a real
 * live bug found 2026-09: a default light's WARM (warmwhite_time) and OFF
 * (schedule end) sit only ~6.25% of the window apart by default (e.g.
 * 22:00/23:00), inside the 9% LABEL_MIN_GAP_PCT radius, so the old
 * single left-to-right pass would silently blank whichever of WARM/OFF
 * lost the tie -- and when NOW also landed nearby, all three could go
 * label-less at once. WARM/OFF are the two marks that actually matter
 * operationally, so they're processed first and never suppressed, no
 * matter how close together they land; NOW only yields to WARM/OFF;
 * SUNSET/COLORS (pure context) yield to whatever's already been
 * accepted. Left-to-right position on the timeline stays pure time --
 * only which labels are allowed to render changes.
 */
type RawMark = {
  label: string;
  time: string;
  windowMinutes: number;
  emphasize: boolean;
  priority: number; // 0 = WARM/OFF, 1 = NOW, 2 = SUNSET/COLORS
};

/** The real Warm White cutover: a custom event may run past Warm White
 * (never past Lights Off), so the later of warmwhite_time and the last
 * custom segment's end. */
export function effectiveWarmwhiteTime(light: LightCardModel): string | null {
  if (light.warmwhiteTime === null) return null;
  let best = light.warmwhiteTime;
  for (const segment of light.segments) {
    if (segment.isCustom && hhmmToWindowMinutes(segment.endTime) > hhmmToWindowMinutes(best)) {
      best = segment.endTime;
    }
  }
  return best;
}

/** Roughly what a white light at `kelvin` looks like on screen (Tanner
 * Helland's blackbody fit), so 2200K reads amber and 6500K reads
 * blue-white. A preview, not a measurement. */
export function kelvinToHex(kelvin: number): string {
  const t = Math.min(Math.max(kelvin, 1000), 40000) / 100;
  const red = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const green =
    t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const blue = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const hex = (v: number) =>
    Math.round(Math.min(Math.max(v, 0), 255))
      .toString(16)
      .padStart(2, "0");
  return `#${hex(red)}${hex(green)}${hex(blue)}`.toUpperCase();
}

/** The default Warm White (2700K, WARMWHITE_DEFAULT_KELVIN), for lights
 * whose schedule sensor predates the per-light setting. */
export const WARM_WHITE_DEFAULT_KELVIN = 2700;

/** What this light's Warm White looks like on the timeline, and its label:
 * its own color temperature and, when dimmed, its brightness. */
export function warmWhitePreview(light: {
  warmwhiteKelvin: number | null;
  warmwhiteBrightness: number | null;
}): { color: string; label: string } {
  const kelvin = light.warmwhiteKelvin ?? WARM_WHITE_DEFAULT_KELVIN;
  const pct = light.warmwhiteBrightness ?? 100;
  const label = pct < 100 ? `Warm White (${kelvin}K, ${pct}%)` : `Warm White (${kelvin}K)`;
  return { color: kelvinToHex(kelvin), label };
}

/** The Warm White stretch between the effective cutover and Lights Off,
 * or null when Warm White is off or doesn't come before Lights Off. */
export function warmWhiteSpan(light: LightCardModel): { startTime: string; endTime: string } | null {
  const start = effectiveWarmwhiteTime(light);
  if (!light.warmwhiteEnabled || start === null || light.scheduleEndTime === null) return null;
  if (hhmmToWindowMinutes(start) >= hhmmToWindowMinutes(light.scheduleEndTime)) return null;
  return { startTime: start, endTime: light.scheduleEndTime };
}

/**
 * minGapPct is how far apart (as % of the bar) two labels must be to sit
 * on the same line -- the caller works it out from the bar's real width,
 * so a wide screen keeps labels a narrow one has to move.
 */
export function buildTimelineMarks(
  light: LightCardModel,
  nowHour: number,
  view: TimelineView,
  minGapPct = 9,
): TimelineMark[] {
  const nowWindowMin = nightNowMinutes(light, nowHour);
  const raw: RawMark[] = [];

  // Latest-ending, not last-starting: a custom event running past Warm
  // White can end after a segment that starts later than it.
  const lastSegment = light.segments.reduce<(typeof light.segments)[number] | undefined>(
    (latest, segment) =>
      !latest || hhmmToWindowMinutes(segment.endTime) > hhmmToWindowMinutes(latest.endTime) ? segment : latest,
    undefined,
  );
  if (lastSegment) {
    const lastEndWindowMin = hhmmToWindowMinutes(lastSegment.endTime);
    const scheduleEndWindowMin =
      light.scheduleEndTime !== null ? hhmmToWindowMinutes(light.scheduleEndTime) : null;

    if (scheduleEndWindowMin !== null && lastEndWindowMin < scheduleEndWindowMin) {
      raw.push({ label: "WARM", time: lastSegment.endTime, windowMinutes: lastEndWindowMin, emphasize: false, priority: 0 });
      raw.push({
        label: "OFF",
        time: light.scheduleEndTime as string,
        windowMinutes: scheduleEndWindowMin,
        emphasize: true,
        priority: 0,
      });
    } else {
      raw.push({ label: "OFF", time: lastSegment.endTime, windowMinutes: lastEndWindowMin, emphasize: true, priority: 0 });
    }
  }

  if (light.verifyOffEnabled && light.scheduleEndTime !== null) {
    raw.push({
      label: "CHECK",
      time: addMinutesToHHMM(light.scheduleEndTime, VERIFY_OFF_DELAY_MIN),
      windowMinutes: hhmmToWindowMinutes(light.scheduleEndTime) + VERIFY_OFF_DELAY_MIN,
      emphasize: false,
      priority: 2,
    });
  }

  const fade = fadeInSpan(light);
  if (fade) {
    const fadeWindowMin = hhmmToWindowMinutes(fade.startTime);
    if (fadeWindowMin > nowWindowMin) {
      raw.push({ label: "FADE", time: fade.startTime, windowMinutes: fadeWindowMin, emphasize: false, priority: 2 });
    }
  }

  raw.push({ label: "NOW", time: formatHour(nowHour), windowMinutes: nowWindowMin, emphasize: false, priority: 1 });

  if (light.sunsetHour !== null) {
    const sunsetWindowMin = hourToWindowMinutes(light.sunsetHour);
    if (sunsetWindowMin > nowWindowMin) {
      raw.push({ label: "SUNSET", time: formatHour(light.sunsetHour), windowMinutes: sunsetWindowMin, emphasize: false, priority: 2 });
    }
  }

  const firstSegment = light.segments[0];
  if (firstSegment) {
    const colorsWindowMin = hhmmToWindowMinutes(firstSegment.startTime);
    // Colors at sunset (the usual case) would just repeat SUNSET's time.
    const sameAsSunset =
      light.sunsetHour !== null && Math.abs(colorsWindowMin - hourToWindowMinutes(light.sunsetHour)) <= 1;
    if (colorsWindowMin > nowWindowMin && !sameAsSunset) {
      raw.push({ label: "COLORS", time: firstSegment.startTime, windowMinutes: colorsWindowMin, emphasize: false, priority: 2 });
    }
  }

  // Marks that fall outside the view (a passed WARM once the bar has slid
  // past it, or NOW after Lights Off) are dropped, not piled up at an edge.
  const viewEndMin = view.startMin + view.spanMin;
  const visible = raw.filter((mark) => mark.windowMinutes >= view.startMin && mark.windowMinutes <= viewEndMin);

  const withPct = visible.map((mark) => ({ ...mark, leftPct: windowMinutesToPct(mark.windowMinutes, view) }));
  const byPriority = [...withPct].sort((a, b) => a.priority - b.priority || a.windowMinutes - b.windowMinutes);

  // Most important labels claim the first line; one that would overlap
  // drops to a second line, and only if both lines are taken there is it
  // shown as a bare tick. WARM/OFF (priority 0) are never hidden.
  const rows: number[][] = [[], []];
  const placed = new Map<(typeof withPct)[number], { row: 0 | 1; bare: boolean }>();
  const fits = (row: number, pct: number) => rows[row].every((other) => Math.abs(pct - other) >= minGapPct);
  for (const mark of byPriority) {
    const row: 0 | 1 | null = fits(0, mark.leftPct) ? 0 : fits(1, mark.leftPct) ? 1 : null;
    if (row !== null) {
      rows[row].push(mark.leftPct);
      placed.set(mark, { row, bare: false });
    } else {
      placed.set(mark, mark.priority === 0 ? { row: 1, bare: false } : { row: 0, bare: true });
    }
  }

  return withPct
    .sort((a, b) => a.windowMinutes - b.windowMinutes)
    .map((mark) => ({
      label: mark.label,
      time: mark.time,
      windowMinutes: mark.windowMinutes,
      leftPct: mark.leftPct,
      emphasize: mark.emphasize,
      bare: placed.get(mark)?.bare ?? false,
      row: placed.get(mark)?.row ?? 0,
      align: mark.leftPct <= 2 ? "start" : mark.leftPct >= 98 ? "end" : "center",
    }));
}

/**
 * The stretch where the light is fading up before tonight's colors: from
 * the sunset fade-in start (if that's on) or the color fade-in, to the
 * first color segment. Drawn on the bar as a gradient into that color.
 */
export function fadeInSpan(light: LightCardModel): { startTime: string; endTime: string; color: string } | null {
  const first = light.segments[0];
  if (!first) return null;
  const firstMin = hhmmToWindowMinutes(first.startTime);
  let startMin: number | null = null;
  if (light.sunsetFadeEnabled && light.sunsetHour !== null && light.sunsetFadeOffsetMin) {
    const raw = Math.round((light.sunsetHour - light.sunsetFadeOffsetMin / 60) * 60);
    // A fade starting before 16:00 would otherwise wrap to "tomorrow".
    startMin = Math.max(raw, WINDOW_START_MIN);
  } else if (light.fadeIn) {
    startMin = Math.max(firstMin - light.fadeIn / 60, WINDOW_START_MIN);
  }
  if (startMin === null || startMin >= firstMin) return null;
  const toHHMM = (windowMin: number) => {
    const total = ((Math.round(windowMin) % 1440) + 1440) % 1440;
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  };
  // The sunset fade-in ramps up to warm white, and the colors come on at
  // the end of it; a plain color fade-in ramps straight into the color.
  const color = light.sunsetFadeEnabled ? warmWhitePreview(light).color : (first.colors[0] ?? "#888");
  return { startTime: toHHMM(startMin), endTime: first.startTime, color };
}
