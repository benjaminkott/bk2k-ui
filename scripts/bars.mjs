// Bars check: in every app frame (stories with a bk-shell-app), nothing in the header, nav or
// status bar overlaps something else or sticks out of the shell, at widths from desktop to phone.
// A bar that runs out of room has to give way (collapse labels, hide extras, go to the menu); this
// finds the places where it doesn't.
//
// It also finds an icon without a label that is alone in a row of the open sidebar. The rows beside it have a label
// (the nav items, the collapse toggle), so the row looks broken: use a nav item with a text.
//
//   node scripts/bars.mjs [--changed[=<ref>]] [--filter=<story-id prefix>] [--workers=<n>]
import { storyFilesUsing } from "./affected.mjs";
import { openStory, openStorybook, parseArgs, pool, storyCache, storyUrl } from "./storybook.mjs";

const args = parseArgs();
const WIDTHS = [1400, 1280, 1100, 1000, 900, 768, 600, 390];
const storybook = await openStorybook(args);

/** Overlaps and overflow of the bar contents, as readable lines. */
const scan = (page) => page.evaluate(() => {
  const shell = document.querySelector("bk-shell-app");
  if (!shell) return null;
  const LEAF = "bk-button,bk-input-text,bk-select,bk-kbd,bk-chip,bk-segmented,bk-brand,bk-avatar,bk-nav-item,bk-nav-group,a,button,h1,h2,strong";
  const name = (e) => `${e.localName}${typeof e.className === "string" && e.className ? "." + e.className.split(" ")[0] : ""} "${(e.getAttribute("label") || e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 20)}"`;
  const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  const bars = [...shell.children].filter((c) => ["header", "nav", "header-end", "statusbar"].includes(c.slot));
  const leaves = bars.flatMap((c) => [...(c.matches(LEAF) ? [c] : []), ...c.querySelectorAll(LEAF)]).filter(visible);
  const edge = shell.getBoundingClientRect().right;
  const found = [];
  leaves.forEach((a, i) => {
    const ra = a.getBoundingClientRect();
    if (ra.right > edge + 1) found.push(`${name(a)} sticks out of the shell`);
    for (const c of leaves.slice(i + 1)) {
      if (a.contains(c) || c.contains(a)) continue;
      const rc = c.getBoundingClientRect();
      const w = Math.min(ra.right, rc.right) - Math.max(ra.left, rc.left);
      const h = Math.min(ra.bottom, rc.bottom) - Math.max(ra.top, rc.top);
      if (w > 1.5 && h > 1.5) found.push(`${name(a)} overlaps ${name(c)}`);
    }
  });
  // The rail shows only icons on purpose.
  if (!shell.hasAttribute("sidebar-collapsed")) {
    const rows = [...shell.children].filter((c) => ["sidebar", "sidebar-footer"].includes(c.slot));
    const parts = rows.flatMap((c) => [c, ...c.querySelectorAll("*")]).filter(visible);
    const text = (e) => [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.data.trim());
    const FIELD = "bk-input-search,bk-input-text,bk-combobox,bk-select";
    for (const b of parts.filter((e) => e.matches("bk-button,button") && !e.textContent.trim())) {
      const r = b.getBoundingClientRect();
      const beside = parts.some((e) => {
        if (e === b || !(text(e) || e.matches(FIELD))) return false;
        const o = e.getBoundingClientRect();
        return Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top) > 1.5;
      });
      if (!beside) found.push(`${name(b)} is an icon without a label, alone in its row of the sidebar`);
    }
  }
  return found;
});

// Only story files that use the app shell (directly or in a frame module) can show one.
const frames = new Set(storyFilesUsing("bk-shell-app"));
const jobs = storybook.stories.filter((s) => frames.has(s.importPath));
const results = await pool({
  jobs,
  workers: args.workers,
  cache: storyCache("bars", storybook, args),
  newPage: (browser) => browser.newPage({ viewport: { width: WIDTHS[0], height: 700 } }),
  run: async (page, s) => {
    await page.setViewportSize({ width: WIDTHS[0], height: 700 });
    if (!(await openStory(page, storyUrl(storybook.base, s.id)))) return { checked: false, found: [] };
    if ((await scan(page)) === null) return { checked: false, found: [] }; // no app frame
    const found = [];
    for (const w of WIDTHS) {
      await page.setViewportSize({ width: w, height: 700 });
      await page.waitForTimeout(150); // the shell measures and switches to the menu in the next frame
      let now = (await scan(page)) ?? [];
      // A busy machine draws the frame later than that. A fault is what stays.
      if (now.length) {
        await page.waitForTimeout(1500);
        now = (await scan(page)) ?? [];
      }
      for (const p of now) found.push([p, w]);
    }
    return { checked: true, found };
  },
  onError: (s, e) => ({ checked: false, found: [[`could not run (${e.message.split("\n")[0]})`, "-"]] }),
});
storybook.close();
const problems = new Map();
let checked = 0;
results.forEach((r, i) => {
  const s = jobs[i];
  if (r?.checked) checked++;
  for (const [p, w] of r?.found ?? []) {
    const key = `${s.title} / ${s.name}: ${p}`;
    problems.set(key, [...(problems.get(key) ?? []), w]);
  }
});
for (const [p, widths] of problems) console.log(`✗ ${p} (at ${widths.join(", ")}px)`);
console.log(`${problems.size ? "✗" : "✓"} ${problems.size} problem(s) in the bars of ${checked} app frames × ${WIDTHS.length} widths`);
process.exit(problems.size ? 1 : 0);
