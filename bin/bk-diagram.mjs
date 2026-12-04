#!/usr/bin/env node
// bk-diagram: draws .diagram files as SVG files, with the engine of <bk-diagram>.
//
//   bk-diagram <file|folder> [-o <out folder>] [--stdout] [--theme light|dark|auto]
//
// A file becomes <name>.svg beside it (or in the out folder); a folder draws every .diagram file in it. The SVG keeps
// the tokens of bk2k-ui with the light colours behind them: in a page of the library it takes the theme of the page,
// alone (a README, a mail) it draws in the light colours. `--theme` puts the tokens of the library into the file, so it
// draws alone in that theme: `dark`, `light`, or `auto` (the theme of the reader's system). A text that the grammar
// refuses stops with its message.
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import { parse } from "../dist/diagram/parse.js";
import { draw } from "../dist/diagram/draw.js";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const at = args.indexOf("-o");
const out = at >= 0 ? args[at + 1] : undefined;
const stdout = args.includes("--stdout");
const t = args.indexOf("--theme");
const theme = t >= 0 ? args[t + 1] : undefined;
if (theme && !["light", "dark", "auto"].includes(theme)) {
  console.error(`--theme ${theme}: write light, dark or auto`);
  process.exit(2);
}
// The tokens of the library, for a file that draws alone in a theme. In an SVG file :root is the svg element.
const tokens = theme ? readFileSync(fileURLToPath(new URL("../dist/tokens.css", import.meta.url)), "utf8").replace(/^\/\*.*?\*\/\n/, "") : "";
const scheme = theme === "auto" ? "light dark" : theme;
const themed = (svg) => (theme ? svg.replace(/(<svg[^>]*>)/, `$1\n<style>${tokens}\nsvg{color-scheme:${scheme}}</style>`) : svg);
const input = args.find((a, i) => !a.startsWith("-") && args[i - 1] !== "-o" && args[i - 1] !== "--theme");
if (!input) {
  console.error("usage: bk-diagram <file|folder> [-o <out folder>] [--stdout] [--theme light|dark|auto]");
  process.exit(2);
}

const files = statSync(input).isDirectory()
  ? readdirSync(input).filter((f) => f.endsWith(".diagram")).map((f) => join(input, f))
  : [input];
let failed = 0;
for (const file of files) {
  const name = basename(file, extname(file));
  try {
    const svg = themed(draw(parse(readFileSync(file, "utf8")), { name }).svg);
    if (stdout) process.stdout.write(`${svg}\n`);
    else {
      const dir = out ?? dirname(file);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, `${name}.svg`), `${svg}\n`);
      console.error(`wrote ${join(dir, `${name}.svg`)}`);
    }
  } catch (e) {
    failed++;
    console.error(`${file}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
