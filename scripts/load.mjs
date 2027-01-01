// Measures how a page of an app loads. Vite builds the page from the package (after `make build`), as an app does, and an HTTP/2
// server sends it over a slow connection: a delay of 100 ms for each request, 10 Mbit/s.
// It counts what a user waits for: the requests, the rounds of requests one after the other, the time until all elements show, the renders
// of each element until then, and how much the page moves. It fails above the limits of a page.
// Usage: node scripts/load.mjs [--filter=<page>] [--list]   (--list: the files that load, by round)
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createSecureServer } from "node:http2";
import { gzipSync } from "node:zlib";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { build } from "vite";
import { lockChecks } from "./lock.mjs";

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")).map(([k, v]) => [k, v ?? true]));
await lockChecks("load", { quick: true });
if (!existsSync("dist/index.js")) { console.error("✗ load: there is no build. Run `make build` first."); process.exit(1); }
const OUT = resolve(`.run/load/${process.pid}`), DELAY = 100;
mkdirSync(OUT, { recursive: true });
process.on("exit", () => rmSync(OUT, { recursive: true, force: true }));

const rows = Array.from({ length: 20 }, (_, i) => `<tr data-key="${i}"><td>Record ${i}</td><td>${i * 7}</td><td><bk-chip tone="success">Open</bk-chip></td></tr>`).join("");
const app = `<bk-shell-app heading="Paylark">
  <bk-nav slot="sidebar" label="Main"><bk-nav-item href="#" icon="home" current>Home</bk-nav-item><bk-nav-item href="#a" icon="settings">Settings</bk-nav-item></bk-nav>
  <bk-page-header heading="Records"><bk-button slot="actions" variant="solid" icon="add">Add</bk-button></bk-page-header>
  <bk-stack><bk-input-search label="Search"></bk-input-search>
  <bk-tabs label="Views"><bk-tabs-item value="a">All</bk-tabs-item><bk-tabs-item value="b">Mine</bk-tabs-item><bk-tabs-panel value="a">
  <bk-table selection="multiple" label="Records"><table><thead><tr><th>Name</th><th>Count</th><th>State</th></tr></thead><tbody>${rows}</tbody></table></bk-table>
  </bk-tabs-panel><bk-tabs-panel value="b">Mine</bk-tabs-panel></bk-tabs>
  <bk-pagination page="1" total="200" page-size="20"></bk-pagination></bk-stack></bk-shell-app>`;
const form = `<bk-shell-centered><bk-card heading="Sign in"><bk-stack><bk-input-text label="E-mail" type="email" required></bk-input-text>
  <bk-input-text label="Password" type="password"></bk-input-text><bk-select label="Role" clearable><option>One</option><option>Two</option></bk-select>
  <bk-input-date label="Date"></bk-input-date><bk-checkbox>Keep me signed in</bk-checkbox><bk-button variant="solid">Sign in</bk-button></bk-stack></bk-card></bk-shell-centered>`;
/** The pages with the limits: rounds after the first script, requests, renders of the element that renders most, moved share of the page. */
const PAGES = {
  "app": { html: app, lang: "en", width: 1280 },
  "app-german": { html: app, lang: "de", width: 1280 },
  // A phone draws its scroll bars over the page.
  "app-phone": { html: app, lang: "en", width: 390, phone: true },
  "form": { html: form, lang: "en", width: 1280 },
  "form-german": { html: form, lang: "de", width: 1280 },
};
const LIMITS = { rounds: 1, requests: 6, renders: 2, shift: 0.05 };

const names = Object.keys(PAGES).filter((n) => !args.filter || n.startsWith(args.filter));
const all = (html, find) => [...new Set([...html.matchAll(find)].map((m) => m[1]))];
const script = (html) => [...all(html, /<(bk-[a-z-]+)/g).map((tag) => `import "@bk2k/ui/${tag}.js";`), ...all(html, / icon="([a-z-]+)"/g).map((name) => `import "@bk2k/ui/icons/${name}.js";`)].join("\n");
for (const name of names) {
  const { html, lang } = PAGES[name], root = join(OUT, name);
  mkdirSync(root, { recursive: true });
  writeFileSync(join(root, "main.js"), script(html));
  writeFileSync(join(root, "index.html"), `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/${name}/tokens.css" data-bk-tokens><script type="module" src="./main.js"></script></head><body>${html}</body></html>`);
  await build({ root, configFile: false, base: `/${name}/`, logLevel: "error", build: { outDir: join(OUT, "out", name), target: "es2024", modulePreload: true } });
  cpSync("dist/tokens.css", join(OUT, "out", name, "tokens.css"));
}
execFileSync("openssl", ["req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes", "-keyout", join(OUT, "key.pem"), "-out", join(OUT, "cert.pem"), "-days", "2", "-subj", "/CN=localhost"], { stdio: "ignore" });

