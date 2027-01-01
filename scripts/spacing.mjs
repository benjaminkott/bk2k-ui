// Spacing check: in every story, nothing sticks to an edge and the columns of a list line up.
//
// 1. Text in a surface: a box with a background, a tint or a frame keeps its text off its edges
//    (--bk-space-1-5 at least). Controls (boxes no taller than a large control) have their own
//    measure and are left out.
// 2. A surface at a hairline: a tint or a background with round corners or narrower than the line
//    keeps off a divider line (--bk-space-1 at least). A row tint as wide as the line may touch it.
// 3. Columns of a list: in a list (bk-tasks, bk-steps, bk-item-group, bk-accordion) the ends and the
//    chevrons of the rows, nested lists included, end on one edge.
// 4. Scroll bars: a container that scrolls down (a pane, a panel, a column, a dialog) has no scroll bar across. A part that
//    sticks out without being visible makes one too. Wide content (a table, code) scrolls in its own element.
// 5. Pictures: a picture in a tinted box with round corners fills it from edge to edge, or keeps off every edge (--bk-space-1).
//
// The simulated interaction states of a States story (hover, open, focus) are in place when the
// check measures. Mark an element that touches an edge on purpose (a picture that bleeds to the
// edge of a card) with `data-spacing-ok`: the check skips it and everything in it.
//
//   node scripts/spacing.mjs [--changed[=<ref>]] [--filter=<story-id prefix>] [--workers=<n>]
//     [--widths=390,768,1280,1920] (both themes) [--screenshots] (.run/spacing/index.html)
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { openStory, openStorybook, parseArgs, pool, storyCache, storyUrl } from "./storybook.mjs";

const args = parseArgs();
const widthArg = args.flags.find((a) => a.startsWith("--widths="))?.slice(9);
const widths = widthArg ? [...new Set(widthArg.split(",").map(Number))] : [1280];
if (widths.some((w) => !Number.isInteger(w) || w < 1)) throw new Error("--widths needs positive pixel widths separated by commas");
const themes = widthArg ? ["light", "dark"] : ["light"];
const screenshots = args.flags.includes("--screenshots");
const screenshotDir = ".run/spacing/screenshots";
if (screenshots) mkdirSync(screenshotDir, { recursive: true });
const storybook = await openStorybook(args);
const cache = storyCache("spacing", storybook, args);
if (cache) {
  const key = cache.key;
  cache.key = (s) => [...key(s), widths, themes, screenshots,
    !screenshots || themes.every((theme) => widths.every((width) => existsSync(`${screenshotDir}/${s.id}--${width}--${theme}.jpg`)))];
}

