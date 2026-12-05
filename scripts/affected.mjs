// Which story files and test files a change touches. The check scripts use it for `--changed`:
// they check only the stories of those files instead of all ~1100 stories. `make verify` runs
// only the touched test files.
//
// Changed files come from git (working tree and index against HEAD, plus new files). A changed
// plain module (internal/, i18n, tokens, story parts) touches every file that imports it, up to
// the first component. A plain module whose change stays in some of its exports (a change of
// `focusRing` in internal/styles.ts) touches only the files that import one of them, and the
// exports of the module that use it. A component passes a change on to the files that import
// one of its changed exports (bk-drawer extends BkDialog), and to the components that render its
// tag, one step. A story or test file is touched when it is changed, is reached so, or uses a
// touched tag (itself or in a plain module it imports). A test that reads the whole library
// (`import.meta.glob`) runs on every change in src/. `src/index.ts` passes nothing on: it
// imports everything.
// A change outside `src/` that shapes every story (.storybook/, the dependencies, tsconfig)
// touches all stories: `affectedStoryFiles()` returns null then. Some files touch less:
// - `src/i18n.ts`: a change of messages only touches the files that use the changed keys. A change
//   of its code touches every file that imports it.
// - `package.json`: only a change of the dependencies touches all stories (scripts, version: none).
// - `.storybook/docs-page.ts`, `.storybook/manager.ts`: the docs page and the manager UI. They
//   touch no story.
// - A file in `src/` that is not TypeScript (a stylesheet of an example, a picture) touches the
//   modules that import it (`import "./bk.css"`).
//
//   node scripts/affected.mjs [<git ref>]          prints the touched story files
//   node scripts/affected.mjs --tests [<git ref>]  prints the touched test files
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, normalize, relative } from "node:path";

