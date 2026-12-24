// Visual check: screenshots stories (light and dark, 1280×900; the examples also at 1920 wide, in light) in the
// working tree and in a git ref (default HEAD), compares them, and writes a side-by-side review page with the
// stories that changed, biggest change first. So you look at every visible change of the uncommitted work on
// purpose, and there is no baseline to remember: the ref is the baseline.
//
//   node scripts/visual.mjs [--filter=<story-id prefix>] [--changed[=<ref>]] [--build] [--base=<ref>]
//                           [--workers=<n>] [--no-cache]
//
// The stories: a run is restricted. Without --filter, the check shoots the stories that the uncommitted change
// touches (--changed, scripts/affected.mjs). There is no run over all stories: a run of more than MOST stories stops before
// the first picture. The checks that measure (a11y, states, spacing, the tests) read every story.
//
// The working tree: when the Storybook dev server of this checkout runs (`make start`), the check shoots the
// stories from it and does not build. Without a dev server, or with --build, it builds Storybook.
//
// The ref: the check keeps the screenshots of each source state in .run/visual-cache/<key>. The key is a hash of
// the content of the files that a build reads (git objects: the working tree and a commit with the same files get
// the same key) and of this script. After a commit, HEAD has the sources that the last run shot as the working
// tree: the check takes those pictures and builds nothing. It builds the ref (`git archive` into .run/base/<sha>)
// only for the stories that the cache lacks. When it builds both states, a story with the same fingerprint
// (scripts/fingerprint.mjs) in both builds has the same code: the check skips it.
// The check removes the pictures, sources and builds of other states after a day. --no-cache shoots all again.
//
// Review: .run/visual/index.html, pairs in .run/visual/{base-<sha>,current}/.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, linkSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import { INPUTS, buildStorybook, devServer, openStory, openStorybook, parseArgs, pool, selectStories, storyUrl } from "./storybook.mjs";

const started = Date.now();
const seconds = () => `${((Date.now() - started) / 1000).toFixed(1)} s`;
const log = (text) => console.error(`[${seconds()}] ${text}`);
const args = parseArgs();
const flag = (name) => args.flags.includes(name);
const ref = args.flags.find((a) => a.startsWith("--base="))?.slice(7) ?? "HEAD";
const sha = execFileSync("git", ["rev-parse", "--short=12", ref], { encoding: "utf8" }).trim();
// Without --filter, only the stories that the change touches.
if (!args.filter && !args.changed) args.changed = ref;
/** The most stories of a run. Pictures are for a look at a change, and nobody looks at more. */
const MOST = 60;
const root = ".run/visual";
const CACHE = ".run/visual-cache";
const DAY = 864e5;
const THRESHOLD = 20; // number of noticeably different pixels that counts as a change: a label that goes away is a few hundred
/** Examples are pages: they also get a picture at a wide screen, where page widths and centring show. */
const WIDE = 1920;
const wide = (s) => s.id.startsWith("examples-");
const themes = (s) => ["light", "dark", ...(wide(s) ? ["wide"] : [])];

// ---- The keys of the source states ----

const git = (argv, env = {}) => execFileSync("git", argv, { encoding: "utf8", env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "ignore"] }).trim();
/** What else gives the pictures their look: this script, the helpers that open a story, the version of Playwright. */
const tool = createHash("sha1")
  .update(readFileSync(fileURLToPath(import.meta.url)))
  .update(readFileSync(fileURLToPath(new URL("storybook.mjs", import.meta.url))))
  .update(createRequire(import.meta.url)("playwright/package.json").version)
  .digest("hex");

/** The key of a source state: the git objects of the files that a build reads, in the tree `tree`. */
function stateKey(tree) {
  const objects = INPUTS.map((p) => {
    try {
      return git(["rev-parse", `${tree}:${p}`]);
    } catch {
      return "-";
    }
  });
  return createHash("sha1").update(objects.join("\n")).update(tool).digest("hex").slice(0, 12);
}

/** The git tree of the working tree (new files included). Git writes it with a copy of the index: the real index stays. */
function workingTree() {
  const index = join(tmpdir(), `bk2k-visual-index-${process.pid}`);
  // The copy keeps the file stats, so git reads only the files that changed.
  copyFileSync(resolve(git(["rev-parse", "--git-path", "index"])), index);
  try {
    git(["add", "-A", "--", ...INPUTS.filter((p) => existsSync(p))], { GIT_INDEX_FILE: index });
    return git(["write-tree"], { GIT_INDEX_FILE: index });
  } finally {
    rmSync(index, { force: true });
  }
}

