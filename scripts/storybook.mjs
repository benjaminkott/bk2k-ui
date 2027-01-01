// What the check scripts (a11y, controls, states, bars, visual) share: the Storybook they run
// against, the stories they check, and a pool of pages that survives a crashed browser.
//
// Storybook: a static build (`storybook build --test`), served on a free port. A dev server is
// slow (about 100 requests per page) and reloads while files change, so the checks do not use it.
// Only the visual check shoots a few stories from the dev server of its checkout (`devServer()`).
// Each source state gets its own build directory, `.run/sb/<hash>`, written to a temporary
// directory first and then renamed: checks in parallel (also from other sessions) never see a
// half-written build, and a second check of the same sources reuses the build.
//
// Options of every check:
//   --changed[=<git ref>]   only the stories a change touches (scripts/affected.mjs); default ref HEAD
//   --filter=<prefix>       only the stories whose id starts with the prefix
//   --workers=<n>           parallel pages
//   --no-cache              check every story again, also the ones with a result in the cache
//
// Cache: a check that passes `cache` to `pool()` keeps the result of each story in .run/cache/<check>.json, under
// the fingerprint of the story (scripts/fingerprint.mjs: the code that the build loads for it) and the version of
// the check (its script, these helpers, Playwright). A story with the same fingerprint gives the same result, so the
// check takes it from the cache and does not open the story. A result of `onError` is not kept.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { cpus, totalmem } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { affectedStoryFiles, changedFiles } from "./affected.mjs";
import { storyFingerprints } from "./fingerprint.mjs";
import { lockChecks } from "./lock.mjs";

// One check run at a time on the machine: a check of another session waits (scripts/lock.mjs).
// A check with --filter is quick: it comes before a long run in the queue.
await lockChecks(`${basename(process.argv[1] ?? "check")} ${process.argv.slice(2).join(" ")}`.trim(), {
  quick: process.argv.some((a) => a.startsWith("--filter=")),
});

const BUILDS = ".run/sb";
/** The files that a build reads. */
export const INPUTS = ["src", ".storybook", "package-lock.json", "custom-elements-manifest.config.mjs", "tsconfig.json"];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

/** The memory that the system can give without swapping (MemAvailable), in bytes. */
function availableMemory() {
  try {
    return Number(readFileSync("/proc/meminfo", "utf8").match(/MemAvailable:\s+(\d+) kB/)[1]) * 1024;
  } catch {
    return totalmem() / 2;
  }
}

/**
 * Parallel pages. The owner works on the same machine during a check, so a run takes at most 4 pages (a page of
 * Storybook takes about 500 MB) and leaves the rest of the memory free. One page per core, per 2 GB of memory and per
 * 700 MB of memory that is available now: 2 to 4. `--workers=<n>` sets another number.
 */
export const DEFAULT_WORKERS = Math.max(2, Math.min(4, cpus().length, Math.floor(totalmem() / 2 ** 31), Math.floor(availableMemory() / (700 * 2 ** 20))));

/** The options above, from the command line. */
export function parseArgs(argv = process.argv.slice(2)) {
  const value = (name) => argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
  return {
    filter: value("filter") ?? "",
    changed: argv.includes("--changed") ? "HEAD" : value("changed") ?? null,
    workers: Number(value("workers") ?? DEFAULT_WORKERS),
    cache: !argv.includes("--no-cache"),
    flags: argv,
  };
}

/** A hash of all files a build reads: path, size and modification time. */
function sourceHash(root = ".") {
  const hash = createHash("sha1");
  const walk = (p) => {
    const s = statSync(join(root, p), { throwIfNoEntry: false });
    if (!s) return;
    if (s.isDirectory()) for (const name of readdirSync(join(root, p)).sort()) walk(join(p, name));
    else hash.update(`${p}\0${s.size}\0${s.mtimeMs}\n`);
  };
  INPUTS.forEach(walk);
  return hash.digest("hex").slice(0, 12);
}