const ALL = /^(\.storybook\/|package-lock\.json$|vite\.config|tsconfig|custom-elements-manifest)/;
const ALL_TESTS = /^(package-lock\.json$|vite(st)?\.config|tsconfig|custom-elements-manifest)/;
const NO_STORY = /^\.storybook\/(docs-page|manager)\.ts$/;
const I18N = "src/i18n.ts";
// The catalogs of the other languages: a change of their messages touches only the files that use the changed keys too.
const I18N_LANGS = ["src/i18n/de.ts"];
const DEPENDENCIES = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies", "overrides"];

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 64 * 2 ** 20 });
/** A file at `ref`, or "" if it is not there. */
const atRef = (ref, f) => {
  try {
    return execFileSync("git", ["show", `${ref}:${f}`], { encoding: "utf8", maxBuffer: 64 * 2 ** 20, stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return "";
  }
};

/** All .ts files below `dir`, relative to the repository root. */
function tsFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = join(dir, d.name);
    if (d.isDirectory()) return tsFiles(p);
    return /\.ts$/.test(d.name) && !/\.d\.ts$/.test(d.name) ? [p] : [];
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
export function changedMessageKeys(ref = "HEAD", file = I18N) {
  const keysOf = (t) => {
    const lines = t.split("\n");
    const out = new Map(); // line text → key, or null outside a catalog
    let inCatalog = false;
    for (const line of lines) {
      if (/^(export )?const (en|de)\b.*= \{$/.test(line)) { inCatalog = true; out.set(line, null); continue; }
      if (inCatalog && line === "};") { inCatalog = false; out.set(line, null); continue; }
      const key = inCatalog ? line.match(/^ {2}([A-Za-z_$][\w$]*):/)?.[1] : undefined;
      const comment = inCatalog && /^\s*(\/\/.*)?$/.test(line);
      out.set(line, key ?? (comment ? "" : null));
    }
    return out;
  };
  const before = keysOf(atRef(ref, file)), after = keysOf(readFileSync(file, "utf8"));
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
  return [...text].filter(([f, t]) => f !== I18N && !I18N_LANGS.includes(f) && [...keys].some((k) =>
    new RegExp(`["'\`]${k}["'\`]`).test(t) || [...t.matchAll(/`([A-Za-z_]+)\$\{/g)].some((m) => k.startsWith(m[1])))).map(([f]) => f);
}

/**
 * Local imports of every source file (`import type` left out: it brings no code), with the subpath
 * imports (`#bk/…`). `names` has the
 * names each file imports from each module: a set, or null for all (`import * as`, a default
 * import, a side-effect import, `export *`).
 */
function sourceGraph() {
  const text = new Map(tsFiles("src").map((f) => [f, readFileSync(f, "utf8")]));
  const imports = new Map();
  const names = new Map();
  for (const [f, t] of text) {
    const deps = [];
    const from = new Map();
    // A subpath import of package.json (`#bk/icons/load.js`) is the module at the same path in src/.
    for (const m of t.matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:([^"';]*?)\sfrom\s+)?["'](\.[^"']+|#bk\/[^"']+)["']/gm)) {
      const path = m[2].replace(/\?.*$/, "");
      const dep = (path.startsWith("#bk/") ? join("src", path.slice(4)) : normalize(join(dirname(f), path))).replace(/\.js$/, ".ts");
      deps.push(dep);
      // A side-effect import (`import "./bk-x.js"`) gives an empty set.
      const list = m[1] === undefined ? "" : m[1].trim().match(/^\{([^}]*)\}$/)?.[1];
      const these = list === undefined ? null : new Set(list.split(",").map((n) => n.trim()).filter((n) => n && !n.startsWith("type ")).map((n) => n.split(/\s+as\s+/)[0]));
      from.set(dep, from.get(dep) === null || these === null ? null : new Set([...(from.get(dep) ?? []), ...these]));
    }
    imports.set(f, deps);
    names.set(f, from);
  }
  return { text, imports, names };
}

/**
 * The top-level parts of a module: a declaration (`export const focusRing = …` up to the next
 * top-level statement) under its name, every other statement (imports, calls) under null.
 */
function topLevelParts(source) {
  const parts = [];
  let comment = ""; // a comment at the top level belongs to the statement after it
  let inBlock = false;
  for (const line of source.split("\n")) {
    if (inBlock || /^\/[*/]/.test(line)) {
      comment += `${line}\n`;
      if (inBlock || line.startsWith("/*")) inBlock = !line.includes("*/");
      continue;
    }
    const starts = line !== "" && !/^[\s})\]`/*]/.test(line);
    if (starts || parts.length === 0) {
      const name = line.match(/^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:const|let|var|function\*?|class|enum)\s+([A-Za-z_$][\w$]*)/)?.[1] ?? null;
      parts.push({ name, text: comment });
      comment = "";
    }
    parts.at(-1).text += `${line}\n`;
  }
  if (comment) parts.push({ name: null, text: comment });
  return parts.map((p) => ({ ...p, text: p.text.trim() }));
}

/**
 * The exports of a plain module that differ from `ref`, with the declarations that use them, or
 * null if the module changed as a whole (new, an import or another top-level statement changed).
 */
export function changedExports(f, ref = "HEAD") {
  const old = atRef(ref, f);
  if (!old) return null;
  const now = existsSync(f) ? readFileSync(f, "utf8") : "";
  const byName = (src) => {
    const map = new Map();
    for (const p of topLevelParts(src)) {
      if (p.name === null) map.set(`\0${p.text}`, null);
      else map.set(p.name, (map.get(p.name) ?? "") + p.text);
    }
    return map;
  };
  const a = byName(old), b = byName(now);
  const changed = new Set();
  for (const [x, y] of [[a, b], [b, a]]) {
    for (const [name, body] of x) {
      if (name.startsWith("\0")) {
        if (!y.has(name)) return null;
      } else if (y.get(name) !== body) changed.add(name);
    }
  }
  // A declaration that uses a changed one changed too (`interactive` uses `focusRing`).
  for (let grew = true; grew; ) {
    grew = false;
    for (const [name, body] of b) {
      if (name.startsWith("\0") || changed.has(name)) continue;
      if ([...changed].some((c) => new RegExp(`(?<![\\w$])${c.replace(/\$/g, "\\$")}(?![\\w$])`).test(body))) {
        changed.add(name);
        grew = true;
      }
    }
  }
  return changed;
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

/** The source without its comments: a tag in a comment (`Used by <bk-menu>`) is no use of it. */
const code = (t) => t.replace(/^\s*\/\*[\s\S]*?\*\//gm, "").replace(/(^|[\s;{}(),])\/\/.*$/gm, "$1");

/**
 * The files a change touches (step 1 to 3 at the top), story and test files among them.
 * `changed` lists the changed files of the repository.
 */
function touchedFiles(changed, ref) {
  const { text, imports, names } = sourceGraph();
  for (const file of [I18N, ...I18N_LANGS]) {
    if (!changed.includes(file)) continue;
    const keys = changedMessageKeys(ref, file);
    if (keys) changed = [...changed.filter((f) => f !== file), ...filesUsingKeys(text, keys)];
  }
  // tag → the file that defines it
  const tagOf = new Map();
  for (const [f, t] of text) for (const m of t.matchAll(/define\(\s*"(bk-[a-z0-9-]+)"/g)) tagOf.set(f, [...(tagOf.get(f) ?? []), m[1]]);
  const isComponent = (f) => tagOf.has(f);
  const isLeaf = (f) => /\.(stories|test)\.ts$/.test(f);

  // 1. Plain modules (internal/, i18n, tokens, story parts) pass a change on to everything that
  //    imports them, up to the first component. A changed module whose change stays in some
  //    exports passes it on only to the files that import one of them. A component passes its
  //    changed exports on to the files that import them by name.
  const touched = new Set();
  const partly = new Map(); // changed module → its changed exports (null: all)
  // A changed file of another kind (a stylesheet, a picture) touches the modules that import it.
  for (const f of changed) if (f.startsWith("src/") && !f.endsWith(".ts") && existsSync(f)) touched.add(f);
  for (const f of changed.filter((f) => text.has(f))) {
    const exports = isLeaf(f) ? null : changedExports(f, ref);
    if (isComponent(f)) partly.set(f, exports);
    else if (exports) partly.set(f, exports);
    if (isComponent(f) || !exports) touched.add(f);
  }
  const reaches = (f, d) => {
    const used = names.get(f).get(d);
    if (isComponent(d)) {
      if (!partly.has(d) && !touched.has(d)) return false;
      const exports = partly.get(d) ?? null;
      // A side-effect import passes on nothing: the tag does (step 2).
      return used === null || [...(used ?? [])].some((n) => !exports || exports.has(n));
    }
    if (touched.has(d)) return true;
    const exports = partly.get(d);
    return !!exports && (used === null || used.size === 0 || [...used].some((n) => exports.has(n)));
  };
  for (let grew = true; grew; ) {
    grew = false;
    for (const [f, deps] of imports) {
      if (touched.has(f) || f === "src/index.ts") continue;
      if (deps.some((d) => reaches(f, d))) {
        touched.add(f);
        grew = true;
      }
    }
  }
  // 2. A touched component touches the components that render it, one step: bk-kbd touches
  //    bk-tooltip, but not every component with a tooltip. A component renders a tag in a
  //    template (`<bk-kbd`) or with `createElement("bk-kbd")`. A tag in a comment or in a check
  //    (`closest("bk-dialog")`, `new Set(["bk-avatar"])`) is no use.
  const tags = new Set([...touched].flatMap((f) => tagOf.get(f) ?? []));
  const uses = (t, set) => set.size > 0 && new RegExp(`["<](${[...set].join("|")})(?![a-z0-9-])`).test(t);
  const renders = (t, set) => {
    if (set.size === 0) return false;
    const list = [...set].join("|");
    return new RegExp(`<(${list})(?![a-z0-9-])`).test(t) || new RegExp(`createElement\\(.*["'\`](${list})["'\`]`).test(t);
  };
  for (const [f, t] of text) if (isComponent(f) && !touched.has(f) && renders(code(t), tags)) for (const tag of tagOf.get(f)) tags.add(tag);
  // 3. A story or test file is touched when it is changed or reached in step 1, or uses a touched
  //    tag in its own text or in a plain module it imports (story parts, example frames). A test
  //    also when it loads a component with a touched tag.
  const memo = new Map();
  const usesTag = (f, seen = new Set()) => {
    if (memo.has(f)) return memo.get(f);
    if (seen.has(f) || !text.has(f) || f === "src/index.ts" || isComponent(f)) return false;
    seen.add(f);
    const r = uses(code(text.get(f)), tags) || imports.get(f).some((d) => usesTag(d, seen));
    memo.set(f, r);
    return r;
  };
  const loadsTag = (f) => imports.get(f).some((d) => (tagOf.get(d) ?? []).some((t) => tags.has(t)));
  for (const f of text.keys()) {
    if (f.endsWith(".stories.ts") && usesTag(f)) touched.add(f);
    if (f.endsWith(".test.ts") && (usesTag(f) || loadsTag(f))) touched.add(f);
  }
  // A test that reads the whole library runs on every change in src/.
  if (changed.some((f) => f.startsWith("src/"))) for (const [f, t] of text) if (f.endsWith(".test.ts") && t.includes("import.meta.glob")) touched.add(f);
  return touched;
}

/** Story files (`./src/….stories.ts`, as in Storybook's index) a change touches, or null for all. */
export function affectedStoryFiles(changed = changedFiles(), ref = "HEAD") {
  changed = changed.filter((f) => !NO_STORY.test(f));
  if (changed.some((f) => ALL.test(f)) || (changed.includes("package.json") && dependenciesChanged(ref))) return null;
  return [...touchedFiles(changed, ref)].filter((f) => f.endsWith(".stories.ts")).map((f) => `./${relative(".", f)}`).sort();
}

/** Test files (`src/….test.ts`) a change touches, or null for all. */
export function affectedTestFiles(changed = changedFiles(), ref = "HEAD") {
  if (changed.some((f) => ALL_TESTS.test(f)) || (changed.includes("package.json") && dependenciesChanged(ref))) return null;
  return [...touchedFiles(changed, ref)].filter((f) => f.endsWith(".test.ts")).sort();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const tests = process.argv.includes("--tests");
  const ref = process.argv.slice(2).find((a) => !a.startsWith("--"));
  const files = (tests ? affectedTestFiles : affectedStoryFiles)(changedFiles(ref), ref);
  console.log(files === null ? `all ${tests ? "tests" : "stories"}` : files.join("\n") || `no ${tests ? "tests" : "stories"}`);
}
