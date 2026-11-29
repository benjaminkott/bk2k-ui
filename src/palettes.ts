/**
 * Palette presets: named sets of the base colours (see tokens.ts). Every other colour is
 * derived from them, with the same contrast guarantees in light and dark, so a preset only picks
 * hues and chroma.
 *
 *   import { applyPalette } from "@bk2k/ui/palettes.js";
 *   applyPalette("ocean");                        // whole page (`<html>`)
 *   applyPalette("grape", sidebarEl);             // one subtree (gets data-bk-scope)
 *   applyPalette({ accent: "#e8590c" });          // own colours; the rest fall back to the defaults
 *   applyPalette(["#780000", "#c1121f", "#fdf0d5", "#003049", "#669bbc"]);  // a palette of colours
 *
 * A palette of colours (a list from a palette tool) gets its roles from paletteFromColors(): the
 * lightest colour is the canvas (the light page), the darkest the ink (text, and the dark page),
 * the others are the accents by chroma. The page then has the colours of the palette in both
 * themes, and bk-page-section `band` shows them as bands.
 *
 * The accent of each preset keeps MIN_HUE_DISTANCE from every status hue, so an accent-coloured
 * button or link never reads as success, warning, danger or info. Check your own brand colour
 * with hueDistanceWarnings().
 */
import { defaultBaseColors } from "./tokens.js";
import { hueDistance, parseColor, srgbToOklch } from "./internal/color/oklch.js";

/**
 * The base colours. Optional ones: `accent-2` (a second accent), `accent-3` (a third accent),
 * `attention` (the tone for "this waits for you"), `canvas` (the light page) and `ink` (text, and
 * the dark page). See tokens.ts.
 */
export type BaseColorName = keyof typeof defaultBaseColors | "accent-2" | "accent-3" | "attention" | "canvas" | "ink";
/**
 * Values for the base colours: any CSS colour. A palette may also carry the knobs that belong to
 * its colours: `accent-light` ("1": light accent fills with dark text in the light theme, "0":
 * dark fills with white text), `bg-light` (the lightness of the canvas) and `bg-dark` (the
 * lightness of the ink, as the dark page).
 */
export type BaseColors = Record<BaseColorName, string> & { "accent-light"?: "0" | "1"; "bg-light"?: string; "bg-dark"?: string };

/** The knobs a palette may carry; the page keeps its own value where a palette has none. */
const PALETTE_KNOBS = ["accent-light", "bg-light", "bg-dark"] as const;

export interface Palette {
  label: string;
  description: string;
  /** Base colours this palette sets; the others keep the library defaults. */
  colors: Partial<BaseColors> & { accent: string; neutral: string };
}

const BASE_NAMES = [...Object.keys(defaultBaseColors), "accent-2", "accent-3", "attention", "canvas", "ink"] as BaseColorName[];

