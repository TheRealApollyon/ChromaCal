/**
 * House View: a 2D image or 3D model with light markers on it, ported
 * from v1's House View. Real, non-cosmetic differences from that port, not silent
 * changes:
 *
 * - Three.js is current (0.185.x via npm/ESM, `three/addons/...`), not
 *   v1's classic-global r128 loaded via CDN <script> tags. Real breaking
 *   API surface since r128: `renderer.outputColorSpace`/
 *   `THREE.SRGBColorSpace` replaced `.outputEncoding`/`sRGBEncoding`, and
 *   `ColorManagement.enabled` now defaults to true -- confirmed against
 *   the real npm registry metadata and threejs.org's migration notes, not
 *   assumed from memory of the old API.
 * - This is its own custom element, dynamically import()-ed from
 *   chromacal-panel.ts only when House View is actually opened (see the
 *   esbuild.config.mjs comment) -- so Three.js's weight never ships to
 *   every dashboard page the way the always-loaded panel/card bundle
 *   does. It gets mounted/unmounted by the parent's own conditional
 *   render (not just CSS-hidden), so disconnectedCallback() below is a
 *   real cleanup boundary, not a nicety -- entered every time the user
 *   collapses the section, same as leaving the page. Skipping proper
 *   WebGL disposal here would leak a GPU context on every open/close
 *   cycle (browsers cap concurrent WebGL contexts at roughly 8-16), per
 *   three.js's own "How to dispose of objects" guidance.
 * - Markers sync from `hass`'s own reactive updates (Lit's normal render
 *   cycle already re-runs whenever hass changes), not v1's 10-second REST
 *   poll -- there's nothing to poll, hass already pushes this live. Also
 *   reads the light entity's own actual live state (on/off + rgb_color),
 *   not the schedule sensor's resolved event color -- those can diverge
 *   (Force White, Emergency Mode, a manually-toggled light), and "what
 *   does my house actually look like right now" is the entire point of
 *   this feature.
 * - Markers are keyed by a generated id + light_entity (assigned via
 *   services), not v1's list-position lightIndex -- see coordinator.py's
 *   CONF_HOUSE_VIEW_MARKERS docstring for why.
 */

import { LitElement, html, svg, css, nothing, type PropertyValues } from "lit";
import { customElement, property, state, query } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import type { HomeAssistant } from "./types";
import { groupMembers, type HouseViewMarker, type HouseViewModel, type LightCardModel, type LinePoint } from "./grouping";

