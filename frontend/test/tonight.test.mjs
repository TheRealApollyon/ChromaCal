/** Checks on the Tonight screen's settings, style pictures and daylight. */
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { pathToFileURL } from "node:url";

import { build } from "esbuild";

const pictures = new URL("../../custom_components/chromacal/panel_dist/looks/", import.meta.url);
const folder = mkdtempSync(join(tmpdir(), "chromacal-test-"));
let options, kits, sky;

before(async () => {
  await build({
    entryPoints: ["tonight-options", "more-looks", "daylight"].map((name) => `src/${name}.ts`),
    absWorkingDir: join(import.meta.dirname, ".."),
    bundle: true,
    platform: "node", // lit then loads without a browser
    format: "esm",
    outdir: folder,
    outExtension: { ".js": ".mjs" },
    logLevel: "error",
  });
  const load = (name) => import(pathToFileURL(join(folder, `${name}.mjs`)));
  [options, kits, sky] = await Promise.all([load("tonight-options"), load("more-looks"), load("daylight")]);
});
after(() => rmSync(folder, { recursive: true, force: true }));

const fields = () => options.settingsForm([]).flatMap((section) => section.schema);

test("an empty card gets sensible settings", () => {
  const read = options.readOptions({});
  assert.equal(read.look, "classic");
  assert.equal(read.size, 100);
  assert.equal(read.houseSize, 100);
  assert.equal(read.lightGlow, 100);
  assert.equal(read.sway, true);
  assert.equal(read.dim, true);
  assert.equal(read.hide.size, 0);
});

test("every style can be used and has its own design", () => {
  for (const look of Object.keys(options.LOOKS)) {
    assert.equal(options.readOptions({ look }).look, look);
    if (look !== "classic") assert.ok(kits.LOOK_KITS[look], `${look} has no design`);
  }
  assert.throws(() => options.readOptions({ look: "nope" }), /look/);
});

test("every style has a small picture, and no picture is left over", () => {
  const looks = Object.keys(options.LOOKS).sort();
  assert.deepEqual(readdirSync(pictures).sort(), looks.map((look) => `${look}.webp`).sort());
  for (const look of looks) {
    const file = new URL(`${look}.webp`, pictures);
    assert.ok(existsSync(file) && statSync(file).size < 30_000, `${look}.webp is too big`);
  }
});

test("Force White can't be hidden", () => {
  assert.ok(!Object.keys(options.PARTS).some((part) => /white/i.test(part)));
  assert.equal(options.readOptions({ hide: ["force_white", "white", "house"] }).hide.size, 1);
});

test("every setting has a name people can read, and appears once", () => {
  const names = fields().map((field) => field.name);
  assert.equal(new Set(names).size, names.length);
  for (const name of names) assert.ok(options.OPTION_LABELS[name], `${name} has no label`);
});

test("cards saved with the old name for backdrop still work", () => {
  assert.equal(options.readOptions({ look: "holiday", scene: "july4" }).backdrop, "july4");
  assert.equal(options.readOptions({ backdrop: "winter", scene: "july4" }).backdrop, "winter");
});

test("numbers stay in range", () => {
  assert.equal(options.readOptions({ size: 9999 }).size, 200);
  assert.equal(options.readOptions({ size: 1 }).size, 60);
  assert.equal(options.readOptions({ light_glow: 0 }).lightGlow, 0);
  assert.equal(options.readOptions({ light_glow: "junk" }).lightGlow, 0);
});

test("an accent that isn't a color is ignored", () => {
  assert.equal(options.readOptions({ accent: "red;background:url(x)" }).accent, "look");
  assert.equal(options.readOptions({ accent: "custom", accent_color: [255, 0, 16] }).accent, "#ff0010");
  assert.equal(options.readOptions({ accent: "custom", accent_color: ["x", 0, 0] }).accent, "look");
});

test("the house follows Home Assistant's sun", () => {
  const at = (state, elevation) => sky.daylight({ states: { "sun.sun": { state, attributes: { elevation } } } });
  assert.equal(at("above_horizon", 40), 1);
  assert.equal(at("below_horizon", -20), 0);
  assert.equal(at("above_horizon", 0), 0.5);
  assert.equal(at("above_horizon"), 1);
  assert.equal(at("below_horizon"), 0);
});
