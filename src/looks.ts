/**
 * Looks: the form of an app in a few custom properties. A look sets the knobs of form
 * in tokens.ts (corners, spacing, control size, text size, lines, shadows, motion, fonts, label and
 * heading style) and no colour. The colours come from a palette (palettes.ts), so any look goes
 * with any palette. Every component follows; no component CSS changes.
 *
 *   import { applyLook } from "@bk2k/ui/looks.js";
 *   import { applyPalette } from "@bk2k/ui/palettes.js";
 *   applyLook("editorial"); applyPalette("fiery-ocean");   // whole page (`<html>`)
 *   applyLook("soft", sectionEl);                           // one subtree (gets data-bk-scope)
 *   applyLook({ "--bk-radius-scale": "0.5" });
 *
 * A look is also a plain list of properties: copy it into the CSS of an app.
 *
 * A look mixes several things. Two smaller presets each set one of them, so an app can combine them freely (for
 * example a dense round app): a shape (`shapes`: the corners, the lines and the shadows) and a density (`densities`:
 * the spacing, the height of the controls and the space between the bands). The fonts are typefaces.ts.
 *
 *   applyShape("round"); applyDensity("dense");
 */

import type { PaletteName } from "./palettes.js";

export type LookTokens = Record<`--bk-${string}`, string>;

export interface Look {
  label: string;
  description: string;
  /** The palette the look was made with (palettes.ts); a suggestion, `applyLook` does not set it. */
  palette?: PaletteName;
  tokens: LookTokens;
}

