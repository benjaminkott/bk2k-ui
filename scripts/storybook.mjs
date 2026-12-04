// What the check scripts (a11y, controls, states, bars, visual) share: the Storybook they run
// against, the stories they check, and a pool of pages that survives a crashed browser.
//
// Storybook: a static build (`storybook build --test`), served on a free port. A dev server is
// slow (about 100 requests per page) and reloads while files change, so the checks never use it.
// Each source state gets its own build directory, `.run/sb/<hash>`, written to a temporary
// directory first and then renamed: checks in parallel (also from other sessions) never see a
// half-written build, and a second check of the same sources reuses the build.
//
// Options of every check:
//   --changed[=<git ref>]   only the stories a change touches (scripts/affected.mjs); default ref HEAD
//   --filter=<prefix>       only the stories whose id starts with the prefix
//   --workers=<n>           parallel pages
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { cpus, totalmem } from "node:os";
import { basename, extname, join, resolve } from "node:path";
import { chromium } from "playwright";
import { affectedStoryFiles, changedFiles } from "./affected.mjs";
import { lockChecks } from "./lock.mjs";

// One check run at a time on the machine: a check of another session waits (scripts/lock.mjs).
// A check with --filter is quick: it comes before a long run in the queue.
await lockChecks(`${basename(process.argv[1] ?? "check")} ${process.argv.slice(2).join(" ")}`.trim(), {
  quick: process.argv.some((a) => a.startsWith("--filter=")),
});

const BUILDS = ".run/sb";
const INPUTS = ["src", ".storybook", "package-lock.json", "custom-elements-manifest.config.mjs", "tsconfig.json"];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

/**
 * Parallel pages that the machine carries: the checks mostly wait (for a render, a transition),
 * so more pages than half the cores pay off. One page per core and per 2 GB of memory, 2 to 8.
 */
export const DEFAULT_WORKERS = Math.max(2, Math.min(8, cpus().length, Math.floor(totalmem() / 2 ** 31)));

/** The options above, from the command line. */
export function parseArgs(argv = process.argv.slice(2)) {
  const value = (name) => argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
  return {
    filter: value("filter") ?? "",
    changed: argv.includes("--changed") ? "HEAD" : value("changed") ?? null,
    workers: Number(value("workers") ?? DEFAULT_WORKERS),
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
  const out = resolve(BUILDS, key);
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
  run(["storybook", "build", "--test", "--quiet", "-o", tmp]);
  try {
    renameSync(tmp, out);
  } catch {
    rmSync(tmp, { recursive: true, force: true }); // another check built the same sources first
  }
  return out;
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
 * Builds and serves the Storybook of the working tree: `{ base, stories, all, close }`. `stories`
 * are the index entries of type story, narrowed by `--changed` and `--filter`; `all` is every one.
 */
export async function openStorybook({ filter = "", changed = null } = {}, dir = buildStorybook()) {
  const { base, close } = await serve(dir);
  const index = await (await fetch(`${base}/index.json`)).json();
  const all = Object.values(index.entries).filter((e) => e.type === "story");
  let stories = all.filter((e) => e.id.startsWith(filter));
  if (changed) {
    const files = affectedStoryFiles(changedFiles(changed), changed);
    if (files) stories = stories.filter((e) => files.includes(e.importPath));
    console.error(files ? `--changed: ${stories.length} stories in ${files.length} touched story files` : "--changed: a shared file changed, all stories");
  }
  return { base, stories, all, close };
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
  "actions-zoom--",
  "display-model-viewer--",
  "display-chip--",
  "display-image-compare--",
  "forms-segmented--",
  "forms-input-date--",
  "forms-input-rich--",
  "navigation-tabs--",
  "navigation-tree--",
  "layout-split--",
  "layout-split-grid--",
  "display-carousel--",
  "display-video--",
];
export const isRtlStory = (id) => RTL_STORIES.some((p) => id.startsWith(p));

/**
 * Opens a story and waits until it stands: rendered, or failed, the fonts in and the simulated
 * interaction states applied (`__bkStatesApplied`, .storybook/preview.ts). Returns false if
 * it failed to render. Waiting for the real thing instead of `networkidle`, which always adds 500ms
 * of silence per page.
 */
export async function openStory(page, url) {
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

/**
 * Runs `run(page, job, index)` for every job on `workers` parallel pages of one browser and
 * returns what each run returned, in job order. Every
 * worker gets a page from `newPage(browser, job)`, with the clock fixed at `NOW` (called again when the job needs another kind
 * of page, see `pageKey`). A job that throws or hangs gets a fresh page and one
 * more try (`timeout` in ms, default 90 s); a crashed browser is started again. A job that fails twice gives `onError(job, error)`.
 */
export async function pool({ jobs, workers = DEFAULT_WORKERS, newPage, run, onError, pageKey = () => "", launch = {}, timeout = 90000 }) {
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
  const results = [];
  let next = 0;
  let done = 0;
  const progress = setInterval(() => console.error(`… ${done} of ${jobs.length}`), 30000);
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, async () => {
    let page = null;
    let key = null;
    while (next < jobs.length) {
      const i = next++;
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
  return results;
}
