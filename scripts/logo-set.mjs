#!/usr/bin/env node
// Makes the logo and icon files of a project from one mark, by the scheme of the demo logos. LOGOS.md tells how to
// draw a mark. Run it from any folder: node <repository>/scripts/logo-set.mjs <mark.svg> --name <name> --hue <0-360>
// --out <folder> [--second <0-360>] [--ground solid|light|bright|deep] [--on-light <colours>] [--on-dark <colours>] [--force]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import * as fontkit from "fontkit";
import { chromium } from "playwright";
import { GROUNDS, OPACITIES, TILE } from "../src/stories/demo-logos/scheme.ts";

/** The radius of the safe circle of a maskable icon, on the grid of 24. */
const SAFE_RADIUS = 9.6;
const LAYERS = ["light", "shadow", "dark"];
const USAGE = "Usage: logo-set.mjs <mark.svg> --name <name> --hue <0-360> --out <folder> [--second <0-360>] [--ground solid|light|bright|deep] [--on-light <light,shadow,dark>] [--on-dark <light,shadow,dark>] [--force]";

class InputError extends Error {}
const fail = (message) => { throw new InputError(message); };

function readOptions() {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: { name: { type: "string" }, hue: { type: "string" }, second: { type: "string" }, ground: { type: "string", default: "solid" }, out: { type: "string" }, "on-light": { type: "string" }, "on-dark": { type: "string" }, force: { type: "boolean", default: false } },
    });
  } catch (error) {
    fail(`${error.message}\n${USAGE}`);
  }
  const { values, positionals } = parsed;
  if (positionals.length !== 1) fail(`Give one SVG file.\n${USAGE}`);
  for (const option of ["name", "hue", "out"]) if (!values[option]?.trim()) fail(`--${option} is missing.\n${USAGE}`);
  const hue = (option) => {
    const value = values[option];
    if (value === undefined) return undefined;
    const number = Number(value);
    if (!value.trim() || !(number >= 0 && number <= 360)) fail(`--${option} must be a number from 0 to 360, not "${value}".`);
    return number;
  };
  const shades = (option) => {
    if (values[option] === undefined) return undefined;
    const list = values[option].split(",").map((colour) => colour.trim());
    if (list.length !== 3 || list.some((colour) => !/^#[0-9a-f]{6}$/i.test(colour))) fail(`--${option} must be three hex colours for light, shadow and dark, for example "#ffb98f,#f2793a,#b8481a".`);
    return { light: list[0], fold: list[1], dark: list[2] };
  };
  if (!Object.hasOwn(GROUNDS, values.ground)) fail(`--ground must be ${Object.keys(GROUNDS).join(", ")}, not "${values.ground}".`);
  return { input: positionals[0], name: values.name.trim(), hue: hue("hue"), second: hue("second"), ground: values.ground, onLight: shades("on-light"), onDark: shades("on-dark"), out: values.out, force: values.force };
}

/** Reads the three paths of the mark and the distance of its farthest point from the centre of the grid. */
async function readMark(page, file) {
  let source;
  try {
    source = readFileSync(file, "utf8");
  } catch {
    fail(`Cannot read ${file}.`);
  }
  const result = await page.evaluate(([text, layers]) => {
    const root = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
    if (root.localName !== "svg" || root.getElementsByTagName("parsererror").length) return { error: "The file is not a valid SVG." };
    if (root.getAttribute("viewBox")?.trim().split(/[\s,]+/).join(" ") !== "0 0 24 24") return { error: 'The viewBox must be "0 0 24 24".' };
    if (root.querySelector("[transform]")) return { error: "Remove each transform: write the coordinates into the paths." };
    const drawn = [...root.querySelectorAll("path, rect, circle, ellipse, line, polyline, polygon, text, image, use")];
    const ids = drawn.map((element) => element.id);
    if (drawn.length !== 3 || drawn.some((element) => element.localName !== "path") || layers.some((id) => !ids.includes(id))) {
      return { error: `The SVG must contain exactly three <path> elements with the ids ${layers.join(", ")}, and no other shape.` };
    }
    const paths = Object.fromEntries(drawn.map((element) => [element.id, element.getAttribute("d")?.trim()]));
    let radius = 0;
    for (const id of layers) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", paths[id] ?? "");
      const length = path.getTotalLength();
      if (!length) return { error: `The path "${id}" is empty.` };
      for (let at = 0; at <= 1000; at++) {
        const point = path.getPointAtLength((length * at) / 1000);
        radius = Math.max(radius, Math.hypot(point.x - 12, point.y - 12));
      }
    }
    return { paths, radius };
  }, [source, LAYERS]);
  if (result.error) fail(`${file}: ${result.error}`);
  return result;
}

