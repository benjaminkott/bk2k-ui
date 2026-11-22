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
export type BaseColors = Record<BaseColorName, string> & {
    "accent-light"?: "0" | "1";
};
export interface Palette {
    label: string;
    description: string;
    /** Base colours this palette sets; the others keep the library defaults. */
    colors: Partial<BaseColors> & {
        accent: string;
        neutral: string;
    };
}
export declare const palettes: {
    neutral: {
        label: string;
        description: string;
        colors: {
            accent: "oklch(0.205 0 0)";
            neutral: "oklch(0.55 0.006 286)";
        };
    };
    indigo: {
        label: string;
        description: string;
        colors: {
            accent: string;
            neutral: string;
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
};
export type PaletteName = keyof typeof palettes;
/**
 * Sets the base colours of a preset (or your own) inline on `el`. Base colours the palette doesn't
 * set are removed from `el`, so they fall back to the library defaults (or whatever is inherited).
 * A non-root element also gets `data-bk-scope`, so the derived colours recompute inside it.
 * Returns the colours that were applied.
 */
export declare function applyPalette(palette: PaletteName | Partial<BaseColors>, el?: HTMLElement): Partial<BaseColors>;
/** How far (in OKLCH hue degrees) an accent should stay from every status hue. */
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