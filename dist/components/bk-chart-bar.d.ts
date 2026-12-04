import { LitElement, type PropertyValues, type TemplateResult } from "lit";
import { type ChartRow, type ChartSeries } from "../charts/frame.js";
import "./bk-chart-legend.js";
export type { ChartRow, ChartSeries } from "../charts/frame.js";
/** The detail of the `select` event of a `selectable` chart: the first and last category of the range (null after a reset). */
export interface ChartBarSelectDetail {
    from: unknown;
    to: unknown;
    fromIndex: number;
    toIndex: number;
}
/**
 * Bars for comparing magnitudes across categories: one or more series, grouped side by side,
 * stacked, or stacked to 100 % (`mode`), as columns or horizontal bars (`orientation`).
 *
 * ```html
 * <bk-chart-bar heading="Views per day" x="day"
 *   .data=${[{ day: "Mon", views: 980 }, { day: "Tue", views: 1240 }]}
 *   .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>
 * ```
 *
 * Follows the dataviz method: thin bars (capped at --bk-chart-bar-max) with a rounded data end and
 * a square baseline, a 2px surface gap between touching bars and stacked segments, one value axis
 * with round ticks (compact from 10,000), recessive hairline grid, categorical colours in fixed
 * order (a series keeps its colour: pin it with `slot` when filtering), a legend for two or more
 * series, a tooltip per bar on hover and keyboard focus (one tab stop, arrow keys move between
 * bars), and a data table: visually hidden by default, shown with "Show as table".
 *
 * Reference marks are `<bk-chart-mark>` children (a target line, a shaded band, a highlighted
 * category). `compare` takes the rows of a previous period: grouped bars get a narrow outlined
 * ghost bar beside each bar, and tooltip and table list both values and the change. With
 * `selectable` a drag over the plot, two clicks, or Shift + arrow keys then Enter select a range
 * of categories: the chart zooms to it unless the app cancels the cancelable `select` event. Every
 * chart describes its data in one line for screen readers (`show-summary` shows it, `summary` replaces it).
 *
 * Content, no surface: put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-bar
 * @slot - `bk-chart-mark` elements (reference lines, bands). They draw nothing in the light DOM.
 * @fires {CustomEvent<ChartBarSelectDetail>} select - The range of a `selectable` chart. Detail `{ from, to, fromIndex, toIndex }`; cancelable. After a reset: `from` and `to` are null.
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart reset - The "Reset zoom" button of a zoomed `selectable` chart.
 * @csspart figure - The figure around heading, legend and plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-height - Plot height of columns, axis labels included (default 240px). Horizontal bars size to their rows.
 * @cssprop --bk-chart-bar-max - Bar thickness cap (default 24px).
 * @cssprop --bk-chart-bar-radius - Radius of the data end (default 4px).
 * @cssprop --bk-chart-surface-gap - Gap between touching bars and segments (default 2px).
 * @cssprop --bk-chart-band-opacity - Opacity of a shaded `bk-chart-mark` band, the selection and the fill of a ghost bar (default 0.12).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @cssprop --bk-chart-single - Colour of a single series (default --bk-accent-solid).
 * @cssprop --bk-chart-1 - Categorical colours --bk-chart-1 … --bk-chart-8, in series order (two or more series).
 * @cssprop --bk-chart-grid - Gridlines (default --bk-line; none in `variant="minimal"`).
 * @cssprop --bk-chart-axis - Baseline (default --bk-line-mid).
 * @cssprop --bk-chart-label - Tick and category labels (default --bk-text-muted).
 * @cssprop --bk-chart-value - Value labels (default --bk-text).
 * @cssprop --bk-chart-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-chart-gap - Space between heading, legend and plot (default --bk-space-3).
 * @cssprop --bk-chart-heading-size - Heading size (default --bk-type-lead, the size of a card heading).
 * @cssprop --bk-chart-heading-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-chart-heading-color - Heading colour (default --bk-text).
 * @cssprop --bk-chart-description-color - Description colour (default --bk-text-muted).
 * @cssprop --bk-chart-toggle-color - Colour of the "Show as table" button (default --bk-link).
 * @cssprop --bk-chart-tooltip-bg - Tooltip background (default --bk-layer-overlay-bg).
 * @cssprop --bk-chart-tooltip-border - Tooltip border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-chart-tooltip-shadow - Tooltip shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-chart-tooltip-max-width - Tooltip width cap (default --bk-popup-width-md).
 * @keyboard ←, → - Move to the previous or next category (↑ and ↓ in a horizontal chart).
 * @keyboard ↑, ↓ - Move between the series of a category (← and → in a horizontal chart).
 * @keyboard Home, End - Move to the first or last category.
 * @keyboard Shift + ←, Shift + → - With `selectable`: extend the range.
 * @keyboard Enter - With `selectable`: select the range.
 * @keyboard Escape - Cancel the range and hide the tooltip.
 */