/** The problems of the page, as readable lines. */
const scan = (page) => page.evaluate(() => {
  const found = new Set();
  const px = (v) => parseFloat(v) || 0;
  // The thresholds are the tokens, read through a probe (they are calc() expressions).
  const probe = document.createElement("div");
  probe.style.cssText = "position:absolute;visibility:hidden;margin-top:var(--bk-space-1-5);margin-bottom:var(--bk-space-1);min-height:var(--bk-control-lg)";
  document.body.append(probe);
  const ps = getComputedStyle(probe);
  const INSET = px(ps.marginTop) - 0.5, LINE_GAP = px(ps.marginBottom) - 0.5, CONTROL = px(ps.minHeight) + 1;
  probe.remove();

  /** Every element of the page, shadow roots included, in document order. */
  const all = [];
  const walk = (root) => {
    for (const el of root.children ?? []) {
      all.push(el);
      if (el.shadowRoot) walk(el.shadowRoot);
      if (el.localName !== "slot") walk(el);
    }
  };
  walk(document.getElementById("storybook-root") ?? document.body);

  const parentOf = (el) => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? null;
  const skipped = (el) => { for (let e = el; e; e = parentOf(e)) if (e.hasAttribute?.("data-spacing-ok")) return true; return false; };
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return el.checkVisibility({ visibilityProperty: true }) && r.width > 0 && r.height > 0 && s.display !== "contents"; };
  const name = (el) => {
    const host = el.getRootNode().host;
    const own = `${el.localName}${el.getAttribute("part") ? `[part=${el.getAttribute("part")}]` : typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/)[0] : ""}`;
    const text = (host ?? el).textContent.trim().replace(/\s+/g, " ").slice(0, 24);
    return `${host ? `${host.localName} › ` : ""}${own}${text ? ` "${text}"` : ""}`;
  };
  const alpha = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return c === "transparent" ? 0 : 1; const p = m[1].split(/[ ,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };
  const tinted = (s) => alpha(s.backgroundColor) > 0.02 || s.backgroundImage !== "none";
  const framed = (s) => ["Top", "Right", "Bottom", "Left"].every((k) => px(s[`border${k}Width`]) > 0 && alpha(s[`border${k}Color`]) > 0.02);

  /** The line boxes of the text inside an element (slotted text included). */
  const textRects = (el) => {
    const rects = [];
    const collect = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!node.textContent.trim()) return;
        const range = document.createRange();
        range.selectNodeContents(node);
        // Text for screen readers only (a clipped box of 1px) is not on screen.
        for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1) rects.push([node, r]);
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE || !visible(node) && getComputedStyle(node).display !== "contents") return;
      if (node.hasAttribute("data-spacing-ok")) return;
      // Out of the flow (a badge on a corner, a floating button): placed on purpose, not padded.
      const st = getComputedStyle(node);
      if (node !== el && (st.position === "absolute" || st.position === "fixed" || st.clipPath.startsWith("inset(50%"))) return;
      // A surface inside measures its own text.
      if (node !== el && (tinted(st) || framed(st))) return;
      if (node.localName === "slot") { for (const n of node.assignedNodes({ flatten: true })) collect(n); return; }
      const kids = node.shadowRoot ? node.shadowRoot.childNodes : node.childNodes;
      for (const n of kids) collect(n);
    };
    collect(el);
    return rects;
  };

  /** Whether a box is cut by an ancestor that clips or scrolls (content that scrolls under a line is not too close). */
  const cut = (node, rect, until = null) => {
    for (let e = node.nodeType === Node.ELEMENT_NODE ? parentOf(node) : node.parentElement ?? node.parentNode?.host; e && e !== until; e = parentOf(e)) {
      if (!(e instanceof Element)) continue;
      const st = getComputedStyle(e);
      if (st.overflowX === "visible" && st.overflowY === "visible") continue;
      const c = e.getBoundingClientRect();
      if (rect.top < c.top - 0.5 || rect.bottom > c.bottom + 0.5 || rect.left < c.left - 0.5 || rect.right > c.right + 0.5) return true;
    }
    return false;
  };

  /** Whether a node sits in a box that scrolls (its content can rest at any place, also at the edge). */
  const scrolls = (node, until = null) => {
    for (let e = node.nodeType === Node.ELEMENT_NODE ? parentOf(node) : node.parentElement ?? node.parentNode?.host; e && e !== until; e = parentOf(e)) {
      if (!(e instanceof Element)) continue;
      const st = getComputedStyle(e);
      if (/auto|scroll/.test(st.overflowY + st.overflowX) && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) return true;
    }
    return false;
  };
  // 1. Text in a surface.
  // The frame of the page (the app shell, a band of a page) holds its content in its own width: no inset to measure.
  // Controls (a button, a segmented control) have their own measure, also when they wrap to more lines.
  const CONTROLS = ["bk-button", "bk-segmented"];
  const FRAMES = ["html", "body", "bk-shell-app", "bk-shell-centered", "bk-page-section", "td", "th", "tr"];
  // A line of code in a diff is a row, like a table row: its tint touches the lines above and below, as in an editor.
  const codeLine = (el) => el.getRootNode().host?.localName === "bk-code-diff" && el.classList.contains("line");
  const surfaces = all.filter((el) => visible(el) && !skipped(el) && !FRAMES.includes(el.localName) && !codeLine(el) && !CONTROLS.includes(el.getRootNode().host?.localName))
    .filter((el) => { const s = getComputedStyle(el); return (tinted(s) || framed(s)) && el.getBoundingClientRect().height > CONTROL; });
  // A sticky strip in the colour of the ground behind it (bk-bar sticky) has no visible edge at its sides: its content lines up with the page.
  const groundOf = (el) => { for (let e = parentOf(el); e; e = parentOf(e)) { const s = getComputedStyle(e); if (tinted(s)) return s.backgroundColor; } return ""; };
  const onGround = (el, s) => s.position === "sticky" && px(s.borderLeftWidth) + px(s.borderRightWidth) === 0 && s.backgroundImage === "none" && s.backgroundColor === groundOf(el);
  for (const el of surfaces) {
    const box = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    const sides = !onGround(el, s);
    // Text that scrolls past the edge is cut, not too close: only lines fully inside the box count.
    const inner = { top: box.top + px(s.borderTopWidth), bottom: box.bottom - px(s.borderBottomWidth), left: box.left + px(s.borderLeftWidth), right: box.right - px(s.borderRightWidth) };
    for (const [node, r] of textRects(el)) {
      if (cut(node, r, el) || scrolls(node, el)) continue;
      if (r.top < inner.top - 0.5 || r.bottom > inner.bottom + 0.5 || r.left < inner.left - 0.5 || r.right > inner.right + 0.5) continue;
      const gaps = { top: r.top - inner.top, bottom: inner.bottom - r.bottom, ...(sides && { start: r.left - inner.left, end: inner.right - r.right }) };
      const [side, gap] = Object.entries(gaps).sort((x, y) => x[1] - y[1])[0];
      if (gap < INSET) { found.add(`text "${node.textContent.trim().slice(0, 16)}" ${gap.toFixed(0)}px from the ${side} edge of ${name(el)}`); break; }
    }
  }

  // 2. A surface at a hairline.
  const lines = [];
  for (const el of all) {
    if (!visible(el) || skipped(el)) continue;
    const s = getComputedStyle(el);
    // The line of a bar that stays in place (a sticky header, a fixed bottom nav): content scrolls under it.
    if (s.position === "fixed" || s.position === "sticky") continue;
    const r = el.getBoundingClientRect();
    for (const [side, edge] of [["Top", r.top], ["Bottom", r.bottom]]) {
      const w = px(s[`border${side}Width`]);
      const other = side === "Top" ? "Bottom" : "Top";
      if (w > 0 && w <= 2 && alpha(s[`border${side}Color`]) > 0.02 && !px(s[`border${other}Width`]) && !px(s.borderLeftWidth) && !cut(el, r))
        lines.push({ el, y: edge, left: r.left, right: r.right });
    }
    if (el.localName === "hr") lines.push({ el, y: (r.top + r.bottom) / 2, left: r.left, right: r.right });
  }
  const contains = (a, b) => { for (let e = b; e; e = parentOf(e)) if (e === a) return true; return false; };
  for (const el of all) {
    if (!visible(el) || skipped(el)) continue;
    const s = getComputedStyle(el);
    // A tint with round corners (a row tint, a pill, a card) stands free and keeps off a line. Regions with square
    // corners meet their lines by design (table cells, panes, panels in a frame); so do boxes placed on a grid.
    const round = px(s.borderTopLeftRadius) > 0 || px(s.borderTopRightRadius) > 0;
    if (!tinted(s) || !round || s.position === "absolute" || s.position === "fixed") continue;
    const r = el.getBoundingClientRect();
    if (cut(el, r) || scrolls(el)) continue;
    for (const line of lines) {
      if (line.el === el || contains(el, line.el) || contains(line.el, el) && !round) continue;
      if (Math.min(r.right, line.right) - Math.max(r.left, line.left) < 8) continue;
      const fullWidth = r.left <= line.left + 1 && r.right >= line.right - 1 && !round;
      if (fullWidth) continue;
      const gap = Math.min(Math.abs(r.top - line.y), Math.abs(r.bottom - line.y));
      // Only the side at the line counts: a work area with a round corner at the top meets the status bar below it.
      const side = Math.abs(r.top - line.y) <= Math.abs(r.bottom - line.y) ? "Top" : "Bottom";
      if (!(px(s[`border${side}LeftRadius`]) > 0 || px(s[`border${side}RightRadius`]) > 0)) continue;
      if (gap < LINE_GAP && r.top - 0.5 <= line.y + LINE_GAP && r.bottom + 0.5 >= line.y - LINE_GAP) { found.add(`${name(el)} touches the line of ${name(line.el)} (${gap.toFixed(0)}px)`); break; }
    }
  }

  // 3. Columns of a list.
  const LISTS = ["bk-tasks", "bk-steps", "bk-item-group", "bk-accordion"];
  const partRight = (item, sel) => { const p = item.shadowRoot?.querySelector(sel); return p && visible(p) && p.getBoundingClientRect().width > 0 ? p.getBoundingClientRect().right : null; };
  const ITEMS = "bk-tasks-item, bk-steps-item, bk-accordion-item, bk-item";
  // A list in the content of a row belongs to the row's list: its columns line up with the row's.
  const top = all.filter((el) => LISTS.includes(el.localName) && !skipped(el) && !el.parentElement?.closest(LISTS.join(",")));
  for (const list of top) {
    if (list.getAttribute("orientation") === "horizontal") continue;
    const items = [];
    const gather = (l) => {
      for (const it of l.children) {
        if (!visible(it) || skipped(it)) continue;
        items.push(it);
        for (const inner of it.querySelectorAll(LISTS.join(","))) if (inner.parentElement.closest(ITEMS) === it) gather(inner);
      }
    };
    gather(list);
    for (const [what, sel] of [["ends", "[part~=end]:not([hidden])"], ["chevrons", ".chevron bk-icon, bk-icon.chevron, [part~=chevron]"]]) {
      // The buttons of a job row (bk-tasks-item) stand after its detail: the end of the row is the last of the two.
      const rowRight = (it) => {
        const both = [partRight(it, sel), what === "ends" ? partRight(it, "[part~=actions]:not([hidden])") : null].filter((x) => x !== null);
        return both.length ? Math.max(...both) : null;
      };
      const rights = items.map((it) => [it, rowRight(it)]).filter(([, x]) => x !== null);
      if (rights.length < 2) continue;
      const max = Math.max(...rights.map(([, x]) => x));
      const off = rights.filter(([, x]) => max - x > 1);
      if (off.length) found.add(`the ${what} of ${name(list)} do not line up: ${off.map(([it, x]) => `${name(it)} ${(max - x).toFixed(0)}px`).join(", ")}`);
    }
  }
  // 4. A scroll bar across in a container that scrolls down.
  const DOWN = new Set(["bk-pane", "bk-panel", "bk-columns", "bk-split", "bk-shell-app", "bk-shell-centered", "bk-dialog", "bk-drawer", "bk-popover", "bk-card", "bk-menu"]);
  for (const el of all) {
    const host = el.getRootNode().host?.localName;
    if (!DOWN.has(host) || el.scrollWidth <= el.clientWidth + 1 || !visible(el) || skipped(el)) continue;
    const s = getComputedStyle(el);
    if (/auto|scroll/.test(s.overflowX) && s.scrollbarWidth !== "none") found.add(`${name(el)} scrolls across: its content is ${el.scrollWidth - el.clientWidth}px too wide`);
  }
  // 5. A picture in a tinted row with round corners: it fills the box from edge to edge, or it keeps off every edge.
  for (const el of all) {
    if (!/^(img|canvas|video)$/.test(el.localName) || !visible(el) || skipped(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 16 || cut(el, r) || getComputedStyle(el).position === "absolute" && !el.getRootNode().host) continue;
    for (let e = parentOf(el); e; e = parentOf(e)) {
      if (!(e instanceof Element) || !visible(e)) continue;
      const s = getComputedStyle(e);
      if (!tinted(s) || !px(s.borderTopLeftRadius)) continue;
      const box = e.getBoundingClientRect();
      // The frame of the picture itself is as large as the picture.
      if (box.width - r.width < 2 && box.height - r.height < 2) continue;
      const gaps = { top: r.top - box.top, bottom: box.bottom - r.bottom, left: r.left - box.left, right: box.right - r.right };
      const near = Object.entries(gaps).filter(([, gap]) => gap > -1 && gap < LINE_GAP);
      // A cover touches one side and both sides next to it. A picture that touches less is off its place.
      if (near.length && near.length < 3) found.add(`a picture is ${near[0][1].toFixed(0)}px from the ${near[0][0]} edge of ${name(e)}`);
      break;
    }
  }
  const page = document.scrollingElement;
  if (page.scrollWidth > page.clientWidth + 1) found.add(`the page scrolls across: its content is ${page.scrollWidth - page.clientWidth}px too wide`);
  return [...found];
});

