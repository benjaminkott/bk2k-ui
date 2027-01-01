// Measures each story: how it renders, what it does while nothing happens, and what it leaves behind.
// It fails for a story above a limit (see `faults`).
// The numbers are counts (layouts, updates, listeners), not times: they are the same on a slow machine.
// Usage: node scripts/perf.mjs [--filter=<story-id prefix>] [--shard=1/4] [--workers=<n>] [--json=<file>]
//   --why     what keeps an element that left the page
//   --forced  which functions force the styles and the layout before the first frame
//   --use     what a user does: hover, keys, clicks, the wheel, a new width. The renders, the layouts and the time of each step
//             (with --forced: which functions force them)
//   --who     which functions ask for a second update at the start
import { build } from "esbuild";
import { globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";
import { lockChecks } from "./lock.mjs";
import { retainers } from "./perf/retainers.mjs";

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")).map(([k, v]) => [k, v ?? true]));
await lockChecks("perf", { quick: !!args.filter });
const OUT = resolve(`.run/perf/${process.pid}`), COPIES = 10;
mkdirSync(OUT, { recursive: true });
process.on("exit", () => rmSync(OUT, { recursive: true, force: true }));

// The stories of the components. The examples and the patterns only join the same elements: `--all` measures them too.
const files = globSync(args.all ? "src/**/*.stories.ts" : "src/components/*.stories.ts").sort();
await build({
  stdin: { contents: `import "./scripts/perf/page.ts"; import "./src/icons/core.ts"; import { adoptTokens } from "./src/tokens.ts";\n${files.map((f, i) => `import * as s${i} from "./${f}";`).join("\n")}\nadoptTokens(); __perf.register([${files.map((_, i) => `s${i}`)}]); __perf.ready = true;`, resolveDir: process.cwd(), loader: "ts" },
  bundle: true, ignoreAnnotations: true, splitting: true, format: "esm", outdir: OUT, entryNames: "main", tsconfig: "tsconfig.json", conditions: ["production"], logLevel: "error",
  loader: { ".css": "empty", ".glb": "file", ".3mf": "file", ".svg": "file", ".png": "file", ".jpg": "file", ".webp": "file", ".woff2": "file" },
});
const css = readFileSync(".storybook/preview.css", "utf8").replace(/@import[^;]+;/g, "");
const TYPES = { ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = createServer((req, res) => {
  const path = new URL(req.url, "http://x").pathname;
  if (path === "/") return res.setHeader("content-type", "text/html").end(`<!doctype html><html lang="en" data-theme="light"><meta charset="utf-8"><style>${css}</style><body></body></html>`);
  try { res.setHeader("content-type", TYPES[extname(path)] ?? "application/octet-stream").end(readFileSync(join(OUT, path))); } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({ args: ["--js-flags=--expose-gc"], ignoreDefaultArgs: ["--hide-scrollbars"] });
const open = async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  const early = (e) => console.log(`✗ the page: ${e.message.split("\n")[0]}`);
  page.on("pageerror", early);
  await page.goto(base);
  await page.addScriptTag({ url: `${base}main.js`, type: "module" });
  await page.waitForFunction("window.__perf?.ready", null, { timeout: 20000 });
  page.off("pageerror", early);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  return { page, cdp, metrics: async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value])), gc: async () => { for (let i = 0; i < 2; i++) await cdp.send("HeapProfiler.collectGarbage"); } };
};
/** The last call: it tells where a story does not end. */
const last = new WeakMap();
const call = (page, name, ...a) => last.set(page, name) && page.evaluate(([name, a]) => window.__perf[name](...a), [name, a]);

/** What a story may do on purpose, with the reason. */
const KNOWN = {
  // Each of its waveforms reads its own bar width before it draws.
  "display-audio-waveform--states": ["layouts"],
  // Each narrow width tries the next shorter form until one fits.
  "navigation-pagination--narrow": ["updates"],
  // One of its recorders runs: it shows the time.
  "forms-audio-recorder--states": ["quiet"],
  "forms-audio-recorder--actions": ["quiet"],
  // The timer of the story ends itself at its next run.
  "feedback-progress--time-left": ["left"],
  "feedback-progress--running": ["left"],
};