export const palettes = {
  neutral: {
    label: "Neutral",
    description: "The default: near-black accent on zinc greys.",
    colors: { accent: defaultBaseColors.accent, neutral: defaultBaseColors.neutral },
  },
  indigo: {
    label: "Indigo",
    description: "Indigo accent on cool, barely tinted greys.",
    colors: { accent: "oklch(0.55 0.2 264)", neutral: "oklch(0.55 0.012 264)" },
  },
  ocean: {
    label: "Ocean",
    description: "Deep sea blue-green on cool slate.",
    colors: { accent: "oklch(0.55 0.12 205)", "accent-2": "oklch(0.55 0.14 250)", neutral: "oklch(0.55 0.02 230)" },
  },
  forest: {
    label: "Forest",
    description: "Pine green on mossy greys; success shifts towards lime to stay apart.",
    colors: { accent: "oklch(0.5 0.1 172)", neutral: "oklch(0.55 0.015 160)", success: "oklch(0.6 0.16 135)" },
  },
  sunset: {
    label: "Sunset",
    description: "Warm orange on sand.",
    colors: { accent: "oklch(0.64 0.19 47)", "accent-2": "oklch(0.6 0.22 10)", neutral: "oklch(0.55 0.02 60)" },
  },
  grape: {
    label: "Grape",
    description: "Violet on lilac-tinted greys.",
    colors: { accent: "oklch(0.52 0.22 300)", "accent-2": "oklch(0.58 0.22 340)", neutral: "oklch(0.55 0.025 300)" },
  },
  rose: {
    label: "Rose",
    description: "Raspberry pink on dusky mauve.",
    colors: { accent: "oklch(0.56 0.2 355)", neutral: "oklch(0.55 0.018 350)" },
  },
  graphite: {
    label: "Graphite",
    description: "Pure greys with an ink accent. No tint, no colour.",
    colors: { accent: "oklch(0.3 0 0)", neutral: "oklch(0.55 0 0)" },
  },
  olive: {
    label: "Olive",
    description: "Olive and burnt orange on cream, dark moss as ink.",
    colors: {
      accent: "#606c38", "accent-2": "#bc6c25", "accent-3": "#dda15e", canvas: "#fefae0", ink: "#283618",
      neutral: "oklch(0.55 0.02 120)", "bg-light": "0.975", "bg-dark": "0.26",
    },
  },
  "fiery-ocean": {
    label: "Fiery Ocean",
    description: "Signal red and deep navy on warm cream, a dark red and a light steel blue.",
    colors: {
      accent: "#c1121f", "accent-2": "#669bbc", "accent-3": "#780000", canvas: "#fdf0d5", ink: "#003049",
      neutral: "oklch(0.55 0.02 240)", "bg-light": "0.96", "bg-dark": "0.26",
      // The accent is a red: danger turns to crimson, so a danger chip never reads as the brand.
      danger: "oklch(0.55 0.21 355)",
    },
  },
  "summer-fields": {
    label: "Summer Fields",
    description: "Pale sage, straw and cream, a light caramel accent with dark text.",
    colors: {
      accent: "#d4a373", "accent-2": "#ccd5ae", "accent-3": "#e9edc9", canvas: "#fefae0", ink: "#3a3a28",
      neutral: "oklch(0.55 0.02 95)", "accent-light": "1", "bg-light": "0.975", "bg-dark": "0.22",
      // The accent is a caramel: warning turns to a clear yellow, so it stays apart.
      warning: "oklch(0.82 0.16 98)",
    },
  },
  harbour: {
    label: "Harbour",
    description: "Harbour blue and petrol, warm taupe and a stone-grey canvas.",
    colors: {
      accent: "#1a7abf", "accent-2": "#8d7471", "accent-3": "#125e8a", canvas: "#ece7e3", ink: "#204b57",
      neutral: "oklch(0.55 0.015 220)", "bg-light": "0.95", "bg-dark": "0.24",
      // The accent is a blue: info turns to teal, so an info note never reads as the brand.
      info: "oklch(0.6 0.11 190)",
    },
  },
  signal: {
    label: "Signal",
    description: "A loud red and a rose on dusk greys, a near-black navy as ink.",
    colors: {
      accent: "#ff220c", "accent-2": "#d33e43", "accent-3": "#9b7874", ink: "#1c1f33",
      neutral: "oklch(0.55 0.015 285)", "bg-dark": "0.2", danger: "oklch(0.55 0.21 355)",
    },
  },
} satisfies Record<string, Palette>;

export type PaletteName = keyof typeof palettes;

/**
 * Sets the base colours of a preset (or your own) inline on `el`. Base colours the palette doesn't
 * set are removed from `el`, so they fall back to the library defaults (or whatever is inherited).
 * A non-root element also gets `data-bk-scope`, so the derived colours recompute inside it.
 * Returns the colours that were applied.
 */
export function applyPalette(palette: PaletteName | Partial<BaseColors> | string[], el: HTMLElement = document.documentElement): Partial<BaseColors> {
  const colors: Partial<BaseColors> = Array.isArray(palette) ? paletteFromColors(palette) : typeof palette === "string" ? palettes[palette].colors : palette;
  for (const name of BASE_NAMES) {
    const value = colors[name];
    if (value) el.style.setProperty(`--bk-${name}`, value);
    else el.style.removeProperty(`--bk-${name}`);
  }
  // On the page a palette without a knob leaves the app's own value; a scope (a palette preview) must not inherit the page's.
  const scope = el !== el.ownerDocument.documentElement;
  for (const knob of PALETTE_KNOBS) {
    const value = colors[knob] ?? (scope && knob === "accent-light" ? "0" : "");
    if (value) el.style.setProperty(`--bk-${knob}`, value);
    else el.style.removeProperty(`--bk-${knob}`);
  }
  if (el !== el.ownerDocument.documentElement && !el.hasAttribute("data-theme")) el.setAttribute("data-bk-scope", "");
  return colors;
}

