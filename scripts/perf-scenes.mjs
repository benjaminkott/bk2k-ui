// Measures large data and long gestures (scripts/perf/scenes.ts): the time of the browser for each step, and its parts.
// The times depend on the machine: compare two runs on the same machine. `make perf` counts, and its result is the same everywhere.
// Usage: node scripts/perf-scenes.mjs [--scene=<name,name>] [--profile=<scene>/<step>] [--runs=3]
import { build } from "esbuild";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";
import { lockChecks } from "./lock.mjs";

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")).map(([k, v]) => [k, v ?? true]));
await lockChecks("perf-scenes", { quick: true });
const OUT = resolve(`.run/perf/${process.pid}`);
mkdirSync(OUT, { recursive: true });
process.on("exit", () => rmSync(OUT, { recursive: true, force: true }));
await build({ entryPoints: { main: "scripts/perf/scenes.ts" }, bundle: true, ignoreAnnotations: true, splitting: true, format: "esm", outdir: OUT, tsconfig: "tsconfig.json", conditions: ["production"], logLevel: "error" });
const server = createServer((req, res) => {
  const path = new URL(req.url, "http://x").pathname;
  if (path === "/") return res.setHeader("content-type", "text/html").end(`<!doctype html><html lang="en" data-theme="light"><meta charset="utf-8"><body><main></main></body></html>`);
  try { res.setHeader("content-type", extname(path) === ".js" ? "text/javascript" : "application/octet-stream").end(readFileSync(join(OUT, path))); } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch(), runs = Number(args.runs ?? 3), median = (list) => [...list].sort((a, b) => a - b)[list.length >> 1];
const start = async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  page.on("pageerror", (e) => console.log(`✗ ${e.message.split("\n")[0]}`));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.addScriptTag({ url: "/main.js", type: "module" });
  await page.waitForFunction("window.__scenes");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  const read = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
  return { page, cdp, read };
};
const first = await start(), scenes = (await first.page.evaluate("__scenes.names()")).filter((s) => !args.scene || args.scene.split(",").includes(s.name));
await first.page.close();

if (args.profile) {
  const [name, step] = args.profile.split("/"), scene = scenes.find((s) => s.name === name), { page, cdp } = await start();
  await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
  const profile = async (fn) => { await cdp.send("Profiler.start"); await fn(); return (await cdp.send("Profiler.stop")).profile; };
  let result;
  if (step === "open") result = await profile(() => page.evaluate((n) => __scenes.open(n), name));
  else { await page.evaluate((n) => __scenes.open(n), name); for (const [k, s] of scene.steps.entries()) { const go = () => page.evaluate(([n, k]) => __scenes.run(n, k), [name, k]); if (s.step === step) { result = await profile(go); break; } await go(); } }
  const nodes = new Map(result.nodes.map((n) => [n.id, n])), self = new Map(), total = new Map(), parent = new Map();
  for (const n of result.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
  result.samples.forEach((id, i) => {
    const ms = result.timeDeltas[i] / 1000, seen = new Set(), label = (n) => `${n.callFrame.functionName || "()"}:${n.callFrame.lineNumber}`;
    self.set(label(nodes.get(id)), (self.get(label(nodes.get(id))) ?? 0) + ms);
    for (let at = id; at; at = parent.get(at)) { const l = label(nodes.get(at)); if (!seen.has(l)) { seen.add(l); total.set(l, (total.get(l) ?? 0) + ms); } }
  });
  const show = (map, n) => [...map].filter(([k]) => !/^\((idle|root|program)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, ms]) => `  ${ms.toFixed(1)} ms ${k}`).join("\n");
  console.log(`self\n${show(self, 25)}\ntotal\n${show(total, 40)}`);
} else for (const { name, steps } of scenes) {
  const results = new Map();
  for (let r = 0; r < runs; r++) {
    const { page, read } = await start();
    const measure = async (label, times, fn) => {
      const a = await read(), longest = await fn(), b = await read(), d = (k) => ((b[k] - a[k]) * 1000) / times;
      const known = results.get(label) ?? []; results.set(label, known);
      known.push({ task: d("TaskDuration"), script: d("ScriptDuration"), style: d("RecalcStyleDuration"), layout: d("LayoutDuration"), longest });
    };
    await measure("open", 1, () => page.evaluate((n) => __scenes.open(n), name));
    for (const [k, { step, times }] of steps.entries()) await measure(step, times, () => page.evaluate(([n, k]) => __scenes.run(n, k), [name, k]));
    await page.close();
  }
  console.log(`${name}`);
  for (const [label, list] of results) { const m = (k) => median(list.map((x) => x[k])).toFixed(1).padStart(6); console.log(`  ${label.padEnd(22)} ${m("task")} ms each: script ${m("script")}, styles ${m("style")}, layout ${m("layout")}, longest frame ${m("longest")}`); }
}
await browser.close(); server.close(); process.exit(0);
