// Measures two example pages as single-file bundles without code splitting, as an embedded web UI serves them from
// the flash of a device with little storage: esbuild --bundle --minify --format=esm --target=es2022, then gzip -9.
// The pages are in German only and import the package by its name, as an app does. Run it after a build.
//
//   node scripts/bundle-size.mjs            both pages, with and without the condition `bk-static`
//   node scripts/bundle-size.mjs --top=30   more of the biggest inputs
//   node scripts/bundle-size.mjs --json     a machine-readable list
//
// The condition `bk-static` (USAGE.md, "A bundle without code splitting") removes the icon loaders, the late loads and
// the built-in English catalog.
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync, constants } from "node:zlib";
import { build } from "esbuild";

const root = resolve(import.meta.dirname, "..");
if (!existsSync(resolve(root, "dist/index.js"))) {
  console.error("✗ bundle-size: there is no build. Run `make build` first.");
  process.exit(1);
}
const args = process.argv.slice(2);
const top = Number((args.find((a) => a.startsWith("--top=")) ?? "--top=15").slice(6));

const icons = (...names) => names.map((n) => `import "@bk2k/ui/icons/${n}.js";`);
const elements = (...names) => names.map((n) => `import "@bk2k/ui/${n}.js";`);

/** The example pages: what each one imports. */
const pages = {
  login: [
    ...elements("bk-shell-centered", "bk-card", "bk-input-text", "bk-checkbox", "bk-button", "bk-alert", "bk-text"),
    `import "@bk2k/ui/i18n/de.js";`,
    ...icons("light-mode", "dark-mode"),
  ],
  app: [
    ...elements("bk-toolbar", "bk-badge", "bk-chip", "bk-tabs", "bk-tabs-item", "bk-alert", "bk-stat", "bk-facts", "bk-button",
      "bk-cluster", "bk-stack", "bk-grid", "bk-card", "bk-checkbox", "bk-select", "bk-switch", "bk-input-text", "bk-input-number",
      "bk-fieldset", "bk-progress", "bk-table", "bk-code"),
    `import { toast } from "@bk2k/ui/bk-toast-group.js";`,
    `import { confirmDialog } from "@bk2k/ui/confirm.js";`,
    `export { toast, confirmDialog };`,
    `import "@bk2k/ui/i18n/de.js";`,
    ...icons("arrow-up", "arrow-down", "stop", "lock", "lock-open", "logout", "light-mode", "dark-mode", "settings", "dashboard",
      "download", "upload", "visibility"),
  ],
};

/** One page as one file: its size before and after gzip, and the inputs by their share of the output. */
async function measure(lines, conditions) {
  const out = await build({
    stdin: { contents: lines.join("\n"), resolveDir: root, sourcefile: "page.js", loader: "js" },
    bundle: true,
    minify: true,
    format: "esm",
    target: "es2022",
    conditions,
    // As in an app: the package has no tsconfig.json, so the `paths` of the library (`#bk/*` → src/) do not apply.
    tsconfigRaw: "{}",
    write: false,
    metafile: true,
    logLevel: "silent",
    outfile: "page.out.js",
  });
  const code = out.outputFiles[0].contents;
  const gz = gzipSync(code, { level: constants.Z_BEST_COMPRESSION }).length;
  const inputs = Object.entries(Object.values(out.metafile.outputs)[0].inputs)
    .map(([path, { bytesInOutput }]) => ({ path: path.replace(/^node_modules\//, ""), bytes: bytesInOutput }))
    .sort((a, b) => b.bytes - a.bytes);
  return { raw: code.length, gzip: gz, inputs, text: new TextDecoder().decode(code) };
}

/** The modules that the condition `bk-static` replaces (package.json, "imports"), and an English text of i18n.ts. */
const SWAPPED = [/dist\/icons\/load\.js$/, /dist\/icons\/brands\.js$/, /dist\/internal\/english\.js$/, /dist\/internal\/late\/(?!static\.js$)[^/]+\.js$/];
const ENGLISH = "Show more";

const kb = (n) => `${(n / 1024).toFixed(1)} KB`.padStart(9);
const results = {};
for (const [name, lines] of Object.entries(pages)) {
  results[name] = {
    default: await measure(lines, []),
    "bk-static": await measure(lines, ["bk-static"]),
  };
}
// With the condition, a bundle contains no swapped module and no English text. Without it, it contains them.
const errors = [];
for (const [name, byMode] of Object.entries(results)) {
  const has = (r) => SWAPPED.filter((re) => r.inputs.some((i) => re.test(i.path))).map(String);
  const swapped = has(byMode["bk-static"]);
  if (swapped.length) errors.push(`${name} page with bk-static contains ${swapped.join(", ")}`);
  if (byMode["bk-static"].text.includes(ENGLISH)) errors.push(`${name} page with bk-static contains the English texts`);
  if (!byMode.default.text.includes(ENGLISH)) errors.push(`${name} page without a condition has no English texts`);
}
for (const r of Object.values(results).flatMap((m) => Object.values(m))) delete r.text;

if (args.includes("--json")) {
  console.log(JSON.stringify(results, (k, v) => (k === "inputs" ? v.slice(0, top) : v), 2));
} else {
  for (const [name, byMode] of Object.entries(results)) {
    for (const [mode, r] of Object.entries(byMode)) {
      console.log(`\n${name} page, ${mode === "default" ? "no condition" : `--conditions=${mode}`}: ${kb(r.raw)} raw ${kb(r.gzip)} gzip -9`);
      for (const i of r.inputs.slice(0, top)) console.log(`  ${kb(i.bytes)}  ${i.path}`);
    }
  }
}
if (errors.length) {
  for (const e of errors) console.error(`✗ bundle-size: ${e}.`);
  process.exit(1);
}
