import "../icons/set/contrast.js";
import "#bk/i18n/parts/en/internal/image-adjust.js";
import "#bk/i18n/parts/de/internal/image-adjust.js";
import "#bk/i18n/parts/load/internal/image-adjust.js";
/** The adjustments of a picture, each from -100 to 100 (`vignette` from 0 to 100); 0 leaves the picture as it is. */
export interface ImageAdjustments {
    /** Darker or brighter. */
    brightness: number;
    /** Flatter or stronger. */
    contrast: number;
    /** Darker or brighter light parts. */
    highlights: number;
    /** Darker or brighter dark parts. */
    shadows: number;
    /** Greyer or more colourful. */
    saturation: number;
    /** Cooler (blue) or warmer (yellow). */
    warmth: number;
    /** Darker edges, from 0 (none) to 100. */
    vignette: number;
}
/** The keys of the adjustments, in the order of the tools. */
export declare const adjustmentKeys: readonly ["brightness", "contrast", "highlights", "shadows", "saturation", "warmth", "vignette"];
/** No adjustment. */
export declare const noAdjustments: ImageAdjustments;
/** A filter: a name (an i18n key) and the adjustments that it sets. */
export interface ImageFilter {
    name: string;
    values: Partial<ImageAdjustments>;
}
/** The built-in filters. Each one sets all adjustments: the ones it leaves out go back to 0. */
export declare const imageFilters: ImageFilter[];
/** True if the adjustments change nothing. */
export declare const isNeutral: (a: ImageAdjustments) => boolean;
/**
 * Applies the adjustments to the pixels of `data`, in place. `area` is the part of the picture that the user keeps (the
 * crop), in pixels of `data`: the vignette darkens its edges. The preview and the output use the same function, so the
 * result is what the user saw.
 */
export declare function adjustPixels(data: ImageData, a: ImageAdjustments, area?: {
    x: number;
    y: number;
    w: number;
    h: number;
}): void;
/** The adjustments of a filter at a strength from 0 to 100 (100: the filter as it is). */
export declare function filterAt(f: ImageFilter, strength: number): ImageAdjustments;
/**
 * The filter that gives the adjustments, and its strength: the index in `imageFilters` and a strength from 1 to 100.
 * `undefined` if no filter at any strength gives them. Neutral adjustments match the first filter ("Original").
 */
export declare function matchFilter(a: ImageAdjustments): {
    index: number;
    strength: number;
} | undefined;
//# sourceMappingURL=image-adjust.d.ts.map