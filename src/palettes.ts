/**
 * Palette presets: named sets of the six base colours (see tokens.ts). Every other colour is
 * derived from them, with the same contrast guarantees in light and dark, so a preset only picks
 * hues and chroma.
 *
 *   import { applyPalette } from "@bk2k/ui/palettes.js";
 *   applyPalette("ocean");                        // whole page (`<html>`)
 *   applyPalette("grape", sidebarEl);             // one subtree (gets data-bk-scope)
 *   applyPalette({ accent: "#e8590c" });          // own colours; the rest fall back to the defaults
 *
 * The accent of each preset keeps MIN_HUE_DISTANCE from every status hue, so an accent-coloured
 * button or link never reads as success, warning, danger or info. Check your own brand colour
 * with hueDistanceWarnings().
 */
import { defaultBaseColors } from "./tokens.js";
import { hueDistance, parseColor, srgbToOklch } from "./internal/color/oklch.js";

/**
 * The base colours. Two are optional and default to the accent: `accent-2` (a second accent for
 * gradients) and `attention` (the tone for "this waits for you").
 */
export type BaseColorName = keyof typeof defaultBaseColors | "accent-2" | "attention";
/**
 * Values for the base colours: any CSS colour. `accent-light` is the one knob a palette may carry,
 * because it belongs to its accent: "1" gives light accent fills with dark text in the light theme
 * (a pale accent such as mint), "0" (the default) dark fills with white text.
 */
export type BaseColors = Record<BaseColorName, string> & { "accent-light"?: "0" | "1" };

export interface Palette {
  label: string;
  description: string;
  /** Base colours this palette sets; the others keep the library defaults. */
  colors: Partial<BaseColors> & { accent: string; neutral: string };
}

const BASE_NAMES = [...Object.keys(defaultBaseColors), "accent-2", "attention"] as BaseColorName[];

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
} satisfies Record<string, Palette>;

export type PaletteName = keyof typeof palettes;

/**
 * Sets the base colours of a preset (or your own) inline on `el`. Base colours the palette doesn't
 * set are removed from `el`, so they fall back to the library defaults (or whatever is inherited).
 * A non-root element also gets `data-bk-scope`, so the derived colours recompute inside it.
 * Returns the colours that were applied.
 */
export function applyPalette(palette: PaletteName | Partial<BaseColors>, el: HTMLElement = document.documentElement): Partial<BaseColors> {
  const colors: Partial<BaseColors> = typeof palette === "string" ? palettes[palette].colors : palette;
  for (const name of BASE_NAMES) {
    const value = colors[name];
    if (value) el.style.setProperty(`--bk-${name}`, value);
    else el.style.removeProperty(`--bk-${name}`);
  }
  // On the page a palette without it leaves the app's own value; a scope (a palette preview) must not inherit the page's.
  const light = colors["accent-light"] ?? (el === el.ownerDocument.documentElement ? "" : "0");
  if (light) el.style.setProperty("--bk-accent-light", light);
  else el.style.removeProperty("--bk-accent-light");
  if (el !== el.ownerDocument.documentElement && !el.hasAttribute("data-theme")) el.setAttribute("data-bk-scope", "");
  return colors;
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
  if (!rgb && typeof document !== "undefined") {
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
