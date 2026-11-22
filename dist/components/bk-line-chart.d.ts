import { LitElement, type PropertyValues, type TemplateResult } from "lit";
import { type ChartRow, type ChartSeries } from "../charts/frame.js";
import "./bk-chart-legend.js";
export type LineXType = "time" | "category" | "linear";
/**
 * Lines for trends over time (or over ordered categories): one or more series on one value axis,
 * with an optional soft area wash (`area`) and a reference line (`reference`).
 *
 * ```html
 * <bk-line-chart heading="Requests" x="date" area
 *   .data=${[{ date: "2026-10-01", req: 1200 }, …]} .series=${[{ key: "req", label: "Requests" }]}></bk-line-chart>
 * ```
 *
 * Dataviz method: 2px lines with round joins, categorical colours in fixed order, area at ~10 %,
 * recessive hairline grid, one value axis (never two). Hovering anywhere in the plot snaps a
 * crosshair to the nearest x, shows ≥ 8px markers (with a surface ring) on every series and one
 * tooltip listing every series. The keyboard reaches the same through one tab stop and the arrow
 * keys (Home/End jump to the ends). Two to four series get direct labels at the line ends unless
 * they would collide (then the legend and tooltip carry identity); a legend is always shown for
 * two or more. `series-labels="none"` leaves the names to the legend: the plot gets the room of
 * the labels. A data table is always there for screen readers and "Show as table" shows it.
 *
 * Content, no surface: put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-line-chart
 * @csspart figure - The figure around heading, legend and plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-height - Plot height, axis labels included (default 240px).
 * @cssprop --bk-chart-line-width - Line width (default 2px).
 * @cssprop --bk-chart-marker-size - Hover marker diameter (default 8px).
 * @cssprop --bk-chart-ring - Surface ring around markers (default 2px).
 * @cssprop --bk-chart-surface - Colour of the marker ring: the surface the chart sits on (default --bk-layer-raised-bg).
 * @cssprop --bk-chart-area-opacity - Area wash opacity (default 0.1).
 * @cssprop --bk-chart-single - Colour of a single series (default --bk-accent-solid).
 * @cssprop --bk-chart-1 - Categorical colours --bk-chart-1 … --bk-chart-8, in series order (two or more series).
 * @cssprop --bk-chart-grid - Gridlines (default --bk-line).
 * @cssprop --bk-chart-axis - Baseline and crosshair (default --bk-line-mid).
 * @cssprop --bk-chart-reference - Reference line and its label (default --bk-text-muted).
 * @cssprop --bk-chart-label - Tick labels (default --bk-text-muted).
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
 */
export declare class BkLineChart extends LitElement {
    static properties: {
        data: {
            attribute: boolean;
        };
        series: {
            attribute: boolean;
        };
        x: {};
        xType: {
            attribute: string;
        };
        xLabel: {
            attribute: string;
        };
        xFormat: {
            attribute: string;
            type: ObjectConstructor;
        };
        area: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        zero: {
            type: BooleanConstructor;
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
        reference: {
            type: NumberConstructor;
        };
        referenceLabel: {
            attribute: string;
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
    /** Rows, one per x position. */
    data: ChartRow[];
    /** The series to draw, in fixed colour order (default: every numeric field except `x`). */
    series: ChartSeries[];
    /** Field of a row holding the x value (default `date`). */
    x: string;
    /** `time` (Dates, epoch ms, ISO strings), `category` (evenly spaced labels) or `linear` numbers. Default: detected. */
    xType: LineXType | undefined;
    /** Column header of the x values in the data table (default "Category"). */
    xLabel: string | undefined;
    /** Intl.DateTimeFormat options for dates in tooltip and table (default: medium date, with time below a day). */
    xFormat: Intl.DateTimeFormatOptions | undefined;
    /** Soft area wash under each line (best for a single series). */
    area: boolean;
    /** Starts the value axis at zero (always on with `area`). */
    zero: boolean;
    /** Prints the last value at each line end. */
    labels: boolean;
    /** `auto` (default): the name of each series at its line end, for two to four series. `none`: only the legend names them. */
    seriesLabels: "auto" | "none";
    /** Value of a horizontal reference line (target, limit, average). */
    reference: number | undefined;
    /** Label of the reference line (default "Reference"). */
    referenceLabel: string | undefined;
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
    /** Intl.NumberFormat options for values. */
    valueFormat: Intl.NumberFormatOptions | undefined;
    private i18n;
    private chart;
    private hot;
    private active;
    private ring;
    private order;
    /** The layout of the last render, for pointer and focus handlers. */
    private layoutCache;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The series in effect (given, or inferred from the first row). */
    get effectiveSeries(): ChartSeries[];
    /** The x type in effect. */
    get effectiveXType(): LineXType;
    private xValue;
    /** Data step below a day: show times. */
    private subDay;
    private xText;
    private fmt;
    protected willUpdate(changed: PropertyValues): void;
    private layout;
    private pointLabel;
    private tooltipAt;
    private onMove;
    private onLeave;
    private onFocus;
    private onBlur;
    private onKey;
    private tableModel;
    private renderPlot;
    render(): TemplateResult;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-line-chart": BkLineChart;
    }
}
//# sourceMappingURL=bk-line-chart.d.ts.map