/** The limits. They are counts of one copy of the story, so the result is the same on each machine. */
const faults = (r) => {
  if (r.failed) return [`does not end: ${r.failed}`];
  const known = KNOWN[r.id] ?? [], list = [], say = (kind, bad, text) => { if (bad && !known.includes(kind)) list.push(text); };
  const names = (map) => Object.entries(map).map(([k, n]) => `${k} ${n}`).join(", ");
  say("errors", r.errors.length, `an error: ${r.errors[0]}`);
  // The browser keeps one copy in its own caches. A leak keeps each copy.
  const leaks = Object.fromEntries(Object.entries(r.retained).filter(([tag, n]) => n > 2 * (r.tags[tag] ?? 1)));
  say("leaks", Object.keys(leaks).length, `elements stay in the memory after they left the page: ${names(leaks)} (--why)`);
  say("left", Object.keys(r.left).length, `global listeners stay after the elements left: ${names(r.left)}`);
  say("left", r.leftIntervals > 0, `${r.leftIntervals} intervals run after the elements left`);
  // The browser also counts the layouts of the page in each <iframe>: one to three, as fast as it loads.
  const most = 3.5 + (3 * r.pages) / COPIES;
  say("layouts", r.forced > COPIES * most, `${r.forced / COPIES} forced layouts before the first frame, at most ${most}: read the layout with readSoon() or a LayoutController (--forced)`);
  say("quiet", r.idle.updates || r.noise, `renders while nothing happens: ${names({ ...r.idle.why, ...r.noiseWhy })}`);
  say("quiet", r.idle.frames, `${r.idle.frames} animation frames while nothing happens`);
  say("listeners", r.listeners > 12, `${r.listeners} global listeners, at most 12: ${names(r.listenerNames)}`);
  say("updates", r.settled > 2 * r.elements + 3, `${r.settled} renders of ${r.elements} elements at the start, at most two for each and three more (--who)`);
  return list;
};

/**
 * The limits of one step of a user: `renders` and `layouts` are the mean of the steps, `most` is what one element may render
 * in one step. A click is several events (press, focus, release, click) and can open a list or a dialog, so its content
 * renders too. A new width can change each element of a
 * story, so only `most` counts there.
 */
const STEP = {
  hover: { renders: 2, layouts: 2, most: 2 }, wheel: { renders: 2, layouts: 1, most: 2 }, tab: { renders: 2.5, layouts: 6, most: 2 },
  keys: { renders: 6, layouts: 3.5, most: 3 }, type: { renders: 4.5, layouts: 6, most: 3 }, click: { renders: 40, layouts: 15, most: 4 }, resize: { renders: Infinity, layouts: 6, most: 2 },
};

/** What a story may do on purpose while a user uses it, with the reason. A key is the start of the id of a story. */
const KNOWN_USE = {
  // The arrow keys change between the tree and the text: each change builds a new tree.
  "display-json-browser--": ["keys renders"],
  // The image tells its state in steps: the ratio of the thumbnail, the size, loaded. Here all of them come within one frame.
  "display-image-viewer--": ["keys most", "click most"],
  "overlays-lightbox--": ["click most"],
  // The colours move below the pointer, so their tooltips open and close.
  "display-model-viewer--": ["resize layouts"],
  // The task that the button starts still runs: the story moves its bar once a second.
  "feedback-toast--progress": ["left"],
};