export const looks = {
  default: {
    label: "Default",
    description: "Round corners, soft shadows, quiet lines, Inter.",
    tokens: {},
  },
  sharp: {
    label: "Sharp",
    description: "Sharp corners, strong lines, few shadows, small capital labels, bold headings.",
    palette: "sunset",
    tokens: {
      "--bk-radius-scale": "0.5",
      "--bk-radius-chip": "var(--bk-radius-xs)",
      "--bk-line-strength": "1.4",
      "--bk-shadow-strength": "0.3",
      "--bk-label-transform": "uppercase",
      "--bk-label-tracking": "0.06em",
      "--bk-label-weight": "var(--bk-weight-semibold)",
      "--bk-weight-heading": "var(--bk-weight-bold)",
    },
  },
  soft: {
    label: "Soft",
    description: "The default with more room: airy spacing, larger controls, rounder controls and chips, quiet lines, slower motion.",
    palette: "indigo",
    tokens: {
      "--bk-radius-chip": "var(--bk-radius-full)",
      "--bk-radius-control": "var(--bk-radius-lg)",
      "--bk-line-strength": "0.6",
      "--bk-space-scale": "1.1",
      "--bk-control-scale": "1.08",
      "--bk-motion": "1.3",
    },
  },
  dense: {
    label: "Dense",
    description: "Technical and dense: small corners, flat, compact controls, filled fields, IBM Plex.",
    palette: "ocean",
    tokens: {
      "--bk-font": '"IBM Plex Sans", system-ui, sans-serif',
      "--bk-font-mono": '"IBM Plex Mono", ui-monospace, monospace',
      "--bk-radius-scale": "0.35",
      "--bk-shadow-strength": "0",
      "--bk-line-strength": "1.2",
      "--bk-space-scale": "0.85",
      "--bk-control-scale": "0.9",
      "--bk-text-scale": "0.95",
      "--bk-label-transform": "uppercase",
      "--bk-label-tracking": "0.04em",
      "--bk-motion": "0.6",
      "--bk-field-fill": "1",
    },
  },
  editorial: {
    label: "Editorial",
    description: "A newspaper: a serif for display and headings, almost square corners, no shadows, small capital labels.",
    palette: "fiery-ocean",
    tokens: {
      "--bk-font-display": '"Source Serif 4 Variable", Georgia, serif',
      "--bk-font-heading": '"Source Serif 4 Variable", Georgia, serif',
      "--bk-weight-display": "var(--bk-weight-semibold)",
      "--bk-weight-heading": "var(--bk-weight-semibold)",
      "--bk-tracking-display": "-0.01em",
      "--bk-radius-scale": "0.25",
      "--bk-shadow-strength": "0",
      "--bk-control-shadow-strength": "0",
      "--bk-line-strength": "1.3",
      "--bk-label-transform": "uppercase",
      "--bk-label-tracking": "0.08em",
      "--bk-group-label-transform": "uppercase",
    },
  },
  rounded: {
    label: "Rounded",
    description: "Friendly: pill controls, round corners, soft shadows, airy spacing, slower motion.",
    palette: "summer-fields",
    tokens: {
      "--bk-radius-scale": "1.6",
      "--bk-radius-control": "var(--bk-radius-full)",
      "--bk-radius-chip": "var(--bk-radius-full)",
      "--bk-line-strength": "0.6",
      "--bk-shadow-strength": "1.3",
      "--bk-space-scale": "1.15",
      "--bk-weight-heading": "var(--bk-weight-bold)",
      "--bk-motion": "1.3",
    },
  },
  calm: {
    label: "Calm",
    description: "A calm tool: IBM Plex, compact controls, translucent lines, filled fields.",
    palette: "harbour",
    tokens: {
      "--bk-font": '"IBM Plex Sans", system-ui, sans-serif',
      "--bk-font-mono": '"IBM Plex Mono", ui-monospace, monospace',
      "--bk-radius-scale": "0.7",
      "--bk-control-scale": "0.94",
      "--bk-line-translucent": "1",
      "--bk-shadow-strength": "0.6",
      "--bk-field-fill": "1",
    },
  },
  poster: {
    label: "Poster",
    description: "Loud: heavy upper-case display type, square corners, strong lines, bold controls.",
    palette: "signal",
    tokens: {
      "--bk-weight-display": "var(--bk-weight-extrabold)",
      "--bk-weight-heading": "var(--bk-weight-bold)",
      "--bk-transform-display": "uppercase",
      "--bk-tracking-display": "-0.03em",
      "--bk-radius-scale": "0",
      "--bk-line-strength": "1.8",
      "--bk-control-weight": "var(--bk-weight-semibold)",
      "--bk-label-weight": "var(--bk-weight-semibold)",
    },
  },
} satisfies Record<string, Look>;

export type LookName = keyof typeof looks;

/** A preset of one part of the form: a shape or a density. */
export interface FormPreset {
  label: string;
  description: string;
  tokens: LookTokens;
}

/**
 * The knobs of a shape with the values of the library. Each shape starts from this complete set, so it replaces the
 * corners, the lines and the shadows that an app or a look set before.
 */
const shapeBase: LookTokens = {
  "--bk-radius-scale": "1.4",
  "--bk-radius-control": "var(--bk-radius-md)",
  "--bk-radius-chip": "var(--bk-radius-sm)",
  "--bk-line-strength": "1",
  "--bk-shadow-strength": "1.5",
  "--bk-control-shadow-strength": "1",
};

