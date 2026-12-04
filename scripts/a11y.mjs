// Runs axe-core (WCAG 2.2 A/AA) against every story, light and dark, on parallel pages.
// Each story loads once: all rules run in the light theme, then the page switches to dark (as an
// app does) and only the colour rules run again. Roles, names and structure do not change with
// the theme.
// Usage: node scripts/a11y.mjs [--changed[=<ref>]] [--filter=<story-id prefix>] [--workers=<n>]
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { openStory, openStorybook, parseArgs, pool, storyCache, storyUrl } from "./storybook.mjs";

const args = parseArgs();
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const storybook = await openStorybook(args);
const { stories } = storybook;

/** Known false positives, by story id and rule, each with the reason. Keep this list short. */
const KNOWN = {};

const ALL_RULES = { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"], rules: { region: { enabled: false } } };
const COLOUR_RULES = { runOnly: ["color-contrast", "link-in-text-block"] };
const frames = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

const results = await pool({
  jobs: stories,
  workers: args.workers,
  cache: storyCache("a11y", storybook, args),
  // the size screenshots are reviewed at; reduced motion, so axe never reads a colour mid-transition
  newPage: (browser) => browser.newPage({ colorScheme: "light", reducedMotion: "reduce", viewport: { width: 1440, height: 900 } }),
  run: async (page, s) => {
    const out = [];
    const check = async (scheme, options) => {
      // @ts-ignore axe is injected
      const result = await page.evaluate((options) => axe.run("#storybook-root", options), options);
      for (const v of result.violations.filter((v) => !(KNOWN[s.id] ?? []).includes(v.id))) {
        out.push(`✗ [${scheme}] ${s.title} / ${s.name}: ${v.id} (${v.impact}) ${v.help}`);
        for (const n of v.nodes.slice(0, 3)) out.push(`    ${n.target.join(" ")}  ${n.failureSummary?.split("\n")[1]?.trim() ?? ""}`);
      }
    };
    await page.emulateMedia({ colorScheme: "light" });
    await openStory(page, storyUrl(storybook.base, s.id, "light"), { reuse: true });
    await frames(page);
    // @ts-ignore axe is injected; a page that switched to the next story keeps it
    if (!(await page.evaluate(() => typeof window.axe === "object"))) await page.addScriptTag({ content: axe });
    await check("light", ALL_RULES);
    // A story that fixes its theme (an app that is always dark) has no second theme.
    if (await page.evaluate(() => document.documentElement.dataset.theme === "dark")) return out;
    await page.emulateMedia({ colorScheme: "dark" });
    await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await frames(page);
    await check("dark", COLOUR_RULES);
    return out;
  },
  onError: (s, e) => [`✗ ${s.title} / ${s.name}: could not run (${e.message.split("\n")[0]})`],
});
storybook.close();
const failures = results.flat().filter((l) => l.startsWith("✗")).length;
for (const out of results) if (out.length) console.log(out.join("\n"));
console.log(failures ? `\n✗ ${failures} violation(s) in ${stories.length} stories × 2 themes` : `✓ no violations in ${stories.length} stories × 2 themes`);
process.exit(failures ? 1 : 0);
