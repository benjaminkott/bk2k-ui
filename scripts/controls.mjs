// Checks that every control on every component docs page changes what the story shows (the args
// table of a docs page drives its first story, usually the Playground).
// For each control: set a value different from the current one, compare a screenshot and the DOM
// (including shadow roots) with the untouched story, then reset. Lists the controls that changed
// nothing. Usage: node scripts/controls.mjs [--changed[=<ref>]] [--filter=<story-id prefix>] [--workers=<n>]
// Every page waits for a story that is still and compares it twice, so parallel pages do not
// disturb each other.
import { openStory, openStorybook, parseArgs, pool, storyCache, storyUrl } from "./storybook.mjs";

const args = parseArgs();
const storybook = await openStorybook(args);
const { base } = storybook;
const SKIP = /^(Introduction|Foundations|Patterns|Examples)\b/;
// The docs page of a component drives its first story, so that story counts even when --changed
// or --filter keep only later ones.
const first = new Map();
for (const e of storybook.all) if (!SKIP.test(e.title) && !first.has(e.title)) first.set(e.title, e);
const keep = new Set(storybook.stories.map((e) => e.title));
const stories = [...first.values()].filter((e) => keep.has(e.title));

/** DOM of the story, shadow roots included; with `sizes` also the rendered size of every element. */
const snapshot = (page, sizes = true) => page.evaluate((sizes) => {
  const walk = (node) => {
    let out = "";
    for (const n of node.childNodes) {
      if (n.nodeType === 3) out += n.textContent.trim();
      else if (n.nodeType === 1) {
        const r = n.getBoundingClientRect();
        const attrs = [...n.attributes].filter((a) => a.name !== "style" || !n.localName.includes("-")).map((a) => `${a.name}=${a.value}`).join(" ");
        out += `<${n.localName} ${attrs} ${sizes ? `${Math.round(r.width)}x${Math.round(r.height)}` : ""}>${n.shadowRoot ? walk(n.shadowRoot) : ""}${walk(n)}</>`;
      }
    }
    return out;
  };
  return walk(document.querySelector("#storybook-root"));
}, sizes);
const settle = (page) => page.waitForTimeout(250);
const shot = async (page) => (await page.locator("#storybook-root").screenshot({ animations: "disabled" })).toString("base64");

/** A value for the control that differs from the current one, or undefined if there is none. */
function nextValue(type, current) {
  // The args table renders object controls only (`{ type }`); a bare string shows no control there.
  const control = typeof type.control === "object" ? type.control?.type : undefined;
  if (!control || type.table?.disable || type.control?.disable) return undefined;
  if (control === "boolean") return !current;
  if (control === "number") return (Number(current) || 0) === 0 ? 3 : Number(current) * 2;
  if (control === "text") return current ? `${current} changed` : "Changed text";
  if (["inline-radio", "radio", "select"].includes(control)) return (type.options ?? []).find((o) => o !== current);
  return undefined;
}

let dead = 0, checked = 0;
const results = await pool({
  jobs: stories,
  workers: args.workers,
  cache: storyCache("controls", storybook, args),
  timeout: 300000,
  newPage: (browser) => browser.newPage({ viewport: { width: 1280, height: 900 } }),
  run: async (page, s) => {
    let count = 0;
    const out = [];
    await openStory(page, storyUrl(base, s.id));
    await settle(page);
    const story = await page.evaluate(async (id) => {
      const p = window.__STORYBOOK_PREVIEW__;
      const st = await p.storyStoreValue.loadStory({ storyId: id });
      const ctx = p.storyStoreValue.getStoryContext(st);
      return { argTypes: ctx.argTypes, args: ctx.args };
    }, s.id);
    const failed = [];
    let unstable = false;
    for (const [key, type] of Object.entries(story.argTypes)) {
      const value = nextValue(type, story.args[key]);
      if (value === undefined) continue;
      count++;
      // Baseline right before the change, twice: a story that changes on its own can't prove anything by screenshot.
      const plainDom = await snapshot(page, false);
      const baseDom = await snapshot(page);
      const baseShot = await shot(page);
      await settle(page);
      const still = (await shot(page)) === baseShot && (await snapshot(page)) === baseDom;
      if (!still) unstable = true;
      await page.evaluate(([id, k, v]) => window.__STORYBOOK_ADDONS_CHANNEL__.emit("updateStoryArgs", { storyId: id, updatedArgs: { [k]: v } }), [s.id, key, value]);
      await settle(page);
      const changed = still ? (await snapshot(page)) !== baseDom || (await shot(page)) !== baseShot : (await snapshot(page, false)) !== plainDom;
      if (!changed) failed.push(`${key}=${JSON.stringify(value)}`);
      await page.evaluate(([id, k]) => window.__STORYBOOK_ADDONS_CHANNEL__.emit("resetStoryArgs", { storyId: id, argNames: [k] }), [s.id, key]);
      await settle(page);
    }
    if (unstable) out.push(`! ${s.title}: changes on its own (animation, live data); compared by DOM only`);
    if (failed.length) out.push(`✗ ${s.title}: ${failed.join(", ")}`);
    return { out, count, dead: failed.length };
  },
  onError: (s, e) => ({ out: [`✗ ${s.title}: could not run (${e.message.split("\n")[0]})`], count: 0, dead: 1 }),
});
storybook.close();
for (const r of results) {
  if (r.out.length) console.log(r.out.join("\n"));
  checked += r.count;
  dead += r.dead;
}
console.log(dead ? `\n${dead} of ${checked} controls changed nothing` : `✓ all ${checked} controls change the story`);
process.exit(dead ? 1 : 0);
