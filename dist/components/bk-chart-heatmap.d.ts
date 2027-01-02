import { type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { type ChartRow } from "../charts/frame.js";
import "#bk/i18n/parts/en/components/bk-chart-heatmap.js";
import "#bk/i18n/parts/de/components/bk-chart-heatmap.js";
/**
 * A grid of cells that a value colours: load by weekday and hour, a correlation matrix. One row
 * of `data` is one cell (`x`, `y`, `value` name its fields). The order of the columns and rows is
 * the order in which the values first appear. The colour is one of five steps of the sequential
 * ramp (`--bk-chart-seq-1…5`, accent hue, validated in both themes) in equal-width steps between
 * the lowest and the highest value (`min` and `max` set them). A cell without data is empty
 * (outlined). The legend shows the ramp with both ends. The keyboard model is a grid: one tab
 * stop, the arrow keys move between cells, Home and End move to the row ends, and Esc closes the tooltip.
 * A data table is always there for screen readers. "Show as table" shows it. For days of a year,
 * use `bk-chart-calendar`.
 *
 * ```html
 * <bk-chart-heatmap heading="Load" x="hour" y="day" value="requests" .data=${rows}></bk-chart-heatmap>
 * ```
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-heatmap
 * @csspart figure - The figure around the heading and the plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart ramp - The legend of the ramp.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-seq-1 - Colour steps --bk-chart-seq-1 … --bk-chart-seq-5, lowest to highest (default: accent ramp).
 * @cssprop --bk-chart-cell-radius - Corner radius of a cell (default --bk-radius-xs).
 * @cssprop --bk-chart-surface-gap - Gap between cells (default 2px).
 * @cssprop --bk-chart-grid - Outline of a cell without data (default --bk-line).
 * @cssprop --bk-chart-label - Axis labels (default --bk-text-muted).
 * @cssprop --bk-chart-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-chart-gap - Space between the heading, the legend and the plot (default --bk-space-3).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @keyboard ←, →, ↑, ↓ - Move to the next cell in that direction. The chart and its arrow keys use one direction in every writing direction.
 * @keyboard Home, End - Move to the first or last cell of the row.
 * @keyboard Ctrl + Home, Ctrl + End - Move to the first or last cell of the chart.
 * @keyboard Escape - Hide the tooltip.
 */
export declare class BkChartHeatmap extends BkElement {
    static properties: {
        data: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        x: {};
        y: {};
        value: {};
        min: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
        };
        yLabel: {
            attribute: string;
        };
        valueLabel: {
            attribute: string;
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
    /** Rows, one per cell. */
    data: ChartRow[];
    /** Field of a row that contains the column (default `x`). */
    x: string;
    /** Field of a row that contains the row (default `y`). */
    y: string;
    /** Field of a row that contains the value (default `value`). */
    value: string;
    /** Value of the lowest step (default: the lowest value). */
    min: number | undefined;
    /** Value of the highest step (default: the highest value). */
    max: number | undefined;
    /** Name of the row axis and header of the first table column (default "Category"). */
    yLabel: string | undefined;
    /** Name of the value in the tooltip (default "Value"). */
    valueLabel: string | undefined;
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
    /** Intl.NumberFormat options for values. */
    valueFormat: Intl.NumberFormatOptions | undefined;
    private i18n;
    private chart;
    private active;
    private ring;
    private cols;
    private rowsKeys;
    private grid;
    private lo;
    private hi;
    constructor();
    static styles: import("lit").CSSResult[];
    private label;
    private fmt;
    protected willUpdate(changed: PropertyValues): void;
    private valueAt;
    private cellLabel;
    private layout;
    private showTip;
    private enter;
    private hot;
    private layoutCache;
    private onFocus;
    private onBlur;
    private onLeave;
    private onKey;
    private tableModel;
    private summaryText;
    private renderPlot;
    render(): TemplateResult;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-heatmap": BkChartHeatmap;
    }
}
//# sourceMappingURL=bk-chart-heatmap.d.ts.map