/** The colours of the grounds as hex. The browser converts them, so they are the colours that the demo logos show. */
async function readColours(page, hue, second) {
  const list = Object.entries(GROUNDS).flatMap(([ground, shades]) => shades.map((shade, i) => [ground, `oklch(${shade} ${i === 4 ? (second ?? hue) : hue})`]));
  const hex = await page.evaluate((colours) => {
    const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    return colours.map((colour) => {
      context.fillStyle = colour;
      context.fillRect(0, 0, 1, 1);
      return `#${[...context.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
    });
  }, list.map(([, colour]) => colour));
  const colours = {};
  list.forEach(([ground], i) => (colours[ground] ??= []).push(hex[i]));
  for (const [ground, [back, light, dark, fold, other]] of Object.entries(colours)) {
    colours[ground] = { back, light, dark, fold: second === undefined ? fold : other };
  }
  return colours;
}

const svg = (viewBox, content, size = "") => `<svg xmlns="http://www.w3.org/2000/svg"${size} viewBox="${viewBox}">${content}</svg>\n`;
/** The light planes reach below the other planes, so they come first. */
const planes = (paths, attributes) => LAYERS.map((layer) => `<path fill-rule="evenodd" ${attributes[layer]} d="${paths[layer]}"/>`).join("");
const filled = (paths, { light, fold, dark }) => planes(paths, { light: `fill="${light}"`, shadow: `fill="${fold}"`, dark: `fill="${dark}"` });
const round = (number) => Number(number.toFixed(3));
/** The app icon: the ground and the mark in the middle. A radius of 0 gives a square. */
function tile(paths, colours, scale = TILE.scale, radius = TILE.radius) {
  const offset = round(12 * (1 - scale));
  return `<rect width="24" height="24"${radius ? ` rx="${radius}"` : ""} fill="${colours.back}"/><g transform="translate(${offset} ${offset}) scale(${round(scale)})">${filled(paths, colours)}</g>`;
}

/** The outlines of a text in Inter 600, from the subsets that the package of the font has. */
function outlines(text, size, x, baseline) {
  const files = join(dirname(createRequire(import.meta.url).resolve("@fontsource-variable/inter/package.json")), "files");
  const fonts = ["latin", "latin-ext", "cyrillic", "cyrillic-ext", "greek", "greek-ext", "vietnamese"].map((subset) => {
    let font;
    return () => (font ??= fontkit.openSync(join(files, `inter-${subset}-wght-normal.woff2`)));
  });
  const runs = [];
  for (const character of text) {
    const font = fonts.find((open) => open().hasGlyphForCodePoint(character.codePointAt(0)));
    if (!font) fail(`--name: Inter has no glyph for "${character}".`);
    const last = runs.at(-1);
    if (last?.font === font) last.text += character;
    else runs.push({ font, text: character });
  }
  const scale = size / fonts[0]().unitsPerEm;
  const tracking = -0.01 * size;
  let data = "";
  let at = x;
  for (const run of runs) {
    const font = run.font();
    const { glyphs, positions } = font.layout(run.text);
    const bold = font.getVariation({ wght: 600 });
    glyphs.forEach((glyph, i) => {
      const instance = bold.getGlyph(glyph.id);
      // The advance of the bold glyph and the kerning of the pair.
      const kerning = positions[i].xAdvance - glyph.advanceWidth;
      data += instance.path.transform(scale, 0, 0, -scale, at + positions[i].xOffset * scale, baseline - positions[i].yOffset * scale).toSVG();
      at += (instance.advanceWidth + kerning) * scale + tracking;
    });
  }
  const capHeight = fonts[0]().capHeight * scale;
  return { data: data.replace(/-?\d+\.\d+/g, (number) => String(Number(Number(number).toFixed(2)))), end: at - tracking, capHeight };
}

/** The mark in the colours for a light page. On a dark page it changes to the colours for that page. */
function themed(paths, onLight, onDark) {
  const rules = (colours) => `.a{fill:${colours.light}}.b{fill:${colours.fold}}.c{fill:${colours.dark}}`;
  const style = `<style>${rules(onLight)}@media (prefers-color-scheme:dark){${rules(onDark)}}</style>`;
  return svg("0 0 24 24", `${style}${planes(paths, { light: 'class="a"', shadow: 'class="b"', dark: 'class="c"' })}`);
}

/** The mark and the name side by side. The capital letters stand in the middle of the mark. */
function wordmarks(paths, onLight, onDark, name) {
  const size = 16;
  const left = 32;
  const { capHeight } = outlines("H", size, 0, 0);
  const baseline = round(12 + capHeight / 2);
  const { data, end } = outlines(name, size, left, baseline);
  const width = Math.ceil(end + 1);
  return Object.fromEntries([["light", "#1b1b1f", onLight], ["dark", "#f4f4f6", onDark]].map(([theme, ink, colours]) => [
    `wordmark-${theme}.svg`,
    svg(`0 0 ${width} 24`, `<title>${escape(name)}</title>${filled(paths, colours)}<path fill="${ink}" d="${data}"/>`, ` width="${width * 2}" height="48"`),
  ]));
}

const escape = (text) => text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);

async function png(page, icon, size) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block}</style>${icon.replace("<svg ", `<svg width="${size}" height="${size}" `)}`);
  return page.screenshot({ omitBackground: true });
}

/** An ICO file that contains PNG images. */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size % 256, entry);
    header.writeUInt8(size % 256, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map(({ data }) => data)]);
}

