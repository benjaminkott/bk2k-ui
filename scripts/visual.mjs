// Visual check: screenshots stories (light and dark, 1280×900; the examples also at 1920 wide, in
// light) in the working tree and in a git
// ref (default HEAD), compares them, and writes a side-by-side review page with the stories that
// changed, biggest change first. So every visible change of the uncommitted work is looked at on
// purpose, and there is no baseline to remember: the ref is the baseline.
//
//   node scripts/visual.mjs [--changed] [--filter=<story-id prefix>] [--workers=<n>] [--base=<ref>]
//
// The ref's sources come from `git archive` into .run/base/<sha> (node_modules linked), its build
// and screenshots are kept per commit, so a second run only shoots the working tree. A story whose
// fingerprint (scripts/fingerprint.mjs) is the same in both builds has the same code: the check skips it.
// Review: .run/visual/index.html, pairs in .run/visual/{base,current}/.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { PNG } from "pngjs";
import { buildStorybook, openStory, openStorybook, parseArgs, pool, storyUrl } from "./storybook.mjs";

const args = parseArgs();
const ref = args.flags.find((a) => a.startsWith("--base="))?.slice(7) ?? "HEAD";
const sha = execFileSync("git", ["rev-parse", "--short=12", ref], { encoding: "utf8" }).trim();
const root = ".run/visual";
const THRESHOLD = 20; // number of noticeably different pixels that counts as a change: a label that goes away is a few hundred
/** Examples are pages: they also get a picture at a wide screen, where page widths and centring show. */
const WIDE = 1920;
const wide = (s) => s.id.startsWith("examples-");

// Sources and screenshots of other commits go after a day.
for (const dir of [".run/base", root]) {
  for (const name of existsSync(dir) ? readdirSync(dir) : []) {
    const p = `${dir}/${name}`;
    if ((dir === root ? name.startsWith("base-") : true) && !name.includes(sha) && Date.now() - statSync(p).mtimeMs > 864e5) rmSync(p, { recursive: true, force: true });
  }
}

/** The sources of the base commit, ready to build. */
function baseSources() {
  const dir = resolve(`.run/base/${sha}`);
  if (existsSync(`${dir}/package.json`)) return dir;
  mkdirSync(dir, { recursive: true });
  execFileSync("sh", ["-c", `git archive ${sha} | tar -x -C "${dir}"`]);
  symlinkSync(resolve("node_modules"), `${dir}/node_modules`);
  return dir;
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
      writeFileSync(`${dir}/${s.id}--light.png`, await shot());
      await page.emulateMedia({ colorScheme: "dark" });
      await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
      await settle(page, 150);
      writeFileSync(`${dir}/${s.id}--dark.png`, await shot());
      if (wide(s)) {
        await page.emulateMedia({ colorScheme: "light" });
        await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
        await page.setViewportSize({ width: WIDE, height: 900 });
        await settle(page, 300);
        writeFileSync(`${dir}/${s.id}--wide.png`, await shot());
        await page.setViewportSize({ width: 1280, height: 900 });
      }
    },
    // A crashed or hung page is no screenshot: report it, or a comparison with gaps passes as complete.
    onError: (s, e) => broken.push(`${s.title} / ${s.name}: ${e.message.split("\n")[0]}`),
  });
  return broken;
}

// The base and the working tree. A story with the same fingerprint in both (scripts/fingerprint.mjs: the
// same code) gives the same pictures: the check shoots only the others.
const base = await openStorybook({}, buildStorybook(baseSources(), `base-${sha}`));
const current = await openStorybook(args);
const inBase = new Map(base.all.map((e) => [e.id, e]));
const differs = (s) => !inBase.has(s.id) || !current.fingerprint(s) || base.fingerprint(inBase.get(s.id)) !== current.fingerprint(s);
const stories = current.stories.filter(differs);
console.error(`fingerprints: ${current.stories.length - stories.length} of ${current.stories.length} stories have the same code as ${ref}, ${stories.length} to shoot`);
const jobs = stories.flatMap((s) => [...["light", "dark"], ...(wide(s) ? ["wide"] : [])].map((theme) => ({ s, theme, name: `${s.id}--${theme}` })));
rmSync(`${root}/current`, { recursive: true, force: true });
const broken = await shoot(current, stories, `${root}/current`);
current.close();

// The base: only what its cache lacks, and only stories it has.
const baseDir = `${root}/base-${sha}`;
const missing = stories.filter((s) => inBase.has(s.id) && (!existsSync(`${baseDir}/${s.id}--dark.png`) || (wide(s) && !existsSync(`${baseDir}/${s.id}--wide.png`))));
if (missing.length) {
  const brokenBase = await shoot(base, missing, baseDir);
  for (const b of brokenBase) console.log(`! base ${ref}: ${b}`);
}
base.close();

const changed = [];
for (const { s, theme, name } of jobs) {
  const now = `${root}/current/${name}.png`;
  const ref = `${baseDir}/${name}.png`;
  if (!existsSync(now)) continue;
  if (!existsSync(ref)) { changed.push({ name, title: `${s.title} / ${s.name}`, theme, d: 1, note: "new story" }); continue; }
  const r = diff(readFileSync(now), readFileSync(ref));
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
// Changes are expected in visual work: only stories that fail to render fail the check.
process.exit(broken.length ? 1 : 0);
