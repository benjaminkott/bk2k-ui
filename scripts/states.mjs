// Checks that the simulated interaction states in the stories are the real ones. Every cell with
// `data-state` (see .storybook/states.ts) is screenshotted twice, light and dark: once simulated on
// its own, once with the state produced for real on the same target (mouse hover, mouse press,
// keyboard focus). Writes a side-by-side review page (.run/states/index.html) and fails on every
// cell whose two looks differ, and on every cell whose real state looks like the cell at rest: a
// state that shows nothing (an element that stays hidden on focus) would match its simulation too.
// Stories of components with arrow keys (RTL_STORIES in storybook.mjs) get a third pass: light, right to left.
// In the States and the Playground stories it also hovers each marked item (current, selected, pressed): the pointer adds
// its tint to the mark. An item that loses its mark under the pointer looks as an item without the mark.
// Usage: node scripts/states.mjs [--changed[=<ref>]] [--filter=<story-id prefix>] [--workers=<n>]
// Parallel pages are safe: Playwright sends mouse and keyboard input to one page, and headless
// Chromium gives every page its own focus.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { PNG } from "pngjs";
import { isRtlStory, openStory, openStorybook, parseArgs, pool, storyCache, storyUrl } from "./storybook.mjs";

const args = parseArgs();
const storybook = await openStorybook(args);
const { base } = storybook;
// The pictures of a story stay: a result from the cache shows the pictures of the run that made it.
const out = ".run/states";
if (!args.cache) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const stories = storybook.stories.filter((e) => /states|--playground$/.test(e.id));
const THRESHOLD = 0.003; // share of noticeably different pixels that counts as a mismatch


/** Share of pixels that differ by more than `tolerance` between two PNG buffers (1 if the sizes differ). */
function diff(a, b, tolerance = 24) {
  const pa = PNG.sync.read(a), pb = PNG.sync.read(b);
  if (pa.width !== pb.width || pa.height !== pb.height) return 1;
  let n = 0;
  for (let i = 0; i < pa.data.length; i += 4) {
    const d = Math.abs(pa.data[i] - pb.data[i]) + Math.abs(pa.data[i + 1] - pb.data[i + 1]) + Math.abs(pa.data[i + 2] - pb.data[i + 2]);
    if (d > tolerance) n++;
  }
  return n / (pa.width * pa.height);
}

/** The marked items of the page whose mark gives way to a weaker tint under the pointer: one row for each. Another solid shade is a mark too. */
async function lostMarks(page, s) {
  await openStory(page, `${storyUrl(base, s.id, "light")}&bk-states=rest`);
  const count = await page.evaluate(() => {
    const marked = [];
    const walk = (root) => {
      for (const el of root.querySelectorAll("*")) {
        if (el.shadowRoot) walk(el.shadowRoot);
        if (!el.matches('[aria-current]:not([aria-current="false"]), [aria-selected="true"], [aria-pressed="true"]')) continue;
        const r = el.getBoundingClientRect();
        if (r.width > 4 && r.height > 4) marked.push(el);
      }
    };
    walk(document);
    window.__marked = marked.slice(0, 8);
    return window.__marked.length;
  });
  const look = (i) => page.evaluate((i) => {
    const el = window.__marked[i], r = el.getBoundingClientRect();
    const label = `${el.getRootNode().host?.localName ?? el.localName} "${el.textContent.trim().replace(/\s+/g, " ").slice(0, 40)}"`;
    const bg = getComputedStyle(el).backgroundColor, alpha = /^rgba\(.*, ([\d.]+)\)$|\/ ([\d.]+)\)$/.exec(bg);
    return { alpha: alpha ? Number(alpha[1] ?? alpha[2]) : 1, x: r.x + r.width / 2, y: r.y + r.height / 2, label };
  }, i);
  const rows = [];
  for (let i = 0; i < count; i++) {
    await page.mouse.move(0, 0);
    await page.evaluate((i) => window.__marked[i].scrollIntoView({ block: "nearest" }), i);
    await page.waitForTimeout(250);
    const rest = await look(i);
    if (!rest.alpha) continue; // its mark is not a background
    await page.mouse.move(rest.x, rest.y);
    await page.waitForTimeout(300);
    const hover = await look(i);
    if (hover.alpha < rest.alpha) rows.push({ story: `${s.title} / ${s.name}`, theme: "light", kind: "hover", label: rest.label, d: 1, lost: true, bad: true, name: "" });
  }
  await page.mouse.move(0, 0);
  return rows;
}