const currentKey = stateKey(workingTree());
const baseKey = stateKey(sha);
const currentDir = `${CACHE}/${currentKey}`;
const baseDir = `${CACHE}/${baseKey}`;

// Pictures, sources and builds of other states go after a day. The states of this run stay.
for (const dir of [CACHE, ".run/base"]) {
  for (const name of existsSync(dir) ? readdirSync(dir) : []) {
    const p = `${dir}/${name}`;
    if (![currentKey, baseKey, sha].includes(name) && Date.now() - statSync(p).mtimeMs > DAY) rmSync(p, { recursive: true, force: true });
  }
}
for (const dir of [currentDir, baseDir]) {
  mkdirSync(dir, { recursive: true });
  utimesSync(dir, new Date(), new Date());
}

// ---- Shooting ----

/** The sources of the base commit, ready to build. */
function baseSources() {
  const dir = resolve(`.run/base/${sha}`);
  if (existsSync(`${dir}/package.json`)) return dir;
  mkdirSync(dir, { recursive: true });
  execFileSync("sh", ["-c", `git archive ${sha} | tar -x -C "${dir}"`]);
  symlinkSync(resolve("node_modules"), `${dir}/node_modules`);
  return dir;
}

/**
 * The dev server reads custom-elements.json (the args of the stories), and it writes the file only when it starts:
 * the check brings the file up to date. The analyzer writes into a temporary directory first. So an unchanged
 * manifest does not reload the pages of the dev server.
 */
