// Which story files a change touches. The check scripts use it for `--changed`: they check only
// the stories of those files instead of all ~700 stories.
//
// Changed files come from git (working tree and index against HEAD, plus new files). A changed
// plain module (internal/, i18n, tokens, story parts) touches every file that imports it, up to
// the first component. A touched component touches the components that use its tag (`<bk-kbd`,
// `"bk-kbd"`), one step. A story file is touched when it is changed, imports a touched plain
// module, or uses a touched tag. `src/index.ts` passes nothing on: it imports everything.
// A change outside `src/` that shapes every story (.storybook/, package.json, tsconfig)
// touches all stories: `affectedStoryFiles()` returns null then.
//
//   node scripts/affected.mjs [<git ref>]   prints the touched story files
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, normalize, relative } from "node:path";

const ALL = /^(\.storybook\/|package(-lock)?\.json$|vite\.config|tsconfig|custom-elements-manifest)/;

/** All .ts files below `dir`, relative to the repository root. */
function tsFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = join(dir, d.name);
    if (d.isDirectory()) return tsFiles(p);
    return /\.ts$/.test(d.name) && !/\.(test|d)\.ts$/.test(d.name) ? [p] : [];
  });
}

/** Changed files since `ref` (default HEAD), working tree and new files included. */
export function changedFiles(ref = "HEAD") {
  const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).split("\n").filter(Boolean);
  return [...new Set([...git("diff", "--name-only", ref), ...git("ls-files", "--others", "--exclude-standard")])];
}

/** Local imports of every source file (`import type` left out: it brings no code). */
function sourceGraph() {
  const text = new Map(tsFiles("src").map((f) => [f, readFileSync(f, "utf8")]));
  const imports = new Map();
  for (const [f, t] of text) {
    const deps = [];
    for (const m of t.matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["'](\.[^"']+)["']/gm)) {
      deps.push(normalize(join(dirname(f), m[1])).replace(/\.js$/, ".ts"));
    }
    imports.set(f, deps);
  }
  return { text, imports };
}

/**
 * Story files that use `tag` in their own text or in a plain module they import (story parts,
 * frames), components left out.
 */
export function storyFilesUsing(tag) {
  const { text, imports } = sourceGraph();
  const re = new RegExp(`["<]${tag}(?![a-z0-9-])`);
  const memo = new Map();
  const uses = (f, seen = new Set()) => {
    if (memo.has(f)) return memo.get(f);
    if (seen.has(f) || !text.has(f) || f === "src/index.ts" || /define\(\s*"bk-/.test(text.get(f))) return false;
    seen.add(f);
    const r = re.test(text.get(f)) || imports.get(f).some((d) => uses(d, seen));
    memo.set(f, r);
    return r;
  };
  return [...text.keys()].filter((f) => f.endsWith(".stories.ts") && uses(f)).map((f) => `./${f}`);
}

/** Story files (`./src/….stories.ts`, as in Storybook's index) a change touches, or null for all. */
export function affectedStoryFiles(changed = changedFiles()) {
  if (changed.some((f) => ALL.test(f))) return null;
  const { text, imports } = sourceGraph();
  // tag → the file that defines it
  const tagOf = new Map();
  for (const [f, t] of text) for (const m of t.matchAll(/define\(\s*"(bk-[a-z0-9-]+)"/g)) tagOf.set(f, [...(tagOf.get(f) ?? []), m[1]]);

  // 1. Plain modules (internal/, i18n, tokens, story parts) pass a change on to everything that
  //    imports them, up to the first component.
  const isComponent = (f) => tagOf.has(f);
  const touched = new Set(changed.filter((f) => text.has(f)));
  for (let grew = true; grew; ) {
    grew = false;
    for (const [f, deps] of imports) {
      if (touched.has(f) || f === "src/index.ts") continue;
      if (deps.some((d) => touched.has(d) && !isComponent(d))) {
        touched.add(f);
        grew = true;
      }
    }
  }
  // 2. A touched component touches the components that use it, one step: bk-kbd touches
  //    bk-tooltip, but not every component with a tooltip.
  const tags = new Set([...touched].flatMap((f) => tagOf.get(f) ?? []));
  const uses = (t, set) => set.size > 0 && new RegExp(`["<](${[...set].join("|")})(?![a-z0-9-])`).test(t);
  for (const [f, t] of text) if (isComponent(f) && !touched.has(f) && uses(t, tags)) for (const tag of tagOf.get(f)) tags.add(tag);
  // 3. A story file is touched when it is changed or reached in step 1, or uses a touched tag.
  for (const [f, t] of text) if (f.endsWith(".stories.ts") && uses(t, tags)) touched.add(f);
  return [...touched].filter((f) => f.endsWith(".stories.ts")).map((f) => `./${relative(".", f)}`).sort();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const story = affectedStoryFiles(changedFiles(process.argv[2]));
  console.log(story === null ? "all stories" : story.join("\n") || "no stories");
}