const useFaults = (r) => {
  if (r.failed) return [`does not end: ${r.failed}`];
  const known = Object.entries(KNOWN_USE).filter(([k]) => r.id.startsWith(k)).flatMap(([, list]) => list), list = [];
  if (r.errors.length) list.push(`an error: ${r.errors[0]}`);
  const left = Object.entries(r.left).map(([k, n]) => `${k} ${n}`).join(", ");
  if (left) list.push(`global listeners stay after the use: ${left}`);
  if (r.leftIntervals > 0 && !known.includes("left")) list.push(`${r.leftIntervals} intervals run after the use`);
  for (const [step, u] of Object.entries(r.use)) {
    const say = (kind, bad, text) => { if (bad && !known.includes(`${step} ${kind}`)) list.push(`${step}: ${text}`); }, at = STEP[step];
    const why = Object.entries(u.why).slice(0, 4).map(([k, n]) => `${k} ${n}`).join(", ");
    say("renders", u.renders > at.renders, `${u.renders} renders for each step, at most ${at.renders}: ${why}`);
    say("layouts", u.layouts > at.layouts, `${u.layouts} layouts for each step, at most ${at.layouts} (--use --forced)`);
    say("most", u.most.renders > at.most, `one ${u.most.tag} renders ${u.most.renders} times in one step, at most ${at.most}: ${why}`);
  }
  return list;
};

const measure = async ({ page, cdp, metrics, gc }, { id }) => {
  const errors = [], onError = (e) => errors.push(e.message.split("\n")[0]);
  page.on("pageerror", onError);
  try {
    // Once first: what a module keeps for all its elements is no leak and no cost of each element.
    await call(page, "mount", id, 1); const first = await call(page, "settle", 120);
    const again = await call(page, "again"), idle = await call(page, "idle", 150), noise = await call(page, "noise"), elements = await call(page, "elements"), tags = await call(page, "tags");
    await call(page, "clear"); await call(page, "settle", 20);
    const before = await call(page, "live"), a = await metrics();
    const ms = await call(page, "mount", id, COPIES), b = await metrics(), pages = page.frames().length - 1;
    const settled = await call(page, "settle", 50), c = await metrics();
    const using = await call(page, "live");
    await call(page, "open"); await call(page, "forget"); await call(page, "keep"); await call(page, "clear"); await call(page, "settle", 60);
    const after = await call(page, "live"); await gc();
    let retained = await call(page, "retained");
    // A timer that still runs is no leak: look again after it.
    if (Object.keys(retained).length) { await call(page, "settle", 2500); await gc(); retained = await call(page, "retained"); }
    if (args.why && Object.keys(retained).length) console.log((await retainers(cdp, Object.keys(retained).slice(0, 3))).map((l) => `  ${id} ${l}`).join("\n"));
    const left = Object.fromEntries(Object.entries(after.names).map(([k, n]) => [k, n - (before.names[k] ?? 0)]).filter(([, n]) => n > 0));
    return {
      id, elements, tags, pages, ms: +(ms / COPIES).toFixed(2), forced: b.LayoutCount - a.LayoutCount, forcedStyles: b.RecalcStyleCount - a.RecalcStyleCount, layouts: c.LayoutCount - b.LayoutCount,
      updates: first.updates, twice: first.reasons, again: again.updates, againWhy: again.reasons, idle: { updates: idle.updates, frames: idle.frames, timers: idle.timers, why: idle.reasons }, noise: noise.updates, noiseWhy: noise.reasons,
      listeners: (using.listeners - before.listeners) / COPIES, listenerNames: Object.fromEntries(Object.entries(using.names).map(([k, n]) => [k, (n - (before.names[k] ?? 0)) / COPIES]).filter(([, n]) => n > 0)),
      left, leftIntervals: after.intervals - before.intervals, retained, errors, settled: settled.updates / COPIES,
    };
  } finally { page.off("pageerror", onError); }
};

