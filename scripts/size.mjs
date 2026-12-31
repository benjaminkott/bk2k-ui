// Prints what each element costs an app: the element with all it imports (lit too), minified and gzipped.
// `make size` (after a build), `ARGS="--filter=bk-chart"` for some elements, `--json` for a machine-readable list.
// `--check` compares with the budget (scripts/size-budget.json, gzip in kB) and fails when an element grew by more than 1 kB and 3 %.
// `--update` writes a new budget: do it only when the new size is right, and name the reason in the commit.
// Shared modules (lit, tokens, i18n, icons) count in every element: the numbers are each element alone, not a sum.
import { readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const args = process.argv.slice(2);
const filter = (args.find((a) => a.startsWith("--filter=")) ?? "").slice(9);
const files = readdirSync("dist/components").filter((f) => /^bk-[a-z0-9-]+\.js$/.test(f) && f.startsWith(filter || "bk-")).sort();

// What loads at the start: the entry and the chunks that it imports statically. A chunk behind a dynamic import (an
// icon that bk-icon loads when a page shows it) loads only when the page needs it, so it does not count.
async function measure(entry) {
  const out = await build({ entryPoints: [entry], bundle: true, splitting: true, outdir: "out", minify: true, write: false, format: "esm", logLevel: "silent", metafile: true });
  const files = new Map(out.outputFiles.map((f) => [f.path.slice(f.path.lastIndexOf("/out/") + 1), f.contents]));
  const outputs = out.metafile.outputs;
  const real = (p) => realpathSync(p);
  const start = Object.keys(outputs).find((k) => outputs[k].entryPoint && real(outputs[k].entryPoint) === real(entry));
  const seen = new Set();
  const visit = (k) => {
    if (seen.has(k)) return;
    seen.add(k);
    for (const i of outputs[k].imports) if (i.kind === "import-statement") visit(i.path);
  };
  visit(start);
  const code = Buffer.concat([...seen].map((k) => files.get(k)));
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
const BUDGET = "scripts/size-budget.json", kilo = (n) => +(n / 1024).toFixed(1);
if (args.includes("--update")) {
  writeFileSync(BUDGET, `${JSON.stringify(Object.fromEntries(rows.map((r) => [r.element, kilo(r.gzip)])), null, 1)}\n`);
  console.log(`✓ the budget of ${rows.length} elements`);
} else if (args.includes("--check")) {
  const budget = JSON.parse(readFileSync(BUDGET, "utf8"));
  const over = rows.filter((r) => !(kilo(r.gzip) <= Math.max(budget[r.element] + 1, budget[r.element] * 1.03)));
  for (const r of over) console.log(`✗ ${r.element}: ${kilo(r.gzip)} kB, the budget is ${budget[r.element] ?? "not set"}: load an optional part late (internal/late/), or run node scripts/size.mjs --update`);
  console.log(over.length ? `✗ ${over.length} elements are above their size` : `✓ ${rows.length} elements are within their size`);
  process.exitCode = over.length ? 1 : 0;
} else if (args.includes("--json")) {
  console.log(JSON.stringify({ shared, elements: rows }, null, 2));
} else {
  const kb = (n) => `${(n / 1024).toFixed(1)} kB`.padStart(9);
  console.log("shared module       minified     gzip");
  for (const [k, v] of Object.entries(shared)) console.log(`${k.padEnd(18)}${kb(v.min)}${kb(v.gzip)}`);
  console.log("\nelement (with all it imports)              minified     gzip");
  for (const r of rows.sort((a, b) => b.gzip - a.gzip)) console.log(`${r.element.padEnd(42)}${kb(r.min)}${kb(r.gzip)}`);
}
