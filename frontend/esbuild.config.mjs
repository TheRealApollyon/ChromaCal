import { build } from "esbuild";
import { readdirSync, rmSync } from "node:fs";

const outdir = "../custom_components/chromacal/panel_dist";

// Chunk names are content-hashed, so a rebuild after a dependency update
// writes new files next to the old ones. Clear the old .js files first so
// panel_dist only ever holds what this build produced.
for (const name of readdirSync(outdir)) {
  if (name.endsWith(".js")) rmSync(`${outdir}/${name}`);
}

// outdir + splitting, not a single outfile -- house-view.ts is
// dynamically import()-ed from chromacal-panel.ts only when House View is
// actually opened, so its Three.js weight doesn't ship to every dashboard
// page loaded dashboard-wide via add_extra_js_url. Verified empirically
// (a throwaway build) that a single entry point still lands at
// panel_dist/chromacal-panel.js unchanged -- frontend.py's module_url
// doesn't need to change. The dynamic chunk gets its own content-hashed
// filename (e.g. house-view-XXXXXXXX.js) automatically, which is real
// cache-busting on its own -- no ?v= trick needed for it, unlike the
// entry file.
await build({
  entryPoints: ["src/chromacal-panel.ts"],
  bundle: true,
  format: "esm",
  target: "es2021",
  splitting: true,
  outdir,
  minify: true,
  sourcemap: false,
  tsconfig: "tsconfig.json",
  legalComments: "none",
});

console.log("Built ../custom_components/chromacal/panel_dist/");
