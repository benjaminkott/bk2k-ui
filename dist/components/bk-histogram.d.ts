import { LitElement } from "lit";
import "./bk-bar-chart.js";
export interface HistogramBin {
    /** Lower edge (inclusive). */
    from: number;
    /** Upper edge (exclusive, inclusive for the last bin). */
    to: number;
    count: number;
}
/**
 * Bins `values` into about `count` equal-width bins on round edges (an empty list gives no bins).
 * The last bin includes its upper edge.
 */
export declare function binValues(values: readonly number[], count?: number): HistogramBin[];
/**
 * The distribution of a measure: how many items fall into each range. Bars touch up to the 2px
 * surface gap because the bins are continuous; everything else (axis, tooltip, keyboard, table
 * view) is `<bk-bar-chart>`'s.
 *
 * ```html
 * <bk-histogram heading="Design Score" .bins=${[{ from: 0, to: 2, count: 4 }, …]}></bk-histogram>
 * <bk-histogram heading="Response time" .values=${samples} bin-count="12"></bk-histogram>
 * ```
 *
 * Content, no surface: put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-histogram
 * @csspart chart - The inner `<bk-bar-chart>` (its parts are reachable through it).
 * @cssprop --bk-chart-height - Plot height, axis labels included (default 240px).
 * @cssprop --bk-chart-single - Bar colour (default --bk-accent-solid).
 */
export declare class BkHistogram extends LitElement {
    static properties: {
        bins: {
            attribute: boolean;
        };
        values: {
            attribute: boolean;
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
    /** Ready-made bins. Wins over `values`. */
    bins: HistogramBin[];
    /** Raw values, binned into about `bin-count` bins on round edges. */
    values: number[];
    /** Wanted number of bins for `values` (default 10). */
    binCount: number;
    /** Name of the counted thing in tooltip and table ("Models"; default "Count"). */
    countLabel: string | undefined;
    /** Header of the range column in the table (default "Range"). */
    rangeLabel: string | undefined;
    /** Prints the count above each bar (when it fits). */
    labels: boolean;
    /** Visible title; names the figure. */
    heading: string | undefined;
    /** Makes the heading a heading of this level (1–6). */
    level: number | undefined;
    /** One line under the heading. */
    description: string | undefined;
    /** Shows the data table instead of the plot. */
    table: boolean;
    /** Plot only: no heading row and no table toggle. */
    bare: boolean;
    /** Intl.NumberFormat options for the bin edges. */
    valueFormat: Intl.NumberFormatOptions | undefined;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The bins in effect. */
    get effectiveBins(): HistogramBin[];
    render(): import("lit-html").TemplateResult<1>;
    /** Mirrors the inner toggle so `table` reflects what is shown. */
    private syncTable;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-histogram": BkHistogram;
    }
}
//# sourceMappingURL=bk-histogram.d.ts.map