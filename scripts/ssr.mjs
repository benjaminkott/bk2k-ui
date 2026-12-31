// Server rendering: every component renders in Node with @lit-labs/ssr, then upgrades over that HTML in Chromium.
//
//   node scripts/ssr.mjs                  all components (needs the build in dist/)
//   node scripts/ssr.mjs --filter=bk-tab  the components whose tag starts with the filter
//   node scripts/ssr.mjs --dev            the development builds of lit: longer error messages
//
// The Node part renders `<bk-x>Text</bk-x>` into HTML with Declarative Shadow DOM. The browser part
// loads that HTML as an app does: tokens.css as a link, the hydrate support of @lit-labs/ssr-client
// first (an app loads it for its own elements), then the component. A component renders over the
// HTML of the server (src/internal/server.ts). The check fails when a component throws on the
// server, renders no shadow root, throws or logs an error when it upgrades, or then differs from the
// same element that the browser renders on its own. The run takes the check lock.

import { createServer } from "node:http";
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { lockChecks } from "./lock.mjs";
import { parseArgs, pool } from "./storybook.mjs";

const args = parseArgs();
const root = resolve(import.meta.dirname, "..");
const packageImports = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).imports;
const dist = join(root, "dist", "components");
if (!existsSync(dist)) {
  console.log("✗ no build in dist/: run make build first");
  process.exit(1);
}
await lockChecks("ssr", { quick: true });

// Node: render every component. @lit-labs/ssr installs its DOM shim when it loads.
const { render } = await import("@lit-labs/ssr");
const { collectResult } = await import("@lit-labs/ssr/lib/render-result.js");
const { html, unsafeStatic } = await import("lit/static-html.js");

const tags = readdirSync(dist)
  .filter((f) => /^bk-[\w-]+\.js$/.test(f))
  .map((f) => f.slice(0, -3))
  .filter((t) => t.startsWith(args.filter))
  .sort();
const failed = [];
const rendered = [];
for (const tag of tags) {
  try {
    await import(join(dist, `${tag}.js`));
    const t = unsafeStatic(tag);
    const out = await collectResult(render(html`<${t}>Text</${t}>`));
    if (!out.includes("shadowroot")) failed.push(`✗ ${tag}: the server renders no shadow root`);
    else rendered.push({ tag, out });
  } catch (e) {
    failed.push(`✗ ${tag}: the server throws: ${String(e?.message ?? e).split("\n")[0]}`);
  }
}