const log = [];
const server = createSecureServer({ key: readFileSync(join(OUT, "key.pem")), cert: readFileSync(join(OUT, "cert.pem")) }, (req, res) => {
  const path = new URL(req.url, "http://x").pathname, html = path.endsWith("/");
  const file = join(OUT, "out", html ? `${path}index.html` : path);
  if (!existsSync(file)) return res.writeHead(404).end();
  const zip = gzipSync(readFileSync(file)), at = performance.now();
  if (path.endsWith(".js")) log.push({ path: path.split("/").at(-1), at, kb: zip.length / 1024 });
  setTimeout(() => res.writeHead(200, { "content-type": html ? "text/html" : path.endsWith(".css") ? "text/css" : "text/javascript", "content-encoding": "gzip" }).end(zip), html ? 0 : DELAY + zip.length / 1250);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
let failed = 0;
for (const name of names) {
  const { width, phone = false } = PAGES[name], page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: phone, hasTouch: phone, reducedMotion: "reduce", ignoreHTTPSErrors: true });
  await page.addInitScript(() => {
    // Counts the renders of each element: Lit calls performUpdate for each one.
    const renders = (window.__renders = new Map()), define = customElements.define.bind(customElements);
    window.__shift = 0; window.__last = 0;
    customElements.define = (tag, ctor, options) => {
      const proto = ctor.prototype, perform = proto.performUpdate;
      proto.performUpdate = function () { if (this.isUpdatePending) { renders.set(this, (renders.get(this) ?? 0) + 1); window.__last = performance.now(); } return perform.call(this); };
      return define(tag, ctor, options);
    };
    new PerformanceObserver((list) => { for (const e of list.getEntries()) window.__shift += e.value; }).observe({ type: "layout-shift", buffered: true });
  });
  log.length = 0;
  await page.goto(`https://127.0.0.1:${server.address().port}/${name}/`);
  await page.waitForLoadState("networkidle"); await page.waitForTimeout(300);
  const got = await page.evaluate(() => ({ last: Math.round(window.__last), shift: +window.__shift.toFixed(3), all: window.__renders.size, sum: [...window.__renders.values()].reduce((a, b) => a + b, 0), most: [...window.__renders].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([el, n]) => `${el.localName} ${n}`) }));
  await page.close();
  const scripts = [...log].sort((a, b) => a.at - b.at);
  // A new round starts with a request that waited for an earlier answer.
  let rounds = -1, since = -Infinity;
  for (const s of scripts) { if (s.at - since > DELAY * 0.8) { rounds++; since = s.at; } s.round = rounds; }
  const kb = scripts.reduce((n, s) => n + s.kb, 0), renders = Number(got.most[0]?.split(" ")[1] ?? 0);
  const bad = [rounds > LIMITS.rounds && `${rounds} rounds, at most ${LIMITS.rounds}`, scripts.length > LIMITS.requests + 1 && `${scripts.length} files, at most ${LIMITS.requests + 1}`, renders > LIMITS.renders && `an element renders ${renders}×, at most ${LIMITS.renders}×`, got.shift > LIMITS.shift && `the page moves by ${got.shift}, at most ${LIMITS.shift}`].filter(Boolean);
  if (bad.length) failed++;
  console.log(`${bad.length ? "✗" : "✓"} ${name}: complete after ${got.last} ms, ${scripts.length} files (${kb.toFixed(0)} kB) in ${rounds + 1} rounds, ${got.all} elements with ${got.sum} renders, moved ${got.shift}; most: ${got.most.join(", ")}`);
  for (const b of bad) console.log(`    ${b}`);
  if (args.list) for (const s of scripts) console.log(`    round ${s.round} ${s.kb.toFixed(1).padStart(6)} kB ${s.path}`);
}
await browser.close(); server.close();
console.log(failed ? `✗ ${failed} of ${names.length} pages above a limit` : `✓ ${names.length} pages load within the limits`);
process.exit(failed ? 1 : 0);