const results = await pool({
  jobs: storybook.stories,
  workers: args.workers,
  cache,
  // Reduced motion: the check measures where things come to rest, not a pane that still glides to its place.
  newPage: (browser) => browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" }),
  run: async (page, s) => {
    const problems = new Set();
    const images = [];
    for (const theme of themes) {
      await page.emulateMedia({ colorScheme: theme });
      await page.setViewportSize({ width: widths[0], height: 900 });
      if (!(await openStory(page, storyUrl(storybook.base, s.id, theme), { reuse: true }))) {
        return { checked: false, problems: [`${s.title} / ${s.name}: failed to render (${theme})`], images };
      }
      if (screenshots) await page.evaluate(async () => {
        const images = (root) => [...root.querySelectorAll("img"), ...[...root.querySelectorAll("*")].flatMap((el) => el.shadowRoot ? images(el.shadowRoot) : [])];
        const all = images(document);
        for (const img of all) img.loading = "eager";
        await Promise.race([Promise.all(all.map((img) => img.decode().catch(() => {}))), new Promise((resolve) => setTimeout(resolve, 3000))]);
      });
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(150); // observers and responsive layout settle before measuring
        for (const p of await scan(page)) problems.add(`${s.title} / ${s.name}: ${p}${widthArg ? ` (${width}px, ${theme})` : ""}`);
        if (widthArg && await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) {
          problems.add(`${s.title} / ${s.name}: document overflows horizontally (${width}px, ${theme})`);
        }
        if (screenshots) {
          const name = `${s.id}--${width}--${theme}.jpg`;
          await page.screenshot({ path: `${screenshotDir}/${name}`, type: "jpeg", quality: 80, fullPage: true, animations: "disabled" });
          images.push({ name, width, theme });
        }
      }
    }
    return { checked: true, problems: [...problems], images };
  },
  onError: (s, e) => ({ checked: false, problems: [`${s.title} / ${s.name}: could not run (${e.message.split("\n")[0]})`] }),
});
storybook.close();
if (screenshots) {
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  writeFileSync(".run/spacing/index.html", `<!doctype html><meta charset="utf-8"><title>Example composition review</title>
    <style>body{font:14px system-ui;margin:24px}section{margin-block:24px}nav{display:flex;flex-wrap:wrap;gap:12px}</style>
    <h1>Composition review</h1>${results.map((r, i) => `<section><h2>${esc(storybook.stories[i].title)} / ${esc(storybook.stories[i].name)}</h2>
      <nav>${(r?.images ?? []).map(({ name, width, theme }) => `<a href="screenshots/${name}">${width}px ${theme}</a>`).join("")}</nav>
      ${(r?.problems ?? []).map((p) => `<p>${esc(p)}</p>`).join("")}</section>`).join("")}`);
}
const problems = new Map(results.flatMap((r) => r?.problems ?? []).map((p) => [p, true]));
const checked = results.filter((r) => r?.checked).length;
for (const p of problems.keys()) console.log(`✗ ${p}`);
console.log(`${problems.size ? "✗" : "✓"} ${problems.size} spacing problem(s) in ${checked} stories${widthArg ? ` × ${widths.length} widths × ${themes.length} themes` : ""}`);
process.exit(problems.size ? 1 : 0);
