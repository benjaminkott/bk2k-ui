// The fingerprint of a story: a hash of all the code and files that a Storybook build loads to show it.
//
// Vite writes each module of a build as a chunk whose name carries a hash of its content. A story file is a
// chunk; it imports the chunks of its components, and these import tokens, styles and icons. The fingerprint
// of a story file is a hash over the content of all chunks and assets it reaches, plus the preview (the
// `iframe` chunk with .storybook/preview.ts, its imports, its CSS and fonts).
//
// The hashes in the names change when any import changes, so the fingerprint strips them: it hashes the
// content, with every file name reduced to its stem. Two builds that show a story with the same code give it the
// same fingerprint, also two builds from different directories (the working tree and a release tag).
// The preview chunk also lists every story file (the importers of the index): the fingerprint leaves this
// list out, so a new story file does not change the fingerprint of the others. The preview names the files that a
// story chunk needs besides its imports (its CSS) only as indices into one list (`__vite__mapDeps`): the fingerprint
// reads them from there.
//
//   storyFingerprints(dir)  Map of importPath ("./src/components/bk-chip.stories.ts") → fingerprint
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** A file of the build with a content hash in its name: `bk-chip-CO4o0RbU.js` → stem `bk-chip`. */
const HASHED = /([\w$.-]+?)-([\w-]{8})\.(js|css|woff2?|ttf|png|jpe?g|svg|webp|gif|avif|glb|gltf|stl|3mf|obj|mp4|webm|mp3|wasm|json)\b/g;
const TEXT = /\.(js|css|svg|json)$/;
/** An entry of the importers map of the preview: `"./src/x.stories.ts":()=>a(()=>import(`./x-HASH.js`),__vite__mapDeps([1,2]),import.meta.url)`. */
const IMPORTER = /"\.\/[^"]+":\(\)=>\w+\(\(\)=>import\(`[^`]+`\)(?:,__vite__mapDeps\(\[[\d,]*\]\))?(?:,import\.meta\.url)?\)/g;
/** The file list of `__vite__mapDeps`: indices into it change when any chunk comes or goes. */
const DEPS_LIST = /m\.f=\[[^\]]*\]/g;
const DEPS_CALL = /__vite__mapDeps\(\[[\d,]*\]\)/g;

const sha = (data) => createHash("sha256").update(data).digest("hex");

/** Fingerprints of all story files of the build in `dir`. */
export function storyFingerprints(dir) {
  const assets = join(dir, "assets");
  const names = new Set(readdirSync(assets));
  const files = new Map(); // name → { hash, refs }
  // The Custom Elements Manifest of the build (buildStorybook copies it): the declaration of each tag.
  const cem = join(dir, "custom-elements.json");
  const manifest = existsSync(cem)
    ? new Map(JSON.parse(readFileSync(cem, "utf8")).modules.flatMap((m) => m.declarations ?? []).filter((d) => d.tagName).map((d) => [d.tagName, d]))
    : null;

  /** Content hash (file names without their hashes) and the files of the build that a file names. */
  const file = (name, strip = (t) => t) => {
    if (files.has(name)) return files.get(name);
    const path = join(assets, name);
    const raw = readFileSync(path);
    let entry;
    if (TEXT.test(name)) {
      const text = strip(raw.toString("utf8"));
      const refs = new Set();
      for (const m of text.matchAll(HASHED)) if (m[0] !== name && names.has(m[0])) refs.add(m[0]);
      entry = { hash: sha(text.replace(DEPS_CALL, "").replace(HASHED, "$1.$3")), refs };
    } else entry = { hash: sha(raw), refs: new Set() };
    files.set(name, entry);
    return entry;
  };
  /** The hash over a file and everything it reaches. */
  const closure = (roots) => {
    const seen = new Set();
    const todo = [...roots];
    while (todo.length) {
      const name = todo.pop();
      if (seen.has(name)) continue;
      seen.add(name);
      todo.push(...file(name).refs);
    }
    return [...seen].map((n) => `${n.replace(HASHED, "$1.$3")}:${file(n).hash}`).sort().join("\n");
  };

  // The preview: the HTML of the iframe, its entry scripts and what they load, without the importers map.
  const html = readFileSync(join(dir, "iframe.html"), "utf8");
  const entries = [...html.matchAll(/assets\/([^"'?]+)/g)].map((m) => m[1]).filter((n) => names.has(n));
  const importers = new Map(); // importPath → story chunk and the files that the preview loads with it
  for (const name of names) {
    if (!/^iframe-.*\.js$/.test(name)) continue;
    const text = readFileSync(join(assets, name), "utf8");
    const list = [...(text.match(DEPS_LIST)?.[0].matchAll(/"\.\/([^"]+)"/g) ?? [])].map((m) => m[1]);
    for (const m of text.matchAll(IMPORTER)) {
      const path = m[0].match(/^"([^"]+)"/)[1];
      const chunk = m[0].match(/import\(`\.\/([^`]+)`\)/)[1];
      const deps = (m[0].match(/__vite__mapDeps\(\[([\d,]*)\]\)/)?.[1] ?? "").split(",").filter(Boolean).map((i) => list[Number(i)]);
      importers.set(path, [chunk, ...deps.filter((n) => n && names.has(n))]);
    }
    file(name, (t) => withoutManifest(t.replace(IMPORTER, "").replace(DEPS_LIST, "")));
  }
  const extra = ["vite-inject-mocker-entry.js"].filter((n) => existsSync(join(dir, n))).map((n) => readFileSync(join(dir, n)));
  const preview = sha([html.replace(HASHED, "$1.$3"), ...extra, closure(entries)].join("\n"));

  const out = new Map();
  for (const [path, roots] of importers) {
    const tag = readFileSync(join(assets, roots[0]), "utf8").match(/component:[`"']([\w-]+)[`"']/)?.[1];
    out.set(path, sha(`${preview}\n${closure(roots)}\n${JSON.stringify(manifest?.get(tag) ?? null)}`));
  }
  return out;

  /**
   * The preview without the modules of the Custom Elements Manifest (.storybook/preview.ts imports it). Its texts
   * (the JSDoc) change often, and a story uses only the declaration of its own component: the args and the controls.
   * The fingerprint of a story adds that declaration. Without the manifest file next to the build (an old build), the
   * modules stay in the preview.
   */
  function withoutManifest(text) {
    if (!manifest) return text;
    const name = text.match(/schemaVersion:[\w$]+,readme:[^,]*,modules:([\w$]+)/)?.[1];
    const start = name ? text.indexOf(`${name}=[`) : -1;
    if (start < 0) return text;
    const open = start + name.length + 1;
    const end = closing(text, open);
    return end < 0 ? text : `${text.slice(0, open)}[]${text.slice(end + 1)}`;
  }
}

/** The index of the bracket that closes the one at `open`, past strings and template literals. */
function closing(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'" || c === "`") {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === "\\") i++;
    } else if (c === "[" || c === "{" || c === "(") depth++;
    else if (c === "]" || c === "}" || c === ")") {
      if (--depth === 0) return i;
    }
  }
  return -1;
}
