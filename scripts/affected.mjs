// Which story files a change touches. The check scripts use it for `--changed`: they check only
// the stories of those files instead of all ~700 stories.
//
// Changed files come from git (working tree and index against HEAD, plus new files). A changed
// plain module (internal/, i18n, tokens, story parts) touches every file that imports it, up to
// the first component. A touched component touches the components that use its tag (`<bk-kbd`,
// `"bk-kbd"`), one step. A story file is touched when it is changed, imports a touched plain
// module, or uses a touched tag. `src/index.ts` passes nothing on: it imports everything.
// A change outside `src/` that shapes every story (.storybook/, the dependencies, tsconfig)
// touches all stories: `affectedStoryFiles()` returns null then. Some files touch less:
// - `src/i18n.ts`: a change of messages only touches the files that use the changed keys. A change
//   of its code touches every file that imports it.
// - `package.json`: only a change of the dependencies touches all stories (scripts, version: none).
// - `.storybook/docs-page.ts`, `.storybook/manager.ts`: the docs page and the manager UI. They
//   touch no story.
//
//   node scripts/affected.mjs [<git ref>]   prints the touched story files
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, normalize, relative } from "node:path";

const ALL = /^(\.storybook\/|package-lock\.json$|vite\.config|tsconfig|custom-elements-manifest)/;
const NO_STORY = /^\.storybook\/(docs-page|manager)\.ts$/;
const I18N = "src/i18n.ts";
const DEPENDENCIES = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies", "overrides"];

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 64 * 2 ** 20 });
/** A file at `ref`, or "" if it is not there. */
const atRef = (ref, f) => { try { return git("show", `${ref}:${f}`); } catch { return ""; } };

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
  const lines = (...a) => git(...a).split("\n").filter(Boolean);
  return [...new Set([...lines("diff", "--name-only", ref), ...lines("ls-files", "--others", "--exclude-standard")])];
}

/** True if the dependencies in package.json differ from `ref`. */
function dependenciesChanged(ref) {
  const pick = (t) => { try { const j = JSON.parse(t); return JSON.stringify(DEPENDENCIES.map((k) => j[k])); } catch { return t; } };
  return pick(atRef(ref, "package.json")) !== pick(readFileSync("package.json", "utf8"));
}

/**
 * The message keys whose lines in src/i18n.ts differ from `ref`, or null if a line outside the
 * catalogs (code, types) differs. A message is one line `  key: …` in the catalog objects.
 */
export function changedMessageKeys(ref = "HEAD") {
  const keysOf = (t) => {
    const lines = t.split("\n");
    const out = new Map(); // line text → key, or null outside a catalog
    let inCatalog = false;
    for (const line of lines) {
      if (/^const (en|de)\b.*= \{$/.test(line)) { inCatalog = true; out.set(line, null); continue; }
      if (inCatalog && line === "};") { inCatalog = false; out.set(line, null); continue; }
      const key = inCatalog ? line.match(/^ {2}([A-Za-z_$][\w$]*):/)?.[1] : undefined;
      const comment = inCatalog && /^\s*(\/\/.*)?$/.test(line);
      out.set(line, key ?? (comment ? "" : null));
    }
    return out;
  };
  const before = keysOf(atRef(ref, I18N)), after = keysOf(readFileSync(I18N, "utf8"));
  const keys = new Set();
  // Lines that are only in one version are the change.
  for (const [a, b] of [[before, after], [after, before]]) {
    for (const [line, key] of a) {
      if (b.has(line)) continue;
      if (key === null || key === undefined) return null;
      if (key) keys.add(key);
    }
  }
  return keys;
}

/** Source files that use one of the message `keys`: as a string, or a template with a prefix (`presence_${s}`). */
function filesUsingKeys(text, keys) {
  return [...text].filter(([f, t]) => f !== I18N && [...keys].some((k) =>
    new RegExp(`["'\`]${k}["'\`]`).test(t) || [...t.matchAll(/`([A-Za-z_]+)\$\{/g)].some((m) => k.startsWith(m[1])))).map(([f]) => f);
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
export function affectedStoryFiles(changed = changedFiles(), ref = "HEAD") {
  changed = changed.filter((f) => !NO_STORY.test(f));
  if (changed.some((f) => ALL.test(f)) || (changed.includes("package.json") && dependenciesChanged(ref))) return null;
  const { text, imports } = sourceGraph();
  if (changed.includes(I18N)) {
    const keys = changedMessageKeys(ref);
    if (keys) changed = [...changed.filter((f) => f !== I18N), ...filesUsingKeys(text, keys)];
  }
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
  const story = affectedStoryFiles(changedFiles(process.argv[2]), process.argv[2]);
  console.log(story === null ? "all stories" : story.join("\n") || "no stories");
}
