// Makes the package smaller. Runs at the end of `npm run build`.
//
// - The JS modules in dist/ lose their comments. The .d.ts files contain the doc comments, so an editor still shows them.
//   esbuild does not remove the comments that a tool reads: licence comments and `/* @vite-ignore */` in `import()`. It reads
//   the source map of tsc and writes a new one, so a map still points to src/ (for `npm link`). dist/standalone/ is
//   minified already.
// - custom-elements.json loses its indentation. Editors and Storybook read it the same way.
//
// The package has no source maps (`!dist/**/*.map` in "files"): they point to src/, which the package does not contain.
import { buildSync } from "esbuild";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const modules = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { if (path !== join("dist", "standalone")) walk(path); }
    else if (name.endsWith(".js")) modules.push(path);
  }
};
walk("dist");

const size = (files) => files.reduce((sum, f) => sum + statSync(f).size, 0);
const before = size(modules);
buildSync({
  entryPoints: modules,
  outdir: "dist",
  outbase: "dist",
  allowOverwrite: true,
  bundle: false,
  format: "esm",
  target: "es2022",
  sourcemap: true,
  legalComments: "inline",
  logLevel: "warning",
});
const after = size(modules);

const manifest = readFileSync("custom-elements.json", "utf8");
const compact = JSON.stringify(JSON.parse(manifest));
writeFileSync("custom-elements.json", compact);

const mb = (n) => `${(n / 1e6).toFixed(2)} MB`;
console.log(`slim: ${modules.length} modules ${mb(before)} → ${mb(after)}, custom-elements.json ${mb(manifest.length)} → ${mb(compact.length)}`);
