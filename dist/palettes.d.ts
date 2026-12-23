/**
 * Palettes: named sets of the base colours (see tokens.ts). Every other colour is
 * derived from them, with the same contrast guarantees in light and dark, so a palette only picks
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
 * The accent of each palette keeps MIN_HUE_DISTANCE from every status hue, so an accent-coloured
 * button or link never reads as success, warning, danger or info. Check your own brand colour
 * with hueDistanceWarnings().
 */
import { defaultBaseColors } from "./tokens.js";
/**
 * The base colours. Optional ones: `accent-2` (a second accent), `accent-3` (a third accent),
 * `attention` (the tone for "this waits for you"), `canvas` (the light page) and `ink` (text, and
 * the dark page). See tokens.ts.
 */
export type BaseColorName = keyof typeof defaultBaseColors | "accent-2" | "accent-3" | "attention" | "canvas" | "ink";
/**
 * Values for the base colours: any CSS colour. A palette also carries the knobs of colour (a look,
 * looks.ts, carries only the knobs of form): `accent-light` ("1": light accent fills with dark
 * text in the light theme, "0": dark fills with white text), `bg-light` (the lightness of the
 * canvas), `bg-dark` (the lightness of the ink, as the dark page), `ink-lightness`, `tint` (the
 * style of the soft tints), `current-tint` (an accent tint on the current item), `gradient` and
 * `glow-strength`. `chart` lists the series colours of charts (`--bk-chart-1` … `--bk-chart-8`), see
 * chartSeries().
 */
export type BaseColors = Record<BaseColorName, string> & {
    "accent-light"?: "0" | "1";
    "bg-light"?: string;
    "bg-dark"?: string;
    "ink-lightness"?: string;
    tint?: string;
    "current-tint"?: string;
    gradient?: string;
    "glow-strength"?: string;
    chart?: readonly string[];
};
/**
 * The custom properties of a palette: the base colours, its knobs, and the first category colours
 * and chart series from its accents and ink (`--bk-hue-1` … and `--bk-chart-1` …), so labels,
 * avatars and charts show the colours of the palette too. A `chart` list sets the chart series instead.
 */
export declare function paletteTokens(colors: Partial<BaseColors>): Record<`--bk-${string}`, string>;
/**
 * The eight chart series of a palette with one accent: the first in the hue of the accent, then the
 * validated slots of the library (CHART_PALETTE) without the one nearest to the accent. Give the
 * result to a palette as `chart`, or set it as `--bk-chart-1` … `--bk-chart-8` in the bridge file of an app.
 *
 *   chartSeries("oklch(0.5 0.1 172)")  // ["light-dark(#…, #…)", …]
 */
export declare function chartSeries(accent: string): string[];
export interface Palette {
    label: string;
    description: string;
    /** Base colours this palette sets; the others keep the library defaults. */
    colors: Partial<BaseColors> & {
        accent: string;
        neutral: string;
    };
}
/** The colours of a palette in one theme, by role. */
export interface PaletteRoles {
    canvas?: string;
    ink?: string;
    accent?: string;
    "accent-2"?: string;
    "accent-3"?: string;
}
/** The colour of a base colour in the light theme (the first part of light-dark()). */
export declare const lightValue: (value: string) => string;
/** The colour of a base colour in the dark theme (the second part of light-dark()). */
export declare const darkValue: (value: string) => string;
/**
 * A palette with its colours for each theme. The roles are the same in both: the canvas is the
 * page, the ink the text and the headings, the accents the fills. A role without a dark colour
 * keeps its light one (the formulas make the canvas a deep page and keep the accents); an ink
 * without a dark colour turns to a near white of its own hue. The knobs follow the colours: the
 * page lightness of each theme from its canvas, a dark band a step above the dark page.
 */
