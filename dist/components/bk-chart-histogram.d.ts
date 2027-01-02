import { BkElement } from "../internal/element.js";
import "./bk-chart-bar.js";
import "#bk/i18n/parts/en/components/bk-chart-histogram.js";
import "#bk/i18n/parts/de/components/bk-chart-histogram.js";
export interface ChartHistogramBin {
    /** Lower edge (inclusive). */
    from: number;
    /** Upper edge (exclusive, inclusive for the last bin). */
    to: number;
    count: number;
}
/**
 * Puts `values` into about `count` equal-width bins on round edges (an empty list gives no bins).
 * The last bin includes its upper edge.
 */
export declare function binValues(values: readonly number[], count?: number): ChartHistogramBin[];
/**
 * The distribution of a measure: how many items are in each range. Bars touch up to the 2px
 * surface gap because the bins are continuous. `<bk-chart-bar>` provides everything else (axis, tooltip, keyboard, table
 * view).
 *
 * ```html
 * <bk-chart-histogram heading="Design Score" .bins=${[{ from: 0, to: 2, count: 4 }, …]}></bk-chart-histogram>
 * <bk-chart-histogram heading="Response time" .values=${samples} bin-count="12"></bk-chart-histogram>
 * ```
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-histogram
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart chart - The inner `<bk-chart-bar>` (you can reach its parts through it).
 * @cssprop --bk-chart-height - Plot height, including the axis labels (default 240px).
 * @cssprop --bk-chart-single - Bar colour (default --bk-accent-solid).
 */
export declare class BkChartHistogram extends BkElement {
    static properties: {
        bins: {
            attribute: boolean;
        };
        values: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        binCount: {
            attribute: string;
            type: NumberConstructor;
        };
        countLabel: {
            attribute: string;
        };
        rangeLabel: {
            attribute: string;
        };
        labels: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        heading: {};
        level: {
            type: NumberConstructor;
        };
        description: {};
        summary: {};
        showSummary: {
            attribute: string;
            type: BooleanConstructor;
            reflect: boolean;
        };
        table: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        bare: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        valueFormat: {
            attribute: string;
            type: ObjectConstructor;
        };
    };
    /** Ready-made bins. They have priority over `values`. */
    bins: ChartHistogramBin[];
    /** Raw values. The chart puts them into about `bin-count` bins on round edges. */
    values: number[];
    /** Requested number of bins for `values` (default 10). */
    binCount: number;
    /** Name of the counted thing in tooltip and table ("Models"; default "Count"). */
    countLabel: string | undefined;
    /** Header of the range column in the table (default "Range"). */
    rangeLabel: string | undefined;
    /** Prints the count above each bar (when it fits). */
    labels: boolean;
    /** Visible title. It names the figure. */
    heading: string | undefined;
    /** Makes the heading a heading of this level (1–6). */
    level: number | undefined;
    /** One line under the heading. */
    description: string | undefined;
    /** Replaces the generated one-line summary (the description of the figure). */
    summary: string | undefined;
    /** Shows the summary under the chart. */
    showSummary: boolean;
    /** Shows the data table instead of the plot. */
    table: boolean;
    /** Plot only: no heading row and no table toggle. */
    bare: boolean;
    /** Intl.NumberFormat options for the bin edges. */
    valueFormat: Intl.NumberFormatOptions | undefined;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The bins in use. */
    get effectiveBins(): ChartHistogramBin[];
    render(): import("lit-html").TemplateResult<1>;
    /** Mirrors the inner toggle, so `table` shows the state that the chart shows. */
    private syncTable;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-histogram": BkChartHistogram;
    }
}
//# sourceMappingURL=bk-chart-histogram.d.ts.map