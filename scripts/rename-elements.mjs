#!/usr/bin/env node
/**
 * Renames the elements of @bk2k/ui to the family-first names of release 0.4 and the two new names of release 0.7.64 (a hard cut).
 *
 * It replaces in the given files and folders:
 * - tag names (`<bk-number-field>`, `"bk-number-field"`, CSS selectors, import paths),
 * - class names (`BkNumberField` → `BkInputNumber`) and exported types (`AppShellToggleEvent` → `ShellAppToggleEvent`),
 * - component tokens (`--bk-number-field-gap` → `--bk-input-number-gap`).
 * `bk-input` becomes `bk-input-text`; its tokens keep the name `--bk-input-*`. `bk-app` becomes
 * `bk-app-state`; the global app frame tokens keep the name `--bk-app-*`.
 * `bk-icon-button` becomes `bk-button variant="ghost"`; a button with an icon and no text is square.
 * On `<bk-text>` the booleans `truncate`, `nowrap`, `verbatim` and `lines="N"` become `overflow="ellipsis|nowrap|pre|lines"` (a binding like `?truncate=${x}` stays: change it by hand).
 * `hint` on `<bk-checkbox>` and `<bk-switch>` becomes `description` (the part `hint` is `description`).
 *
 * Usage: node rename-elements.mjs [--dry-run] [--files] <file or folder>...
 *   --files   also renames files named after an element (bk-number-field.ts → bk-input-number.ts), with git mv.
 * Folders are walked; node_modules, dist and dot folders are skipped.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";

export const RENAMES = {
  "bk-input": "bk-input-text",
  "bk-number-field": "bk-input-number",
  "bk-time-field": "bk-input-time",
  "bk-date-picker": "bk-input-date",
  "bk-date-range-picker": "bk-input-date-range",
  "bk-color-picker": "bk-input-color",
  "bk-inline-edit": "bk-input-inline",
  "bk-file-drop": "bk-input-file",
  "bk-slider": "bk-input-slider",
  "bk-range-slider": "bk-input-slider-range",
  "bk-segment": "bk-segmented-item",
  "bk-copy-button": "bk-button-copy",
  "bk-context-menu": "bk-menu-context",
  "bk-line-chart": "bk-chart-line",
  "bk-bar-chart": "bk-chart-bar",
  "bk-stacked-bar": "bk-chart-stacked-bar",
  "bk-bar-list": "bk-chart-bar-list",
  "bk-histogram": "bk-chart-histogram",
  "bk-sparkline": "bk-chart-sparkline",
  "bk-app-shell": "bk-shell-app",
  "bk-centered-shell": "bk-shell-centered",
  "bk-section": "bk-page-section",
  "bk-hero": "bk-page-hero",
  "bk-cta": "bk-page-cta",
  "bk-tab": "bk-tabs-item",
  "bk-tab-panel": "bk-tabs-panel",
  "bk-step": "bk-steps-item",
  "bk-fact": "bk-facts-item",
  "bk-palette-preview": "bk-swatch-palette",
  "bk-relative-time": "bk-time-relative",
  "bk-diff": "bk-code-diff",
  "bk-shortcuts": "bk-kbd-shortcuts",
  "bk-swatches": "bk-swatch-group",
  "bk-toaster": "bk-toast-group",
  "bk-app": "bk-app-state",
  "bk-badged": "bk-badge",
  "bk-tiles": "bk-split-grid",
  "bk-code-display": "bk-passcode",
  "bk-period-nav": "bk-nav-period",
};
/** Exported names that changed: types named after an element, and the looks (once presets). */
export const TYPES = {
  InlineEditSaveDetail: "InputInlineSaveDetail",
  LineXType: "ChartLineXType",
  StackedBarPart: "ChartStackedBarPart",
  BarListRow: "ChartBarListRow",
  HistogramBin: "ChartHistogramBin",
  AppShellResizeDetail: "ShellAppResizeDetail",
  AppShellToggleDetail: "ShellAppToggleDetail",
  AppShellToggleEvent: "ShellAppToggleEvent",
  SectionWidth: "PageSectionWidth",
  StepState: "StepsItemState",
  DiffLine: "CodeDiffLine",
  DiffFile: "CodeDiffFile",
  TilesResizeDetail: "SplitGridResizeDetail",
  PresetName: "LookName",
  PresetTokens: "LookTokens",
  applyPreset: "applyLook",
};
/** Tokens that keep their name although the tag changes. */
const KEEP_TOKENS = new Set(["bk-input", "bk-app"]);

const pascal = (tag) => tag.split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join("");
// Longest names first, so `bk-tab-panel` wins over `bk-tab`.
const olds = Object.keys(RENAMES).sort((a, b) => b.length - a.length);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// A tag: not part of a longer name or a token (`--bk-input`, `bk-input-number`, `my-bk-input`).
const TAG = new RegExp(`(?<![\\w-])(${olds.map(esc).join("|")})(?![\\w-])`, "g");
const TOKEN = new RegExp(`(--_?)(${olds.filter((t) => !KEEP_TOKENS.has(t)).map(esc).join("|")})-`, "g");
const CLASS = new RegExp(`\\b(${olds.map(pascal).sort((a, b) => b.length - a.length).join("|")})\\b`, "g");
const CLASSES = Object.fromEntries(olds.map((t) => [pascal(t), pascal(RENAMES[t])]));
const TYPE = new RegExp(`\\b(${Object.keys(TYPES).join("|")})\\b`, "g");