const round = (v: number, d = 3) => Number(v.toFixed(d));
const clampTo = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Gives the colours of a palette (a list of CSS colours, for example five from a palette tool)
 * their roles:
 * - canvas: the lightest colour, if it is light (OKLCH L >= 0.9). `bg-light` takes its lightness.
 * - ink: the darkest colour, if it is dark (L <= 0.42). `bg-dark` takes its lightness (at most 0.26).
 * - accent, accent-2, accent-3: the other colours, the most colourful first. An accent lighter than
 *   L 0.72 sets `accent-light` (light fills with dark text).
 * - neutral: the hue of the ink (else of the canvas) with a little chroma, for lines and greys.
 * Colours that cannot be read are skipped.
 */
export function paletteFromColors(list: string[]): Partial<BaseColors> {
  const read = list.map((value) => ({ value, ok: toOklch(value) })).filter((x): x is { value: string; ok: NonNullable<ReturnType<typeof toOklch>> } => !!x.ok);
  if (!read.length) return {};
  const byL = [...read].sort((a, b) => a.ok.l - b.ok.l);
  const out: Partial<BaseColors> = {};
  const light = byL[byL.length - 1];
  const dark = byL[0];
  const canvas = read.length > 1 && light.ok.l >= 0.9 ? light : undefined;
  const ink = read.length > 1 && dark.ok.l <= 0.42 ? dark : undefined;
  if (canvas) { out.canvas = canvas.value; out["bg-light"] = String(round(clampTo(canvas.ok.l, 0.93, 0.99))); }
  if (ink) { out.ink = ink.value; out["bg-dark"] = String(round(clampTo(ink.ok.l, 0.13, 0.26))); }
  const rest = read.filter((x) => x !== canvas && x !== ink).sort((a, b) => b.ok.c - a.ok.c);
  const accents = rest.length ? rest : [ink ?? canvas ?? read[0]];
  out.accent = accents[0].value;
  if (accents[1]) out["accent-2"] = accents[1].value;
  if (accents[2]) out["accent-3"] = accents[2].value;
  if (accents[0].ok.l > 0.72) out["accent-light"] = "1";
  const tint = ink ?? canvas ?? accents[0];
  out.neutral = `oklch(0.55 ${round(Math.min(tint.ok.c * 0.3, 0.025))} ${round(tint.ok.h, 1)})`;
  return out;
}

/** How far (in OKLCH hue degrees) an accent should stay from every status hue. */
export const MIN_HUE_DISTANCE = 15;
/** Below this OKLCH chroma a colour reads as grey and has no hue to clash with. */
const MIN_CHROMA = 0.04;

export interface HueWarning {
  status: Exclude<BaseColorName, "accent" | "neutral">;
  accentHue: number;
  statusHue: number;
  distance: number;
  message: string;
}

/** OKLCH of any colour: parsed directly, else resolved by the browser (named colours, hsl(), …). */
function toOklch(color: string) {
  let rgb = parseColor(color);
  if (!rgb && typeof document !== "undefined" && typeof CSS !== "undefined" && CSS.supports("color", color)) {
    const ctx = document.createElement("canvas").getContext("2d");
    if (ctx) {
      ctx.fillStyle = color;
      rgb = parseColor(String(ctx.fillStyle));
    }
  }
  return rgb ? srgbToOklch(rgb) : null;
}

/**
 * The status colours an accent sits too close to (hue distance < MIN_HUE_DISTANCE): an accent
 * button next to a success chip would then read as "success". Greys (chroma < 0.04) never warn.
 * Pass your own status colours if you changed them. Empty array = fine.
 */
export function hueDistanceWarnings(accent: string, statuses: Partial<BaseColors> = defaultBaseColors, minDistance = MIN_HUE_DISTANCE): HueWarning[] {
  const a = toOklch(accent);
  if (!a || a.c < MIN_CHROMA) return [];
  const warnings: HueWarning[] = [];
  for (const status of ["success", "warning", "danger", "info", "attention"] as const) {
    const value = status === "attention" ? statuses.attention : (statuses[status] ?? defaultBaseColors[status]);
    if (!value) continue; // attention unset: it is the accent itself
    const s = toOklch(value);
    if (!s || s.c < MIN_CHROMA) continue;
    const distance = hueDistance(a.h, s.h);
    if (distance < minDistance)
      warnings.push({
        status, accentHue: Math.round(a.h), statusHue: Math.round(s.h), distance: Math.round(distance),
        message: `Accent hue ${Math.round(a.h)}° is only ${Math.round(distance)}° from ${status} (${Math.round(s.h)}°); keep at least ${minDistance}° or change --bk-${status}.`,
      });
  }
  return warnings;
}
