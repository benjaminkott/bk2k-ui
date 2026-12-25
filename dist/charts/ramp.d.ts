/**
 * The sequential ramp of heatmaps: five steps of the accent hue (--bk-chart-seq-1 … 5), a legend
 * ("Less … More"), and the forced-colours form (one ink, the step shown by opacity).
 */
import { type TemplateResult } from "lit";
import "#bk/i18n/parts/en/charts/ramp.js";
import "#bk/i18n/parts/de/charts/ramp.js";
import "#bk/i18n/parts/load/charts/ramp.js";
export declare const RAMP_LEVELS = 5;
/** The step 0–4 of `v` between `min` and `max` (equal width steps). */
export declare function rampLevel(v: number, min: number, max: number): number;
/** The legend of a ramp: the lowest value, "Less", the five steps, "More", the highest value. */
export declare function renderRamp(locale: string, min: string, max: string): TemplateResult;
/** Styles for the cells (`[data-level]` on any SVG shape) and the legend. */
export declare const rampStyles: import("lit").CSSResult;
//# sourceMappingURL=ramp.d.ts.map