/** Shapes: the corners, the lines and the shadows. No spacing, no colour, no font. */
export const shapes = {
  square: {
    label: "Square",
    description: "No corners, strong lines, no shadows: a poster or a newspaper.",
    tokens: { ...shapeBase, "--bk-radius-scale": "0", "--bk-radius-chip": "var(--bk-radius-xs)", "--bk-line-strength": "1.6", "--bk-shadow-strength": "0", "--bk-control-shadow-strength": "0" },
  },
  sharp: {
    label: "Sharp",
    description: "Small corners, firm lines, few shadows: a technical tool.",
    tokens: { ...shapeBase, "--bk-radius-scale": "0.5", "--bk-radius-chip": "var(--bk-radius-xs)", "--bk-line-strength": "1.3", "--bk-shadow-strength": "0.4" },
  },
  default: {
    label: "Default",
    description: "The corners, the lines and the shadows of the library.",
    tokens: shapeBase,
  },
  round: {
    label: "Round",
    description: "Round corners, round chips, quiet lines, soft shadows.",
    tokens: { ...shapeBase, "--bk-radius-scale": "1.8", "--bk-radius-chip": "var(--bk-radius-full)", "--bk-line-strength": "0.7", "--bk-shadow-strength": "1.3" },
  },
  pill: {
    label: "Pill",
    description: "Pill controls and chips, round corners, quiet lines: friendly and soft.",
    tokens: { ...shapeBase, "--bk-radius-scale": "2", "--bk-radius-control": "var(--bk-radius-full)", "--bk-radius-chip": "var(--bk-radius-full)", "--bk-line-strength": "0.6", "--bk-shadow-strength": "1.3" },
  },
} satisfies Record<string, FormPreset>;

export type ShapeName = keyof typeof shapes;

/** The knobs of a density with the values of the library. Each density sets all of them. */
const densityBase: LookTokens = {
  "--bk-space-scale": "1",
  "--bk-control-scale": "1",
  "--bk-section-scale": "1",
};

/** Densities: the spacing, the height of the controls and the space between the bands. No corners, no colour, no font. */
export const densities = {
  dense: {
    label: "Dense",
    description: "Less space and compact controls: tables, dashboards and tools with much data.",
    tokens: { ...densityBase, "--bk-space-scale": "0.85", "--bk-control-scale": "0.9", "--bk-section-scale": "0.75" },
  },
  default: {
    label: "Default",
    description: "The spacing and the controls of the library.",
    tokens: densityBase,
  },
  airy: {
    label: "Airy",
    description: "More space, larger controls and more space between the bands: a site or a calm app.",
    tokens: { ...densityBase, "--bk-space-scale": "1.15", "--bk-control-scale": "1.08", "--bk-section-scale": "1.5" },
  },
} satisfies Record<string, FormPreset>;

export type DensityName = keyof typeof densities;

const applied = new WeakMap<HTMLElement, string[]>();
const appliedShape = new WeakMap<HTMLElement, string[]>();
const appliedDensity = new WeakMap<HTMLElement, string[]>();

/** Sets a list of properties on an element and removes the properties that the same preset set before. */
function setTokens(tokens: LookTokens, el: HTMLElement, memory: WeakMap<HTMLElement, string[]>): LookTokens {
  for (const name of memory.get(el) ?? []) el.style.removeProperty(name);
  for (const [name, value] of Object.entries(tokens)) el.style.setProperty(name, value);
  memory.set(el, Object.keys(tokens));
  if (el !== el.ownerDocument.documentElement && !el.hasAttribute("data-theme")) el.setAttribute("data-bk-scope", "");
  return tokens;
}

/** Sets a shape (by name, or a list of properties) on an element. Apply it after a look: the last one wins. */
export function applyShape(shape: ShapeName | LookTokens, el: HTMLElement = document.documentElement): LookTokens {
  return setTokens(typeof shape === "string" ? shapes[shape].tokens : shape, el, appliedShape);
}

/** Sets a density (by name, or a list of properties) on an element. Apply it after a look: the last one wins. */
export function applyDensity(density: DensityName | LookTokens, el: HTMLElement = document.documentElement): LookTokens {
  return setTokens(typeof density === "string" ? densities[density].tokens : density, el, appliedDensity);
}

/**
 * Sets a look (by name, or a list of properties) on an element. The function first removes
 * properties of the look that it set before on the same element. An element other than `<html>` gets
 * `data-bk-scope`, so the colours and sizes derive again inside it.
 */
export function applyLook(look: LookName | LookTokens, el: HTMLElement = document.documentElement): LookTokens {
  return setTokens(typeof look === "string" ? looks[look].tokens : look, el, applied);
}