const results = await pool({
  jobs: stories,
  workers: args.workers,
  cache: storyCache("states", storybook, args),
  timeout: 300000,
  // Grayscale text antialiasing: a focused contenteditable gets its own layer and drops LCD text,
  // which would differ from the simulated cell by antialiasing alone.
  launch: { args: ["--disable-lcd-text"] },
  newPage: (browser) => browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }),
  run: async (page, s) => {
    const rows = await lostMarks(page, s);
    if (!/states/.test(s.id)) return rows;
    const passes = [{ theme: "light" }, { theme: "dark" }, ...(isRtlStory(s.id) ? [{ theme: "light", dir: "rtl" }] : [])];
    for (const { theme, dir } of passes) {
      const pass = dir ? `${theme}-${dir}` : theme;
      // At rest first: the story without simulated states (a simulated press can leave a component in its state, a
      // slider that waits for the pointerup of its drag).
      await openStory(page, `${storyUrl(base, s.id, theme, { dir })}&bk-states=rest`);
      const cells = await page.evaluate(() => {
        const st = window.__bkStates;
        if (!st) return [];
        return st.cells().map((cell, i) => {
          cell.setAttribute("data-state-i", String(i));
          const label = (cell.getAttribute("label") || cell.getAttribute("heading") || cell.textContent || cell.localName).trim().replace(/\s+/g, " ").slice(0, 40);
          return { i, kind: cell.getAttribute("data-state"), label, still: cell.hasAttribute("data-state-still") };
        });
      });
      if (!cells.length) break; // no state cells: the dark pass would find none either
      const clipOf = async (i) => {
        const b = await page.locator(`[data-state-i="${i}"]`).boundingBox();
        return { x: Math.max(0, b.x - 8), y: Math.max(0, b.y - 8), width: b.width + 16, height: b.height + 16 };
      };
      const settle = () => page.waitForTimeout(300);
      // A cell below the viewport gets no real pointer: scroll it into view before each picture.
      const reveal = (i) => page.evaluate((i) => document.querySelector(`[data-state-i="${i}"]`).scrollIntoView({ block: "nearest" }), i);
      await page.mouse.move(0, 0);
      await settle();
      const rests = [];
      for (const c of cells) {
        await reveal(c.i);
        rests[c.i] = await page.screenshot({ clip: await clipOf(c.i), animations: "disabled", caret: "hide" });
      }
      // Then the story as Storybook shows it, with the states simulated.
      await openStory(page, storyUrl(base, s.id, theme, { dir }));
      await page.evaluate(async () => {
        const st = window.__bkStates;
        await st.applyStates(document); // waits until everything rendered
        st.cells().forEach((cell, i) => cell.setAttribute("data-state-i", String(i)));
      });
      for (const c of cells) {
        // Simulated, on its own: the neighbours at rest, as in the real pass.
        await page.evaluate((i) => {
          const st = window.__bkStates;
          let focused = document.activeElement;
          while (focused?.shadowRoot?.activeElement) focused = focused.shadowRoot.activeElement;
          focused?.blur?.();
          st.clearStates();
          st.applyState(document.querySelector(`[data-state-i="${i}"]`));
        }, c.i);
        await reveal(c.i);
        await settle();
        const clip = await clipOf(c.i);
        const sim = await page.screenshot({ clip, animations: "disabled", caret: "hide" });
        // Real, on the same target.
        const point = await page.evaluate((i) => {
          const st = window.__bkStates;
          st.clearStates();
          let focused = document.activeElement;
          while (focused?.shadowRoot?.activeElement) focused = focused.shadowRoot.activeElement;
          focused?.blur?.();
          const r = st.stateTarget(document.querySelector(`[data-state-i="${i}"]`)).getBoundingClientRect();
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        }, c.i);
        if (c.kind === "focus") {
          await page.mouse.move(1279, 899);
          await page.keyboard.press("Shift"); // last interaction was the keyboard: focus() matches :focus-visible
          await page.evaluate((i) => {
            const target = window.__bkStates.stateTarget(document.querySelector(`[data-state-i="${i}"]`));
            target.focus();
            // A selection only paints while focused, so the simulation can't show one: collapse it.
            if ("setSelectionRange" in target && target.value != null) try { target.setSelectionRange(0, 0); } catch {}
          }, c.i);
        } else {
          await page.mouse.move(point.x, point.y);
          if (c.kind === "active") await page.mouse.down();
        }
        await settle();
        if (c.kind === "hover") await page.waitForTimeout(300); // a tooltip shows after its hover delay (400 ms)
        const real = await page.screenshot({ clip, animations: "disabled", caret: "hide" });
        if (c.kind === "active") await page.mouse.up();
        await page.mouse.move(0, 0);
        const d = diff(sim, real);
        // Any change counts here: a quiet state (a soft press halo) is still a state.
        const still = !c.still && diff(rests[c.i], real, 0) === 0;
        const bad = d > THRESHOLD || still;
        const name = `${s.id}-${pass}-${c.i}`;
        writeFileSync(`${out}/${name}-sim.png`, sim);
        writeFileSync(`${out}/${name}-real.png`, real);
        rows.push({ story: `${s.title} / ${s.name}`, theme: pass, kind: c.kind, label: c.label, d, still, bad, name });
      }
    }
    return rows;
  },
  onError: (s, e) => [{ story: `${s.title} / ${s.name}`, theme: "-", kind: "-", label: `could not run (${e.message.split("\n")[0]})`, d: 1, bad: true, name: "" }],
});
storybook.close();
const rows = results.flat();
const mismatches = rows.filter((r) => r.bad).length;
for (const r of rows) {
  if (r.lost) console.log(`✗ ${r.story}: ${r.label} loses its mark under the pointer`);
  else if (r.still) console.log(`✗ [${r.theme}] ${r.story}: ${r.kind} "${r.label}" looks like the cell at rest`);
  else if (r.bad) console.log(`✗ [${r.theme}] ${r.story}: ${r.kind} "${r.label}" differs (${(r.d * 100).toFixed(1)}%)`);
}