const TRACE = { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.stack", "disabled-by-default-v8.cpu_profiler"] };
/** The functions that forced the styles and the layout in the trace that ends now, each at least `least` times. */
const forcedIn = async (least) => {
  const events = JSON.parse((await browser.stopTracing()).toString()).traceEvents, by = new Map();
  for (const e of events) {
    if (e.name !== "Layout" && e.name !== "UpdateLayoutTree") continue;
    const stack = e.args?.beginData?.stackTrace;
    if (!stack?.length && !(args.use && e.name === "Layout")) continue;
    const key = `${e.name === "Layout" ? "layout" : "styles"} ${stack?.length ? stack.slice(0, 5).map((f) => f.functionName || "()").join(" < ") : "of a frame"}`, [n, ms] = by.get(key) ?? [0, 0];
    by.set(key, [n + 1, ms + (e.dur ?? 0) / 1000]);
  }
  return [...by].sort((a, b) => b[1][0] - a[1][0]).filter(([, [n]]) => n >= least).slice(0, 12).map(([k, [n, ms]]) => `    ${n}× ${ms.toFixed(1)} ms ${k}`);
};

/** Which functions force the styles and the layout before the first frame. */
const forcedBy = async (page, id) => {
  await call(page, "mount", id, 1); await call(page, "settle", 50); await call(page, "clear"); await call(page, "settle", 20);
  await browser.startTracing(page, TRACE);
  await call(page, "mount", id, COPIES);
  const lines = await forcedIn(COPIES / 2);
  await call(page, "clear");
  return lines;
};

/** What a user does with the first copy of a story. Real input, one frame for each step. */
const use = async ({ page, metrics }, { id }) => {
  await page.mouse.move(1279, 799);
  const before = await call(page, "live");
  await call(page, "mount", id, 1); await call(page, "settle", 80); await call(page, "bring"); await call(page, "settle", 0);
  const at = await call(page, "places"), out = {}, frame = () => call(page, "frame"), stop = Date.now() + 15000;
  const act = async (name, steps) => {
    if (!steps.length) return;
    if (args.forced) await browser.startTracing(page, TRACE);
    await call(page, "take"); const a = await metrics(); let n = 0;
    for (const step of steps) { if (Date.now() > stop) break; await step(); await frame(); n++; }
    const b = await metrics(), got = await call(page, "take"), ms = (k) => +(((b[k] - a[k]) * 1000) / n).toFixed(2);
    if (args.forced) { const lines = await forcedIn(1); if (lines.length) console.log(`${id} ${name}, ${n} steps\n${lines.join("\n")}`); }
    if (n) out[name] = { steps: n, renders: +(got.updates / n).toFixed(2), most: got.most, tags: got.tags, why: got.reasons, layouts: +((b.LayoutCount - a.LayoutCount) / n).toFixed(2), script: ms("ScriptDuration"), styles: ms("RecalcStyleDuration"), layout: ms("LayoutDuration"), task: ms("TaskDuration") };
  };
  const range = (n) => Array.from({ length: n }, (_, i) => i), press = (key) => () => page.keyboard.press(key);
  const errors = [], onError = (e) => errors.push(e.message.split("\n")[0]);
  page.on("pageerror", onError);
  try {
    // The first move over a place can load a part or open a tooltip: the way back measures the hover alone.
    const way = range(12).map((i) => () => page.mouse.move(at.x + (at.width * (i + 0.5)) / 12, at.y + at.height * (0.25 + 0.5 * ((i * 5) % 12) / 12)));
    await act("hover", way);
    await page.mouse.move(1279, 799); await frame();
    if (at.scroller) { await page.mouse.move(at.scroller.x, at.scroller.y); await frame(); await act("wheel", range(8).map((i) => () => page.mouse.wheel(i % 2 ? 40 : 0, i < 5 ? 60 : -60))); }
    await act("tab", range(6).map(() => press("Tab")));
    await act("keys", ["ArrowDown", "ArrowRight", "ArrowDown", "ArrowUp", "ArrowLeft", "Home", "End", "Escape"].map(press));
    const { clicks } = at;
    await act("click", clicks.map(({ x, y }) => () => page.mouse.click(x, y)));
    await act("type", ["a", "b", "1", "2", "Backspace"].map(press));
    await press("Escape")(); await press("Escape")(); await frame();
    const width = at.width;
    await act("resize", range(8).map((i) => () => call(page, "width", width * (1 - 0.05 * (i < 4 ? i + 1 : 8 - i)))));
  } finally { page.off("pageerror", onError); await call(page, "clear"); await call(page, "settle", 60); }
  const after = await call(page, "live"), left = Object.fromEntries(Object.entries(after.names).map(([k, n]) => [k, n - (before.names[k] ?? 0)]).filter(([, n]) => n > 0));
  return { id, use: out, errors, left, leftIntervals: after.intervals - before.intervals };
};

const probe = await open();
let jobs = await call(probe.page, "ids");
if (args.filter) jobs = jobs.filter((s) => args.filter.split(",").some((f) => s.id.startsWith(f)));
if (args.shard) { const [i, n] = args.shard.split("/").map(Number); jobs = jobs.filter((_, k) => k % n === i - 1); }
const results = [], total = jobs.length, queue = [...jobs];
if (args.forced && !args.use) { for (const { id } of jobs) { const lines = await forcedBy(probe.page, id); if (lines.length) console.log(`${id}\n${lines.join("\n")}`); } await browser.close(); process.exit(0); }
if (args.who) {
  const all = new Map();
  for (const { id } of jobs) {
    await call(probe.page, "who"); await call(probe.page, "mount", id, 1); await call(probe.page, "settle", 120);
    for (const [k, n] of await call(probe.page, "callers")) { const known = all.get(k) ?? [0, id]; all.set(k, [known[0] + n, known[1]]); }
    await call(probe.page, "clear"); await call(probe.page, "settle", 0);
  }
  for (const [k, [n, id]] of [...all].sort((a, b) => b[1][0] - a[1][0]).slice(0, Number(args.who === true ? 60 : args.who))) console.log(`${n} ${k} (${id})`);
  await browser.close(); process.exit(0);
}
let told = Date.now();
const save = () => { mkdirSync(".run/perf", { recursive: true }); writeFileSync(args.json ?? ".run/perf/results.json", JSON.stringify(results.sort((a, b) => (a.id < b.id ? -1 : 1)), null, 1)); };
await Promise.all(Array.from({ length: Math.min(args.forced ? 1 : Number(args.workers ?? (args.use ? 4 : 2)), total) }, async (_, k) => {
  let tab = k ? await open() : probe, used = 0;
  for (let job; (job = queue.shift());) {
    const limit = new Promise((_, no) => setTimeout(() => no(new Error("no end after 40 s")), 40000).unref());
    try {
      let result = await Promise.race([(args.use ? use : measure)(tab, job), limit]);
      // A module may keep one listener for the whole page. Only what grows with a second use is a leak, and a slow frame can join two steps.
      if (args.use && !args.forced && useFaults(result).length) result = await Promise.race([use(tab, job), limit]);
      results.push(result); used++;
    } catch (e) { results.push({ id: job.id, failed: `${e.message.split("\n")[0]} (${last.get(tab.page)})` }); used = Infinity; }
    if (used >= 15) { await tab.page.close().catch(() => {}); tab = await open(); used = 0; }
    if (Date.now() - told > 30000) { told = Date.now(); save(); console.log(`… ${results.length} of ${total}`); }
  }
}));
await browser.close(); server.close();
save();
if (args.forced) process.exit(0);
const bad = results.map((r) => [r.id, (args.use ? useFaults : faults)(r)]).filter(([, list]) => list.length);
for (const [id, list] of bad) console.log(`✗ ${id}\n${list.map((l) => `    ${l}`).join("\n")}`);
console.log(`${bad.length ? "✗" : "✓"} ${results.length} stories measured, ${bad.length} above a limit`);
process.exit(bad.length ? 1 : 0);
