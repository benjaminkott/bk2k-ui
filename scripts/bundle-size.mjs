// Measures two example pages as single-file bundles without code splitting, as an embedded web UI serves them from
// the flash of a device with little storage: esbuild --bundle --minify --format=esm --target=es2022, then gzip -9.
// The pages are in German only and import the package by its name, as an app does. Run it after a build.
//
//   node scripts/bundle-size.mjs            both pages, with and without the conditions `bk-static` and `bk-lang-de`
//   node scripts/bundle-size.mjs --top=30   more of the biggest inputs
//   node scripts/bundle-size.mjs --json     a machine-readable list
//
// The condition `bk-static` (USAGE.md, "A bundle without code splitting") removes the icon loaders, the late loads and
// the English text parts. Without `bk-lang-de`, a page imports `@bk2k/ui/i18n/de.js` (the whole German catalog). With
// `bk-lang-de`, it does not: each element brings its German texts.
import { existsSync } from "node:fs";
import { relative, resolve } from "node:path";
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
  return { raw: code.length, gzip: gz, inputs };
}

/** The modules that the condition `bk-static` replaces (package.json, "imports"). */
const SWAPPED = [/dist\/icons\/load\.js$/, /dist\/icons\/brands\.js$/, /dist\/i18n\/parts\/(en|load)\//, /dist\/internal\/late\/(?!static\.js$)[^/]+\.js$/];

const kb = (n) => `${(n / 1024).toFixed(1)} KB`.padStart(9);
const results = {};
for (const [name, lines] of Object.entries(pages)) {
  const de = lines.filter((l) => !l.includes("i18n/de.js"));
  results[name] = {
    default: await measure(lines, []),
    "bk-static": await measure(lines, ["bk-static"]),
    "bk-lang-de": await measure(de, ["bk-lang-de"]),
    "bk-static,bk-lang-de": await measure(de, ["bk-static", "bk-lang-de"]),
  };
}
// With bk-static, a bundle contains no swapped module. Without it, it contains the English text parts.
const errors = [];
for (const [name, byMode] of Object.entries(results)) {
  const has = (r) => SWAPPED.filter((re) => r.inputs.some((i) => re.test(i.path))).map(String);
  const swapped = has(byMode["bk-static"]);
  if (swapped.length) errors.push(`${name} page with bk-static contains ${swapped.join(", ")}`);
  if (!byMode.default.inputs.some((i) => /dist\/i18n\/parts\/en\//.test(i.path))) errors.push(`${name} page without a condition has no English texts`);
  // With bk-lang-de, the page has the German texts of its elements, but not the whole catalog.
  for (const mode of ["bk-lang-de", "bk-static,bk-lang-de"]) {
    const r = byMode[mode];
    if (r.inputs.some((i) => /dist\/i18n\/de\.js$/.test(i.path))) errors.push(`${name} page with ${mode} contains the whole German catalog`);
    if (!r.inputs.some((i) => /dist\/i18n\/parts\/de\//.test(i.path))) errors.push(`${name} page with ${mode} has no German text parts`);
  }
}

// autoload.js with code splitting, as an app with Vite loads it: the first load (the entry and its static imports), and
// what a page in German loads in total when it shows the elements of the login page or of the app page (with the German
// part of each element).
const autoload = await (async () => {
  const out = await build({
    stdin: { contents: `import "@bk2k/ui/autoload.js";`, resolveDir: root, sourcefile: "page.js", loader: "js" },
    bundle: true, minify: true, format: "esm", target: "es2022", splitting: true, outdir: "out",
    tsconfigRaw: "{}", write: false, metafile: true, logLevel: "silent",
  });
  const files = new Map(out.outputFiles.map((f) => [relative(root, f.path), f.contents]));
  const outputs = out.metafile.outputs;
  const gz = (names) => [...names].reduce((sum, n) => sum + gzipSync(files.get(n), { level: constants.Z_BEST_COMPRESSION }).length, 0);
  const raw = (names) => [...names].reduce((sum, n) => sum + files.get(n).length, 0);
  // A file with the files that it imports statically.
  const closure = (start, set = new Set()) => {
    if (set.has(start)) return set;
    set.add(start);
    for (const i of outputs[start].imports) if (i.kind === "import-statement") closure(i.path, set);
    return set;
  };
  const entry = Object.keys(outputs).find((n) => outputs[n].entryPoint === "page.js");
  const first = closure(entry);
  const chunkOf = (tag) => Object.keys(outputs).find((n) => outputs[n].entryPoint?.endsWith(`dist/components/${tag}.js`));
  const result = { first: { raw: raw(first), gzip: gz(first) } };
  for (const [name, lines] of Object.entries(pages)) {
    const set = new Set(first);
    for (const l of lines) {
      const tag = /@bk2k\/ui\/(bk-[a-z0-9-]+)\.js/.exec(l)?.[1];
      if (tag && l.startsWith("import \"")) closure(chunkOf(tag), set);
    }
    // The page is in German: each element loads its German part.
    for (const n of [...set]) {
      for (const i of outputs[n].imports) if (i.kind === "dynamic-import" && /i18n\/parts\/de\//.test(outputs[i.path].entryPoint ?? "")) closure(i.path, set);
    }
    result[name] = { raw: raw(set), gzip: gz(set) };
  }
  if (result.first.gzip > 30 * 1024) errors.push(`autoload.js: the first load is ${kb(result.first.gzip).trim()} after gzip`);
  return result;
})();
results.autoload = autoload;

if (args.includes("--json")) {
  console.log(JSON.stringify(results, (k, v) => (k === "inputs" ? v.slice(0, top) : v), 2));
} else {
  for (const [name, byMode] of Object.entries(results)) {
    if (name === "autoload") continue;
    for (const [mode, r] of Object.entries(byMode)) {
      console.log(`\n${name} page, ${mode === "default" ? "no condition" : `--conditions=${mode}`}: ${kb(r.raw)} raw ${kb(r.gzip)} gzip -9`);
      for (const i of r.inputs.slice(0, top)) console.log(`  ${kb(i.bytes)}  ${i.path}`);
    }
  }
  console.log(`\nautoload.js with code splitting, no condition, a page in German:`);
  for (const [name, r] of Object.entries(autoload)) {
    console.log(`  ${(name === "first" ? "first load" : `with the ${name} elements`).padEnd(28)}${kb(r.raw)} raw ${kb(r.gzip)} gzip -9`);
  }
}
if (errors.length) {
  for (const e of errors) console.error(`✗ bundle-size: ${e}.`);
  process.exit(1);
}