// Type-only -- erased at compile time, so this costs nothing at runtime
// and doesn't defeat the point of the dynamic import() below. The actual
// runtime module only loads when _ensureThree() actually runs.
import type * as THREE from "three";
import type { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { modelLoadingManager } from "./model-urls";
import { daylight } from "./daylight";
import { fixtureLine, HouseGlow } from "./house-glow";
import type { OrbitControls } from "three/addons/controls/OrbitControls.js";

const DOMAIN = "chromacal";
const DRAG_THRESHOLD_PX = 5; // matches v1's onViewerClick3D drag-vs-click distinction

function liveMarkerColor(hass: HomeAssistant, lightEntity: string | null): { color: string; isOn: boolean; bright: number } {
  if (!lightEntity) return { color: "#888888", isOn: false, bright: 0 };
  const state = hass.states[lightEntity];
  if (!state) return { color: "#888888", isOn: false, bright: 0 };
  const isOn = state.state === "on";
  if (!isOn) return { color: "#333333", isOn: false, bright: 0 };
  // A group whose bulbs differ reports a blend that no bulb is showing (red
  // and green make orange), so show its first bulb that's on instead.
  const source =
    groupMembers(hass, lightEntity)
      .map((id) => hass.states[id])
      .find((s) => s?.state === "on" && Array.isArray(s.attributes.rgb_color)) ?? state;
  const rgb = source.attributes.rgb_color as number[] | undefined;
  const level = source.attributes.brightness;
  // A light that can only be on or off has no brightness. A dim one still shows.
  const bright = typeof level === "number" ? 0.25 + 0.75 * Math.min(1, Math.max(0, level / 255)) : 1;
  return { color: rgb ? `rgb(${rgb.join(",")})` : "#f59e0b", isOn: true, bright };
}

/** Default dot sizes, before each marker's own size multiplier: a share of
 * the picture's width in 2D, and of the model's largest dimension in 3D,
 * so a marker looks the same on any file instead of a fixed size that is
 * huge on a small model or invisible on a large one. */
const MARKER_2D_WIDTH_PCT = 2.2;
/** A line's default thickness, as a share of the picture's width. */
const LINE_WIDTH_PCT = 0.6;
/** Same limit as MAX_LINE_POINTS in validation.py. */
const MAX_LINE_POINTS = 30;
const MARKER_3D_RADIUS_SHARE = 0.0065;
/** A part lights up only if it's at most this share of the model's size:
 * a lantern or lamp shade does, a wall or a one-piece model doesn't. */
const LIT_PART_MAX_SHARE = 0.05;
/** Hologram look: turns this far each way (radians), over this long. */
const HOLOGRAM_SWAY_ANGLE = 0.45;
const HOLOGRAM_SWAY_MS = 48_000;
/** 8-bit look: how many pixels wide the house is drawn. */
const PIXEL_WIDTH = 360;
const HOLOGRAM_MAX_POINTS = 600_000;
/** A part with many tiny edges (a bush, a tree) gets faint ones, or it would
 * shine brighter than the lights. Tiny = this share of the model's size. */
const HOLOGRAM_BUSY_EDGES = 1500;
const HOLOGRAM_TINY_EDGE = 0.012;
/** A cartoon's shades of one color, and how much of a photo's detail is left. */
const TOON_SHADES = 5;
const TOON_TEXTURE_SIZE = 384;
/** How close two parts' sizes must be to count as the same fixture, as a
 * share of the longest side. */
const MATCH_TOLERANCE = 0.03;
/** How far off a straight line a part can sit and still be in the row, as a
 * share of the model's size. */
const ROW_TOLERANCE = 0.005;
/** Same limit as MAX_HOUSE_MARKERS in validation.py. */
const MAX_MARKERS_PER_FILE = 100;
interface PartSpot {
  x: number;
  y: number;
  z: number;
  part: string;
}
/** Files uploaded through ChromaCal: private, served only to signed-in users. */
const UPLOAD_URL = "/api/chromacal/house_files";
const REMOVE_WWW_ORIGINAL_URL = "/api/chromacal/house_files_remove_www_original";
/** Which view (2D or 3D) this browser shows -- each screen keeps its own. */
const VIEW_MODE_STORAGE_KEY = "chromacal-house-view-mode";
/** The light new markers get, remembered in this browser. */
const PLACE_LIGHT_STORAGE_KEY = "chromacal-house-view-place-light";
const UPLOAD_PATH = /^\/api\/chromacal\/house_files\/[a-z0-9][a-z0-9._-]{0,79}$/;
const UPLOAD_ACCEPT = { "2d": ".png,.jpg,.jpeg,.webp,.gif", "3d": ".glb" } as const;

interface HouseFile {
  url: string;
  kind: "2d" | "3d";
  name?: string;
  size?: number;
}
/** The light on the house itself: [strength at night, by day], and its color. */
const SKY_LIGHT = { plain: [0.5, 1.7], toon: [1.15, 1.9], night: "#a9bdf0", day: "#ffffff" } as const;
const SUN_LIGHT = { plain: [0.6, 2.6], toon: [1.25, 2.7], night: "#c3d0ff", day: "#fff0d2" } as const;
/** By day the bulbs are on but barely seen, as outside. */
const GLOW_LOST_BY_DAY = 0.6;
const WHITE = { r: 1, g: 1, b: 1 } as THREE.Color;

type MarkerPos = { x: number; y: number; z: number | null; part?: string | null };

const CAMERA_STORAGE_PREFIX = "chromacal-house-view-camera:";

interface SavedCamera {
  position: [number, number, number];
  target: [number, number, number];
}

/** A line being dragged: one corner, or all of it (corner null). */
interface LineDrag {
  id: string;
  corner: number | null;
  start: LinePoint;
  from: LinePoint[];
  points: LinePoint[];
}

const clampShare = (v: number) => Math.min(1, Math.max(0, v));
/** Four decimals is finer than a pixel, and keeps the saved list short. */
const roundShare = (v: number) => Math.round(v * 1e4) / 1e4;
/** The whole line moved, stopping where a corner meets the picture's edge. */
function shiftLine(points: LinePoint[], dx: number, dy: number): LinePoint[] {
  const limit = (d: number, axis: 0 | 1) => {
    const all = points.map((p) => p[axis]);
    return Math.min(1 - Math.max(...all), Math.max(-Math.min(...all), d));
  };
  const [x, y] = [limit(dx, 0), limit(dy, 1)];
  return points.map((p) => [roundShare(p[0] + x), roundShare(p[1] + y)]);
}
const samePoints = (a: LinePoint[] | null, b: LinePoint[]) => JSON.stringify(a) === JSON.stringify(b);

/** The markers that show the same light ("" = none chosen yet). */
interface MarkerGroup {
  key: string;
  rows: { marker: HouseViewMarker; index: number }[];
}

@customElement("chromacal-house-view")
export class ChromaCalHouseView extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) model!: HouseViewModel;
  @property({ attribute: false }) lights: LightCardModel[] = [];

  @state() private _pathInput = "";
  @state() private _loadError: string | null = null;
  @state() private _loading = false;
  /** The marker being dragged and where it is right now. */
  @state() private _dragging: ({ id: string } & MarkerPos) | null = null;
  /** Where a marker was dropped, shown until the saved position comes
   * back through hass (avoids it jumping back for a moment). */
  @state() private _movedTo: Record<string, MarkerPos> = {};
  /** The corners clicked so far while drawing a line; null = not drawing. */
  @state() private _drawing: LinePoint[] | null = null;
  @state() private _lineDrag: LineDrag | null = null;
  /** Like _movedTo, for lines. */
  @state() private _movedLines: Record<string, LinePoint[]> = {};
  /** A size being chosen on the slider, before it's saved. */
  @state() private _sizePreview: Record<string, number> = {};

  /** Just the house, for a dashboard card: nothing to set up or click. */
  @property({ type: Boolean, reflect: true }) display = false;
  /** With display: the house can't be turned, and touches scroll the page. */
  @property({ type: Boolean, reflect: true }) still = false;
  /** With display: always show this view. */
  @property() view: "2d" | "3d" | "" = "";
  /** With display: "hologram" is a glowing outline (a
   * picture is tinted to match), "pixel" is chunky 8-bit, "clear" is
   * the plain model with nothing behind it. Lights keep their real colors. */
  @property({ reflect: true }) look: "" | "clear" | "hologram" | "pixel" | "toon" = "";
  /** The hologram's color, as plain hex. */
  @property() tint = "";
  /** With hologram: the walls' color, as plain hex, for a solid drawing. */
  @property() paper = "";
  /** With display: the 3D view takes the height it's given, instead of 16:9. */
  @property({ type: Boolean, reflect: true }) fill = false;
  /** With fill: how big the house is, in percent of filling its space. */
  @property({ type: Number }) zoom = 100;
  /** Percent: how strongly the lights shine onto the house. */
  @property({ type: Number }) glow = 100;
  /** With display: the 3D house turns slowly from side to side. */
  @property({ type: Boolean }) sway = false;
  /** With sway: pause it (dimmed for the night, or no movement wanted). */
  @property({ type: Boolean }) calm = false;
  /** How far the sway has turned the house from where it was left. */
  private _houseCorners: THREE.Vector3[] | null = null;
  /** Turned or zoomed by hand since it was last fitted. */
  private _handPlaced = false;
  private _sway = 0;
  private _swayClock = 0;
  private _needsDraw = true;
  private _lastDraw = 0;

  @query("#viewer-3d-host") private _viewer3dHost?: HTMLDivElement;

  // Three.js refs -- plain instance fields, not reactive @state: the
  // imperative scene graph/render loop must not be torn down and rebuilt
  // by Lit's own re-render cycle just because an unrelated property (like
  // a light turning on) changed. Same reasoning v1 had for keeping this
  // off its framework-free page's own re-render logic, just scoped to
  // this element instance instead of a module global now that this is a
  // real, potentially-multiply-instantiated custom element.
  private _threeMod: typeof THREE | null = null;
  private _GLTFLoaderCtor: typeof GLTFLoader | null = null;
  private _OrbitControlsCtor: typeof OrbitControls | null = null;
  private _scene: THREE.Scene | null = null;
  private _camera: THREE.PerspectiveCamera | null = null;
  private _renderer: THREE.WebGLRenderer | null = null;
  private _controls: OrbitControls | null = null;
  private _raycaster: THREE.Raycaster | null = null;
  private _model3d: THREE.Object3D | null = null;
  private _markerMeshes = new Map<string, THREE.Mesh>();
  private _animId: number | null = null;
  private _resizeObserver: ResizeObserver | null = null;
  private _pointerDownPos: { x: number; y: number } | null = null;
  private _loaded3dPath: string | null = null; // which path the current 3D scene was built from
  private _modelScale = 10; // the loaded model's largest dimension
  private _drag3dId: string | null = null;
  /** Parts that match the one just clicked, offered to add in one go. */
  @state() private _matches: PartSpot[] = [];
  /** The matches in one straight line with the clicked part, when that's
   * only some of them: one side of a roof peak. */
  private _matchRow: PartSpot[] = [];
  private _matchClicked: string | null = null;
  private _matchOutlines: THREE.Box3Helper[] = [];
  /** Files to pick from (admins only): uploaded (private) and in www/ (public). */
  @state() private _files: { uploaded: HouseFile[]; www: HouseFile[]; maxBytes: number } | null = null;
  @state() private _uploading = false;
  @state() private _helpOpen = false;
  /** The www/ file just copied into private storage, and the copy's name
   * (for the "now remove the public one" note). */
  @state() private _privateDone: { path: string; copy: string; removed: boolean } | null = null;
  /** This browser's own choice of view; null = follow the saved default. */
  @state() private _localMode: "2d" | "3d" | null = null;
  /** A private file loaded as a blob: URL, and which path it's for. */
  @state() private _blobSrc: { path: string; url: string } | null = null;
  private _blobLoading: string | null = null;
  /** The light chosen under "Placing" for new markers ("" = choose later),
   * or null if none was ever chosen in this browser. */
  @state() private _placeChoice: string | null = null;
  /** Lights whose group of rows is open, by entity id ("" = no light yet). */
  @state() private _openGroups: ReadonlySet<string> = new Set();
  /** The markers of the row the pointer is over, and the marker last clicked in the view. */
  @state() private _hoverIds: string[] = [];
  @state() private _pickedId: string | null = null;
  /** While dragging: the part under the pointer (null = none), or
   * undefined before the pointer has moved. */
  private _dragPart: string | null | undefined = undefined;
  /** Model parts lit up by markers, with each part's own material. */
  private _lamps: { sky: THREE.AmbientLight; sun: THREE.DirectionalLight } | null = null;
  private _daylight = -1;
  private _glow: HouseGlow | null = null;
  private _litParts = new Map<string, { mesh: THREE.Mesh; original: THREE.Material | THREE.Material[]; glow: THREE.MeshBasicMaterial; line?: ReturnType<typeof fixtureLine> }>();

  connectedCallback(): void {
    super.connectedCallback();
    try {
      const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      this._localMode = saved === "2d" || saved === "3d" ? saved : null;
      this._placeChoice = localStorage.getItem(PLACE_LIGHT_STORAGE_KEY);
    } catch {
      this._localMode = null; // storage blocked: follow the saved default
    }
    this._pathInput = this.model ? this._modePath : "";
    // Home Assistant takes a card off the page and puts the same one back,
    // like when someone is done editing a dashboard. Leaving threw the 3D
    // house away (below), and coming back doesn't draw again by itself.
    if (this.hasUpdated) this.requestUpdate();
  }

  get shownView(): "2d" | "3d" {
    return this._mode;
  }

  /** The view this screen shows: its own choice, else the saved default. */
  private get _mode(): "2d" | "3d" {
    if (this.view) return this.view;
    return this._localMode ?? this.model?.mode ?? "2d";
  }

  /** The saved file for the view this screen shows. */
  private get _modePath(): string {
    if (!this.model) return "";
    return this._mode === "3d" ? this.model.path3d : this.model.path2d;
  }

  /** Switch only this screen between 2D and 3D; other screens keep theirs. */
  private _switchView(mode: "2d" | "3d"): void {
    if (mode === this._mode) return;
    this._drawing = null;
    this._localMode = mode;
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
    } catch {
      // Not remembered after a reload, but the switch still works now.
    }
    this._loadError = null;
    this._loaded3dPath = null;
    this._pathInput = this._modePath;
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._disposeScene();
    this._loaded3dPath = null; // so it loads again if this comes back
    if (this._blobSrc) URL.revokeObjectURL(this._blobSrc.url);
    this._blobSrc = null;
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("model") && this.model) {
      const byId = new Map(this.model.markers.map((m) => [m.id, m]));
      const settled = <T,>(pending: Record<string, T>, same: (m: HouseViewMarker, v: T) => boolean) =>
        Object.fromEntries(
          Object.entries(pending).filter(([id, v]) => {
            const m = byId.get(id);
            return m !== undefined && !same(m, v);
          }),
        );
      this._movedTo = settled(
        this._movedTo,
        (m, p) => m.x === p.x && m.y === p.y && m.z === p.z && (p.part === undefined || m.part === p.part),
      );
      this._movedLines = settled(this._movedLines, (m, p) => samePoints(m.points, p));
      this._sizePreview = settled(this._sizePreview, (m, s) => m.size === s);
    }
    if (changed.has("zoom")) this._onResize();
    if (changed.has("glow")) this._updateGlow();
    if (changed.has("model") && this.model && !changed.get("model")) {
      // First time `model` arrives -- seed the path input from it.
      this._pathInput = this._modePath;
    }

    const previousModel = changed.get("model");
    if (previousModel && this.model) {
      // The file for this screen's view changed (here or on another
      // screen): an error about the old file no longer applies.
      const before = this._mode === "3d" ? previousModel.path3d : previousModel.path2d;
      if (before !== this._modePath) {
        this._loadError = null;
        this._drawing = null;
      }
    }
  }

  /** The stored path, but only if it is a plain /local/... file served by
   * this HA instance. The backend enforces the same rule when the path is
   * saved; this also covers anything saved before that check existed, so
   * House View never loads content from another origin. */
  private get _path(): string {
    const path = this._modePath;
    if (UPLOAD_PATH.test(path)) return path;
    const ok = path.startsWith("/local/") && !path.split("/").includes("..") && !path.includes("//");
    return ok ? path : "";
  }

  protected firstUpdated(): void {
    this._refreshFiles();
  }

  protected updated(changed: PropertyValues<this>): void {
    if (this.model && this._mode === "2d") this._ensureImageSource();
    if (this.model && this._mode === "3d" && this._path) {
      // The look is built into the scene, so changing it starts over.
      const lookChanged = (["look", "tint", "paper"] as const).some((name) => changed.has(name) && changed.get(name) !== undefined);
      if (!this.isConnected) {
        // Off the page: it loads when it's put back.
      } else if (this._loaded3dPath !== this._path || lookChanged) {
        this._loadModel(this._path);
      } else if (changed.has("model")) {
        this._syncMarkerMeshes();
      }
    }
    if (changed.has("hass") && this.model && this._mode === "3d") {
      this._updateDaylight();
      this._updateLiveMarkerColors3d();
    }
  }

  private _callService(service: string, data: Record<string, unknown>): void {
    this.hass.callService(DOMAIN, service, data);
  }

  // ── Files: private uploads and the www/ list ───────────────────
  // An uploaded file needs the user's login to fetch, which an <img> or
  // the 3D loader can't send, so it's fetched here and shown from a
  // short-lived blob: URL that never leaves this browser tab.

  private _isUpload(path: string): boolean {
    return UPLOAD_PATH.test(path);
  }

  /** A URL the browser can load for this path (a blob: URL for an upload). */
  private async _sourceUrl(path: string): Promise<string> {
    if (!this._isUpload(path)) return path;
    if (this._blobSrc?.path === path) return this._blobSrc.url;
    if (!this.hass?.fetchWithAuth) throw new Error("This Home Assistant version can't load uploaded files.");
    const resp = await this.hass.fetchWithAuth(path);
    if (!resp.ok) throw new Error(resp.status === 404 ? "That uploaded file no longer exists." : `Could not load the file (${resp.status}).`);
    const url = URL.createObjectURL(await resp.blob());
    if (this._blobSrc) URL.revokeObjectURL(this._blobSrc.url);
    this._blobSrc = { path, url };
    return url;
  }

  /** 2D: fetch an uploaded picture once, then the <img> shows it. */
  private _ensureImageSource(): void {
    const path = this._path;
    if (!path || !this._isUpload(path) || this._blobSrc?.path === path || this._blobLoading === path) return;
    this._blobLoading = path;
    this._sourceUrl(path)
      .then(() => (this._loadError = null))
      .catch((e) => (this._loadError = e instanceof Error ? e.message : String(e)))
      .finally(() => (this._blobLoading = null));
  }

  private async _refreshFiles(): Promise<void> {
    if (!this._canEdit || !this.hass?.fetchWithAuth) return;
    try {
      const resp = await this.hass.fetchWithAuth(UPLOAD_URL);
      if (!resp.ok) return;
      const body = await resp.json();
      this._files = { uploaded: body.uploaded ?? [], www: body.www ?? [], maxBytes: body.max_bytes ?? 0 };
    } catch {
      // The list is a convenience; typing a path still works without it.
    }
  }

  private async _upload(e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ""; // so picking the same file again still triggers
    if (file) await this._uploadFile(file);
  }

  /**
   * Copy the www/ file in use into private storage and switch to the copy.
   * It goes through the same upload checks as any other file, so this adds
   * no new way in; the original stays where it is (ChromaCal never deletes
   * files outside its own folder), so the person is told to remove it.
   */
  private async _makePrivate(path: string): Promise<void> {
    if (!path.startsWith("/local/")) return;
    const name = decodeURIComponent(path.split("/").pop() ?? "");
    this._privateDone = null;
    if (/\.(svg|gltf)$/i.test(name)) {
      this._loadError =
        name.toLowerCase().endsWith(".svg")
          ? "SVG pictures can't be stored privately. Save it as a PNG or JPG, then use Upload."
          : ".gltf models can't be stored privately. Export it as a single .glb file, then use Upload.";
      return;
    }
    this._uploading = true;
    try {
      const resp = await fetch(path, { cache: "no-store" });
      if (!resp.ok) throw new Error(`Could not read ${name} (${resp.status}).`);
      const blob = await resp.blob();
      const copy = await this._uploadFile(new File([blob], name, { type: blob.type }), path);
      if (copy) this._privateDone = { path, copy, removed: false };
    } catch (err) {
      this._loadError = err instanceof Error ? err.message : String(err);
    } finally {
      this._uploading = false;
    }
  }

  /**
   * Delete the public www/ original after Make it private. The server only
   * does this if the private copy holds the same picture or model.
   */
  private async _removeWwwOriginal(): Promise<void> {
    const done = this._privateDone;
    if (!done || !this.hass?.fetchWithAuth) return;
    const name = done.path.slice("/local/".length);
    if (!confirm(`Delete ${name} from your www folder? ChromaCal keeps its private copy, but a photo's date, location and any video in it are not in that copy.`)) return;
    const resp = await this.hass.fetchWithAuth(REMOVE_WWW_ORIGINAL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: done.path, copy: done.copy }),
    });
    if (!resp.ok && resp.status !== 404) {
      const text = (await resp.text()).trim();
      this._loadError = text && text.length < 200 ? text : `Could not remove ${name} (${resp.status}).`;
      return;
    }
    this._privateDone = { ...done, removed: true };
    await this._refreshFiles();
  }

  /** Upload one file and switch to it. Returns its stored name, or null. */
  private async _uploadFile(file: File, copyMarkersFrom?: string): Promise<string | null> {
    if (!this.hass?.fetchWithAuth) return null;
    if (this._files?.maxBytes && file.size > this._files.maxBytes) {
      this._loadError = `That file is ${(file.size / 1048576).toFixed(1)} MB. The limit is ${Math.round(this._files.maxBytes / 1048576)} MB.`;
      return null;
    }
    this._uploading = true;
    this._loadError = null;
    try {
      const form = new FormData();
      form.append("file", file, file.name);
      const resp = await this.hass.fetchWithAuth(UPLOAD_URL, { method: "POST", body: form });
      if (!resp.ok) {
        const text = (await resp.text()).trim();
        throw new Error(text && text.length < 200 ? text : `Upload failed (${resp.status}).`);
      }
      const saved = (await resp.json()) as HouseFile;
      await this._refreshFiles();
      this._pathInput = saved.url;
      this._setHouseView(saved.kind, saved.url, copyMarkersFrom);
      return saved.name ?? saved.url.split("/").pop() ?? null;
    } catch (err) {
      this._loadError = err instanceof Error ? err.message : String(err);
      return null;
    } finally {
      this._uploading = false;
    }
  }

  private async _deleteUpload(path: string): Promise<void> {
    if (!this._isUpload(path) || !this.hass?.fetchWithAuth) return;
    const name = path.split("/").pop();
    if (!confirm(`Delete ${name}? The picture/model is gone for good. Its markers are kept: they come back if you upload a file with the same name, and you can copy them to another one.`)) return;
    const resp = await this.hass.fetchWithAuth(path, { method: "DELETE" });
    if (!resp.ok && resp.status !== 404) {
      this._loadError = `Could not delete ${name} (${resp.status}).`;
      return;
    }
    await this._refreshFiles();
    for (const mode of ["2d", "3d"] as const) {
      if ((mode === "3d" ? this.model.path3d : this.model.path2d) === path) this._setHouseView(mode, "");
    }
  }

  private _onPick(e: Event): void {
    const value = (e.target as HTMLSelectElement).value;
    if (!value) return;
    this._pathInput = value;
    const kind = [...(this._files?.uploaded ?? []), ...(this._files?.www ?? [])].find((f) => f.url === value)?.kind;
    this._setHouseView(kind ?? this._mode, value);
  }

  private _setHouseView(mode: "2d" | "3d", path: string, copyMarkersFrom?: string): void {
    // Optimistic clear, ahead of the round trip through hass -- the
    // reactive clear in willUpdate() is the authoritative fix (also
    // covers a mode change arriving from outside this click, e.g.
    // another browser tab), but waiting for it here would leave the
    // previous mode's stale error banner flashing on screen for the
    // length of a full service-call/state-update round trip.
    if (mode !== this._mode) this._loadError = null;
    // Loading a file into a view shows that view here; it also becomes
    // the default for screens that haven't picked their own.
    if (this._localMode !== null && this._localMode !== mode) {
      this._localMode = mode;
      try {
        localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
      } catch {
        // see _switchView
      }
    }
    // Every explicit user action that can point 3D mode at a (possibly
    // unchanged) path -- the mode toggle and the Load button both funnel
    // through here -- forces exactly one fresh load attempt by clearing
    // the reload guard. This is the ONLY place that clears it after a
    // failure; _loadModel's own catch block deliberately does not (see
    // its comment), so a persistently-broken path fails once per user
    // click, never in an automatic unbounded loop.
    this._loaded3dPath = null;
    this._callService("set_house_view", copyMarkersFrom ? { mode, path, copy_markers_from: copyMarkersFrom } : { mode, path });
  }

  /** The light a new marker gets: the last one chosen, else the only light
   * set up in ChromaCal, else none (pick it in the list afterwards). */
  private get _placeLight(): string {
    const choice = this._placeChoice;
    if (choice === "" || (choice && this.hass?.states[choice])) return choice;
    return this.lights.length === 1 ? this.lights[0].lightEntity : "";
  }

  private _onPlaceLight(e: Event): void {
    this._placeChoice = (e.target as HTMLSelectElement).value;
    try {
      localStorage.setItem(PLACE_LIGHT_STORAGE_KEY, this._placeChoice);
    } catch {
      // see _switchView
    }
  }

  private _addMarker(
    mode: "2d" | "3d",
    x: number,
    y: number,
    z: number | null,
    extra: { size?: number; lightEntity?: string | null; part?: string | null } = {},
  ): void {
    this._callService("add_house_marker", {
      mode,
      x,
      y,
      z: z ?? undefined,
      size: extra.size,
      light_entity: extra.lightEntity ?? undefined,
      part: extra.part ?? undefined,
    });
  }

  /** A copy of the marker, same light and size, placed just beside it to
   * drag into place. A 3D copy starts as a dot, since its part is taken. */
  private _duplicateMarker(marker: HouseViewMarker): void {
    if (marker.points) {
      const from = this._linePoints(marker);
      const below = shiftLine(from, 0, 0.05);
      this._addLine(samePoints(from, below) ? shiftLine(from, 0, -0.05) : below, marker.lightEntity, this._markerSize(marker));
      return;
    }
    const pos = this._markerPos(marker);
    const size = this._markerSize(marker);
    const is2d = marker.mode === "2d";
    const step = is2d ? 0.03 : this._modelScale * MARKER_3D_RADIUS_SHARE * size * 3;
    const others = this.model.markers.filter((m) => m.mode === marker.mode).map((m) => this._markerPos(m));
    const spot = this._freeSpotNear(pos, step, others, is2d);
    this._addMarker(marker.mode, spot.x, spot.y, is2d ? null : spot.z, { size, lightEntity: marker.lightEntity });
  }

  /** The nearest spot beside `from` that no marker is sitting on, so
   * pressing Duplicate several times lays copies out in a row instead of
   * stacking them on the same spot. */
  private _freeSpotNear(from: MarkerPos, step: number, taken: MarkerPos[], is2d: boolean): MarkerPos {
    const z0 = from.z ?? 0;
    const free = (c: MarkerPos) =>
      taken.every((t) => Math.hypot(t.x - c.x, t.y - c.y, is2d ? 0 : (t.z ?? 0) - z0) > step * 0.6);
    const inBounds = (c: MarkerPos) => !is2d || (c.x >= 0 && c.x <= 1 && c.y >= 0 && c.y <= 1);
    for (let k = 1; k <= 40; k++) {
      // Along the row first (right, then left), then a row below.
      for (const [dx, dy] of [[k, 0], [-k, 0], [0, is2d ? k : -k]]) {
        const c = { x: from.x + dx * step, y: from.y + dy * step, z: from.z };
        if (inBounds(c) && free(c)) return c;
      }
    }
    return { x: from.x + step, y: from.y, z: from.z };
  }

  // ── Which marker is which ──────────────────────────────────────
  // Hovering a row makes its marker pulse in the view (through walls in
  // 3D); clicking a marker in the view highlights and scrolls to its row.

  /** Whether to point this marker out: its row (or its light's row) is under
   * the pointer, else it's the one picked in the view. */
  private _isHighlighted(id: string): boolean {
    return this._hoverIds.length ? this._hoverIds.includes(id) : id === this._pickedId;
  }

  /** scroll: false keeps the picture where it is, for a line whose corners
   * are about to be dragged. */
  private _pickMarker(id: string, scroll = true): void {
    this._pickedId = id;
    const marker = this.model.markers.find((m) => m.id === id);
    if (marker) this._setGroupOpen(marker.lightEntity ?? "", true); // its row may be folded away
    if (!scroll) return;
    this.updateComplete.then(() =>
      this.renderRoot.querySelector(`.hv-marker-item[data-marker-id="${id}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }),
    );
  }

  /** Per frame: the highlighted 3D marker shows its dot on top of
   * everything, pulsing; the rest go back to normal. */
  private _applyHighlight3d(time: number): void {
    for (const [id, mesh] of this._markerMeshes) {
      const mat = mesh.material as THREE.MeshBasicMaterial;
      const base = (mesh.userData.baseScale as number | undefined) ?? mesh.scale.x;
      const live = (mesh.userData.liveColor as string | undefined) ?? "#888";
      const lit = this._litParts.get(id);
      const highlighted = this._isHighlighted(id);
      if (highlighted && this._drag3dId !== id) {
        // Flash between the light's color and white so it stands out
        // even among markers of the same color.
        const beat = 0.5 + 0.5 * Math.sin(time / 150);
        if (lit) {
          // A glowing fixture: flash the fixture itself. Showing its
          // (hidden) dot here made a huge ball on wide screens, since
          // the dot was sized before the fixture lit up.
          lit.glow.color.setStyle(live).lerp(WHITE, beat * 0.85);
        } else {
          mesh.visible = true;
          mat.depthTest = false;
          mesh.renderOrder = 999;
          mesh.scale.setScalar(base * (1.15 + 0.25 * beat));
          mat.color.setStyle(live).lerp(WHITE, beat * 0.85);
        }
      } else if (mesh.userData.highlighted) {
        lit?.glow.color.setStyle(live);
        mat.color.setStyle(live);
        mat.depthTest = true;
        mesh.renderOrder = 0;
        mesh.scale.setScalar(base);
        if (this._drag3dId !== id) mesh.visible = !this._litParts.has(id);
      }
      mesh.userData.highlighted = highlighted;
    }
  }

  private _assignMarker(markerId: string | string[], lightEntity: string): void {
    this._callService("assign_house_marker", {
      marker_id: markerId,
      light_entity: lightEntity || undefined,
    });
  }

  private _removeMarker(markerId: string | string[]): void {
    this._callService("remove_house_marker", { marker_id: markerId });
  }

  private _updateMarker(markerId: string, changes: Partial<MarkerPos> & { size?: number }): void {
    const data: Record<string, unknown> = { marker_id: markerId };
    for (const [key, value] of Object.entries(changes)) {
      // part: null is meaningful (back to a dot); other nulls are skipped.
      if (value !== undefined && (value !== null || key === "part")) data[key] = value;
    }
    this._callService("update_house_marker", data);
  }

  /** Where to draw a marker: mid-drag, just dropped, or as saved. */
  private _markerPos(marker: HouseViewMarker): MarkerPos {
    if (this._dragging?.id === marker.id) return this._dragging;
    return this._movedTo[marker.id] ?? marker;
  }

  /** The part a 3D marker lights up: as just dropped, or as saved. */
  private _markerPart(marker: HouseViewMarker): string | null {
    const moved = this._movedTo[marker.id]?.part;
    return moved !== undefined ? moved : marker.part;
  }

  private _markerSize(marker: HouseViewMarker): number {
    return this._sizePreview[marker.id] ?? marker.size;
  }

  // ── 2D dragging ─────────────────────────────────────────────────
  private _onMarker2dDown(e: PointerEvent, marker: HouseViewMarker): void {
    if (!this._canEdit) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const pos = this._markerPos(marker);
    this._dragging = { id: marker.id, x: pos.x, y: pos.y, z: null };
  }

  private _onMarker2dMove(e: PointerEvent): void {
    if (!this._dragging) return;
    const img = this.renderRoot.querySelector<HTMLImageElement>(".hv-viewer img");
    if (!img) return;
    const rect = img.getBoundingClientRect();
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    this._dragging = {
      ...this._dragging,
      x: clamp((e.clientX - rect.left) / rect.width),
      y: clamp((e.clientY - rect.top) / rect.height),
    };
  }

  private _onMarker2dUp(): void {
    const drag = this._dragging;
    this._dragging = null;
    if (!drag) return;
    const marker = this.model.markers.find((m) => m.id === drag.id);
    if (!marker) return;
    const pos = this._markerPos(marker);
    if (pos.x === drag.x && pos.y === drag.y) {
      this._pickMarker(drag.id);
      return;
    }
    this._movedTo = { ...this._movedTo, [drag.id]: { x: drag.x, y: drag.y, z: null } };
    this._updateMarker(drag.id, { x: drag.x, y: drag.y });
  }

  // ── Lines on a picture ──────────────────────────────────────────
  private _addLine(points: LinePoint[], lightEntity: string | null, size?: number): void {
    this._callService("add_house_marker", {
      mode: "2d",
      x: points[0][0],
      y: points[0][1],
      points,
      size,
      light_entity: lightEntity ?? undefined,
    });
  }

  private _finishLine(): void {
    if (!this._drawing || this._drawing.length < 2) return;
    this._addLine(this._drawing, this._placeLight || null);
    this._drawing = null;
  }

  private _linePoints(marker: HouseViewMarker): LinePoint[] {
    if (this._lineDrag?.id === marker.id) return this._lineDrag.points;
    return this._movedLines[marker.id] ?? marker.points ?? [];
  }

  private _pictureSpot(e: PointerEvent): LinePoint | null {
    const rect = this.renderRoot.querySelector(".hv-viewer img")?.getBoundingClientRect();
    if (!rect) return null;
    return [(e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height];
  }

  private _onLineDown(e: PointerEvent, marker: HouseViewMarker, corner: number | null): void {
    const start = this._pictureSpot(e);
    if (!this._canEdit || this._drawing || !start) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const from = this._linePoints(marker);
    this._lineDrag = { id: marker.id, corner, start, from, points: from };
  }

  private _onLineMove(e: PointerEvent): void {
    const drag = this._lineDrag;
    const at = this._pictureSpot(e);
    if (!drag || !at) return;
    const [dx, dy] = [at[0] - drag.start[0], at[1] - drag.start[1]];
    const rect = this.renderRoot.querySelector(".hv-viewer img")!.getBoundingClientRect();
    // A shaky tap picks the line instead of nudging it.
    if (drag.points === drag.from && Math.hypot(dx * rect.width, dy * rect.height) < DRAG_THRESHOLD_PX) return;
    const points =
      drag.corner === null
        ? shiftLine(drag.from, dx, dy)
        : drag.from.map((p, i): LinePoint =>
            i === drag.corner ? [roundShare(clampShare(p[0] + dx)), roundShare(clampShare(p[1] + dy))] : p,
          );
    this._lineDrag = { ...drag, points };
  }

  private _onLineUp(): void {
    const drag = this._lineDrag;
    this._lineDrag = null;
    if (!drag) return;
    if (samePoints(drag.from, drag.points)) {
      // A click shows the corners, ready to drag; another puts them away.
      if (drag.corner === null && this._pickedId === drag.id) this._pickedId = null;
      else this._pickMarker(drag.id, false);
      return;
    }
    this._pickMarker(drag.id, false);
    this._movedLines = { ...this._movedLines, [drag.id]: drag.points };
    this._callService("update_house_marker", { marker_id: drag.id, points: drag.points });
  }

  private _renderLine(marker: HouseViewMarker) {
    const { color } = liveMarkerColor(this.hass, marker.lightEntity);
    const points = this._linePoints(marker);
    const path = points.map((p) => p.join(",")).join(" ");
    const width = LINE_WIDTH_PCT * this._markerSize(marker);
    const events = {
      move: (e: PointerEvent) => this._onLineMove(e),
      up: () => this._onLineUp(),
      cancel: () => (this._lineDrag = null),
    };
    return html`
      <svg
        class="hv-line ${marker.lightEntity === null ? "unassigned" : ""} ${this._isHighlighted(marker.id)
          ? "highlight"
          : ""} ${this._canEdit && !this._drawing ? "draggable" : ""}"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        style="color:${color};--hv-line-width:max(2px, ${width}cqw)"
      >
        ${svg`<polyline class="hv-line-lit" points=${path}></polyline>
          <polyline
            class="hv-line-grab"
            points=${path}
            @pointerdown=${(e: PointerEvent) => this._onLineDown(e, marker, null)}
            @pointermove=${events.move}
            @pointerup=${events.up}
            @pointercancel=${events.cancel}
          ></polyline>`}
      </svg>
      ${this._canEdit && !this._drawing && this._pickedId === marker.id
        ? points.map(
            (p, i) => html`<div
              class="hv-corner"
              title="Drag to move this corner"
              style="left:${p[0] * 100}%;top:${p[1] * 100}%"
              @pointerdown=${(e: PointerEvent) => this._onLineDown(e, marker, i)}
              @pointermove=${events.move}
              @pointerup=${events.up}
              @pointercancel=${events.cancel}
            ></div>`,
          )
        : nothing}
    `;
  }

  private _renderDrawing() {
    if (!this._drawing?.length) return nothing;
    const { color } = liveMarkerColor(this.hass, this._placeLight || null);
    return html`
      <svg
        class="hv-line"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        style="color:${color};--hv-line-width:max(2px, ${LINE_WIDTH_PCT}cqw)"
      >
        ${svg`<polyline class="hv-line-lit" points=${this._drawing.map((p) => p.join(",")).join(" ")}></polyline>`}
      </svg>
      ${this._drawing.map(
        (p) => html`<div class="hv-corner drawing" style="left:${p[0] * 100}%;top:${p[1] * 100}%"></div>`,
      )}
    `;
  }

  /** The button that starts a line, or what to do while drawing one. */
  private _renderLineTools() {
    if (this._mode !== "2d") return nothing;
    if (!this._drawing) {
      return html`<button class="control-btn hv-draw" @click=${() => (this._drawing = [])}>✏️ Draw a roof line</button>`;
    }
    const count = this._drawing.length;
    return html`<div class="hv-matches">
      <span role="status">
        <b>${count === 0 ? "Click where the roof line starts." : "Click the next corner, or the end of the line."}</b>
        ${count >= MAX_LINE_POINTS
          ? "That's the most corners one line can have."
          : count > 1
            ? "Press Done when the line is finished."
            : nothing}
      </span>
      <button class="control-btn hv-matches-add" ?disabled=${count < 2} @click=${() => this._finishLine()}>Done</button>
      <button class="control-btn" ?disabled=${!count} @click=${() => (this._drawing = this._drawing!.slice(0, -1))}>
        Undo last corner
      </button>
      <button class="control-btn" @click=${() => (this._drawing = null)}>Cancel</button>
    </div>`;
  }

  private _onSizeInput(marker: HouseViewMarker, e: Event): void {
    this._sizePreview = { ...this._sizePreview, [marker.id]: Number((e.target as HTMLInputElement).value) };
    this._syncMarkerMeshes();
  }

  private _onSizeChange(marker: HouseViewMarker, e: Event): void {
    const input = e.target as HTMLInputElement;
    const size = Math.min(4, Math.max(0.25, Number(input.value) || marker.size));
    this._sizePreview = { ...this._sizePreview, [marker.id]: size };
    this._syncMarkerMeshes();
    this._updateMarker(marker.id, { size });
  }

  /** Give every marker in the current mode this marker's size, in one save. */
  private _useSizeForAll(marker: HouseViewMarker): void {
    const size = this._markerSize(marker);
    const preview = { ...this._sizePreview };
    for (const m of this.model.markers) if (m.mode === this._mode) preview[m.id] = size;
    this._sizePreview = preview;
    this._syncMarkerMeshes();
    this._callService("set_house_marker_sizes", { mode: this._mode, size });
  }

  // ── 2D mode ─────────────────────────────────────────────────────
  private _onImageClick(e: MouseEvent): void {
    if (!this._canEdit) return;
    const img = e.currentTarget as HTMLImageElement;
    const rect = img.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return; // clicked the letterboxed area
    if (this._drawing) {
      if (this._drawing.length < MAX_LINE_POINTS) this._drawing = [...this._drawing, [roundShare(x), roundShare(y)]];
      return;
    }
    this._addMarker("2d", x, y, null, { lightEntity: this._placeLight || null });
  }

  private _onImageError(): void {
    const path = this._modePath;
    this._loadError = this._isUpload(path)
      ? `Could not show ${path.split("/").pop()} -- try uploading it again.`
      : `Could not load ${path} -- check the path and that the file is in your HA /www/ folder.`;
  }

  private _onImageLoad(event: Event): void {
    this._loadError = null;
    const img = event.target as HTMLImageElement;
    const small = this.renderRoot.querySelector<HTMLCanvasElement>(".hv-pixels");
    if (!small || !img.naturalWidth) return;
    // The picture again, tiny; the page scales it up into big square pixels.
    small.width = PIXEL_WIDTH;
    small.height = Math.max(1, Math.round((PIXEL_WIDTH * img.naturalHeight) / img.naturalWidth));
    small.getContext("2d")?.drawImage(img, 0, 0, small.width, small.height);
  }

  // ── 3D mode ─────────────────────────────────────────────────────
  private async _ensureThree(): Promise<void> {
    if (this._threeMod) return;
    const [threeMod, gltfMod, controlsMod] = await Promise.all([
      import("three"),
      import("three/addons/loaders/GLTFLoader.js"),
      import("three/addons/controls/OrbitControls.js"),
    ]);
    this._threeMod = threeMod;
    this._GLTFLoaderCtor = gltfMod.GLTFLoader;
    this._OrbitControlsCtor = controlsMod.OrbitControls;
  }

  private async _loadModel(path: string): Promise<void> {
    this._loaded3dPath = path; // set eagerly -- guards against a second updated() re-entering mid-load
    this._loading = true;
    this._loadError = null;
    try {
      await this._ensureThree();
      const host = this._viewer3dHost;
      if (!host || !this.isConnected) return; // gone while it was loading
      this._initScene(host);
      await this._loadGltf(path);
      this._syncMarkerMeshes();
    } catch (e) {
      this._loadError = e instanceof Error ? e.message : "3D engine failed to load.";
      // Deliberately NOT resetting _loaded3dPath here. It's tempting --
      // otherwise clicking Load again with the exact same (now-fixed)
      // path looks like a no-op, since updated()'s reload check only
      // fires on an actual path change. But resetting it on every failure
      // makes updated() re-trigger this same failing load on the very
      // next unrelated reactive update (a hass tick, a marker sync) --
      // confirmed live: a genuinely-broken path fetched in an unbounded
      // loop, not just once. The retry-with-same-path case is instead
      // handled explicitly in _setHouseView() below, which is the single
      // chokepoint both the Load button and the mode toggle already funnel
      // through -- so a retry only ever happens in response to a real
      // user action, never automatically.
    } finally {
      this._loading = false;
    }
  }

  private _initScene(host: HTMLDivElement): void {
    this._disposeScene();
    const THREE = this._threeMod!;
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;

    const scene = new THREE.Scene();
    // The other looks float over the card's own background.
    if (!this.look) scene.background = new THREE.Color(0x0d1624);
    const camera = new THREE.PerspectiveCamera(this._viewAngle(w / h), w / h, 0.1, 2000);
    camera.position.set(5, 5, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: this.look !== "pixel", alpha: this.look !== "" });
    // Explicit, not just relying on the current default -- three.js's
    // color-managed output defaults to sRGB as of the version this
    // targets, but v1's r128-era code predates that default entirely and
    // getting this wrong silently washes out marker/scene colors, not a
    // loud failure -- worth pinning explicitly rather than trusting an
    // upstream default to stay put.
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    if (this.look === "pixel") renderer.setPixelRatio(PIXEL_WIDTH / w);
    renderer.setSize(w, h);
    host.replaceChildren(renderer.domElement);

    const sky = new THREE.AmbientLight();
    const sun = new THREE.DirectionalLight();
    sun.position.set(5, 10, 7);
    scene.add(sky, sun);
    this._lamps = { sky, sun };
    this._daylight = -1;
    this._updateDaylight();

    // Registered before OrbitControls' own listener, so pressing on a
    // marker can switch orbiting off before the controls see the press.
    renderer.domElement.addEventListener("pointerdown", (e) => {
      this._pointerDownPos = { x: e.clientX, y: e.clientY };
      this._onCanvasPointerDown(e);
    });
    renderer.domElement.addEventListener("pointermove", (e) => this._onCanvasPointerMove(e));

    const controls = new this._OrbitControlsCtor!(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.addEventListener("end", () => {
      this._handPlaced = true;
      this._saveCamera();
    });

    renderer.domElement.addEventListener("pointerup", (e) => {
      const down = this._pointerDownPos;
      this._pointerDownPos = null;
      if (this._drag3dId !== null) {
        this._endDrag3d();
        return;
      }
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < DRAG_THRESHOLD_PX) {
        this._onCanvasClick(e);
      }
    });

    renderer.domElement.addEventListener("dblclick", () => {
      if (!this.display || this.still) return;
      this._fitHouse();
      this._saveCamera();
    });

    this._scene = scene;
    this._camera = camera;
    this._renderer = renderer;
    this._controls = controls;
    this._raycaster = new THREE.Raycaster();
    this._markerMeshes.clear();

    this._resizeObserver = new ResizeObserver(() => this._onResize());
    this._resizeObserver.observe(host);

    this._animate();
  }

  private _animate = (time = 0): void => {
    this._animId = requestAnimationFrame(this._animate);
    // 30 pictures a second is plenty for a slow sway, and easier on a tablet.
    const swaying = this.sway || this._sway !== 0;
    if (swaying && time - this._lastDraw < 32) return;
    if (swaying) this._swayHouse(time);
    const moved = this._controls?.update() ?? false;
    // A dashboard can stay open all day on a wall tablet, so there it only
    // draws when something changed, plus once a second as a safety net.
    if (this.display && !moved && !this._needsDraw && time - this._lastDraw < 1000) return;
    this._needsDraw = false;
    this._lastDraw = time;
    this._applyHighlight3d(time);
    if (this._renderer && this._scene && this._camera) {
      this._renderer.render(this._scene, this._camera);
    }
  };

  /** Turns the view gently from side to side. Not a full spin: the front of
   * the house is where the lights are. */
  private _swayHouse(time: number): void {
    const step = Math.min(time - this._lastDraw, 100);
    const resting = this.calm || this.still || this._pointerDownPos !== null;
    if (!this._camera || !this._controls || !this._model3d) return;
    if (!this.sway) {
      // Switched off partway through a turn: back to where it was left.
      this._turnCamera(-this._sway);
      this._sway = 0;
      this._swayClock = 0;
      this._needsDraw = true;
      return;
    }
    if (resting) return;
    this._swayClock += step;
    const next = Math.sin((this._swayClock / HOLOGRAM_SWAY_MS) * 2 * Math.PI) * HOLOGRAM_SWAY_ANGLE;
    this._turnCamera(next - this._sway);
    this._sway = next;
    this._needsDraw = true;
  }

  private _turnCamera(angle: number): void {
    const { target } = this._controls!;
    const at = this._camera!.position;
    const x = at.x - target.x;
    const z = at.z - target.z;
    at.x = target.x + x * Math.cos(angle) + z * Math.sin(angle);
    at.z = target.z - x * Math.sin(angle) + z * Math.cos(angle);
  }

  /** Swaps every part for see-through blue with bright edges. Done before
   * the markers light their parts, so those still show real colors. */
  private _makeHologram(model: THREE.Object3D): void {
    const THREE = this._threeMod!;
    const glow = new THREE.Color(/^#[0-9a-f]{6}$/i.test(this.tint) ? this.tint : "#7fe9ff");
    const paper = /^#[0-9a-f]{6}$/i.test(this.paper) ? new THREE.Color(this.paper) : null;
    const fill = new THREE.MeshBasicMaterial({
      color: paper ?? glow.clone().multiplyScalar(0.08),
      transparent: true,
      opacity: paper ? 0.94 : 0.55,
      polygonOffset: true, // keeps the edges in front of the walls
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const meshes = this._meshesOf(model);
    for (const mesh of meshes) {
      for (const old of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) old.dispose();
      mesh.material = fill;
    }
    this._outline(model, meshes, glow, 0.55, 0.07);
  }

  /** Drawn like a cartoon: three flat shades of each color, and ink lines.
   * With `paper` it's all in grays, so only the lights have color. */
  private _makeToon(model: THREE.Object3D): void {
    const THREE = this._threeMod!;
    const shades = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.RedFormat);
    shades.minFilter = shades.magFilter = THREE.NearestFilter;
    shades.needsUpdate = true;
    const meshes = this._meshesOf(model);
    const drawn = new Map<THREE.Material, THREE.Material>();
    const draw = (old: THREE.Material): THREE.Material => {
      let next = drawn.get(old);
      if (next) return next;
      const from = old as THREE.MeshStandardMaterial;
      const color = from.color?.clone() ?? new THREE.Color("#cccccc");
      const cutout = old.alphaTest > 0 || old.transparent; // leaves need their shape
      const map = from.map && !cutout ? this._drawnTexture(from.map) : (from.map ?? null);
      if (this.paper) {
        const gray = Math.sqrt(0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b);
        color.setScalar(Math.min(1, 0.12 + gray));
      } else {
        const hsl = { h: 0, s: 0, l: 0 };
        color.getHSL(hsl);
        color.setHSL(hsl.h, Math.min(1, hsl.s * 1.35), Math.min(0.92, hsl.l * 0.85 + 0.12));
      }
      next = new THREE.MeshToonMaterial({
        color,
        gradientMap: shades,
        map,
        vertexColors: old.vertexColors,
        emissive: this.paper ? new THREE.Color(0) : (from.emissive ?? new THREE.Color(0)),
        emissiveMap: this.paper ? null : (from.emissiveMap ?? null),
        emissiveIntensity: from.emissiveIntensity ?? 1,
        transparent: old.transparent,
        opacity: old.opacity,
        alphaTest: old.alphaTest,
        side: old.side,
        polygonOffset: true, // keeps the ink in front of the walls
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });
      drawn.set(old, next);
      return next;
    };
    for (const mesh of meshes) mesh.material = Array.isArray(mesh.material) ? mesh.material.map(draw) : draw(mesh.material);
    for (const old of drawn.keys()) old.dispose();
    const ink = new THREE.Color(/^#[0-9a-f]{6}$/i.test(this.tint) ? this.tint : "#222222");
    this._outline(model, meshes, ink, 0.85, 0.12);
  }

  /** The same picture as if painted: small details like shingles gone, only
   * a few shades, and stronger color (or grays, with `paper`). */
  private _drawnTexture(map: THREE.Texture): THREE.Texture {
    const THREE = this._threeMod!;
    const image = map.image as (CanvasImageSource & { width: number; height: number }) | null;
    if (!image?.width) return map;
    try {
      const canvas = document.createElement("canvas");
      const shrink = Math.min(1, TOON_TEXTURE_SIZE / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * shrink));
      canvas.height = Math.max(1, Math.round(image.height * shrink));
      const paint = canvas.getContext("2d", { willReadFrequently: true })!;
      paint.imageSmoothingQuality = "high";
      paint.drawImage(image, 0, 0, canvas.width, canvas.height);
      const pixels = paint.getImageData(0, 0, canvas.width, canvas.height);
      const { data } = pixels;
      for (let k = 0; k < data.length; k += 4) {
        const light = (0.3 * data[k] + 0.59 * data[k + 1] + 0.11 * data[k + 2]) / 255;
        const step = (Math.round(Math.sqrt(light) * TOON_SHADES) + 0.35) / (TOON_SHADES + 0.35);
        const shade = this.paper ? 0.3 + step * 0.7 : step * step * 0.88 + 0.12;
        for (let c = 0; c < 3; c++) {
          const tone = this.paper ? 0 : (data[k + c] / 255 - light) * 1.6;
          data[k + c] = 255 * Math.min(1, Math.max(0, shade + tone));
        }
      }
      paint.putImageData(pixels, 0, 0);
      const drawn = new THREE.CanvasTexture(canvas);
      drawn.colorSpace = map.colorSpace;
      drawn.flipY = map.flipY;
      drawn.channel = map.channel;
      drawn.wrapS = map.wrapS;
      drawn.wrapT = map.wrapT;
      drawn.repeat.copy(map.repeat);
      drawn.offset.copy(map.offset);
      drawn.center.copy(map.center);
      drawn.rotation = map.rotation;
      return drawn;
    } catch {
      return map; // a kind of texture that can't be read: as it is
    }
  }

  private _meshesOf(model: THREE.Object3D): THREE.Mesh[] {
    const meshes: THREE.Mesh[] = [];
    model.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) meshes.push(mesh);
    });
    return meshes;
  }

  /** A line along every edge; fainter on parts with a great many, like
   * bushes. */
  private _outline(model: THREE.Object3D, meshes: THREE.Mesh[], color: THREE.Color, strong: number, weak: number): void {
    const THREE = this._threeMod!;
    const line = new THREE.LineBasicMaterial({ color, transparent: true, opacity: strong });
    const faint = new THREE.LineBasicMaterial({ color, transparent: true, opacity: weak });
    model.updateMatrixWorld(true);
    const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    const modelSize = Math.max(size.x, size.y, size.z);
    let budget = HOLOGRAM_MAX_POINTS;
    for (const mesh of meshes) {
      // Finding edges is slow on a very detailed model: past the budget, a
      // part is only filled in.
      const points = mesh.geometry.index?.count ?? mesh.geometry.attributes.position?.count ?? 0;
      if (!points || points > budget || (mesh as THREE.SkinnedMesh).isSkinnedMesh || (mesh as THREE.InstancedMesh).isInstancedMesh) {
        continue;
      }
      budget -= points;
      const outline = new THREE.EdgesGeometry(mesh.geometry, 25);
      const busy =
        outline.attributes.position.count / 2 > HOLOGRAM_BUSY_EDGES &&
        this._typicalEdge(outline, mesh) < HOLOGRAM_TINY_EDGE * modelSize;
      const edges = new THREE.LineSegments(outline, busy ? faint : line);
      edges.userData.hologramEdges = true;
      mesh.add(edges);
    }
  }

  /** Average edge length in the model's own units, from a sample. */
  private _typicalEdge(outline: THREE.BufferGeometry, mesh: THREE.Mesh): number {
    const THREE = this._threeMod!;
    const points = outline.attributes.position;
    const edges = points.count / 2;
    const step = Math.max(1, Math.floor(edges / 400));
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    let total = 0;
    let seen = 0;
    for (let i = 0; i < edges; i += step, seen++) {
      a.fromBufferAttribute(points, i * 2).applyMatrix4(mesh.matrixWorld);
      b.fromBufferAttribute(points, i * 2 + 1).applyMatrix4(mesh.matrixWorld);
      total += a.distanceTo(b);
    }
    return seen ? total / seen : 0;
  }

  /** The corners of the building itself: what stands on the ground and is
   * made mostly of big flat surfaces, like walls and roofs. Not the lawn, and
   * not trees, which would leave the house tiny in the middle. */
  private _findHouse(model: THREE.Object3D): THREE.Vector3[] {
    const THREE = this._threeMod!;
    const all = new THREE.Box3().setFromObject(model);
    const size = all.getSize(new THREE.Vector3());
    const bigEnough = size.x * size.z * 0.0005;
    const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const triangle = new THREE.Triangle(a, b, c);
    const normal = new THREE.Vector3();
    model.updateWorldMatrix(true, true);
    const eachTriangle = (use: (part: THREE.Object3D) => void) =>
      model.traverse((part) => {
        if (!(part as THREE.Mesh).isMesh) return;
        const { index, attributes } = (part as THREE.Mesh).geometry;
        const points = attributes.position;
        if (!points) return;
        const count = index ? index.count : points.count;
        for (let k = 0; k + 2 < count; k += 3) {
          [a, b, c].forEach((corner, n) =>
            part.localToWorld(corner.fromBufferAttribute(points, index ? index.getX(k + n) : k + n)),
          );
          use(part);
        }
      });

    // The ground is the height with the most level surface facing up, in the
    // lower half. Models can have things hidden far below it.
    const levels = new Array<number>(64).fill(0);
    eachTriangle(() => {
      triangle.getNormal(normal);
      if (normal.y < 0.95) return;
      const level = Math.floor((((a.y + b.y + c.y) / 3 - all.min.y) / (size.y || 1)) * 63.99);
      if (level < 40) levels[Math.max(0, level)] += triangle.getArea();
    });
    const widest = levels.indexOf(Math.max(...levels));
    const hasGround = levels[widest] > size.x * size.z * 0.1;
    const ground = hasGround ? all.min.y + (size.y * (widest + 1.5)) / 64 : all.min.y;

    const standing = new THREE.Box3();
    const parts = new Map<THREE.Object3D, { walls: THREE.Vector3[]; big: number; total: number }>();
    eachTriangle((part) => {
      if (Math.max(a.y, b.y, c.y) <= ground) return;
      for (const corner of [a, b, c]) standing.expandByPoint(corner);
      const seen = parts.get(part) ?? { walls: [], big: 0, total: 0 };
      parts.set(part, seen);
      const area = triangle.getArea();
      seen.total += area;
      if (area < bigEnough) return;
      seen.big += area;
      seen.walls.push(a.clone(), b.clone(), c.clone());
    });
    const walls = [...parts.values()].flatMap((seen) => (seen.big > seen.total / 2 ? seen.walls : []));
    const cornersOf = (box: THREE.Box3) =>
      [0, 1, 2, 3, 4, 5, 6, 7].map(
        (k) =>
          new THREE.Vector3(
            k & 1 ? box.max.x : box.min.x,
            k & 2 ? box.max.y : box.min.y,
            k & 4 ? box.max.z : box.min.z,
          ),
      );
    // A scan of a real house is all small pieces: frame everything standing.
    const found = new THREE.Box3().setFromPoints(walls).getSize(new THREE.Vector3());
    if (walls.length && Math.max(found.x, found.z) > Math.max(size.x, size.z) * 0.2) return walls;
    return cornersOf(standing.isEmpty() ? all : standing);
  }

  /** The whole house in view, as large as it fits, from the direction it's
   * already seen from. On a dashboard it opens like this, and a double-click
   * or double-tap brings it back. */
  private _fitHouse(): void {
    const THREE = this._threeMod;
    const camera = this._camera;
    const controls = this._controls;
    if (!THREE || !camera || !controls || !this._model3d) return;
    this._houseCorners ??= this._findHouse(this._model3d);
    const center = new THREE.Box3().setFromPoints(this._houseCorners).getCenter(new THREE.Vector3());
    this._turnCamera(-this._sway);
    this._sway = 0;
    this._swayClock = 0;
    const away = camera.position.clone().sub(controls.target).normalize();
    away.y = Math.min(0.5, Math.max(0.03, away.y)); // not from below or straight above
    if (Math.hypot(away.x, away.z) < 0.1) away.z = 1;
    away.normalize();
    const right = new THREE.Vector3(0, 1, 0).cross(away).normalize();
    const up = away.clone().cross(right);
    const tanV = Math.tan((camera.fov * Math.PI) / 360);
    const tanH = tanV * camera.aspect;
    // Twice: the first pass finds how far, the second centers what's seen.
    let distance = 0;
    const offset = new THREE.Vector3();
    for (let pass = 0; pass < 3; pass++) {
      distance = 0;
      for (const corner of this._houseCorners) {
        offset.copy(corner).sub(center);
        const reach = Math.max(Math.abs(offset.dot(right)) / tanH, Math.abs(offset.dot(up)) / tanV);
        distance = Math.max(distance, offset.dot(away) + reach);
      }
      if (!(distance > 0)) return;
      let [left, rightmost, low, high] = [Infinity, -Infinity, Infinity, -Infinity];
      for (const corner of this._houseCorners) {
        offset.copy(corner).sub(center);
        const depth = Math.max(distance - offset.dot(away), distance * 0.05);
        left = Math.min(left, offset.dot(right) / depth);
        rightmost = Math.max(rightmost, offset.dot(right) / depth);
        low = Math.min(low, offset.dot(up) / depth);
        high = Math.max(high, offset.dot(up) / depth);
      }
      if (pass < 2) {
        center.addScaledVector(right, ((left + rightmost) / 2) * distance);
        center.addScaledVector(up, ((low + high) / 2) * distance);
      }
    }
    controls.target.copy(center);
    camera.position.copy(center).addScaledVector(away, distance * 1.05);
    this._handPlaced = false;
    controls.update();
    this._needsDraw = true;
  }

  /** Camera angles are picked in a 16:9 view. In a taller one, look wider so
   * the sides of the house aren't cut off. */
  private _viewAngle(aspect: number): number {
    // _fitHouse() picks the distance itself: from further away, a porch roof
    // doesn't hide the lights under it.
    if (this.fill) return 28;
    const half = Math.tan((25 * Math.PI) / 180);
    return aspect >= 16 / 9 ? 50 : (2 * Math.atan((half * 16) / 9 / aspect) * 180) / Math.PI;
  }

  private _onResize(): void {
    const host = this._viewer3dHost;
    if (!host || !this._renderer || !this._camera) return;
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    this._camera.aspect = w / h;
    this._camera.fov = this._viewAngle(w / h);
    this._camera.zoom = this.fill ? this.zoom / 100 : 1;
    this._camera.updateProjectionMatrix();
    if (this.fill && !this._handPlaced) this._fitHouse();
    if (this.look === "pixel") this._renderer.setPixelRatio(PIXEL_WIDTH / w);
    this._renderer.setSize(w, h);
    this._needsDraw = true; // resizing clears the canvas
  }

  private async _loadGltf(path: string): Promise<void> {
    const url = await this._sourceUrl(path);
    return new Promise((resolve, reject) => {
      const loader = new this._GLTFLoaderCtor!(
        modelLoadingManager(this._threeMod!, () => {
          this._loadError =
            "This model asked for a file from another address. ChromaCal blocked it for your privacy, so part of the model may look plain or be missing.";
        }),
      );
      loader.load(
        url,
        (gltf) => {
          const THREE = this._threeMod!;
          if (this._model3d) this._scene?.remove(this._model3d);
          this._model3d = gltf.scene;
          this._houseCorners = null;
          this._handPlaced = false;
          this._sway = 0;
          this._swayClock = 0;
          if (this.look === "hologram") this._makeHologram(this._model3d);
          if (this.look === "toon") this._makeToon(this._model3d);
          this._scene?.add(this._model3d);
          this._houseCorners = this._findHouse(this._model3d);
          const house = new THREE.Box3().setFromPoints(this._houseCorners).getSize(new THREE.Vector3());
          this._glow = new HouseGlow(THREE, this._scene!, Math.max(house.x, house.y, house.z), this.paper !== "");
          this._glow.light(this._meshesOf(this._model3d), this.look !== "hologram" && this.look !== "toon");
          this._glow.day = this._daylight;

          const box = new THREE.Box3().setFromObject(this._model3d);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z, 1);
          this._modelScale = maxDim;
          if (this._camera) {
            this._camera.position.set(center.x + maxDim, center.y + maxDim * 0.8, center.z + maxDim);
            this._camera.far = maxDim * 20;
            this._camera.updateProjectionMatrix();
          }
          if (this._controls) {
            this._controls.target.copy(center);
            this._controls.update();
          }
          this._restoreCamera(path);
          if (this.fill) this._onResize();
          resolve();
        },
        undefined,
        (err) => reject(err instanceof Error ? err : new Error("Could not load the 3D model.")),
      );
    });
  }

  /** House View setup (path, markers) is admin-only on the backend; other
   * users get a read-only view. Missing user info defaults to showing the
   * controls, since the backend enforces the rule either way. */
  private get _canEdit(): boolean {
    return !this.display && (this.hass?.user?.is_admin ?? true);
  }

  /** Casts a ray from the pointer into the scene. */
  private _rayFrom(e: { clientX: number; clientY: number }): boolean {
    if (!this._renderer || !this._raycaster || !this._camera || !this._threeMod) return false;
    const rect = this._renderer.domElement.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this._raycaster.setFromCamera(new this._threeMod.Vector2(x, y), this._camera);
    return true;
  }

  // ── Model parts that light up ────────────────────────────────
  // A marker placed on a small part of the model (a lantern's glass, a
  // lamp shade) remembers that part and paints it with the light's live
  // color, so the fixture itself glows and is seen from every side. Big
  // parts (a wall, or a model exported as one piece) keep a dot instead.

  /** The part's address in the model: child indexes from the model root. */
  private _partPath(obj: THREE.Object3D): string | null {
    const steps: number[] = [];
    let node: THREE.Object3D | null = obj;
    while (node && node !== this._model3d) {
      const parent: THREE.Object3D | null = node.parent;
      if (!parent) return null;
      steps.unshift(parent.children.indexOf(node));
      node = parent;
    }
    return node === this._model3d && steps.length ? steps.join("/") : null;
  }

  private _partAt(path: string | null): THREE.Mesh | null {
    if (!path || !this._model3d) return null;
    let node: THREE.Object3D | undefined = this._model3d;
    for (const step of path.split("/")) node = node?.children[Number(step)];
    return (node as THREE.Mesh | undefined)?.isMesh ? (node as THREE.Mesh) : null;
  }

  /** The part's path if it is small enough to light up, else null. */
  private _litPartPath(obj: THREE.Object3D): string | null {
    if (!this._threeMod || !(obj as THREE.Mesh).isMesh) return null;
    const size = new this._threeMod.Box3().setFromObject(obj).getSize(new this._threeMod.Vector3());
    const biggest = Math.max(size.x, size.y, size.z);
    return biggest <= this._modelScale * LIT_PART_MAX_SHARE ? this._partPath(obj) : null;
  }

  /** Which marker a pointer is on: its dot, or the part it lights up. */
  private _markerUnderPointer(): string | null {
    const targets: THREE.Object3D[] = [...this._markerMeshes.values()].filter((m) => m.visible);
    for (const lit of this._litParts.values()) targets.push(lit.mesh);
    const hit = this._raycaster!.intersectObjects(targets, false)[0];
    if (!hit) return null;
    const dotId = hit.object.userData.markerId as string | undefined;
    if (dotId) return dotId;
    for (const [id, lit] of this._litParts) if (lit.mesh === hit.object) return id;
    return null;
  }

  /** The part's own size and triangle count: equal for copies of the same
   * fixture, wherever they are and whichever way they're turned. */
  private _partShape(mesh: THREE.Mesh): { sides: number[]; points: number } {
    const THREE = this._threeMod!;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const size = mesh.geometry.boundingBox!.getSize(new THREE.Vector3());
    size.multiply(mesh.getWorldScale(new THREE.Vector3()));
    const { index, attributes } = mesh.geometry;
    return {
      sides: [size.x, size.y, size.z].map(Math.abs).sort((a, b) => a - b),
      points: index?.count ?? attributes.position.count,
    };
  }

  /** Parts that look like this one and have no marker yet: the other strips
   * of a roofline, the other path lights. */
  private _findMatches(path: string): PartSpot[] {
    const THREE = this._threeMod;
    const clicked = this._partAt(path);
    if (!THREE || !clicked || !this._model3d) return [];
    const want = this._partShape(clicked);
    const slack = want.sides[2] * MATCH_TOLERANCE;
    const markers = this.model.markers.filter((m) => m.mode === "3d");
    const taken = new Set([path, ...markers.map((m) => this._markerPart(m))]);
    const found: PartSpot[] = [];
    this._model3d.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.visible) return;
      const shape = this._partShape(mesh);
      if (shape.points !== want.points) return;
      if (shape.sides.some((side, i) => Math.abs(side - want.sides[i]) > slack)) return;
      const part = this._litPartPath(mesh);
      if (!part || taken.has(part)) return;
      const { x, y, z } = new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3());
      found.push({ x, y, z, part });
    });
    // The clicked part's own marker needs a place too.
    return found.slice(0, Math.max(0, MAX_MARKERS_PER_FILE - markers.length - 1));
  }

  /** Offers the matching parts and outlines them in the view, so it's clear
   * which ones "Add all" means. */
  private _offerMatches(matches: PartSpot[], clicked: string | null): void {
    this._clearMatches();
    const THREE = this._threeMod;
    if (!THREE || !this._scene || !matches.length) return;
    this._matches = matches;
    this._matchClicked = clicked;
    this._matchRow = this._straightRow(matches, clicked);
    for (const { part } of matches) {
      const mesh = this._partAt(part);
      if (!mesh) continue;
      const box = new THREE.Box3().setFromObject(mesh).expandByScalar(this._modelScale * 0.002);
      const outline = new THREE.Box3Helper(box, new THREE.Color(0x03a9f4));
      this._scene.add(outline);
      this._matchOutlines.push(outline);
    }
  }

  /** The longest straight line of matches through the clicked part. */
  private _straightRow(matches: PartSpot[], clicked: string | null): PartSpot[] {
    const THREE = this._threeMod;
    const mesh = this._partAt(clicked);
    if (!THREE || !mesh) return [];
    const from = new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3());
    const steps = matches.map((m) => new THREE.Vector3(m.x, m.y, m.z).sub(from));
    const slack = this._modelScale * ROW_TOLERANCE;
    let row: PartSpot[] = [];
    for (const step of steps) {
      const along = step.clone().normalize();
      const line = matches.filter((_, i) => steps[i].clone().cross(along).length() <= slack);
      if (line.length > row.length) row = line;
    }
    // Any two parts are in line with each other, so a row takes three.
    return row.length >= 2 && row.length < matches.length ? row : [];
  }

  /** While pointing at "Just this row", outline only that row. */
  private _outlineRowOnly(rowOnly: boolean): void {
    const row = new Set(this._matchRow);
    this._matches.forEach((m, i) => {
      const outline = this._matchOutlines[i];
      if (outline) outline.visible = !rowOnly || row.has(m);
    });
  }

  /** The light for the row about to be added -- and for the part that was
   * just clicked, which already has its marker. */
  private _onMatchLight(e: Event): void {
    this._onPlaceLight(e);
    const marker = this.model.markers.find((m) => m.mode === "3d" && m.part === this._matchClicked);
    if (marker) this._assignMarker(marker.id, this._placeChoice ?? "");
  }

  private _clearMatches(): void {
    for (const outline of this._matchOutlines) {
      outline.removeFromParent();
      outline.dispose();
    }
    this._matchOutlines = [];
    this._matchRow = [];
    this._matchClicked = null;
    if (this._matches.length) this._matches = [];
  }

  private _addMatches(parts: PartSpot[]): void {
    // Skip any that got a marker on another screen in the meantime.
    const taken = new Set(this.model.markers.map((m) => m.part));
    const [first, ...rest] = parts.filter((m) => !taken.has(m.part));
    this._clearMatches();
    if (!first) return;
    this._callService("add_house_marker", {
      mode: "3d",
      ...first,
      light_entity: this._placeLight || undefined,
      also_at: rest,
    });
  }

  private _onCanvasPointerDown(e: PointerEvent): void {
    if (!this._canEdit || !this._rayFrom(e)) return;
    const id = this._markerUnderPointer();
    if (!id) return;
    this._drag3dId = id;
    this._dragPart = undefined;
    if (this._controls) this._controls.enabled = false;
    this._renderer!.domElement.setPointerCapture(e.pointerId);
  }

  private _onCanvasPointerMove(e: PointerEvent): void {
    if (this._drag3dId === null || !this._model3d || !this._rayFrom(e)) return;
    const hit = this._raycaster!.intersectObject(this._model3d, true)[0];
    const mesh = this._markerMeshes.get(this._drag3dId);
    if (!hit || !mesh) return;
    mesh.position.copy(hit.point);
    mesh.visible = true; // show the dot while it's being moved
    this._dragPart = this._litPartPath(hit.object);
  }

  private _endDrag3d(): void {
    const id = this._drag3dId;
    const part = this._dragPart;
    this._drag3dId = null;
    this._dragPart = undefined;
    if (this._controls) this._controls.enabled = true;
    const mesh = id !== null ? this._markerMeshes.get(id) : undefined;
    const marker = this.model.markers.find((m) => m.id === id);
    if (!id || !mesh || !marker || part === undefined) {
      this._syncMarkerMeshes(); // a press without a move: put the dot back as it was
      if (id) this._pickMarker(id);
      return;
    }
    const { x, y, z } = mesh.position;
    this._movedTo = { ...this._movedTo, [id]: { x, y, z, part } };
    this._updateMarker(id, { x, y, z, part });
  }

  /** A fixture just beside the click. A roof strip or path light can be a
   * few pixels wide, too thin to hit exactly, above all with a finger. */
  private _nearMiss(e: PointerEvent): { hit: THREE.Intersection; part: string } | null {
    for (const reach of e.pointerType === "touch" ? [5, 10, 16] : [4, 8]) {
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const spot = { clientX: e.clientX + reach * Math.cos(angle), clientY: e.clientY + reach * Math.sin(angle) };
        if (!this._rayFrom(spot)) return null;
        const hit = this._raycaster!.intersectObject(this._model3d!, true)[0];
        const part = hit && this._litPartPath(hit.object);
        // Not one that already has a marker: that would light it twice.
        if (part && !this.model.markers.some((m) => m.mode === "3d" && this._markerPart(m) === part)) {
          return { hit, part };
        }
      }
    }
    return null;
  }

  private _onCanvasClick(e: PointerEvent): void {
    if (!this._canEdit || !this._model3d || !this._rayFrom(e)) return;
    let hit = this._raycaster!.intersectObject(this._model3d, true)[0];
    if (!hit) return;
    let part = this._litPartPath(hit.object);
    if (!part) {
      const near = this._nearMiss(e);
      if (near) ({ hit, part } = near);
    }
    const p = hit.point;
    this._addMarker("3d", p.x, p.y, p.z, { part, lightEntity: this._placeLight || null });
    this._offerMatches(part ? this._findMatches(part) : [], part);
  }

  /** Reconciles marker meshes against `this.model.markers` -- called
   * after a (re)load and whenever the marker list itself changes (add/
   * remove/assign all come back through `model` via hass's own reactive
   * update, not a direct mutation here). */
  private _syncMarkerMeshes(): void {
    const THREE = this._threeMod;
    if (!THREE || !this._scene) return;
    const markers3d = (this.model?.markers ?? []).filter((m) => m.mode === "3d");
    const liveIds = new Set(markers3d.map((m) => m.id));

    for (const [id, mesh] of this._markerMeshes) {
      if (!liveIds.has(id)) {
        this._scene.remove(mesh);
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
        this._markerMeshes.delete(id);
      }
    }

    // Which part each marker lights up now; un-light parts no longer used.
    const wanted = new Map<string, THREE.Mesh>();
    for (const marker of markers3d) {
      const part = this._partAt(this._markerPart(marker));
      if (part) wanted.set(marker.id, part);
    }
    for (const [id, lit] of this._litParts) {
      if (wanted.get(id) !== lit.mesh) {
        lit.mesh.material = lit.original;
        this._showEdges(lit.mesh, true);
        lit.glow.dispose();
        this._litParts.delete(id);
      }
    }
    for (const [id, part] of wanted) {
      if (this._litParts.has(id)) continue;
      const glow = new THREE.MeshBasicMaterial({ color: 0x888888, toneMapped: false });
      this._litParts.set(id, { mesh: part, original: part.material, glow });
      part.material = glow;
      this._showEdges(part, false); // the light's own color, nothing on top
    }

    for (const marker of markers3d) {
      let mesh = this._markerMeshes.get(marker.id);
      if (!mesh) {
        const geo = new THREE.SphereGeometry(1, 16, 16); // scaled per marker below
        // Unlit and not tone-mapped, so the dot is exactly the light's
        // colour, the same as the 2D dot. A lit material with emissive on
        // top added the scene lighting and pushed warm white to yellow.
        const mat = new THREE.MeshBasicMaterial({ color: 0x888888, toneMapped: false });
        mesh = new THREE.Mesh(geo, mat);
        mesh.userData.markerId = marker.id;
        this._scene.add(mesh);
        this._markerMeshes.set(marker.id, mesh);
      }
      if (this._drag3dId !== marker.id) {
        const pos = this._markerPos(marker);
        mesh.position.set(pos.x, pos.y, pos.z ?? 0);
        mesh.visible = !wanted.has(marker.id); // the lit part shows the color instead
      }
      mesh.userData.baseScale = this._modelScale * MARKER_3D_RADIUS_SHARE * this._markerSize(marker);
      if (!mesh.userData.highlighted) mesh.scale.setScalar(mesh.userData.baseScale);
    }
    this._updateLiveMarkerColors3d();
  }

  private _showEdges(part: THREE.Mesh, show: boolean): void {
    for (const child of part.children) if (child.userData.hologramEdges) child.visible = show;
  }

  private _updateLiveMarkerColors3d(): void {
    const THREE = this._threeMod;
    if (!THREE || !this.hass) return;
    this._needsDraw = true;
    for (const marker of this.model?.markers ?? []) {
      if (marker.mode !== "3d") continue;
      const { color } = liveMarkerColor(this.hass, marker.lightEntity);
      const mesh = this._markerMeshes.get(marker.id);
      if (mesh) {
        mesh.userData.liveColor = color;
        if (!mesh.userData.highlighted) (mesh.material as THREE.MeshBasicMaterial).color.setStyle(color);
      }
      if (!mesh?.userData.highlighted) this._litParts.get(marker.id)?.glow.color.setStyle(color);
    }
    this._updateGlow();
  }

  /** Sunlit by day, moonlit at night, following Home Assistant's sun. */
  private _updateDaylight(): void {
    const THREE = this._threeMod;
    const day = daylight(this.hass);
    if (!THREE || !this._lamps || day === this._daylight) return;
    this._daylight = day;
    if (this._glow) this._glow.day = day;
    const { sky, sun } = this._lamps;
    for (const [lamp, like] of [[sky, SKY_LIGHT], [sun, SUN_LIGHT]] as const) {
      if (this.paper) {
        lamp.intensity = 1.7; // a drawing on paper looks the same all day
        continue;
      }
      const [night, noon] = like[this.look === "toon" ? "toon" : "plain"];
      lamp.intensity = night + (noon - night) * day;
      lamp.color.set(like.night).lerp(new THREE.Color(like.day), day);
    }
    this._needsDraw = true;
  }

  /** Light from each marker onto the house around it, in the light's own
   * color and brightness. */
  private _updateGlow(): void {
    const THREE = this._threeMod;
    if (!THREE || !this._glow || !this.hass) return;
    const sources = (this.model?.markers ?? []).flatMap((marker) => {
      if (marker.mode !== "3d") return [];
      const { color, isOn, bright } = liveMarkerColor(this.hass, marker.lightEntity);
      if (!isOn) return [];
      const lit = this._litParts.get(marker.id);
      const dot = this._markerMeshes.get(marker.id);
      if (!lit && !dot) return [];
      const line = lit ? (lit.line ??= fixtureLine(THREE, lit.mesh)) : { from: dot!.position, to: dot!.position };
      return [{ ...line, color: new THREE.Color().setStyle(color), strength: bright }];
    });
    const seen = this.paper ? 1 : 1 - GLOW_LOST_BY_DAY * Math.max(0, this._daylight);
    this._glow.show(sources, (this.glow / 100) * seen);
    this._needsDraw = true;
  }

  // ── Camera memory ───────────────────────────────────────────────
  // The panel is rebuilt each time the user leaves the ChromaCal page and
  // comes back, which used to reset the camera to its default angle. The
  // last angle is kept per model path in this browser, so a view aimed at
  // the back of the house stays there.

  private _cameraKey(path: string): string {
    return `${CAMERA_STORAGE_PREFIX}${path}`;
  }

  private _saveCamera(): void {
    if (!this._camera || !this._controls || !this._loaded3dPath) return;
    // Saved without the hologram's sway, or the angle would creep.
    this._turnCamera(-this._sway);
    const position = this._camera.position.clone();
    if (this.fill) {
      // As far as House View's own, wider lens needs to be for the same size.
      const closer = Math.tan((14 * Math.PI) / 180) / Math.tan((25 * Math.PI) / 180) / this._camera.zoom;
      position.sub(this._controls.target).multiplyScalar(closer).add(this._controls.target);
    }
    const view: SavedCamera = {
      position: position.toArray(),
      target: this._controls.target.toArray(),
    };
    this._turnCamera(this._sway);
    try {
      localStorage.setItem(this._cameraKey(this._loaded3dPath), JSON.stringify(view));
    } catch {
      // Storage full or blocked: the view just won't be remembered.
    }
  }

  private _restoreCamera(path: string): void {
    if (!this._camera || !this._controls) return;
    let view: SavedCamera | null = null;
    try {
      view = JSON.parse(localStorage.getItem(this._cameraKey(path)) ?? "null");
    } catch {
      return;
    }
    const isVec3 = (v: unknown): v is [number, number, number] =>
      Array.isArray(v) && v.length === 3 && v.every((n) => Number.isFinite(n));
    if (!view || !isVec3(view.position) || !isVec3(view.target)) return;
    this._camera.position.fromArray(view.position);
    this._controls.target.fromArray(view.target);
    this._controls.update();
  }

  private _disposeScene(): void {
    if (this._animId !== null) {
      cancelAnimationFrame(this._animId);
      this._animId = null;
    }
    this._resizeObserver?.disconnect();
    this._resizeObserver = null;

    const THREE = this._threeMod;
    if (THREE && this._scene) {
      this._scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh && !obj.userData.hologramEdges) return;
        mesh.geometry?.dispose();
        const mat = mesh.material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
    }
    this._clearMatches();
    for (const lit of this._litParts.values()) {
      const originals = Array.isArray(lit.original) ? lit.original : [lit.original];
      originals.forEach((m) => m.dispose()); // the scene walk above freed the glow
    }
    this._litParts.clear();
    this._glow = null;
    this._lamps = null;
    this._markerMeshes.clear();
    this._model3d = null;
    this._controls?.dispose();
    this._controls = null;
    this._renderer?.dispose();
    this._renderer = null;
    this._scene = null;
    this._camera = null;
    this._raycaster = null;
  }

  // ── Shared marker list + controls ──────────────────────────────
  private _renderMarkerList() {
    // Only the markers placed in the current mode: a 2D marker is a spot on
    // the picture and a 3D marker is a point on the model, so neither can
    // be drawn (or found to remove) in the other mode.
    const markers = (this.model?.markers ?? []).filter((m) => m.mode === this._mode);
    if (!markers.length) return this._renderCopyOffer();
    return html`
      <div class="hv-list">
        ${repeat(this._markerGroups(markers), (group) => group.key, (group) => this._renderMarkerGroup(group))}
      </div>
    `;
  }

  /** The markers by light, in the order the lights first appear. Each keeps
   * its own number, so removing or regrouping one doesn't look like a mix-up.
   * The list is keyed (repeat) for the same reason: without it, a row that
   * moves away leaves its dropdown, still showing its light, to the next row. */
  private _markerGroups(markers: HouseViewMarker[]): MarkerGroup[] {
    const groups = new Map<string, MarkerGroup>();
    markers.forEach((marker, index) => {
      const key = marker.lightEntity ?? "";
      const group = groups.get(key) ?? { key, rows: [] };
      group.rows.push({ marker, index });
      groups.set(key, group);
    });
    return [...groups.values()];
  }

  private _setGroupOpen(key: string, open: boolean): void {
    if (this._openGroups.has(key) === open) return;
    const next = new Set(this._openGroups);
    if (open) next.add(key);
    else next.delete(key);
    this._openGroups = next;
  }

  private _assignGroup(group: MarkerGroup, e: Event): void {
    const light = (e.target as HTMLSelectElement).value;
    this._setGroupOpen(light, true); // stay open under the new light
    this._assignMarker(group.rows.map((r) => r.marker.id), light);
  }

  private _removeGroup(group: MarkerGroup): void {
    const count = group.rows.length;
    const name = this._markerLightName(group.rows[0].marker);
    if (!confirm(`Remove all ${count} markers for ${name}? The light itself isn't changed.`)) return;
    this._hoverIds = [];
    this._removeMarker(group.rows.map((r) => r.marker.id));
  }

  /** One light: a single marker is just its row; several fold into one row
   * that opens to show each. */
  private _renderMarkerGroup(group: MarkerGroup) {
    const [first] = group.rows;
    if (group.rows.length === 1) return this._renderMarkerRow(first.marker, first.index);
    const ids = group.rows.map((r) => r.marker.id);
    const open = this._openGroups.has(group.key);
    const { color } = liveMarkerColor(this.hass, first.marker.lightEntity);
    const name = this._markerLightName(first.marker);
    return html`
      <div class="hv-group">
        <div
          class="hv-group-head ${!open && ids.some((id) => this._isHighlighted(id)) ? "highlight" : ""}"
          @mouseenter=${() => (this._hoverIds = ids)}
          @mouseleave=${() => (this._hoverIds = [])}
        >
          <button
            class="hv-group-toggle"
            aria-expanded=${open ? "true" : "false"}
            title="${open ? "Hide" : "Show"} each marker"
            @click=${() => this._setGroupOpen(group.key, !open)}
          >
            <span class="hv-group-arrow">${open ? "▼" : "▶"}</span>
            <span class="hv-marker-dot" style="background:${color}"></span>
            <span class="hv-group-name">${name}</span>
            <span class="hv-group-count">${ids.length} markers</span>
          </button>
          ${this._canEdit
            ? html`<button class="control-btn" @click=${() => this._removeGroup(group)}>Remove all</button>`
            : nothing}
        </div>
        ${open
          ? html`<div class="hv-group-rows">
              ${this._canEdit
                ? html`<label class="hv-group-all">
                    <span>Change all ${ids.length} to</span>
                    <select @change=${(e: Event) => this._assignGroup(group, e)}>
                      ${this._renderLightOptions(first.marker.lightEntity)}
                    </select>
                  </label>`
                : nothing}
              ${repeat(group.rows, (r) => r.marker.id, (r) => this._renderMarkerRow(r.marker, r.index))}
            </div>`
          : nothing}
      </div>
    `;
  }

  /** Every file has its own markers, so a new one starts empty. For a newer
   * photo of the same view, offer the ones already placed. */
  private _renderCopyOffer() {
    const others = this.model.otherMarkerFiles.filter((f) => f.mode === this._mode);
    if (!this._canEdit || !this._path || !others.length) return nothing;
    return html`
      <div class="hv-notice hv-notice-ok">
        <div>
          No markers on this ${this._mode === "3d" ? "model" : "picture"} yet. If it shows the same view as another
          one, you can start with a copy of those markers:
        </div>
        ${others.map(
          (f) => html`<button
            class="control-btn"
            @click=${() => this._setHouseView(this._mode, this._modePath, f.path)}
          >
            Copy ${f.count} from ${f.path.split("/").pop()}
          </button>`,
        )}
      </div>
    `;
  }

  private _renderMarkerRow(marker: HouseViewMarker, index: number) {
    const { color } = liveMarkerColor(this.hass, marker.lightEntity);
    return html`
      <div
        class="hv-marker-item ${this._isHighlighted(marker.id) ? "highlight" : ""}"
        data-marker-id=${marker.id}
        title="Point at this row to find its marker in the view"
        @mouseenter=${() => (this._hoverIds = [marker.id])}
        @mouseleave=${() => (this._hoverIds = [])}
        @focusin=${() => (this._hoverIds = [marker.id])}
        @focusout=${() => (this._hoverIds = [])}
      >
        <span class="hv-marker-num">${index + 1}</span>
        <div class="hv-marker-dot ${marker.points ? "line" : ""}" style="background:${color}"></div>
        ${this._canEdit ? this._renderMarkerControls(marker) : html`<span>${this._markerLightName(marker)}</span>`}
      </div>
    `;
  }

  private _markerLightName(marker: HouseViewMarker): string {
    if (marker.lightEntity === null) return "No light chosen yet";
    return (
      this.lights.find((l) => l.lightEntity === marker.lightEntity)?.lightName ??
      this._friendlyName(marker.lightEntity)
    );
  }

  private _friendlyName(entityId: string): string {
    return (this.hass?.states[entityId]?.attributes.friendly_name as string | undefined) ?? entityId;
  }

  /** Every other light in Home Assistant, by name, for markers on single
   * bulbs that aren't in one of ChromaCal's groups. */
  private _otherLights(): string[] {
    const shown = new Set<string>();
    for (const light of this.lights) {
      shown.add(light.lightEntity);
      for (const member of groupMembers(this.hass, light.lightEntity)) shown.add(member);
    }
    return Object.keys(this.hass?.states ?? {})
      .filter((id) => id.startsWith("light.") && !shown.has(id))
      .sort((a, b) => this._friendlyName(a).localeCompare(this._friendlyName(b)));
  }

  /** Every light a marker can show, for a <select>. */
  private _renderLightOptions(selected: string | null, none = "Choose a light") {
    const singles = this.lights.filter((light) => !groupMembers(this.hass, light.lightEntity).length);
    return html`
          <option value="" ?selected=${!selected}>${none}</option>
          ${this.lights
            .filter((light) => groupMembers(this.hass, light.lightEntity).length)
            .map(
              (light) => html`
                <optgroup label=${light.lightName}>
                  <option value=${light.lightEntity} ?selected=${selected === light.lightEntity}>
                    ${light.lightName} (whole group)
                  </option>
                  ${groupMembers(this.hass, light.lightEntity).map(
                    (member) => html`
                      <option value=${member} ?selected=${selected === member}>
                        ${this._friendlyName(member)}
                      </option>
                    `,
                  )}
                </optgroup>
              `,
            )}
          ${singles.length
            ? html`<optgroup label="Single lights">
                ${singles.map(
                  (light) => html`
                    <option value=${light.lightEntity} ?selected=${selected === light.lightEntity}>
                      ${light.lightName}
                    </option>
                  `,
                )}
              </optgroup>`
            : nothing}
          ${(() => {
            const others = this._otherLights();
            if (!others.length) return nothing;
            return html`
              <optgroup label="Other lights">
                ${others.map(
                  (id) => html`
                    <option value=${id} ?selected=${selected === id}>${this._friendlyName(id)}</option>
                  `,
                )}
              </optgroup>
            `;
          })()}
    `;
  }

  private _renderMarkerControls(marker: HouseViewMarker) {
    return html`
        <select
          aria-label="Light for this marker"
          @change=${(e: Event) => this._assignMarker(marker.id, (e.target as HTMLSelectElement).value)}
        >
          ${this._renderLightOptions(marker.lightEntity)}
        </select>
        <label class="hv-size" title="Marker size">
          <span>Size</span>
          <input
            type="range"
            min="0.25"
            max="4"
            step="0.05"
            .value=${String(this._markerSize(marker))}
            @input=${(e: Event) => this._onSizeInput(marker, e)}
            @change=${(e: Event) => this._onSizeChange(marker, e)}
          />
          <input
            class="hv-size-num"
            type="number"
            min="0.25"
            max="4"
            step="0.05"
            aria-label="Marker size"
            .value=${String(this._markerSize(marker))}
            @change=${(e: Event) => this._onSizeChange(marker, e)}
          />
        </label>
        <button
          class="control-btn"
          title="Give every marker in this view this size"
          @click=${() => this._useSizeForAll(marker)}
        >
          Use for all
        </button>
        <button
          class="control-btn"
          title="Add another marker like this one (same light and size) to drag into place"
          @click=${() => this._duplicateMarker(marker)}
        >
          Duplicate
        </button>
        <button class="control-btn" @click=${() => this._removeMarker(marker.id)}>Remove</button>
    `;
  }

  private _renderViewer() {
    if (this._mode === "3d") {
      // #viewer-3d-host is deliberately Lit-opaque: an unconditional,
      // always-empty child. Three.js's own renderer.domElement gets
      // mounted into it imperatively (see _initScene's replaceChildren)
      // -- that DOM write is invisible to Lit, so this div must never
      // also own a templated ${...} child of its own, or Lit's next
      // re-render tries to patch marker nodes that replaceChildren()
      // already wiped out and throws deep in its own diffing internals
      // ("Cannot read properties of null (reading 'nextSibling')"),
      // caught live in the disposable container during this phase's
      // verification. The placeholder/loading overlays are declarative
      // siblings, absolutely positioned over the host instead.
      return html`
        <div class="hv-viewer three">
          <div id="viewer-3d-host"></div>
          ${!this._path
            ? html`<div class="hv-placeholder">
                No 3D model loaded yet.<br />
                Upload a <code>.glb</code> model of your house above.<br /><br />
                <button class="hv-link" @click=${() => (this._helpOpen = true)}>
                  New to this? See how to get your house in
                </button>
              </div>`
            : nothing}
          ${this._loading ? html`<div class="hv-loading">LOADING&hellip;</div>` : nothing}
        </div>
      `;
    }

    return html`
      <div class="hv-viewer">
        ${!this._path
          ? html`<div class="hv-placeholder">
              No picture loaded yet.<br />
              Upload a photo of your house or a floor plan above -- any <code>.png</code>,
              <code>.jpg</code> or <code>.webp</code>.<br /><br />
              <button class="hv-link" @click=${() => (this._helpOpen = true)}>
                New to this? See how to get your house in
              </button>
            </div>`
          : this._isUpload(this._path) && this._blobSrc?.path !== this._path
          ? html`<div class="hv-placeholder">
              ${this._loadError ? "Pick another file above, or upload it again." : html`Loading&hellip;`}
            </div>`
          : html`
              <img
                src=${this._isUpload(this._path) ? this._blobSrc!.url : this._path}
                alt="House"
                @click=${this._onImageClick}
                @load=${this._onImageLoad}
                @error=${this._onImageError}
              />
              ${this.look === "pixel" ? html`<canvas class="hv-pixels"></canvas>` : nothing}
              ${this.model.markers
                .filter((m) => m.mode === "2d")
                .map((marker) => {
                  if (marker.points) return this._renderLine(marker);
                  const { color } = liveMarkerColor(this.hass, marker.lightEntity);
                  const pos = this._markerPos(marker);
                  const width = MARKER_2D_WIDTH_PCT * this._markerSize(marker);
                  return html`
                    <div
                      class="hv-marker ${marker.lightEntity === null ? "unassigned" : ""} ${this._canEdit &&
                      !this._drawing
                        ? "draggable"
                        : ""} ${this._dragging?.id === marker.id ? "dragging" : ""} ${this._isHighlighted(marker.id)
                        ? "highlight"
                        : ""}"
                      style="left:${pos.x * 100}%;top:${pos.y * 100}%;width:clamp(6px, ${width}%, 160px);background:${color};color:${color}"
                      @pointerdown=${(e: PointerEvent) => this._onMarker2dDown(e, marker)}
                      @pointermove=${(e: PointerEvent) => this._onMarker2dMove(e)}
                      @pointerup=${() => this._onMarker2dUp()}
                      @pointercancel=${() => (this._dragging = null)}
                    ></div>
                  `;
                })}
              ${this._renderDrawing()}
            `}
      </div>
    `;
  }

  render() {
    if (!this.model) return nothing;
    if (this.display) {
      return html`${this._path
        ? this._renderViewer()
        : html`<div class="hv-viewer">
            <div class="hv-placeholder">
              No ${this._mode === "3d" ? "3D model" : "picture"} of your house yet.<br />
              Open <a href="/chromacal">ChromaCal</a> and add one under House View.
            </div>
          </div>`}
      ${this._loadError ? html`<p class="hv-error">${this._loadError}</p>` : nothing}`;
    }
    return html`
      ${this._canEdit ? this._renderSetupControls() : nothing}
      ${this._loadError ? html`<p class="hv-error">${this._loadError}</p>` : nothing}

      ${this._path && this._canEdit
        ? html`<label class="hv-placing">
            <span>Placing</span>
            <select @change=${this._onPlaceLight}>
              ${this._renderLightOptions(this._placeLight, "Choose the light later")}
            </select>
          </label>
          ${this._renderLineTools()}`
        : nothing}
      ${this._renderViewer()}
      ${this._renderMatches()}
      ${this._path && this._canEdit
        ? html`<p class="hv-hint">
            💡 Pick a light next to <b>Placing</b>, then click each spot on the picture or model where it
            shines. Drag a marker to move it. Markers glow with that light's live color.
            ${this._mode === "2d"
              ? html`For lights along a roof, press <b>Draw a roof line</b> and click each corner. Click a finished
                  line to move its corners, and click it again when you're done.`
              : nothing}
          </p>`
        : nothing}
      ${this._renderMarkerList()}
      ${this._renderHelp()}
    `;
  }

  private _renderMatches() {
    const count = this._matches.length;
    if (!count || !this._canEdit || this._mode !== "3d") return nothing;
    const row = this._matchRow;
    return html`<div class="hv-matches">
      <span role="status">
        <b>${count === 1 ? "1 more part looks" : `${count} more parts look`} like that one.</b>
        ${count === 1 ? "It's" : "They're"} outlined in blue. Which light ${count === 1 ? "is it" : "are they"}?
      </span>
      <select aria-label="Light for these parts" @change=${this._onMatchLight}>
        ${this._renderLightOptions(this._placeLight, "Choose the light later")}
      </select>
      ${row.length
        ? html`<button
            class="control-btn hv-matches-add"
            @mouseenter=${() => this._outlineRowOnly(true)}
            @mouseleave=${() => this._outlineRowOnly(false)}
            @focus=${() => this._outlineRowOnly(true)}
            @blur=${() => this._outlineRowOnly(false)}
            @click=${() => this._addMatches(row)}
          >
            Just this row (${row.length})
          </button>`
        : nothing}
      <button class="control-btn hv-matches-add" @click=${() => this._addMatches(this._matches)}>
        ${count === 1 ? "Add it" : `Add all ${count}`}
      </button>
      <button class="control-btn" @click=${() => this._clearMatches()}>No thanks</button>
    </div>`;
  }

  private _renderSetupControls() {
    const mode = this._mode;
    const uploaded = (this._files?.uploaded ?? []).filter((f) => f.kind === mode);
    const www = (this._files?.www ?? []).filter((f) => f.kind === mode);
    const current = this._modePath;
    const known = [...uploaded, ...www].some((f) => f.url === current);
    return html`
      <div class="hv-controls">
        <div class="hv-mode-toggle">
          <button
            class="hv-mode-btn ${mode === "2d" ? "active" : ""}"
            title="Show the 2D picture on this screen"
            @click=${() => this._switchView("2d")}
          >
            🖼️ 2D Picture
          </button>
          <button
            class="hv-mode-btn ${mode === "3d" ? "active" : ""}"
            title="Show the 3D model on this screen"
            @click=${() => this._switchView("3d")}
          >
            📦 3D Model
          </button>
        </div>
        <select class="hv-file-select" @change=${this._onPick} aria-label="Choose a file">
          <option value="" ?selected=${!current || !known}>
            ${current && !known ? current.split("/").pop() : mode === "2d" ? "Choose a picture…" : "Choose a model…"}
          </option>
          ${uploaded.length
            ? html`<optgroup label="Uploaded to ChromaCal (private)">
                ${uploaded.map((f) => html`<option value=${f.url} ?selected=${f.url === current}>${f.name}</option>`)}
              </optgroup>`
            : nothing}
          ${www.length
            ? html`<optgroup label="In your www folder (public, not recommended)">
                ${www.map((f) => html`<option value=${f.url} ?selected=${f.url === current}>${f.url.slice(7)}</option>`)}
              </optgroup>`
            : nothing}
        </select>
        <label class="control-btn control-btn-primary hv-upload ${this._uploading ? "busy" : ""}">
          ${this._uploading ? "Uploading…" : "Upload"}
          <input
            type="file"
            accept=${UPLOAD_ACCEPT[mode]}
            ?disabled=${this._uploading}
            @change=${this._upload}
          />
        </label>
        ${this._isUpload(current)
          ? html`<button class="control-btn" title="Delete this uploaded file" @click=${() => this._deleteUpload(current)}>
              Delete file
            </button>`
          : nothing}
        <button class="control-btn" @click=${() => (this._helpOpen = true)}>Help</button>
      </div>
      ${this._renderPublicWarning(current)}
      <details class="hv-typed-path">
        <summary>Or type a path</summary>
        <div class="hv-typed-row">
          <input
            type="text"
            class="hv-path-input"
            .value=${this._pathInput}
            @input=${(e: Event) => (this._pathInput = (e.target as HTMLInputElement).value)}
            placeholder="/local/myhouse.png or /local/myhouse.glb"
          />
          <button class="control-btn" @click=${() => this._setHouseView(mode, this._pathInput.trim())}>Load</button>
        </div>
      </details>
    `;
  }

  /**
   * www/ files are served by HA with no sign-in. Say so plainly, and offer
   * the fix in one tap, rather than leave a picture of someone's home open
   * to anyone who can reach their HA address.
   */
  private _renderPublicWarning(current: string) {
    if (this._privateDone && this._isUpload(current)) {
      const old = this._privateDone.path.slice("/local/".length);
      const close = html`<button class="hv-notice-x" aria-label="Dismiss" @click=${() => (this._privateDone = null)}>
        ✕
      </button>`;
      if (this._privateDone.removed) {
        return html`<div class="hv-notice hv-notice-ok" role="status">
          <div>✅ All set: <b>${old}</b> is gone from your www folder, and only signed-in people can see your house now.</div>
          ${close}
        </div>`;
      }
      return html`<div class="hv-notice hv-notice-ok" role="status">
        <div>
          ✅ Now using a private copy. One more step: the original <b>${old}</b> is still in your <code>www</code>
          folder, where anyone can open it. Remove it here, or delete it yourself with the File editor or Samba add-on.
        </div>
        <button class="control-btn control-btn-primary" @click=${() => this._removeWwwOriginal()}>
          Remove the public copy
        </button>
        ${close}
      </div>`;
    }
    if (!current.startsWith("/local/")) return nothing;
    const canFix = Boolean(this._files && this.hass?.fetchWithAuth);
    return html`<div class="hv-notice hv-notice-warn" role="alert">
      <div>
        ⚠️ <b>This file is public.</b> It's in your <code>www</code> folder, and Home Assistant lets anyone who can
        reach your HA address open <code>www</code> files without signing in. If your HA is reachable from the
        internet, so is this ${this._mode === "3d" ? "model" : "picture"} of your home.
        ${canFix ? html`<b>Make it private</b> to keep a copy only signed-in people can see.` : "Ask an admin to upload it to ChromaCal instead."}
      </div>
      ${canFix
        ? html`<button
            class="control-btn control-btn-primary"
            ?disabled=${this._uploading}
            @click=${() => this._makePrivate(current)}
          >
            ${this._uploading ? "Copying…" : "Make it private"}
          </button>`
        : nothing}
    </div>`;
  }

  /** A step-by-step guide, in the panel where people need it, not just the README. */
  private _renderHelp() {
    if (!this._helpOpen) return nothing;
    return html`
      <div class="hv-help-backdrop" @click=${() => (this._helpOpen = false)}>
        <div
          class="hv-help"
          role="dialog"
          aria-modal="true"
          aria-label="Getting your house into ChromaCal"
          @click=${(e: Event) => e.stopPropagation()}
        >
          <div class="hv-help-head">
            <h3>Getting your house into ChromaCal</h3>
            <button class="control-btn" @click=${() => (this._helpOpen = false)}>Close</button>
          </div>

          <h4>1. Pick 2D or 3D</h4>
          <p>
            <b>2D Picture</b> is the quick way: a photo of the front of your house (take it at dusk or in
            daylight, straight on), a screenshot from a floor plan app, or even a drawing. Any
            <code>.png</code>, <code>.jpg</code> or <code>.webp</code>.
          </p>
          <p>
            <b>3D Model</b> lets you spin the house around. You need a <code>.glb</code> file. Free ways to
            make one:
          </p>
          <ul>
            <li>
              <b>Sweet Home 3D</b> (free, easy): draw the house, add lamps and lights from its furniture
              catalog, then <i>3D view → Export to OBJ format</i>. Open that OBJ in <b>Blender</b> (free)
              with <i>File → Import → Wavefront (.obj)</i>, then <i>File → Export → glTF 2.0</i> and pick
              <i>glTF Binary (.glb)</i>.
            </li>
            <li><b>Blender, SketchUp, Home Designer</b>: export as glTF Binary <code>.glb</code>.</li>
            <li>
              <b>Phone 3D scans</b> (Polycam and similar) work too, but a scan is one solid piece, so lights
              show as dots instead of the fixture glowing.
            </li>
          </ul>

          <h4>2. Upload it</h4>
          <p>
            Click <b>Upload</b> and pick the file (up to ${Math.round((this._files?.maxBytes || 52428800) / 1048576)} MB). It's saved
            privately in Home Assistant, so only people signed in to your HA can see it. <b>Please don't use your <code>www</code> folder for
            this:</b> Home Assistant lets anyone who can reach your HA address open files there without
            signing in, so a picture or model of your home is public. If you already have one there,
            pick it and press <b>Make it private</b>, then <b>Remove the public copy</b>.
          </p>

          <h4>3. Place your lights</h4>
          <ul>
            <li>
              Pick a light next to <b>Placing</b>, then click (or tap) every spot where it shines. Then pick the
              next light and do the same.
            </li>
            <li>
              In 3D, click right on a lantern, lamp shade or path light and the fixture itself glows with
              the light's color. Walls and windows get a dot instead. If the model has more just like it,
              you can add them all at once.
            </li>
            <li>
              For lights along a roof on a picture, press <b>Draw a roof line</b>, click each corner, then press
              <b>Done</b>. The whole line shows one color, the light's live one. Click it to see its corners and
              drag them.
            </li>
            <li>Drag a marker to move it. Size changes how big it is; <b>Use for all</b> copies that size to every marker.</li>
            <li><b>Duplicate</b> adds another marker like this one beside it -- handy for a row of path lights.</li>
            <li>
              Markers for the same light share one row. Click it to see each marker or give them all another
              light, or press <b>Remove all</b> to start that light over.
            </li>
            <li>Point at a row to make its markers flash, or click a marker to jump to its row.</li>
          </ul>

          <h4>Tips</h4>
          <ul>
            <li>Drag to spin the 3D view, scroll or pinch to zoom, right-drag to pan. It remembers where you left it.</li>
            <li>
              You can have both a 2D picture and a 3D model, each with its own markers. The 2D/3D buttons only
              switch the screen you're on, so a wall tablet can stay on 3D while your phone shows 2D.
            </li>
            <li>
              Every picture and model keeps its own markers, so you can have one for outside and one for inside.
              Pick a file from the list to switch, and its markers come back.
            </li>
            <li>A group (like "Outside Front Lights") can be one marker, or put a marker on each bulb in it.</li>
            <li>Big model? Fewer details and smaller textures load faster, especially on a phone.</li>
          </ul>
        </div>
      </div>
    `;
  }

  static styles = css`
    :host {
      display: block;
      container-type: inline-size;
    }

    .hv-file-select {
      flex: 1 1 140px;
      min-width: 0;
      max-width: 100%;
      padding: 8px 10px;
      border-radius: var(--cc-radius, 8px);
      border: 1px solid var(--cc-border);
      background: var(--cc-s2);
      color: var(--cc-text);
    }

    .hv-upload {
      display: inline-flex; /* a <label>: without this it wraps like text */
      align-items: center;
      white-space: nowrap;
      flex: 0 0 auto;
      position: relative;
      overflow: hidden;
      cursor: pointer;
    }

    .hv-upload input {
      position: absolute;
      inset: 0;
      opacity: 0;
      cursor: pointer;
    }

    .hv-upload.busy {
      opacity: 0.6;
      cursor: progress;
    }

    .hv-typed-path {
      margin: 0 0 12px;
      font-size: 12px;
      color: var(--cc-muted);
    }

    .hv-typed-path summary {
      cursor: pointer;
    }

    .hv-typed-row {
      display: flex;
      gap: 8px;
      margin-top: 8px;
    }

    .hv-link {
      background: none;
      border: none;
      padding: 0;
      color: var(--cc-accent);
      font: inherit;
      text-decoration: underline;
      cursor: pointer;
    }

    .hv-help-backdrop {
      position: fixed;
      inset: 0;
      z-index: 20;
      background: rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding: 24px 12px;
      overflow-y: auto;
    }

    .hv-help {
      background: var(--cc-s1, #1e1e1e);
      color: var(--cc-text);
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius, 8px);
      max-width: 620px;
      width: 100%;
      padding: 16px 20px 20px;
      font-size: 14px;
      line-height: 1.5;
      box-sizing: border-box;
    }

    .hv-help-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .hv-help h3 {
      margin: 0;
      font-size: 17px;
    }

    .hv-help h4 {
      margin: 16px 0 4px;
      font-size: 14px;
      color: var(--cc-accent);
    }

    .hv-help p,
    .hv-help ul {
      margin: 4px 0;
    }

    .hv-help ul {
      padding-left: 20px;
    }

    .hv-help li {
      margin: 3px 0;
    }

    .hv-notice {
      display: flex;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
      padding: 10px 12px;
      margin: 0 0 12px;
      border-radius: var(--cc-radius, 8px);
      font-size: 13px;
      line-height: 1.45;
      color: var(--cc-text);
    }

    .hv-notice > div {
      flex: 1 1 260px;
    }

    .hv-notice-warn {
      border: 1.5px solid #e0a100;
      background: rgba(224, 161, 0, 0.12);
    }

    .hv-notice-ok {
      border: 1.5px solid #2e9e4f;
      background: rgba(46, 158, 79, 0.12);
    }

    .hv-notice-x {
      margin-left: auto;
      background: none;
      border: none;
      color: var(--cc-muted);
      cursor: pointer;
      font-size: 14px;
    }

    .hv-controls {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }

    .hv-mode-toggle {
      display: flex;
      gap: 6px;
    }

    .hv-mode-btn {
      padding: 8px 14px;
      border-radius: var(--cc-radius, 8px);
      border: 1px solid var(--cc-border);
      background: var(--cc-s2);
      color: var(--cc-muted);
      font-size: 11px;
      letter-spacing: 1px;
      cursor: pointer;
      transition:
        border-color 0.2s,
        color 0.2s;
    }

    .hv-mode-btn.active {
      border-color: var(--cc-accent);
      color: var(--cc-accent);
    }

    .hv-path-input {
      flex: 1;
      min-width: 180px;
      padding: 8px 10px;
      border-radius: var(--cc-radius, 8px);
      border: 1px solid var(--cc-border);
      background: var(--cc-s2);
      color: var(--cc-text);
    }

    .hv-viewer {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      container-type: inline-size; /* line thickness follows its width */
      background: var(--cc-s2);
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius, 8px);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: crosshair;
    }

    /* On a dashboard: edge to edge, and never taller than the screen. */
    :host([display]) .hv-viewer {
      max-width: calc((100vh - var(--header-height, 56px)) * 16 / 9);
      margin: 0 auto;
      border: 0;
      border-radius: var(--hv-display-radius, 0);
      overflow: hidden;
      cursor: default;
    }

    :host([look="hologram"]) .hv-viewer,
    :host([look="clear"]) .hv-viewer,
    :host([look="toon"]) .hv-viewer,
    :host([look="pixel"]) .hv-viewer {
      background: none;
    }

    /* No hard edge where the picture or the lawn stops. */
    :host([look="hologram"]) .hv-viewer canvas,
    :host([look="clear"]) .hv-viewer canvas,
    :host([look="toon"]) .hv-viewer canvas,
    :host([look="toon"]) .hv-viewer img,
    :host([look="pixel"]) .hv-viewer canvas,
    :host([look="hologram"]) .hv-viewer img {
      mask-image:
        linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent),
        linear-gradient(transparent, #000 5%, #000 78%, transparent);
      mask-composite: intersect;
    }

    :host([look="hologram"]) .hv-viewer img {
      filter: var(--hv-tone, grayscale(1) sepia(1) hue-rotate(155deg) saturate(2.4) brightness(1.15));
    }

    :host([look="toon"]) .hv-viewer img {
      filter: var(--hv-tone, saturate(1.6) contrast(1.1) brightness(1.15));
    }

    :host([display][fill]) .hv-viewer.three {
      max-width: none;
      height: 100%;
      aspect-ratio: auto;
    }

    /* A picture keeps its shape, so its markers stay on the right spots. */
    :host([display][fill]) {
      display: flex;
      align-items: center;
    }

    :host([display]:not([still])) .hv-viewer.three {
      cursor: grab;
    }

    :host([display]:not([still])) .hv-viewer.three:active {
      cursor: grabbing;
    }

    :host([look="pixel"]) .hv-viewer canvas {
      image-rendering: pixelated;
    }

    :host([look="pixel"]) .hv-viewer img {
      opacity: 0; /* still there, so the markers line up with it */
    }

    :host([look="pixel"]) .hv-marker {
      border-radius: 0;
    }

    .hv-viewer .hv-pixels {
      position: absolute;
      inset: 0;
      height: 100%;
      object-fit: contain;
      pointer-events: none;
    }

    :host([display]) .hv-placeholder a {
      color: var(--cc-accent);
    }

    :host([still]) .hv-viewer canvas,
    :host([still]) .hv-viewer img {
      pointer-events: none;
    }

    #viewer-3d-host {
      position: absolute;
      inset: 0;
    }

    .hv-line {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
      pointer-events: none;
      filter: drop-shadow(0 0 5px currentColor);
    }

    .hv-line polyline {
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
      vector-effect: non-scaling-stroke;
    }

    .hv-line-lit {
      stroke: currentColor;
      stroke-width: var(--hv-line-width);
    }

    .hv-line.unassigned .hv-line-lit {
      stroke-dasharray: 6 8;
    }

    .hv-line.highlight .hv-line-lit {
      animation: hv-line-pulse 0.45s ease-in-out infinite alternate;
    }

    @keyframes hv-line-pulse {
      to { stroke: #fff; }
    }

    /* Wider than the line, so a finger can hit it. */
    .hv-line-grab {
      stroke: transparent;
      stroke-width: max(22px, var(--hv-line-width));
    }

    .hv-line.draggable .hv-line-grab {
      pointer-events: stroke;
      cursor: grab;
      touch-action: none;
    }

    .hv-corner {
      position: absolute;
      z-index: 3;
      width: 22px;
      height: 22px;
      box-sizing: border-box;
      border: 3px solid #fff;
      border-radius: 50%;
      background: var(--cc-accent);
      box-shadow: 0 0 4px #000;
      transform: translate(-50%, -50%);
      cursor: move;
      touch-action: none;
    }

    .hv-corner.drawing {
      width: 12px;
      height: 12px;
      border-width: 2px;
      pointer-events: none;
    }

    .hv-draw {
      margin-bottom: 10px;
    }

    .hv-viewer img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      user-select: none;
    }

    .hv-viewer canvas {
      width: 100% !important;
      height: 100% !important;
      display: block;
    }

    .hv-placeholder {
      text-align: center;
      color: var(--cc-muted);
      font-size: 12px;
      padding: 20px;
      line-height: 1.8;
    }

    .hv-placeholder code {
      background: var(--cc-s1);
      padding: 2px 6px;
      border-radius: 4px;
      color: var(--cc-accent);
    }

    .hv-loading {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--cc-muted);
      background: rgba(0, 0, 0, 0.35);
      letter-spacing: 2px;
      font-size: 12px;
    }

    .hv-error {
      color: var(--cc-red);
      font-size: 12px;
      margin: 0 0 8px;
    }

    .hv-matches {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin: 8px 0;
      padding: 10px 12px;
      border: 1px solid var(--cc-accent);
      border-radius: 8px;
      background: var(--cc-s2);
    }

    .hv-matches > span {
      flex: 1 1 100%;
    }

    .hv-matches > select {
      flex: 1 1 200px;
      min-width: 0;
      padding: 8px;
      border: 1px solid var(--cc-border);
      border-radius: 6px;
      background: var(--cc-s1);
      color: var(--cc-text);
      font: inherit;
    }

    .hv-matches-add {
      border-color: var(--cc-accent);
      color: var(--cc-accent);
    }

    .hv-hint {
      font-size: 11px;
      color: var(--cc-muted);
      margin: 8px 0;
    }

    .hv-marker {
      position: absolute;
      aspect-ratio: 1;
      box-sizing: border-box;
      border-radius: 50%;
      border: 2px solid #fff;
      transform: translate(-50%, -50%);
      box-shadow: 0 0 12px currentColor;
      pointer-events: none;
    }

    .hv-marker.highlight {
      z-index: 2;
      animation: hv-pulse 0.9s ease-in-out infinite alternate;
    }

    @keyframes hv-pulse {
      from { outline: 3px solid #fff; outline-offset: 2px; }
      to { outline: 3px solid #fff; outline-offset: 7px; }
    }

    .hv-marker-item.highlight {
      background: var(--cc-s2);
      outline: 1px solid var(--cc-accent);
      border-radius: var(--cc-radius, 8px);
    }

    .hv-marker-item .hv-marker-dot.line {
      width: 20px;
      height: 6px;
      border-radius: 3px;
    }

    .hv-marker-num {
      min-width: 1.6em;
      text-align: right;
      font-size: 12px;
      color: var(--cc-muted);
      font-variant-numeric: tabular-nums;
    }

    .hv-marker.draggable {
      pointer-events: auto;
      cursor: grab;
      touch-action: none;
    }

    .hv-marker.dragging {
      cursor: grabbing;
      opacity: 0.85;
    }

    .hv-size {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--cc-muted);
    }

    .hv-size input[type="range"] {
      width: 90px;
    }

    .hv-size-num {
      width: 58px;
      background: var(--cc-s2);
      color: var(--cc-text);
      border: 1px solid var(--cc-border);
      border-radius: 6px;
      padding: 3px 4px;
    }

    .hv-marker.unassigned {
      background: var(--cc-muted) !important;
      border-style: dashed;
    }

    .hv-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-top: 12px;
    }

    .hv-marker-item {
      display: flex;
      flex-wrap: wrap; /* the buttons drop to a second line on a phone */
      align-items: center;
      gap: 10px;
    }

    .hv-placing,
    .hv-group-all {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      color: var(--cc-text);
    }

    .hv-placing {
      margin: 10px 0;
    }

    .hv-placing select,
    .hv-group-all select {
      flex: 1 1 auto;
      min-width: 0;
      padding: 8px;
      border-radius: var(--cc-radius, 8px);
      border: 1px solid var(--cc-border);
      background: var(--cc-s2);
      color: var(--cc-text);
    }

    .hv-group-head {
      display: flex;
      align-items: center;
      gap: 10px;
      border-radius: var(--cc-radius, 8px);
    }

    .hv-group-head.highlight {
      background: var(--cc-s2);
      outline: 1px solid var(--cc-accent);
    }

    .hv-group-toggle {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 4px;
      border: none;
      background: none;
      color: var(--cc-text);
      font: inherit;
      font-size: 13px;
      text-align: left;
      cursor: pointer;
    }

    .hv-group-arrow {
      font-size: 10px;
      width: 1.6em;
      text-align: right;
      color: var(--cc-muted);
    }

    .hv-group-name {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .hv-group-count {
      color: var(--cc-muted);
      white-space: nowrap;
    }

    .hv-group-rows {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin: 4px 0 10px 10px;
      padding-left: 10px;
      border-left: 2px solid var(--cc-border);
    }

    .hv-marker-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .hv-marker-item select {
      flex: 1 1 180px;
      padding: 6px 8px;
      border-radius: var(--cc-radius, 8px);
      border: 1px solid var(--cc-border);
      background: var(--cc-s2);
      color: var(--cc-text);
    }

    .control-btn {
      padding: 6px 12px;
      border-radius: var(--cc-radius, 8px);
      border: 1px solid var(--cc-border);
      background: var(--cc-s2);
      color: var(--cc-text);
      cursor: pointer;
      font-size: 12px;
    }

    .control-btn:hover {
      opacity: 0.85;
    }

    .control-btn:disabled {
      opacity: 0.45;
      cursor: default;
    }

    .control-btn-primary {
      background: var(--cc-accent);
      color: var(--cc-on-accent, var(--cc-s1));
      border-color: var(--cc-accent);
    }

    /* Phone-width: a marker row is two tight lines (light on top; size and
       buttons below) instead of three loose ones. */
    @container (max-width: 560px) {
      .hv-marker-item {
        gap: 6px;
        padding: 6px 0;
        border-bottom: 1px solid var(--cc-border);
      }

      .hv-marker-item select {
        flex: 1 1 calc(100% - 60px);
      }

      /* No indent: a row's buttons need the full width to stay on one line. */
      .hv-group-rows {
        margin-left: 0;
        padding-left: 0;
        border-left: none;
      }

      .hv-size > span {
        display: none;
      }

      .hv-size input[type="range"] {
        width: 64px;
      }

      .hv-size-num {
        width: 48px;
      }

      .hv-marker-item .control-btn {
        padding: 5px 8px;
        font-size: 12px;
      }

      .hv-mode-btn {
        flex: 1;
      }

      .hv-mode-toggle {
        flex: 1 1 100%;
      }

      /* Picker on its own line, then Upload / Delete / Help together. */
      .hv-file-select {
        flex: 1 0 100%;
      }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "chromacal-house-view": ChromaCalHouseView;
  }
}
