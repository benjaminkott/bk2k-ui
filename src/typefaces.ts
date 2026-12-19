/**
 * Typefaces: the fonts of an app in a few custom properties. An app chooses two fonts freely: a font for the headings
 * (with the display text and the labels) and a font for the text. The two can be the same font. Each choice sets the
 * font families, the weights, the case and the tracking of its role. It sets no colour and no form: any fonts go with
 * any palette (palettes.ts) and any look, shape or density (looks.ts).
 *
 *   import { applyFonts } from "@bk2k/ui/typefaces.js";
 *   applyFonts({ heading: "serif", text: "inter" });   // whole page (`<html>`)
 *   applyFonts({ heading: "condensed" }, sectionEl);    // one role, one subtree (gets data-bk-scope)
 *
 * The library loads only Inter and JetBrains Mono (fonts.css). The app loads the other fonts, for example with the
 * packages of Fontsource: `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`,
 * `@fontsource-variable/figtree`, `@fontsource-variable/source-serif-4`, `@fontsource/bagel-fat-one`, `@fontsource/barlow-condensed`.
 * Apply the fonts after a look: a look can set fonts too, and the last one wins.
 * The tokens are also a plain list of properties: copy them into the CSS of an app.
 */

export type TypefaceTokens = Record<`--bk-${string}`, string>;

const inter = '"Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif';
const jetbrains = '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const plex = '"IBM Plex Sans", system-ui, sans-serif';
const plexMono = '"IBM Plex Mono", ui-monospace, monospace';
const figtree = '"Figtree Variable", "Figtree", system-ui, sans-serif';
const serif = '"Source Serif 4 Variable", Georgia, serif';
const condensed = '"Barlow Condensed", "Arial Narrow", sans-serif';
const bagel = '"Bagel Fat One", system-ui, sans-serif';

/**
 * The role of the headings with the values of the library. Each heading font starts from this complete set, so it
 * replaces every font, weight, case and tracking of the headings and the labels that an app or a look set before.
 */
const headingBase: TypefaceTokens = {
  "--bk-font-display": "var(--bk-font)", "--bk-font-heading": "var(--bk-font)", "--bk-font-label": "var(--bk-font)",
  "--bk-weight-display": "var(--bk-weight-semibold)", "--bk-weight-heading": "var(--bk-weight-semibold)",
  "--bk-transform-display": "none", "--bk-transform-heading": "none",
  "--bk-style-display": "normal", "--bk-style-heading": "normal",
  "--bk-tracking-display": "-0.02em", "--bk-tracking-heading": "-0.02em",
  "--bk-label-transform": "none", "--bk-label-tracking": "normal",
};

/** The role of the text with the values of the library: the font of the text and the font of the code. */
const textBase: TypefaceTokens = { "--bk-font": inter, "--bk-font-mono": jetbrains };

/** A font and what it sets in each role that it can have. A font without `text` is for the headings only. */
export interface Font {
  label: string;
  description: string;
  /** The tokens of the role of the headings (on top of the values of the library). */
  heading: TypefaceTokens;
  /** The tokens of the role of the text. */
  text?: TypefaceTokens;
}

