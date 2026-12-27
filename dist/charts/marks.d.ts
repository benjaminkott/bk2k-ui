/**
 * Reference marks of a chart (`<bk-chart-mark>` children): lines and bands on the value axis or
 * on the category axis. The chart reads them, draws them behind (bands) and in front of (lines)
 * its marks and lists them in its summary. Pure geometry, no DOM reads.
 */
import { type TemplateResult } from "lit";
import "#bk/i18n/parts/en/charts/marks.js";
import "#bk/i18n/parts/de/charts/marks.js";
import "#bk/i18n/parts/load/charts/marks.js";
export type MarkTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
export interface ChartMarkSpec {
    /** `value` (default): a position on the value axis. `category`: a position on the x or category axis. */
    axis: "value" | "category";
    value?: unknown;
    from?: unknown;
    to?: unknown;
    label: string;
    /** A short visible label (for example a number) that the chart draws at the mark instead of `label`. */
    short: string;
    tone: MarkTone;
    /** The app highlights the mark. */
    active: boolean;
    /** The `bk-chart-mark` element of the spec. */
    el?: Element;
}
/** A mark that the user can reach: an event on the category axis, with the box of its label (px). */
export interface MarkPoint {
    spec: ChartMarkSpec;
    /** Position of the line. */
    x: number;
    box: {
        x: number;
        y: number;
        w: number;
        h: number;
    };
}
/** Where a mark goes: the plot box and the scales of the chart. */
export interface MarkGeometry {
    /** The value axis runs vertically (lines, columns); false for horizontal bars. */
    vertical: boolean;
    x0: number;
    x1: number;
    y0: number;
    y1: number;
    /** Pixel position of a value. */
    value: (v: number) => number;
    /** Pixel extent [start, end] of a category-axis position (a point for lines, a band for bars); null when it is not in the data or not in view. */
    span: (raw: unknown) => [number, number] | null;
    fs: number;
    font: string;
    /** Clearance of a label from the plot edge and from its line (px). */
    inset: number;
    /** The smallest width of the hit area of a short label (px): the areas of two labels in one row do not overlap. */
    hitMin?: number;
    /** Formats a value for the label of a value-axis line. */
    fmt: (v: number) => string;
    /** Where the label of a horizontal line stands: above it at the `end` of the plot (default), or above it at the `start`, in lines into the room before the first mark of a rising chart. */
    labelAt?: "start" | "end";
    /** The widest room for the label at the start (px): a longer label breaks into lines at its spaces. */
    labelMax?: number;
}
/** The mark specs among the children of `host` (light DOM `bk-chart-mark` elements). */
export declare function readMarks(host: Element): ChartMarkSpec[];
/** The colour of a mark: neutral marks use the reference token, tones their derived text colour. */
export declare const markColor: (tone: MarkTone) => string;
/** Lowest and highest value of the value-axis marks, so the axis includes them; null without any. */
export declare function markExtent(marks: ChartMarkSpec[]): [number, number] | null;
/** "Target at 70, Release at Oct 14": the marks for the summary. */
export declare function marksSummary(locale: string, marks: ChartMarkSpec[], fmtValue: (v: number) => string, fmtCategory: (raw: unknown) => string): string;
/**
 * The drawing of the marks: `back` goes under the data (bands), `front` over it (lines and labels).
 * `points` are the events on the category axis (a vertical line), in x order, with the box of their label.
 */
export declare function renderMarks(marks: ChartMarkSpec[], g: MarkGeometry, locale: string): {
    back: TemplateResult[];
    front: TemplateResult[];
    points: MarkPoint[];
};
/** Styles for the drawing of renderMarks(): shared by the charts that take marks. */
export declare const markStyles: import("lit").CSSResult;
//# sourceMappingURL=marks.d.ts.map