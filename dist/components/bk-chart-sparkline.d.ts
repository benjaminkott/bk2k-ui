import { LitElement } from "lit";
import "#bk/i18n/parts/en/components/bk-chart-sparkline.js";
import "#bk/i18n/parts/de/components/bk-chart-sparkline.js";
import "#bk/i18n/parts/load/components/bk-chart-sparkline.js";
declare const parseValues: (v: string | null) => number[];
/**
 * A word-sized trend for table cells and stat tiles: a line over a soft fill, or bars, without axes,
 * in the single-series colour.
 *
 * It shows the shape, not the magnitude. The baseline is the lowest value in the data, for the line
 * and for the bars. Its end is the current value, so the number next to it needs no marker. Its
 * accessible name summarises the data ("Downloads: minimum 120, maximum 480, last 455"). Set
 * `decorative` when the text beside it already says that.
 *
 * ```html
 * <bk-chart-sparkline label="Downloads" values="120 180 160 240 310 290 455"></bk-chart-sparkline>
 * <bk-chart-sparkline variant="bar" .values=${[3, 5, 2, 8]}></bk-chart-sparkline>
 * ```
 *
 * There is no tooltip. A sparkline is for a quick look, and its numbers belong in the text or table next to it.
 *
 * @tag bk-chart-sparkline
 * @cssprop --bk-chart-sparkline-width - Width (default 100% of the container, minimum --bk-space-16).
 * @cssprop --bk-chart-sparkline-height - Height (default --bk-icon-lg).
 * @cssprop --bk-chart-sparkline-color - Line, fill and bar colour (default --bk-chart-single).
 * @cssprop --bk-chart-sparkline-area-opacity - Opacity at the top of the fill under the line, fading to
 *   0 at the bottom (default --bk-chart-area-fill-opacity).
 * @cssprop --bk-chart-line-width - Line width (default 2px).
 */
export declare class BkChartSparkline extends LitElement {
    static properties: {
        values: {
            converter: {
                fromAttribute: typeof parseValues;
                toAttribute: (v: number[]) => string;
            };
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        decorative: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        valueFormat: {
            attribute: string;
            type: ObjectConstructor;
        };
    };
    /** The values, oldest first (attribute: space- or comma-separated numbers). */
    values: number[];
    /** `line` (default, always over its fill) or `bar`. */
    variant: "line" | "bar";
    /** What the chart measures. It starts the accessible summary (default "Trend"). */
    label: string | undefined;
    /** Hidden from assistive technology. The text next to the chart contains the data. */
    decorative: boolean;
    /** Intl.NumberFormat options for the summary values. */
    valueFormat: Intl.NumberFormatOptions | undefined;
    private i18n;
    private chart;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The accessible summary. */
    get summary(): string;
    private plot;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-sparkline": BkChartSparkline;
    }
}
export {};
//# sourceMappingURL=bk-chart-sparkline.d.ts.map