export declare class BkChartBar extends LitElement {
    static properties: {
        data: {
            attribute: boolean;
        };
        series: {
            attribute: boolean;
        };
        x: {};
        xLabel: {
            attribute: string;
        };
        orientation: {
            reflect: boolean;
        };
        mode: {
            reflect: boolean;
        };
        labels: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        seriesLabels: {
            attribute: string;
            reflect: boolean;
        };
        contiguous: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        compare: {
            attribute: boolean;
        };
        compareLabel: {
            attribute: string;
        };
        selectable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        summary: {};
        showSummary: {
            attribute: string;
            type: BooleanConstructor;
            reflect: boolean;
        };
        range: {
            state: boolean;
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
        variant: {
            reflect: boolean;
        };
        valueFormat: {
            attribute: string;
            type: ObjectConstructor;
        };
    };
    /** Rows, one per category. */
    data: ChartRow[];
    /** The series to draw, in fixed colour order (default: every numeric field except `x`). */
    series: ChartSeries[];
    /** Field of a row holding the category (default `label`). */
    x: string;
    /** Column header of the categories in the data table (default "Category"). */
    xLabel: string | undefined;
    /** `vertical` columns (default) or `horizontal` bars (long or many category names). */
    orientation: "vertical" | "horizontal";
    /** `grouped` side by side (default), `stacked`, or `percent` (stacked to 100 %). */
    mode: "grouped" | "stacked" | "percent";
    /** Prints values at the bar ends (stack totals when stacked); a value that doesn't fit stays in tooltip and table. */
    labels: boolean;
    /**
     * `auto` (default): stacked columns of two to four series name each series beside the last column.
     * `none`: only the legend names them, and the columns get the room of the labels.
     */
    seriesLabels: "auto" | "none";
    /** Bars fill their band up to the surface gap (histograms, continuous bins). */
    contiguous: boolean;
    /** Rows of the previous period, one per row of `data` (matched by position). Grouped mode only. Same series keys. */
    compare: ChartRow[] | undefined;
    /** Name of the compared period in legend, tooltip and table (default "Previous period"). */
    compareLabel: string | undefined;
    /** Lets the user select a range of categories (drag, two clicks, Shift + arrows) and zooms to it. */
    selectable: boolean;
    /** Replaces the generated one-line summary (the description of the figure). */
    summary: string | undefined;
    /** Shows the summary under the chart. */
    showSummary: boolean;
    /** The zoomed range of categories, null for all. */
    range: [number, number] | null;
    /** Visible title; names the figure. */
    heading: string | undefined;
    /** Makes the heading a heading of this level (1–6) for the document outline. */
    level: number | undefined;
    /** One line under the heading (what is measured, period, unit). */
    description: string | undefined;
    /** Shows the data table instead of the plot (the "Show as table" toggle). */
    table: boolean;
    /** Plot only: no heading row and no table toggle (legend and screen-reader table stay). */
    bare: boolean;
    /**
     * `default`: value axis with ticks and gridlines. `minimal`: the quiet form for small charts in
     * an app's own style: baseline and category labels only (pair it with `labels`).
     */
    variant: "default" | "minimal";
    /** Intl.NumberFormat options for values (`{"style":"currency","currency":"EUR"}`). */
    valueFormat: Intl.NumberFormatOptions | undefined;
    private i18n;
    private chart;
    private hot;
    private active;
    private ring;
    private viewStart;
    private viewRows;
    private layoutCache;
    private brush;
    constructor();
    /** Back to all categories (after a zoom). Fires `select` with a null range. */
    reset(): void;
    private applyRange;
    static styles: import("lit").CSSResult[];
    /** The series in effect (given, or inferred from the first row). */
    get effectiveSeries(): ChartSeries[];
    private category;
    private fmt;
    protected willUpdate(changed: PropertyValues): void;
    private layout;
    private markLabel;
    private tooltipFor;
    private enter;
    private onFocus;
    private onBlur;
    private onLeave;
    /** The category under a pointer event. */
    private indexAt;
    private onDown;
    private onMove;
    private onUp;
    private onKey;
    private toggleTable;
    private tableModel;
    private renderPlot;
    private summaryText;
    private selectionStatus;
    render(): TemplateResult;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-bar": BkChartBar;
    }
}
//# sourceMappingURL=bk-chart-bar.d.ts.map