// Browser: serve the build and the lit packages, then upgrade each rendered component.
const TYPES = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".map": "application/json" };
// `--dev`: the development builds of lit, which give longer error messages.
const dev = args.flags.includes("--dev");
const modules = (name, built = true) => `/node_modules/${name}/${dev && built ? "development/" : ""}`;
const importMap = {
  imports: {
    lit: "/node_modules/lit/index.js",
    "lit/": modules("lit", false),
    "lit-html": `${modules("lit-html")}lit-html.js`,
    "lit-html/": modules("lit-html"),
    "lit-element/": modules("lit-element"),
    "@lit/reactive-element": `${modules("@lit/reactive-element")}reactive-element.js`,
    "@lit/reactive-element/": modules("@lit/reactive-element"),
    "@lit-labs/ssr-client/": modules("@lit-labs/ssr-client"),
    // The subpath imports of package.json without a condition (a bundler or Node reads them from package.json).
    // A pattern with one target for every match (`#bk/i18n/parts/de/*.js` → empty.js) maps to /one/<target>/, and the
    // server answers every path below it with the target.
    ...Object.fromEntries(Object.entries(packageImports).map(([name, { default: path }]) => {
      const target = path.replace(/^\.\//, "/");
      return [name.split("*")[0], name.includes("*") && !target.includes("*") ? `/one${target}/` : target.split("*")[0]];
    })),
  },
};
// The page is German and the server renders in English: the language must follow the page after the upgrade.
const pages = new Map(rendered.map(({ tag, out }) => [`/${tag}.html`, `<!doctype html><html lang="de"><head><meta charset="utf-8">
<script type="importmap">${JSON.stringify(importMap)}</script>
<link rel="stylesheet" href="/dist/tokens.css">
<script type="module">
import "@lit-labs/ssr-client/lit-element-hydrate-support.js";
import "/dist/components/${tag}.js";
</script></head><body>${out}</body></html>`]));
const server = createServer((req, res) => {
  let path = decodeURIComponent(req.url.split("?")[0]);
  const one = /^\/one(\/.+?\.js)\//.exec(path);
  if (one) path = one[1];
  if (pages.has(path)) {
    res.writeHead(200, { "content-type": "text/html" });
    res.end(pages.get(path));
    return;
  }
  const file = join(root, path);
  if (!file.startsWith(root) || !statSync(file, { throwIfNoEntry: false })?.isFile()) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${server.address().port}`;

const results = await pool({
  jobs: rendered,
  workers: args.workers,
  newPage: (browser) => browser.newPage(),
  run: async (page, { tag }) => {
    const errors = [];
    const onConsole = (m) => { if (m.type() === "error") errors.push(m.text()); };
    const onError = (e) => errors.push(e.message);
    page.on("console", onConsole);
    page.on("pageerror", onError);
    try {
      await page.goto(`${base}/${tag}.html`, { waitUntil: "load" });
      // After the upgrade the element must look like one that the browser renders on its own: a
      // value that kept the version of the server is stale.
      const result = await page.evaluate(async (t) => {
        const frames = async (n) => { for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(() => setTimeout(r))); };
        await customElements.whenDefined(t);
        const el = document.querySelector(t);
        // Texts in the language of the page load late (src/i18n.ts): wait until each element rendered them.
        const { textsLoaded } = await import("/dist/i18n.js");
        const texts = async () => { while (await textsLoaded()) await frames(1); };
        await el.updateComplete;
        await texts();
        await frames(3);
        const box = document.createElement("div");
        box.innerHTML = `<${t}>Text</${t}>`;
        document.body.append(box);
        await box.firstElementChild.updateComplete;
        await texts();
        await frames(3);
        // A tree of tags, attributes and text, through shadow roots. Numbers in values are ids and counters.
        const snap = (node) => {
          if (node.nodeType === Node.TEXT_NODE) return node.textContent.replace(/\s+/g, " ").trim();
          if (node.nodeType !== Node.ELEMENT_NODE || ["STYLE", "SCRIPT", "TEMPLATE"].includes(node.tagName)) return "";
          // The rulers of keptLength() come in the first frame: before or after the first render.
          if (node.localName === "span" && node.style.contain === "strict") return "";
          const attrs = [...node.attributes].filter((a) => a.name !== "defer-hydration").map((a) => `${a.name}=${a.value.replace(/\d+/g, "#")}`).sort().join(" ");
          const inner = [...(node.shadowRoot?.childNodes ?? []), ...node.childNodes].map(snap).filter(Boolean).join("");
          return `<${node.localName}${attrs ? " " + attrs : ""}>${inner}</${node.localName}>`;
        };
        return { shadow: !!el.shadowRoot, upgraded: snap(el), fresh: snap(box.firstElementChild) };
      }, tag);
      if (!result.shadow) errors.push("no shadow root after the upgrade");
      else if (result.upgraded !== result.fresh) {
        const a = result.upgraded, b = result.fresh;
        let i = 0;
        while (a[i] === b[i]) i++;
        errors.push(`differs from a browser render: …${a.slice(Math.max(0, i - 60), i + 60)}… instead of …${b.slice(Math.max(0, i - 60), i + 60)}…`);
      }
    } finally {
      page.off("console", onConsole);
      page.off("pageerror", onError);
    }
    return errors.length ? `✗ ${tag}: upgrade: ${errors[0].split("\n")[0]}` : null;
  },
  onError: ({ tag }, e) => `✗ ${tag}: could not upgrade (${e.message.split("\n")[0]})`,
});
server.close();
failed.push(...results.filter(Boolean));
if (failed.length) console.log(failed.join("\n"));
console.log(failed.length ? `\n${failed.length} of ${tags.length} components fail to render on the server or to upgrade over its HTML` : `✓ all ${tags.length} components render on the server and upgrade over its HTML`);
process.exit(failed.length ? 1 : 0);
