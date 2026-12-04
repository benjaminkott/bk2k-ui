// Prints what each element costs an app: the element with all it imports (lit too), minified and gzipped.
// `make size` (after a build), `ARGS="--filter=bk-chart"` for some elements, `--json` for a machine-readable list.
// Shared modules (lit, tokens, i18n, icons) count in every element: the numbers are each element alone, not a sum.
import { readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const args = process.argv.slice(2);
const filter = (args.find((a) => a.startsWith("--filter=")) ?? "").slice(9);
const files = readdirSync("dist/components").filter((f) => /^bk-[a-z0-9-]+\.js$/.test(f) && f.startsWith(filter || "bk-")).sort();

async function measure(entry) {
  const out = await build({ entryPoints: [entry], bundle: true, minify: true, write: false, format: "esm", logLevel: "silent", metafile: true });
  const code = out.outputFiles[0].contents;
  return { min: code.length, gzip: gzipSync(code).length };
}

const rows = [];
for (const f of files) rows.push({ element: f.slice(0, -3), ...(await measure(`dist/components/${f}`)) });
// The shared base that every element brings: lit, the tokens, the texts and the core icons.
const shared = {
  lit: await measure("node_modules/lit/index.js"),
  tokens: await measure("dist/tokens.js"),
  i18n: await measure("dist/i18n.js"),
  icons: await measure("dist/icons/core.js"),
};
if (args.includes("--json")) {
  console.log(JSON.stringify({ shared, elements: rows }, null, 2));
} else {
  const kb = (n) => `${(n / 1024).toFixed(1)} kB`.padStart(9);
  console.log("shared module       minified     gzip");
  for (const [k, v] of Object.entries(shared)) console.log(`${k.padEnd(18)}${kb(v.min)}${kb(v.gzip)}`);
  console.log("\nelement (with all it imports)              minified     gzip");
  for (const r of rows.sort((a, b) => b.gzip - a.gzip)) console.log(`${r.element.padEnd(42)}${kb(r.min)}${kb(r.gzip)}`);
}