/**
 * Builds the Storybook of the sources in `root` once, and returns its directory. `key` names the
 * build; default: a hash of the working tree's sources.
 */
export function buildStorybook(root = ".", key = sourceHash()) {
  // `.2`: the builds of this version contain the manifest (scripts/fingerprint.mjs reads it).
  const out = resolve(BUILDS, `${key}.2`);
  if (existsSync(join(out, "index.json"))) return out;
  mkdirSync(BUILDS, { recursive: true });
  // Old builds go after a day; a check that still runs keeps its files open, so this is safe.
  for (const name of readdirSync(BUILDS)) {
    const p = join(BUILDS, name);
    if (Date.now() - statSync(p).mtimeMs > 864e5) rmSync(p, { recursive: true, force: true });
  }
  const tmp = `${out}.tmp-${process.pid}`;
  const run = (args) => execFileSync("npx", args, { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
  console.error(`building Storybook → ${out}`);
  run(["cem", "analyze"]); // preview.ts reads custom-elements.json
  // The fingerprints of the stories read the manifest that the build contains (scripts/fingerprint.mjs). Other runs
  // (the tests, the package build) write the same file at the same time: keep a copy that is complete.
  let manifest;
  for (let attempt = 1; ; attempt++) {
    try {
      manifest = readFileSync(join(root, "custom-elements.json"), "utf8");
      JSON.parse(manifest);
      break;
    } catch (error) {
      if (attempt === 5) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
    }
  }
  run(["storybook", "build", "--test", "--quiet", "-o", tmp]);
  writeFileSync(join(tmp, "custom-elements.json"), manifest);
  try {
    renameSync(tmp, out);
  } catch {
    rmSync(tmp, { recursive: true, force: true }); // another check built the same sources first
  }
  return out;
}

// `node scripts/storybook.mjs --build`: only the build of the working tree (scripts/verify.mjs starts it early).
if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes("--build")) {
  console.log(`✓ ${buildStorybook()}`);
}

/** Serves a build directory on a free port. */
async function serve(dir) {
  const server = createServer((req, res) => {
    const file = join(dir, decodeURIComponent(req.url.split("?")[0]));
    if (!file.startsWith(dir) || !statSync(file, { throwIfNoEntry: false })?.isFile()) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

/**
 * Builds and serves the Storybook of the working tree: `{ base, stories, all, fingerprint, close }`. `stories`
 * are the index entries of type story, narrowed by `--changed` and `--filter`; `all` is every one.
 * `fingerprint(entry)` is the fingerprint of the story file of an entry (scripts/fingerprint.mjs).
 */
export async function openStorybook({ filter = "", changed = null } = {}, dir = buildStorybook()) {
  const { base, close } = await serve(dir);
  const { all, stories } = await selectStories(base, { filter, changed });
  const fingerprints = storyFingerprints(dir);
  return { base, stories, all, fingerprint: (entry) => fingerprints.get(entry.importPath) ?? null, close };
}

/**
 * The stories of the Storybook at `base`: `all` and the `stories` that `--changed` and `--filter` select.
 */
export async function selectStories(base, { filter = "", changed = null } = {}) {
  const index = await (await fetch(`${base}/index.json`)).json();
  const all = Object.values(index.entries).filter((e) => e.type === "story");
  let stories = all.filter((e) => e.id.startsWith(filter));
  if (changed) {
    const files = affectedStoryFiles(changedFiles(changed), changed);
    if (files) stories = stories.filter((e) => files.includes(e.importPath));
    console.error(files ? `--changed: ${stories.length} stories in ${files.length} touched story files` : "--changed: a shared file changed, all stories");
  }
  return { all, stories };
}

/**
 * The address of the Storybook dev server of this checkout (`make start`), or null if it does not run.
 * scripts/run.sh writes its process and its port to .run/. The server must serve the files of this
 * checkout: Vite refuses a file outside its root (403), so a server of another checkout does not count.
 */
export async function devServer() {
  const read = (f) => readFileSync(f, "utf8").trim();
  try {
    process.kill(Number(read(".run/storybook.pid")), 0);
  } catch {
    return null;
  }
  let port = process.env.STORYBOOK_PORT ?? "6020";
  try {
    port = read(".run/storybook.port");
  } catch {}
  const base = `http://localhost:${port}`;
  try {
    const own = await fetch(`${base}/@fs${encodeURI(resolve("package.json"))}`, { signal: AbortSignal.timeout(5000) });
    const index = own.ok && (await fetch(`${base}/index.json`, { signal: AbortSignal.timeout(30000) }));
    return index?.ok ? base : null;
  } catch {
    return null;
  }
}

/**
 * The address of a story in the preview. `dir: "rtl"` sets the `dir` toolbar global (.storybook/preview.ts):
 * the story renders right to left.
 */
export const storyUrl = (base, id, theme, { dir } = {}) => {
  const globals = [theme && `theme:${theme}`, dir && `dir:${dir}`].filter(Boolean).join(";");
  return `${base}/iframe.html?viewMode=story&id=${id}${globals ? `&globals=${globals}` : ""}`;
};

/**
 * Stories that the checks also run right to left: components with arrow keys or a start/end
 * placement, whose keyboard model and look flip in RTL. A story id that starts with one of these
 * prefixes gets an RTL pass (scripts/states.mjs). Add a component here when it has arrow keys.
 */
export const RTL_STORIES = [
  "forms-input-slider--",
  "forms-input-dial--",
  "feedback-scale--",
  "display-image-focus--",
  "display-image-strip--",
  "actions-zoom--",
  "actions-transport--",
  "display-model-viewer--",
  "display-chip--",
  "display-image-compare--",
  "display-audio-waveform--",
  "display-sequence--",
  "forms-segmented--",
  "forms-input-date--",
  "forms-combobox--",
  "display-calendar-month--",
  "forms-input-rich--",
  "navigation-tabs--",
  "navigation-tree--",
  "layout-split--",
  "layout-split-grid--",
  "display-carousel--",
  "display-video--",
  "display-keypad--",
];
export const isRtlStory = (id) => RTL_STORIES.some((p) => id.startsWith(p));

/** What a page shows now: the address without the story, the stories since the last load, and whether the last one rendered. */
const shown = new WeakMap();
/** Stories that a page shows one after the other before it loads the preview again (memory, leftovers). */
const REUSE_LIMIT = 40;

/**
 * Opens a story and waits until it stands: rendered, or failed, the fonts in and the simulated
 * interaction states applied (`__bkStatesApplied`, .storybook/preview.ts). Returns false if
 * it failed to render. Waiting for the real thing instead of `networkidle`, which always adds 500ms
 * of silence per page.
 *
 * With `reuse`, a page that shows a story with the same globals switches to the next story in the
 * preview (the `setCurrentStory` event of Storybook) and does not load the page again: about 130 ms
 * instead of 400 ms. Before the switch, it scrolls to the top, drops the focus and removes what the last story
 * added to `<body>` (a toast group, a popup). Use it only for checks that do not move the pointer.
 */
export async function openStory(page, url, { reuse = false } = {}) {
  const id = new URL(url).searchParams.get("id");
  const rest = url.replace(/([?&])id=[^&]*/, "$1");
  const last = shown.get(page);
  if (reuse && last?.rest === rest && last.ok && last.count < REUSE_LIMIT && !page.isClosed()) {
    last.count++;
    last.ok = false;
    const switched = await page.evaluate((id) => new Promise((done) => {
      const ch = window.__STORYBOOK_ADDONS_CHANNEL__;
      if (!ch || !window.__bkBody) return done(false);
      window.scrollTo(0, 0);
      let focused = document.activeElement;
      while (focused?.shadowRoot?.activeElement) focused = focused.shadowRoot.activeElement;
      focused?.blur?.();
      for (const el of [...document.body.children]) if (!window.__bkBody.has(el)) el.remove();
      const events = ["storyRendered", "storyErrored", "storyThrewException", "storyMissing", "playFunctionThrewException"];
      const handlers = events.map((e) => [e, () => {
        for (const [name, h] of handlers) ch.off(name, h);
        done(e === "storyRendered");
      }]);
      for (const [name, h] of handlers) ch.on(name, h);
      ch.emit("setCurrentStory", { storyId: id, viewMode: "story" });
    }), id);
    if (switched) {
      await page.waitForFunction(() => document.querySelector("#storybook-root")?.childElementCount, null, { timeout: 15000 });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => window.__bkStatesApplied);
      const ok = !(await page.evaluate(() => document.body.classList.contains("sb-show-errordisplay")));
      last.ok = ok;
      return ok;
    }
    // A story that failed: load it the normal way, so the result is the same as without reuse.
  }
  const ok = await loadStory(page, url);
  if (reuse) {
    await page.evaluate(() => { window.__bkBody = new Set(document.body.children); });
    shown.set(page, { rest, count: 0, ok });
  }
  return ok;
}

async function loadStory(page, url) {
  shown.delete(page);
  for (let attempt = 1; ; attempt++) {
    await page.goto(url, { waitUntil: "load", timeout: 30000 });
    await page.waitForFunction(
      () => document.body.classList.contains("sb-show-errordisplay") || document.querySelector("#storybook-root")?.childElementCount,
      null,
      { timeout: 15000 },
    );
    // Under load, Chromium sometimes fails to fetch a module of the build that exists. Load the story again.
    // A real render error stays an error.
    const lostModule = await page.evaluate(() => document.body.classList.contains("sb-show-errordisplay")
      && /Failed to fetch dynamically imported module/.test(document.querySelector("#error-message")?.textContent ?? ""));
    if (!lostModule || attempt === 3) break;
  }
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.__bkStatesApplied);
  return !(await page.evaluate(() => document.body.classList.contains("sb-show-errordisplay")));
}

/**
 * The fixed clock of every page of the checks. Stories that place things relative to today (events of
 * a week, relative times, durations) then give the same result at every hour of every day.
 */
export const NOW = new Date("2026-06-15T10:00:00Z");
// The time zone of the browser too: the same result on each machine and on GitHub (which runs in UTC).
process.env.TZ = "Europe/Berlin";

/** The scroll bars are in the pictures and take their room, as for a user: Playwright hides them without this. */
export const SCROLL_BARS = { ignoreDefaultArgs: ["--hide-scrollbars"] };

/**
 * Runs `run(page, job, index)` for every job on `workers` parallel pages of one browser and
 * returns what each run returned, in job order. Every
 * worker gets a page from `newPage(browser, job)`, with the clock fixed at `NOW` (called again when the job needs another kind
 * of page, see `pageKey`). A job that throws or hangs gets a fresh page and one
 * more try (`timeout` in ms, default 90 s); a crashed browser is started again. A job that fails twice gives `onError(job, error)`.
 *
 * With `cache: { name, key }`, a job whose key (`key(job)`: the story id and its fingerprint) has a result
 * in .run/cache/<name>.json does not run: `run` must return a result that JSON keeps.
 */
export async function pool({ jobs, workers = DEFAULT_WORKERS, newPage, run, onError, pageKey = () => "", launch = {}, timeout = 90000, cache = null }) {
  launch = { ...SCROLL_BARS, ...launch };
  const store = cache ? openCache(cache.name, launch) : null;
  const results = [];
  const todo = [];
  jobs.forEach((job, i) => {
    const hit = store?.get(cache.key(job));
    if (hit) results[i] = hit.result;
    else todo.push(i);
  });
  if (store) console.error(`cache: ${jobs.length - todo.length} of ${jobs.length} unchanged since an earlier run, ${todo.length} to check`);
  if (todo.length) await runJobs();
  store?.save();
  return results;

  async function runJobs() {
    let browser = await chromium.launch(launch);
    let relaunching = null;
    const relaunch = async () => {
      relaunching ??= (async () => {
        await browser.close().catch(() => {});
        browser = await chromium.launch(launch);
        relaunching = null;
      })();
      await relaunching;
    };
    let next = 0;
    let done = 0;
    // The progress, and the results so far: a check that is stopped keeps them.
    const progress = setInterval(() => {
      console.error(`… ${done} of ${todo.length}`);
      store?.save();
    }, 30000);
    await Promise.all(Array.from({ length: Math.min(workers, todo.length) }, async () => {
      let page = null;
      let key = null;
      while (next < todo.length) {
        const i = todo[next++];
        const job = jobs[i];
        for (let attempt = 1; ; attempt++) {
          try {
            if (relaunching) await relaunching;
            if (!page || page.isClosed() || key !== pageKey(job)) {
              await page?.close().catch(() => {});
              key = pageKey(job);
              page = await newPage(browser, job);
              await page.clock.setFixedTime(NOW);
            }
            let timer;
            results[i] = await Promise.race([
              run(page, job, i),
              new Promise((_, fail) => { timer = setTimeout(() => fail(new Error(`no result after ${timeout / 1000} s`)), timeout); }),
            ]).finally(() => clearTimeout(timer));
            store?.set(cache.key(job), results[i]);
            break;
          } catch (error) {
            await page?.close().catch(() => {});
            page = null;
            if (!browser.isConnected()) await relaunch();
            if (attempt === 2) {
              results[i] = onError?.(job, error);
              break;
            }
          }
        }
        done++;
      }
      await page?.close().catch(() => {});
    }));
    clearInterval(progress);
    await browser.close();
  }
}

/** The `cache` option of `pool()` for a check of stories, or null with `--no-cache`. */
export const storyCache = (name, storybook, args) => (args.cache ? { name, key: (s) => [s.id, storybook.fingerprint(s)] } : null);

const CACHE = ".run/cache";
/** Results per story that a cache keeps: the last few fingerprints (the working tree and a release tag alternate). */
const CACHE_PER_STORY = 3;

/**
 * The cache of a check: `get([id, fingerprint])` → `{ result }` or undefined, `set([id, fingerprint], result)`,
 * `save()`. Its version is a hash of the script of the check, of the helpers and of the Playwright version:
 * a change of any of them starts an empty cache.
 */
function openCache(name, launch) {
  const here = dirname(fileURLToPath(import.meta.url));
  const version = createHash("sha256")
    .update(readFileSync(process.argv[1]))
    .update(readFileSync(join(here, "storybook.mjs")))
    .update(readFileSync(join(here, "fingerprint.mjs")))
    .update(createRequire(import.meta.url)("playwright/package.json").version)
    .update(JSON.stringify(launch))
    .digest("hex");
  const file = join(CACHE, `${name}.json`);
  let data = { version, stories: {} };
  try {
    const old = JSON.parse(readFileSync(file, "utf8"));
    if (old.version === version) data = old;
  } catch {}
  return {
    get: ([id, fp]) => (fp ? data.stories[id]?.find((e) => e.fp === fp) : undefined),
    set: ([id, fp], result) => {
      if (!fp) return;
      data.stories[id] = [{ fp, result }, ...(data.stories[id] ?? []).filter((e) => e.fp !== fp)].slice(0, CACHE_PER_STORY);
    },
    save: () => {
      mkdirSync(CACHE, { recursive: true });
      writeFileSync(`${file}.tmp-${process.pid}`, JSON.stringify(data));
      renameSync(`${file}.tmp-${process.pid}`, file);
    },
  };
}
