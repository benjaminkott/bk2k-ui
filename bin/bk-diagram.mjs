#!/usr/bin/env node
// bk-diagram: draws .diagram files as SVG files, with the engine of <bk-diagram>.
//
//   bk-diagram <file|folder> [-o <out folder>] [--stdout] [--theme light|dark|auto] [--no-fonts]
//              [--font <sans file>] [--mono-font <mono file>] [--metrics <out.json>] [--font-metrics <in.json>]
//
// A file becomes <name>.svg beside it (or in the out folder); a folder draws every .diagram file in it. The SVG keeps
// the tokens of bk2k-ui with the light colours behind them: in a page of the library it takes the theme of the page,
// alone (a README, a mail) it draws in the light colours. `--theme` puts the tokens of the library into the file, so it
// draws alone in that theme: `dark`, `light`, or `auto` (the theme of the reader's system). The file carries the fonts
// of the library (Inter, JetBrains Mono, SIL Open Font License) in the subsets that its text needs, so it draws in them
// everywhere; `--no-fonts` leaves them out (the file then sets the fonts of the reader's system).
//
// Fonts of your own: `--font` and `--mono-font` take a font file (woff2, woff, ttf, otf; a variable font holds both
// weights). The CLI measures them in a headless browser (it needs `playwright` in the project), lays the text out in
// them and carries them in the file. `--metrics fonts.json` also writes the measures: pass that file to
// `registerDiagramFonts()` on a server, or to `--font-metrics` next time (then no browser is needed). A text that the
// grammar refuses stops with its message.
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import { parse } from "../dist/diagram/parse.js";
import { draw } from "../dist/diagram/draw.js";
import { CHARS, setTables } from "../dist/diagram/text.js";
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
// The fonts that the text needs: the sans always, the mono where a text is set in it, the extended latin subsets where
// a text has a letter outside the basic latin set.
const fonts = !args.includes("--no-fonts");
const opt = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : undefined; };
const ownSans = opt("--font"), ownMono = opt("--mono-font"), metricsOut = opt("--metrics"), metricsIn = opt("--font-metrics");
const FORMAT = { woff2: "woff2", woff: "woff", ttf: "truetype", otf: "opentype" };
const dataUrl = (path) => `url(data:font/${extname(path).slice(1)};base64,${readFileSync(path).toString("base64")}) format('${FORMAT[extname(path).slice(1)] ?? "woff2"}')`;

/** The measures of fonts of your own: from a JSON file, or measured in a headless browser. */
async function measureOwn() {
  if (metricsIn) return JSON.parse(readFileSync(metricsIn, "utf8"));
  if (!ownSans && !ownMono) return undefined;
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    console.error("--font and --mono-font measure the fonts in a headless browser: install playwright (npm install -D playwright), or pass --font-metrics <file.json>.");
    process.exit(2);
  }
  const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  const page = await browser.newPage();
  const css = [ownSans && `@font-face{font-family:'Own Sans';font-weight:100 900;src:${dataUrl(ownSans)}}`, ownMono && `@font-face{font-family:'Own Mono';font-weight:100 900;src:${dataUrl(ownMono)}}`].filter(Boolean).join("");
  await page.setContent(`<style>${css}</style>`);
  const tables = await page.evaluate(async ({ chars, sans, mono }) => {
    const families = [sans && "'Own Sans'", mono && "'Own Mono'"].filter(Boolean);
    await Promise.all(families.flatMap((f) => [`400 10px ${f}`, `600 10px ${f}`].map((x) => document.fonts.load(x, chars))));
    const ctx = document.createElement("canvas").getContext("2d");
    const measure = (family, weight) => [...chars].map((c) => { ctx.font = `${weight} 1000px ${family}`; return Math.round(ctx.measureText(c).width); });
    const out = {};
    if (sans) { out["sans-400"] = measure("'Own Sans'", 400); out["sans-600"] = measure("'Own Sans'", 600); }
    if (mono) { out["mono-400"] = measure("'Own Mono'", 400); out["mono-600"] = measure("'Own Mono'", 600); }
    return out;
  }, { chars: CHARS, sans: !!ownSans, mono: !!ownMono });
  await browser.close();
  return tables;
}
const own = await measureOwn();
if (own) setTables(own);
if (metricsOut && own) {
  writeFileSync(metricsOut, `${JSON.stringify(own)}\n`);
  console.error(`wrote ${metricsOut}`);
}
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";
const font = (file) => readFileSync(fileURLToPath(new URL(`../dist/fonts/${file}`, import.meta.url))).toString("base64");
const face = (family, file, range) => `@font-face{font-family:'${family}';font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,${font(file)}) format('woff2');unicode-range:${range}}`;
const withFonts = (svg) => {
  if (!fonts) return svg;
  // Fonts of your own, whole: the text sets them over the fonts that the file names.
  if (ownSans || ownMono) {
    const rules = [];
    if (ownSans) rules.push(`@font-face{font-family:'Own Sans';font-weight:100 900;font-display:block;src:${dataUrl(ownSans)}}text{font-family:'Own Sans'}`);
    if (ownMono) rules.push(`@font-face{font-family:'Own Mono';font-weight:100 900;font-display:block;src:${dataUrl(ownMono)}}text[data-face="mono"]{font-family:'Own Mono'}`);
    return svg.replace(/(<svg[^>]*>)/, `$1\n<style>${rules.join("")}</style>`);
  }
  const text = [...svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map((m) => m[1]).join("");
  const extended = /[\u0100-\u02FF\u1E00-\u1EFF\u2C60-\u2C7F\uA720-\uA7FF]/.test(text);
  const rules = [face("Inter Variable", "inter-latin-wght-normal.woff2", LATIN)];
  if (extended) rules.push(face("Inter Variable", "inter-latin-ext-wght-normal.woff2", LATIN_EXT));
  if (/data-face="mono"/.test(svg)) {
    rules.push(face("JetBrains Mono Variable", "jetbrains-mono-latin-wght-normal.woff2", LATIN));
    if (extended) rules.push(face("JetBrains Mono Variable", "jetbrains-mono-latin-ext-wght-normal.woff2", LATIN_EXT));
  }
  return svg.replace(/(<svg[^>]*>)/, `$1\n<style>${rules.join("")}</style>`);
};
const themed = (svg) => (theme ? svg.replace(/(<svg[^>]*>)/, `$1\n<style>${tokens}\nsvg{color-scheme:${scheme}}</style>`) : svg);
const VALUED = ["-o", "--theme", "--font", "--mono-font", "--metrics", "--font-metrics"];
const input = args.find((a, i) => !a.startsWith("-") && !VALUED.includes(args[i - 1]));
if (!input) {
  console.error("usage: bk-diagram <file|folder> [-o <out folder>] [--stdout] [--theme light|dark|auto] [--no-fonts] [--font <file>] [--mono-font <file>] [--metrics <out.json>] [--font-metrics <in.json>]");
  process.exit(2);
}

const files = statSync(input).isDirectory()
  ? readdirSync(input).filter((f) => f.endsWith(".diagram")).map((f) => join(input, f))
  : [input];
let failed = 0;
for (const file of files) {
  const name = basename(file, extname(file));
  try {
    const svg = withFonts(themed(draw(parse(readFileSync(file, "utf8")), { name }).svg));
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
