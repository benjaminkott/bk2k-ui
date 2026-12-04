// The fonts of the library: Inter Variable and JetBrains Mono Variable, the first names of --bk-font and
// --bk-font-mono. It copies their latin and latin-ext files (upright and italic) into dist/fonts/ and writes
// dist/fonts.css with their @font-face rules, from the CSS of @fontsource-variable. An app links fonts.css once; the
// browser loads a file only when the page draws a character of its range. The bk-diagram CLI embeds the same files.
// dist/standalone/ gets a copy of both (scripts/standalone.mjs). Both fonts are under the SIL Open Font License; their
// licenses lie beside them. Runs in `npm run build`, after tsc.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const out = "dist/fonts";
mkdirSync(out, { recursive: true });
const SUBSETS = ["latin", "latin-ext"];
const sources = [
  { dir: "node_modules/@fontsource-variable/inter", css: ["wght.css", "wght-italic.css"], license: "Inter-LICENSE.txt" },
  { dir: "node_modules/@fontsource-variable/jetbrains-mono", css: ["wght.css", "wght-italic.css"], license: "JetBrainsMono-LICENSE.txt" },
];
const rules = [];
for (const { dir, css, license } of sources) {
  copyFileSync(`${dir}/LICENSE`, `${out}/${license}`);
  for (const file of css) {
    // Each block: a comment with the name of the file, then its @font-face rule.
    for (const [, name, rule] of readFileSync(`${dir}/${file}`, "utf8").matchAll(/\/\* ([a-z0-9-]+) \*\/\s*(@font-face \{[^}]*\})/g)) {
      if (!SUBSETS.some((s) => name.includes(`-${s}-wght-`))) continue;
      copyFileSync(`${dir}/files/${name}.woff2`, `${out}/${name}.woff2`);
      rules.push(rule.replace(`url(./files/${name}.woff2)`, `url(./fonts/${name}.woff2)`));
    }
  }
}
writeFileSync("dist/fonts.css", `/* The fonts of @bk2k/ui: Inter Variable and JetBrains Mono Variable (SIL Open Font License, see fonts/). */\n${rules.join("\n")}\n`);
console.log(`wrote dist/fonts.css and ${out}/: ${rules.length} faces of Inter and JetBrains Mono (latin, latin-ext)`);