export function rename(text) {
  return text
    // The icon button: a bk-button; ghost was its default look.
    .replace(/<bk-icon-button\b(?![^>]*\bvariant=)/g, '<bk-button variant="ghost"')
    .replace(/<bk-icon-button\b/g, "<bk-button")
    .replace(/<\/bk-icon-button>/g, "</bk-button>")
    .replace(/\bBkIconButton\b/g, "BkButton")
    .replace(/(?<![\w-])bk-icon-button(?![\w-])/g, "bk-button")
    .replace(TOKEN, (_, dashes, tag) => `${dashes}${RENAMES[tag]}-`)
    .replace(TAG, (tag) => RENAMES[tag])
    // The second line of a checkbox and a switch is `description`, as on a radio.
    .replace(/<bk-(checkbox|switch)\b[^>]*>/g, (tag) => tag.replace(/(\s)hint=/g, "$1description="))
    // `bk-text` has one `overflow` attribute for the four booleans `truncate`, `nowrap`, `verbatim` and `lines`.
    .replace(/<bk-text\b[^>]*>/g, (tag) => tag
      .replace(/(?<=\s)truncate(?=[\s>/]|$)/g, 'overflow="ellipsis"')
      .replace(/(?<=\s)nowrap(?=[\s>/]|$)/g, 'overflow="nowrap"')
      .replace(/(?<=\s)verbatim(?=[\s>/]|$)/g, 'overflow="pre"')
      // A second run leaves a tag that has `overflow="lines"` already.
      .replace(/(?<=\s)lines=("\d+"|'\d+')/g, (m, n) => (/\soverflow=["']lines["']/.test(tag) ? m : `overflow="lines" lines=${n}`)))
    // One overflow vocabulary: `bk-chip` and `bk-item` take `overflow="ellipsis"` like `bk-text`.
    .replace(/<bk-(chip|item)\b[^>]*>/g, (tag) => tag.replace(/(?<=\s)truncate(?=[\s>/]|$)/g, 'overflow="ellipsis"'))
    // `bk-code` has `heading` as its only caption.
    .replace(/<bk-code\b[^>]*>/g, (tag) => (/\sheading=/.test(tag) ? tag : tag.replace(/(?<=\s)label=/g, "heading=")))
    // `bk-chart-line`: `area` is `variant="area"` (`reference` and `reference-label` become a `bk-chart-mark`: by hand).
    .replace(/<bk-chart-line\b[^>]*>/g, (tag) => (/\svariant=/.test(tag) ? tag : tag.replace(/(?<=\s)area(?=[\s>/]|$)/, 'variant="area"')))
    // `first-day` is the only name of the first day of the week.
    .replace(/<bk-(calendar|input-date|input-date-range)\b[^>]*>/g, (tag) => tag.replace(/(?<=\s)first-day-of-week=/g, "first-day="))
    // The presets are looks now: `@bk2k/ui/presets.js` is `@bk2k/ui/looks.js` (`presets` → `looks`: by hand).
    .replace(/@bk2k\/ui\/presets\.js/g, "@bk2k/ui/looks.js")
    .replace(CLASS, (name) => CLASSES[name])
    .replace(TYPE, (name) => TYPES[name]);
}

const TEXT = new Set([".ts", ".js", ".mjs", ".cjs", ".tsx", ".jsx", ".vue", ".svelte", ".html", ".css", ".scss", ".md", ".mdx", ".json", ".php", ".twig", ".xml", ".fluid"]);

function* walk(path) {
  const stat = statSync(path);
  if (stat.isFile()) { yield path; return; }
  for (const entry of readdirSync(path)) {
    if (entry === "node_modules" || entry === "dist" || entry.startsWith(".") && entry !== ".storybook") continue;
    yield* walk(join(path, entry));
  }
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const args = process.argv.slice(2);
  const dry = args.includes("--dry-run");
  const files = args.includes("--files");
  const paths = args.filter((a) => !a.startsWith("--"));
  if (!paths.length) { console.error("Usage: node rename-elements.mjs [--dry-run] [--files] <file or folder>..."); process.exit(1); }
  let changed = 0;
  for (const root of paths) for (const file of walk(root)) {
    if (!TEXT.has(extname(file)) || basename(file) === "rename-elements.mjs") continue;
    const before = readFileSync(file, "utf8");
    const after = rename(before);
    if (after !== before) { changed++; if (!dry) writeFileSync(file, after); console.log(`changed ${file}`); }
  }
  if (files) for (const root of paths) for (const file of [...walk(root)]) {
    const m = /^(bk-[a-z-]+?)((?:\.stories|\.test)?\.ts)$/.exec(basename(file));
    if (!m || !RENAMES[m[1]]) continue;
    const to = join(dirname(file), RENAMES[m[1]] + m[2]);
    console.log(`move ${file} → ${to}`);
    if (!dry) execFileSync("git", ["mv", file, to]);
  }
  console.log(`${changed} file(s) ${dry ? "would change" : "changed"}`);
}