const esc = (t) => t.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
writeFileSync(`${out}/index.html`, `<!doctype html><meta charset="utf-8"><title>States: simulated vs real</title>
<style>body{font:14px system-ui;margin:24px}table{border-collapse:collapse}td,th{padding:6px 10px;border-bottom:1px solid #ddd;text-align:start;vertical-align:middle}
tr.bad{background:#fff1f0}img{display:block;max-width:420px}</style>
<h1>States: simulated vs real</h1><p>${mismatches} of ${rows.length} cells differ.</p>
<table><tr><th>Story</th><th>Theme</th><th>State</th><th>Simulated</th><th>Real</th><th>Diff</th></tr>
${rows.sort((a, b) => b.bad - a.bad).map((r) => `<tr class="${r.bad ? "bad" : ""}"><td>${esc(r.story)}<br><small>${esc(r.label)}</small></td><td>${r.theme}</td><td>${r.kind}</td>
<td><img src="${r.name}-sim.png"></td><td><img src="${r.name}-real.png"></td><td>${r.still ? "no change from rest" : `${(r.d * 100).toFixed(1)}%`}</td></tr>`).join("\n")}</table>`);
console.log(`\n${mismatches ? `${mismatches} of ${rows.length} cells differ` : `✓ all ${rows.length} simulated states match the real ones`} → ${out}/index.html`);
process.exit(mismatches ? 1 : 0);
