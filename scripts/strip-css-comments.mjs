// Removes the comments from the CSS strings of the built token modules (dist/tokens.js, dist/charts/chart-tokens.js).
// The source keeps them: they explain each token. An app does not need them, and a minifier keeps a comment inside a
// string. Runs after tsc, before tokens-css.mjs, so dist/tokens.css has no comments either.
import { readFileSync, writeFileSync } from "node:fs";

const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/[ \t]+$/gm, "").replace(/\n{2,}/g, "\n");

for (const file of ["dist/tokens.js", "dist/charts/chart-tokens.js"]) {
  const before = readFileSync(file, "utf8");
  // Every block comment of the file: the CSS comments in the templates and the doc comments of the JS (the .d.ts files
  // keep those). The modules have no "/*" in a string or a regular expression, so nothing else is touched.
  const after = strip(before);
  writeFileSync(file, after);
  console.log(`${file}: ${before.length} → ${after.length} bytes`);
}