function updateManifest() {
  const tmp = `.run/tmp/cem-${process.pid}`; // relative: the analyzer puts its outdir below the working directory
  mkdirSync(tmp, { recursive: true });
  try {
    writeFileSync(`${tmp}/config.mjs`, `import config from ${JSON.stringify(resolve("custom-elements-manifest.config.mjs"))};\nexport default { ...config, outdir: ${JSON.stringify(tmp)}, packagejson: false };\n`);
    execFileSync("npx", ["cem", "analyze", "--config", resolve(`${tmp}/config.mjs`)], { stdio: ["ignore", "ignore", "inherit"] });
    const next = readFileSync(`${tmp}/custom-elements.json`);
    if (!existsSync("custom-elements.json") || !next.equals(readFileSync("custom-elements.json"))) renameSync(`${tmp}/custom-elements.json`, "custom-elements.json");
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

function diff(a, b) {
  const pa = PNG.sync.read(a), pb = PNG.sync.read(b);
  if (pa.width !== pb.width || pa.height !== pb.height) return { d: 1, size: `${pb.width}×${pb.height} → ${pa.width}×${pa.height}` };
  let n = 0;
  for (let i = 0; i < pa.data.length; i += 4) {
    if (Math.abs(pa.data[i] - pb.data[i]) + Math.abs(pa.data[i + 1] - pb.data[i + 1]) + Math.abs(pa.data[i + 2] - pb.data[i + 2]) > 24) n++;
  }
  return { d: n / (pa.width * pa.height), n };
}

/** Waits until the story stands still enough for a picture. */
async function settle(page, ms) {
  await page.waitForTimeout(ms);
  // Content that still loads (an async search) marks itself aria-busy: wait for it a little.
  // Stories that show a busy state on purpose keep it, so this only waits, it never fails.
  await page.waitForFunction(() => {
    const busy = (root) => !!root.querySelector('[aria-busy="true"]') || [...root.querySelectorAll("*")].some((el) => el.shadowRoot && busy(el.shadowRoot));
    return !busy(document);
  }, null, { timeout: 1500 }).catch(() => {});
  // A full-page picture shows images below the fold, which a lazy image would not load yet:
  // load them all now and wait for them a little (a broken image only waits, it never fails).
  await page.evaluate(() => {
    const all = (root) => [...root.querySelectorAll("img"), ...[...root.querySelectorAll("*")].flatMap((el) => (el.shadowRoot ? all(el.shadowRoot) : []))];
    const imgs = all(document);
    for (const img of imgs) if (img.loading === "lazy") img.loading = "eager";
    return Promise.race([Promise.all(imgs.map((img) => img.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 3000))]);
  });
}

/**
 * Screenshots `stories` from a served Storybook into `dir`, light and dark, and returns the
 * stories that failed. Each story loads once: light first, then the page switches to dark as an
 * app does (a story that fixes its theme gets the same picture twice).
 */
async function shoot(storybook, stories, dir) {
  mkdirSync(dir, { recursive: true });
  const broken = [];
  // A temporary name first: a run that stops leaves no half picture in the cache.
  const save = (name, png) => {
    writeFileSync(`${dir}/${name}.tmp-${process.pid}`, png);
    renameSync(`${dir}/${name}.tmp-${process.pid}`, `${dir}/${name}`);
  };
  await pool({
    jobs: stories,
    workers: args.workers,
    newPage: async (browser) => {
      // Reduced motion: components skip their transitions, so a short wait gives the same picture every time.
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
      return page;
    },
    run: async (page, s) => {
      await page.emulateMedia({ colorScheme: "light" });
      if (!(await openStory(page, storyUrl(storybook.base, s.id, "light")))) {
        broken.push(`${s.title} / ${s.name}: story failed to render`);
        return;
      }
      await settle(page, 300);
      const shot = () => page.screenshot({ fullPage: true, animations: "disabled", caret: "hide" });
      const light = await shot();
      await page.emulateMedia({ colorScheme: "dark" });
      await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
      await settle(page, 150);
      const dark = await shot();
      if (wide(s)) {
        await page.emulateMedia({ colorScheme: "light" });
        await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
        await page.setViewportSize({ width: WIDE, height: 900 });
        await settle(page, 300);
        save(`${s.id}--wide.png`, await shot());
        await page.setViewportSize({ width: 1280, height: 900 });
      }
      save(`${s.id}--light.png`, light);
      save(`${s.id}--dark.png`, dark); // the last picture: `cached()` looks for it
    },
    // A crashed or hung page is no screenshot: report it, or a comparison with gaps passes as complete.
    onError: (s, e) => broken.push(`${s.title} / ${s.name}: ${e.message.split("\n")[0]}`),
  });
  return broken;
}

/** True if the cache of a state has the pictures of a story. */
const cached = (dir, s) => args.cache && existsSync(`${dir}/${s.id}--dark.png`) && (!wide(s) || existsSync(`${dir}/${s.id}--wide.png`));
/** True if the cache of a state knows that the state has no such story. */
const absent = (dir, s) => args.cache && existsSync(`${dir}/${s.id}--absent`);

// ---- The run ----

if (currentKey === baseKey) {
  // The same sources give the same pictures.
  console.log(`✓ the working tree has the same sources as ${ref}: no screenshots to compare (${seconds()})`);
  process.exit(0);
}

// The working tree: from the dev server of this checkout, or from a build.
const dev = flag("--build") ? null : await devServer();
let current;
if (dev) {
  updateManifest();
  current = { base: dev, ...(await selectStories(dev, args)), fingerprint: () => null, close: () => {} };
  log(`working tree: the dev server ${dev}`);
} else {
  current = await openStorybook(args);
  log("working tree: built");
}
let stories = current.stories;
const selection = [args.filter && `--filter=${args.filter}`, args.changed && `--changed=${args.changed}`].filter(Boolean).join(" ");
log(`${stories.length} stories selected (${selection})`);
if (stories.length > MOST) {
  current.close();
  console.log(`✗ ${stories.length} stories are too many for pictures (at most ${MOST}). Name the stories that show the change: ARGS="--filter=<story-id prefix>"`);
  process.exit(1);
}

// The base: from the cache. A build only for the stories that the cache lacks.
const lacking = stories.filter((s) => !cached(baseDir, s) && !absent(baseDir, s));
if (lacking.length) {
  log(`base ${ref}: ${stories.length - lacking.length} of ${stories.length} stories in the cache, building ${sha} for ${lacking.length}`);
  const base = await openStorybook({}, buildStorybook(baseSources(), `base-${sha}`));
  log(`base ${ref}: built`);
  const inBase = new Map(base.all.map((e) => [e.id, e]));
  for (const s of lacking) if (!inBase.has(s.id)) writeFileSync(`${baseDir}/${s.id}--absent`, "");
  // Both states are built: a story with the same fingerprint (the same code) gives the same pictures.
  if (!dev) {
    const same = (s) => inBase.has(s.id) && current.fingerprint(s) && base.fingerprint(inBase.get(s.id)) === current.fingerprint(s);
    const before = stories.length;
    stories = stories.filter((s) => !same(s));
    log(`fingerprints: ${before - stories.length} of ${before} stories have the same code as ${ref}`);
  }
  const keep = new Set(stories);
  const todo = lacking.filter((s) => inBase.has(s.id) && keep.has(s));
  for (const b of await shoot(base, todo, baseDir)) console.log(`! base ${ref}: ${b}`);
  log(`base ${ref}: ${todo.length} stories shot`);
  base.close();
} else if (stories.length) log(`base ${ref}: all ${stories.length} stories in the cache`);

// The working tree: only what its cache lacks.
const todo = stories.filter((s) => !cached(currentDir, s));
const broken = todo.length ? await shoot(current, todo, currentDir) : [];
current.close();
log(`working tree: ${todo.length} stories shot, ${stories.length - todo.length} in the cache`);

// The review: the pairs in .run/visual and the page with the changes.
const jobs = stories.flatMap((s) => themes(s).map((theme) => ({ s, theme, name: `${s.id}--${theme}` })));
rmSync(`${root}/current`, { recursive: true, force: true });
for (const name of existsSync(root) ? readdirSync(root) : []) if (name.startsWith("base-")) rmSync(`${root}/${name}`, { recursive: true, force: true });
mkdirSync(`${root}/current`, { recursive: true });
mkdirSync(`${root}/base-${sha}`, { recursive: true });
/** Puts a picture of the cache into the review (a hard link, or a copy). */
const place = (from, to) => {
  if (!existsSync(from)) return false;
  try {
    linkSync(from, to);
  } catch {
    copyFileSync(from, to);
  }
  return true;
};
const changed = [];
for (const { s, theme, name } of jobs) {
  const now = `${root}/current/${name}.png`;
  const then = `${root}/base-${sha}/${name}.png`;
  if (!place(`${currentDir}/${name}.png`, now)) continue;
  if (!place(`${baseDir}/${name}.png`, then)) { changed.push({ name, title: `${s.title} / ${s.name}`, theme, d: 1, note: "new story" }); continue; }
  const r = diff(readFileSync(now), readFileSync(then));
  if (r.size || r.n > THRESHOLD) changed.push({ name, title: `${s.title} / ${s.name}`, theme, d: r.d, note: r.size ?? `${r.n} px` });
}
changed.sort((a, b) => b.d - a.d);
for (const b of broken) console.log(`! ${b}`);
for (const c of changed) console.log(`~ [${c.theme}] ${c.title}: ${(c.d * 100).toFixed(1)}% ${c.note}`);
const esc = (t) => t.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
writeFileSync(`${root}/index.html`, `<!doctype html><meta charset="utf-8"><title>Visual changes</title>
<style>body{font:14px system-ui;margin:24px}section{margin-block:24px;border-top:1px solid #ddd;padding-top:12px}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}img{display:block;width:100%;border:1px solid #ddd}</style>
<h1>Visual changes against ${esc(ref)} (${sha})</h1><p>${changed.length} of ${jobs.length} screenshots changed (left: ${esc(ref)}, right: working tree).</p>
${changed.map((c) => `<section><h3>${esc(c.title)} · ${c.theme} · ${(c.d * 100).toFixed(1)}% ${esc(c.note)}</h3>
<div class="pair"><img loading="lazy" src="base-${sha}/${c.name}.png"><img loading="lazy" src="current/${c.name}.png"></div></section>`).join("\n")}`);
console.log(`\n${changed.length || broken.length ? "~" : "✓"} ${changed.length} of ${jobs.length} screenshots changed against ${ref} → ${root}/index.html${broken.length ? `; ✗ ${broken.length} failed to render` : ""}`);
console.log(`  ${current.stories.length} stories selected (${selection}), ${stories.length} compared, ${seconds()}`);
// Changes are expected in visual work: only stories that fail to render fail the check.
process.exit(broken.length ? 1 : 0);
