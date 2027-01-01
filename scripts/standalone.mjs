// Builds dist/standalone/: the library for a page without a bundler.
//
// The modules in dist/ import "lit" by its bare name, so a browser can not load them from a plain
// folder. Here every element is a file that contains all that it needs: bk-button.js, bk-input-text.js, …,
// with the code they share (lit, the tokens, the internals) in chunks/. auto.js loads the file of
// each bk-* element of the page (src/auto.ts), all.js is the whole library. toast.js, confirm.js, appearance.js,
// bind.js, links.js, modal.js, shortcuts.js, image-edits.js and progress.js contain the functions of the library, for a page that needs a function but not all of all.js.
// lit.js gives the page the Lit of the elements (html, render, repeat, …), so the page renders its own regions with it. tokens.css, reset.css and fonts.css
// (with fonts/) lie beside them, so the folder is all a server has to serve.
//
// Run after tsc: it bundles what tsc wrote to dist/.
import { copyFileSync, cpSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { build } from "vite";

const out = "dist/standalone";
const elements = readdirSync("dist/components").filter((f) => /^bk-[a-z0-9-]+\.js$/.test(f)).map((f) => f.slice(0, -3));
const entry = Object.fromEntries(elements.map((name) => [name, `dist/components/${name}.js`]));
entry.auto = "dist/auto.js";
entry.all = "dist/index.js";
// The German texts, for a page in German that loads single elements (all.js contains them already).
entry["i18n-de"] = "dist/i18n/de.js";
// The whole icon set, for a page whose markup names icons (each element contains the icons that it draws).
entry["icons"] = "dist/icons/core.js";
// The functions, each with the elements that it renders: toast() (bk-toast-group), confirmDialog(), chooseDialog()
// and promptDialog() (bk-dialog), and the appearance (setTheme, initAppearance, setPalette, setTextScale, …).
entry["toast"] = "dist/components/bk-toast-group.js";
entry["confirm"] = "dist/components/confirm.js";
// bind(): properties and listeners through a callback ref, for a page that a framework hydrates.
entry["bind"] = "dist/bind.js";
// setLinkResolver(): the resolver of the links of all elements. The elements share its state through a chunk.
entry["links"] = "dist/links.js";
// isModalOpen() and onModalChange(): the dialogs report to them through a chunk that they share.
entry["modal"] = "dist/modal.js";
// The shortcuts (they share the registry with bk-kbd and bk-tooltip through a chunk), and trackProgress().
entry["shortcuts"] = "dist/shortcuts.js";
entry["image-edits"] = "dist/image-edits.js";
entry["progress"] = "dist/progress.js";
// theme.ts and appearance.ts are two modules: one entry contains both, from a module that the plugin makes up. Vite
// turns the name of an entry into a path, so the plugin compares the end of the path.
entry["appearance"] = "virtual:bk-appearance";
// lit.js: the parts of Lit that a page needs to render its own regions (a live dashboard updates only what changed).
// It is the same Lit as in the elements: the build puts it in one chunk, so a page with lit.js has one copy of Lit.
entry["lit"] = "virtual:bk-lit";
const lit = [
  `export { html, svg, render, nothing, noChange } from "lit";`,
  `export { repeat } from "lit/directives/repeat.js";`,
  `export { live } from "lit/directives/live.js";`,
  `export { ifDefined } from "lit/directives/if-defined.js";`,
  `export { classMap } from "lit/directives/class-map.js";`,
].join("\n");
const appearance = {
  name: "bk-appearance",
  enforce: "pre",
  resolveId: (id) => (id.endsWith("virtual:bk-appearance") ? "\0bk-appearance" : id.endsWith("virtual:bk-lit") ? "\0bk-lit" : null),
  load: (id) => (id === "\0bk-appearance" ? `export * from "${resolve("dist/theme.js")}";\nexport * from "${resolve("dist/appearance.js")}";`
    : id === "\0bk-lit" ? lit : null),
};

// Without groups, each module that two elements share is a file: a page with 20 elements loaded more than 100 files. A group
// puts the modules that at least so many entries use into one file, the most used ones first. So a page loads some code that
// it does not use, but in far fewer files, and the larger files compress better. `links.js` and `modal.js` stay small.
const shared = (name, minShareCount, priority, test) => ({ name, minShareCount, priority, ...(test && { test }) });
const groups = [
  { name: "state", test: /dist[\\/](links|modal)\.js$/, priority: 5 },
  // The look of the page, so `appearance.js` can run in the head without the code of the elements.
  { name: "look", test: /dist[\\/](tokens|palettes|theme|internal[\\/]link-styles)\.js$/, priority: 5 },
  shared("base", 150, 4),
  shared("common", 60, 3),
  shared("icons-shared", 5, 2, /dist[\\/]icons[\\/]set[\\/]/),
  shared("parts", 25, 1),
];

const result = await build({
  configFile: false,
  logLevel: "warn",
  plugins: [appearance],
  build: {
    outDir: out,
    emptyOutDir: true,
    target: "es2022",
    minify: true,
    sourcemap: false,
    lib: { entry, formats: ["es"] },
    rollupOptions: { output: { entryFileNames: "[name].js", chunkFileNames: "chunks/[name]-[hash].js", codeSplitting: { groups } } },
  },
});

// The build is only right when a browser can load every file as it is: each import of a file is
// another file of the build. A bare name such as "lit" would be left as an import of something else.
const fail = (message) => { console.error(`✗ standalone: ${message}`); process.exit(1); };
const chunks = [result].flat().flatMap((r) => r.output).filter((o) => o.type === "chunk");
const written = new Set(chunks.map((c) => c.fileName));
for (const chunk of chunks) {
  const outside = [...chunk.imports, ...chunk.dynamicImports].filter((name) => !written.has(name));
  if (outside.length) fail(`${chunk.fileName} imports ${outside.join(", ")}, which is not in the build.`);
}
// lit.js and the elements share one Lit: a second copy would render the templates of the page with another Lit.
const withLit = chunks.filter((c) => c.moduleIds.some((id) => id.includes("/lit-html/lit-html.js")));
if (withLit.length !== 1) fail(`Lit is in ${withLit.length} files, not in one chunk.`);
const litFile = chunks.find((c) => c.fileName === "lit.js");
if (litFile === withLit[0] || !litFile.imports.includes(withLit[0].fileName)) fail("lit.js does not import the Lit chunk of the elements.");
// A browser finds the imports of a file only when it has the file. A chain of chunks that import chunks costs one
// round trip for each step (up to 9 for an element). So each file also imports all chunks that it needs indirectly,
// at its top. Then the browser loads them all at once, one round trip after the file. The added imports have the
// order in which the browser runs the modules anyway (depth first, each module after its imports). So the order
// of the side effects (define, the tokens) does not change.
const graph = new Map(chunks.map((c) => [c.fileName, c.imports]));
const order = (file) => {
  const seen = new Set([file]);
  const list = [];
  const visit = (f) => {
    if (seen.has(f)) return;
    seen.add(f);
    for (const g of graph.get(f) ?? []) visit(g);
    list.push(f);
  };
  for (const g of graph.get(file)) visit(g);
  return list;
};
// The number of files that a page with these elements loads. When it grows, look at the groups above.
const PAGES = {
  button: [6, ["bk-button"]],
  form: [20, ["bk-shell-centered", "bk-card", "bk-input-text", "bk-button"]],
  app: [60, ["bk-shell-app", "bk-brand", "bk-nav", "bk-nav-item", "bk-menu", "bk-menu-item", "bk-menu-label", "bk-menu-divider", "bk-button", "bk-pane", "bk-page-header",
    "bk-grid", "bk-stack", "bk-image-tile", "bk-dialog", "bk-input-text", "bk-facts", "bk-facts-item", "bk-status-dot"]],
  links: [3, ["links"]],
  appearance: [3, ["appearance"]],
};
for (const [page, [limit, names]] of Object.entries(PAGES)) {
  const files = new Set(names.flatMap((name) => [`${name}.js`, ...order(`${name}.js`)]));
  if (files.size > limit) fail(`the page "${page}" loads ${files.size} files, the limit is ${limit}.`);
}
for (const chunk of chunks) {
  const indirect = order(chunk.fileName).filter((f) => !chunk.imports.includes(f));
  if (!indirect.length) continue;
  const path = join(out, chunk.fileName);
  const from = dirname(chunk.fileName);
  const lines = indirect.map((f) => `import "./${relative(from, f)}";`).join("\n");
  writeFileSync(path, `${lines}\n${readFileSync(path, "utf8")}`);
}

copyFileSync("dist/tokens.css", join(out, "tokens.css"));
copyFileSync("dist/reset.css", join(out, "reset.css"));
// The fonts (scripts/fonts.mjs): fonts.css finds its files in fonts/ beside it.
copyFileSync("dist/fonts.css", join(out, "fonts.css"));
cpSync("dist/fonts", join(out, "fonts"), { recursive: true });
// The bundles contain Lit and the icons. The folder contains their licences.
copyFileSync("THIRD-PARTY-LICENSES.txt", join(out, "THIRD-PARTY-LICENSES.txt"));
const files = [];
const walk = (dir) => readdirSync(dir).forEach((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : files.push(join(dir, f))));
walk(out);
const missing = [...elements, "auto", "all", "i18n-de", "icons", "toast", "confirm", "appearance", "bind", "links", "modal", "lit"].filter((name) => !files.includes(join(out, `${name}.js`)));
if (missing.length) fail(`no file for ${missing.join(", ")}.`);
const kb = (n) => `${Math.round(n / 1024)} kB`;
const size = (f) => statSync(f).size;
console.log(`wrote ${out}/: ${elements.length} elements, auto.js ${kb(size(join(out, "auto.js")))}, all files ${kb(files.reduce((sum, f) => sum + size(f), 0))}`);