export declare function twoTone(light: PaletteRoles, dark?: PaletteRoles, extra?: Partial<BaseColors>): Partial<BaseColors> & {
    accent: string;
    neutral: string;
};
export declare const palettes: {
    indigo: {
        label: string;
        description: string;
        colors: {
            accent: "oklch(0.55 0.2 264)";
            neutral: "oklch(0.55 0.006 286)";
        };
    };
    neutral: {
        label: string;
        description: string;
        colors: {
            accent: string;
            neutral: "oklch(0.55 0.006 286)";
        };
    };
    ocean: {
        label: string;
        description: string;
        colors: {
            accent: string;
            "accent-2": string;
            neutral: string;
        };
    };
    forest: {
        label: string;
        description: string;
        colors: {
            accent: string;
            neutral: string;
            success: string;
            chart: string[];
        };
    };
    sunset: {
        label: string;
        description: string;
        colors: {
            accent: string;
            "accent-2": string;
            neutral: string;
        };
    };
    grape: {
        label: string;
        description: string;
        colors: {
            accent: string;
            "accent-2": string;
            neutral: string;
        };
    };
    rose: {
        label: string;
        description: string;
        colors: {
            accent: string;
            neutral: string;
            chart: string[];
        };
    };
    graphite: {
        label: string;
        description: string;
        colors: {
            accent: string;
            neutral: string;
        };
    };
    olive: {
        label: string;
        description: string;
        colors: Partial<BaseColors> & {
            accent: string;
            neutral: string;
        };
    };
    "fiery-ocean": {
        label: string;
        description: string;
        colors: Partial<BaseColors> & {
            accent: string;
            neutral: string;
        };
    };
    "summer-fields": {
        label: string;
        description: string;
        colors: Partial<BaseColors> & {
            accent: string;
            neutral: string;
        };
    };
    harbour: {
        label: string;
        description: string;
        colors: Partial<BaseColors> & {
            accent: string;
            neutral: string;
        };
    };
    signal: {
        label: string;
        description: string;
        colors: Partial<BaseColors> & {
            accent: string;
            neutral: string;
        };
    };
};
export type PaletteName = keyof typeof palettes;
/**
 * Gives the custom properties of a set of base colours: the base colours, the knobs of the palette and the hues of the
 * charts. A name that the colours do not set has an empty value: the caller removes it.
 * In a scope (`scope` true) a palette without `accent-light` sets it to 0, so the scope does not inherit the page's knob.
 */
export declare function paletteVars(colors: Partial<BaseColors>, scope: boolean): Record<string, string>;
/**
 * Sets the base colours of a palette (or your own) inline on `el`. The function removes the base colours
 * that the palette doesn't set from `el`, so they fall back to the library defaults (or whatever is inherited).
 * A non-root element also gets `data-bk-scope`, so the derived colours recompute inside it.
 * Returns the colours that it applied.
 */
export declare function applyPalette(palette: PaletteName | Partial<BaseColors> | string[], el?: HTMLElement): Partial<BaseColors>;
/**
 * Gives the colours of a palette (a list of CSS colours, for example five from a palette tool)
 * their roles:
 * - canvas: the lightest colour, if it is light (OKLCH L >= 0.9). `bg-light` takes its lightness.
 * - ink: the darkest colour, if it is dark (L <= 0.42): the text.
 * - accent, accent-2, accent-3: the other colours, the most colourful first. An accent lighter than
 *   L 0.72 sets `accent-light` (light fills with dark text).
 * - neutral: the hue of the ink (else of the canvas) with a little chroma, for lines and greys.
 * `darkList` (optional) names the colours of the dark theme: the darkest is the page, the lightest
 * the text, the others the accents. Without it, each role keeps its colour (see twoTone).
 * The function skips colours that it cannot read.
 */
export declare function paletteFromColors(list: string[], darkList?: string[]): Partial<BaseColors>;
/** How far (in OKLCH hue degrees) an accent stays from every status hue. */
export declare const MIN_HUE_DISTANCE = 15;
export interface HueWarning {
    status: Exclude<BaseColorName, "accent" | "neutral">;
    accentHue: number;
    statusHue: number;
    distance: number;
    message: string;
}
/**
 * The status colours an accent sits too close to (hue distance < MIN_HUE_DISTANCE): an accent
 * button next to a success chip would then read as "success". Greys (chroma < 0.04) never warn.
 * Pass your own status colours if you changed them. Empty array = fine.
 */
export declare function hueDistanceWarnings(accent: string, statuses?: Partial<BaseColors>, minDistance?: number): HueWarning[];
//# sourceMappingURL=palettes.d.ts.map