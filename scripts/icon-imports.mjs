// Gives each module of the library the imports of the core icons that it draws: one line per icon
// (`import "../icons/set/close.js";`) in a block between two marker comments, after the other imports.
// A name counts when it stands as a string ("close", 'close' or `close`) in the code; a name that is also a common word
// ("label", "error") only in a line that speaks of an icon. A name built from parts at run time is not found: write it out. `--check` changes nothing and fails when a block is not up to date
// (the conventions test runs it). The example apps (src/stories/examples) get the same block: an app imports the icons that
// it draws, so they are there in the first paint.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, dirname } from "node:path";

const check = process.argv.includes("--check");
/** Names of icons that are also common words of the code: they count only in a line that speaks of an icon. */
const WORDS = new Set(["label", "group", "description", "image", "error", "info", "filter", "search", "sort", "link", "menu", "home",
  "settings", "key", "lock", "mail", "person", "star", "send", "stop", "update", "history", "language", "code", "dashboard", "block",
  "palette", "inventory", "memory", "help", "sync", "remove", "add", "edit", "delete", "close", "check", "copy", "warning", "schedule",
  "inbox", "folder", "upload", "download", "refresh", "favorite", "visibility", "external", "terminal", "extension", "build", "chat",
  "groups", "timer", "shuffle", "grid"]);
const names = readdirSync("src/icons/set").map((f) => f.replace(/\.ts$/, "")).sort();
const START = "// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)";
const END = "// end of icons";
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\`]/g, "\\$&");
const BLOCK = new RegExp(`${esc(START)}[\\s\\S]*?${esc(END)}\\n`);
const files = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) { if (!["icons", "stories", "diagram"].includes(f)) walk(p); }
    else if (/\.ts$/.test(f) && !/\.(stories|test)\.ts$/.test(f) && !/test-(utils|setup)\.ts$/.test(f)) files.push(p);
  }
};
walk("src");
walk("src/stories/examples");

let stale = 0;
for (const file of files) {
  const text = readFileSync(file, "utf8");
  const body = text.replace(BLOCK, "");
  // A name counts in a line that speaks of an icon (`icon="close"`, `icon: "close"`, `const icon = … ? "check" : "copy"`,
  // `<bk-icon name="close">`, a map `toolIcons`): a word such as "label" elsewhere is no icon.
  // Comments name icons in prose (`label`, `close`): they draw nothing.
  const code = body.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  // A name in a line that speaks of an icon counts. Elsewhere a name counts unless it is also a common word of the
  // code ("label", "error", "group" …): an icon that only such a word names stands next to the word "icon".
  // A line speaks of an icon when it or one of the six lines before it names one: a map of icons spans lines.
  const lines = code.split("\n");
  const iconLines = lines.filter((_, i) => lines.slice(Math.max(0, i - 6), i + 1).some((l) => /icon/i.test(l))).join("\n");
  // A module that draws no icon of its own says so: `// icon-imports: none` (bk-icon, whose tones share names with icons).
  const used = /\/\/ icon-imports: none/.test(body) ? [] : names.filter((n) => new RegExp(`["'\`]${n}["'\`]`).test(WORDS.has(n) ? iconLines : code));
  const rel = relative(dirname(file), "src/icons/set").replace(/\\/g, "/");
  const block = used.length ? `${START}\n${used.map((n) => `import "${rel.startsWith(".") ? rel : `./${rel}`}/${n}.js";`).join("\n")}\n${END}\n` : "";
  let next;
  if (text.includes(START)) next = text.replace(BLOCK, block);
  else if (block) {
    // After the last import line at the top of the module.
    const lines = text.split("\n");
    let last = -1;
    for (let i = 0; i < lines.length; i++) {
      // Before the block of texts (scripts/text-parts.mjs), not inside it: that script writes its block again as a whole.
      if (lines[i].startsWith("// texts:")) break;
      if (/^import\b/.test(lines[i])) { last = i; while (!/;\s*$/.test(lines[last]) && last < lines.length - 1) last++; i = last; }
      else if (last >= 0 && lines[i].trim() && !/^\s*(\/\/|\*|\/\*)/.test(lines[i])) break;
    }
    lines.splice(last + 1, 0, ...block.trimEnd().split("\n"));
    next = lines.join("\n");
  } else next = text;
  if (next === text) continue;
  stale++;
  if (check) console.error(`✗ ${file}: the icon imports are not up to date (run make icons)`);
  else writeFileSync(file, next);
}
if (check && stale) process.exit(1);
console.log(check ? "✓ icon imports up to date" : `updated the icon imports of ${stale} modules`);