const HTML = `<!doctype html>
<meta charset="utf-8">
<title>Icons</title>

<!-- Copy into <head>. Change the paths if the files are not at the root of the site. -->
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">

<!-- Copy into the web manifest:
"icons": [
  { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
  { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
  { "src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
]
-->
`;

async function main() {
  const options = readOptions();
  const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  try {
    const page = await browser.newPage();
    const { paths, radius } = await readMark(page, options.input);
    const colours = await readColours(page, options.hue, options.second);
    // The ground `light` gives the shades for a light page, the ground `deep` for a dark page.
    const onLight = options.onLight ?? colours.light;
    const onDark = options.onDark ?? colours.deep;
    // Colours of the project replace the shades of the scheme on the tile that fits them.
    const own = { ...colours[options.ground], ...(options.ground === "light" ? options.onLight : options.ground === "deep" ? options.onDark : undefined) };
    const icon = svg("0 0 24 24", tile(paths, own));
    const logo = themed(paths, onLight, onDark);
    const [half, most, full] = OPACITIES.map((opacity) => `fill="currentColor" fill-opacity="${opacity}"`);
    const files = {
      // The logo has no box. Only the app icons have the tile.
      "logo.svg": logo,
      "favicon.svg": logo,
      "app-icon.svg": icon,
      "mark.svg": svg("0 0 24 24", planes(paths, { light: half, shadow: most, dark: full })),
      "mark-light.svg": svg("0 0 24 24", filled(paths, onLight)),
      "mark-dark.svg": svg("0 0 24 24", filled(paths, onDark)),
      ...wordmarks(paths, onLight, onDark, options.name),
      "favicon.ico": null,
      "apple-touch-icon.png": null,
      "icon-192.png": null,
      "icon-512.png": null,
      "icon-maskable-512.png": null,
      "icons.html": HTML,
    };
    const taken = Object.keys(files).filter((file) => existsSync(join(options.out, file)));
    if (taken.length && !options.force) fail(`${options.out} has these files already: ${taken.join(", ")}. Add --force to overwrite them.`);

    const images = [];
    for (const size of [16, 32, 48]) images.push({ size, data: await png(page, files["mark-light.svg"], size) });
    files["favicon.ico"] = ico(images);
    files["apple-touch-icon.png"] = await png(page, svg("0 0 24 24", tile(paths, own, TILE.scale, 0)), 180);
    files["icon-192.png"] = await png(page, icon, 192);
    files["icon-512.png"] = await png(page, icon, 512);
    const safe = Math.min(TILE.scale, SAFE_RADIUS / radius);
    files["icon-maskable-512.png"] = await png(page, svg("0 0 24 24", tile(paths, own, Math.floor(safe * 1000) / 1000, 0)), 512);

    mkdirSync(options.out, { recursive: true });
    for (const [file, content] of Object.entries(files)) writeFileSync(join(options.out, file), content);
    console.log(`Wrote ${Object.keys(files).length} files to ${options.out}:\n${Object.keys(files).map((file) => `  ${file}`).join("\n")}`);
  } finally {
    await browser.close();
  }
}

try {
  await main();
} catch (error) {
  if (!(error instanceof InputError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