/** The fonts for the two roles. */
export const fonts = {
  inter: {
    label: "Inter",
    description: "Neutral and clear: the font of the library.",
    heading: { "--bk-font-display": inter, "--bk-font-heading": inter },
    text: {},
  },
  plex: {
    label: "IBM Plex Sans",
    description: "Technical and calm, with IBM Plex Mono for code.",
    heading: { "--bk-font-display": plex, "--bk-font-heading": plex, "--bk-tracking-display": "-0.01em", "--bk-tracking-heading": "-0.01em" },
    text: { "--bk-font": plex, "--bk-font-mono": plexMono },
  },
  figtree: {
    label: "Figtree",
    description: "Friendly and open, with bold headings: a service, a shop, a community.",
    heading: {
      "--bk-font-display": figtree, "--bk-font-heading": figtree,
      "--bk-weight-display": "var(--bk-weight-bold)", "--bk-weight-heading": "var(--bk-weight-bold)",
    },
    text: { "--bk-font": figtree },
  },
  serif: {
    label: "Source Serif",
    description: "A serif for a magazine, a journal or long texts.",
    heading: {
      "--bk-font-display": serif, "--bk-font-heading": serif,
      "--bk-tracking-display": "-0.01em", "--bk-tracking-heading": "-0.01em",
    },
    text: { "--bk-font": serif },
  },
  condensed: {
    label: "Barlow Condensed",
    description: "Narrow capitals for the headings and the labels: sport, events, news, a shop.",
    heading: {
      "--bk-font-display": condensed, "--bk-font-heading": condensed, "--bk-font-label": condensed,
      "--bk-weight-display": "var(--bk-weight-bold)", "--bk-weight-heading": "var(--bk-weight-bold)",
      "--bk-transform-display": "uppercase", "--bk-transform-heading": "uppercase",
      "--bk-tracking-display": "0.01em", "--bk-tracking-heading": "0.02em",
      "--bk-label-transform": "uppercase", "--bk-label-tracking": "0.08em",
    },
  },
  bagel: {
    label: "Bagel Fat One",
    description: "Heavy round capitals: loud and friendly.",
    heading: {
      "--bk-font-display": bagel, "--bk-font-heading": bagel,
      "--bk-weight-display": "var(--bk-weight-regular)", "--bk-weight-heading": "var(--bk-weight-regular)",
      "--bk-transform-display": "uppercase", "--bk-transform-heading": "uppercase",
      "--bk-tracking-display": "0", "--bk-tracking-heading": "0.01em",
      "--bk-label-transform": "uppercase", "--bk-label-tracking": "0.06em",
    },
  },
  mono: {
    label: "JetBrains Mono",
    description: "A code font for the headings: a developer tool or a technical site.",
    heading: { "--bk-font-display": jetbrains, "--bk-font-heading": jetbrains, "--bk-tracking-heading": "-0.01em" },
  },
  "plex-mono": {
    label: "IBM Plex Mono",
    description: "The code font of IBM Plex for the headings: goes with IBM Plex Sans.",
    heading: { "--bk-font-display": plexMono, "--bk-font-heading": plexMono, "--bk-tracking-heading": "-0.01em" },
  },
} satisfies Record<string, Font>;

export type FontName = keyof typeof fonts;
/** The fonts that can be the font of the text. */
export type TextFontName = { [K in FontName]: (typeof fonts)[K] extends { text: TypefaceTokens } ? K : never }[FontName];

/** The tokens of a font in the role of the headings: a complete set for the headings and the labels. */
export function headingTokens(font: FontName): TypefaceTokens {
  return { ...headingBase, ...fonts[font].heading };
}

/** The tokens of a font in the role of the text. */
export function textTokens(font: TextFontName): TypefaceTokens {
  return { ...textBase, ...(fonts[font] as Font).text };
}

/** The tokens of a choice of fonts. A role without a font keeps the fonts that the app set. */
export function fontTokens({ heading, text }: { heading?: FontName; text?: TextFontName }): TypefaceTokens {
  return { ...(text ? textTokens(text) : {}), ...(heading ? headingTokens(heading) : {}) };
}

const applied = new WeakMap<HTMLElement, string[]>();

/**
 * Sets a font for the headings and a font for the text on an element. The function first removes the properties
 * that it set before on the same element. An element other than `<html>` gets `data-bk-scope`, so the type ramp
 * derives again inside it.
 */
export function applyFonts(choice: { heading?: FontName; text?: TextFontName }, el: HTMLElement = document.documentElement): TypefaceTokens {
  const tokens = fontTokens(choice);
  for (const name of applied.get(el) ?? []) el.style.removeProperty(name);
  for (const [name, value] of Object.entries(tokens)) el.style.setProperty(name, value);
  applied.set(el, Object.keys(tokens));
  if (el !== el.ownerDocument.documentElement && !el.hasAttribute("data-theme")) el.setAttribute("data-bk-scope", "");
  return tokens;
}
