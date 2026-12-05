import { LitElement, type PropertyValues, type TemplateResult } from "lit";
import { type ChartRow, type ChartSeries } from "../charts/frame.js";
import "./bk-chart-legend.js";
import "../icons/set/compare.js";
import "../icons/set/grid.js";
export type ChartLineXType = "time" | "category" | "linear";
/** The detail of the `select` event of a `selectable` chart. `from` and `to` are the x values of the first and last point of the range (null after a reset). */
export interface ChartSelectDetail {
    from: unknown;
    to: unknown;
    /** Positions of the two points in `data`. */
    fromIndex: number;
    toIndex: number;
}
/** The detail of the `change` event of a `toggleable` chart: the keys of the visible series, in series order. */
export interface ChartSeriesChangeDetail {
    visible: string[];
}
/** The detail of the `mark` event: the user pointed at, focused, left or selected an event mark. */
export interface ChartMarkDetail {
    /** `enter`: the pointer or the focus came to the mark. `leave`: it went away. `select`: a click, Enter or Space. */
    kind: "enter" | "leave" | "select";
    /** The `bk-chart-mark` element. */
    mark: Element;
    /** The `id` of the mark element ("" without one). */
    id: string;
    /** The `value` of the mark: its position on the x axis. */
    value: unknown;
    /** The full `label` of the mark (its `short` text without a label). */
    label: string;
}
/**
 * Lines for trends over time (or over ordered categories): one or more series on one value axis,
 * with an optional soft area wash (`variant="area"`).
 *
 * ```html
 * <bk-chart-line heading="Requests" x="date" variant="area"
 *   .data=${[{ date: "2026-10-01", req: 1200 }, …]} .series=${[{ key: "req", label: "Requests" }]}></bk-chart-line>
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
 * Reference marks are `<bk-chart-mark>` children: a target line, a shaded band, a labelled event.
 * `compare` takes the rows of a previous period and draws them as a dashed line behind the current
 * one (matched by position); the tooltip and the table list both values and the change. With
 * `selectable` a drag over the plot, two clicks, or Shift + arrow keys then Enter select a range:
 * the chart zooms to it unless the app cancels the cancelable `select` event (then the app uses the
 * range, for example to filter a table). A "Reset zoom" button and `reset()` bring the full range back.
 * Every chart describes its data in one line (start, end, trend, peak, marks, comparison): the
 * description of the figure for screen readers; `show-summary` shows it, `summary` replaces it.
 *
 * `y-direction="down"` turns the value axis over for a rank: position 1 at the top, larger numbers lower.
 * Whole numbers get whole ticks, and the axis starts at the best value (or at `min`, for example `min="1"`).
 * The summary and the tooltip read a smaller value as better ("2 better").
 *
 * With `toggleable` the legend entries are toggle buttons: the user shows and hides the series, and the
 * value axis fits the visible series. A series with `hidden: true` starts hidden. At least one series stays
 * visible. The chart fires `change` with the visible keys and keeps them with `persist-key`. The data table
 * always lists every series.
 *
 * An event mark (`<bk-chart-mark axis="category" value="…">`) is a button with the label and the position as
 * its name. The marks have one tab stop of their own; the arrow keys move between them. The chart fires `mark`
 * when the pointer or the focus comes to a mark or leaves it, and when the user selects it. The app uses it,
 * for example, to highlight the row of the mark in its own table, and sets `active` on the mark in return.
 *
 * Content, no surface: put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-line
 * @slot - `bk-chart-mark` elements (reference lines, bands, events). They draw nothing in the light DOM.
 * @fires {CustomEvent<ChartSeriesChangeDetail>} change - The user showed or hid a series of a `toggleable` chart. Detail `{ visible }`: the keys of the visible series.
 * @fires {CustomEvent<ChartMarkDetail>} mark - The pointer or the focus came to an event mark or left it, or the user selected it (click, Enter, Space). Detail `{ kind, mark, id, value, label }`; `kind` is `enter`, `leave` or `select`. Cancelable when `kind` is `select`.
 * @fires {CustomEvent<ChartSelectDetail>} select - The range of a `selectable` chart. Detail `{ from, to, fromIndex, toIndex }`; cancelable (cancel to keep the zoom and use the range yourself). After a reset: `from` and `to` are null.
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart figure - The figure around heading, legend and plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart table - The visible data table.
 * @csspart reset - The "Reset zoom" button of a zoomed `selectable` chart.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-height - Plot height, axis labels included (default 240px).
 * @cssprop --bk-chart-line-width - Line width (default 2px).
 * @cssprop --bk-chart-marker-size - Hover marker diameter (default 8px).
 * @cssprop --bk-chart-ring - Surface ring around markers (default 2px).
 * @cssprop --bk-chart-surface - Colour of the marker ring: the surface the chart sits on (default --bk-ground, the background of its card or panel).
 * @cssprop --bk-chart-area-opacity - Area wash opacity (default 0.1).
 * @cssprop --bk-chart-band-opacity - Opacity of a shaded `bk-chart-mark` band and of the selection (default 0.12).
 * @cssprop --bk-chart-compare-opacity - Opacity of the dashed comparison line (default 0.6).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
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
 * @keyboard →, ↑ - Move to the next point.
 * @keyboard ←, ↓ - Move to the previous point.
 * @keyboard PageUp, PageDown - Move forward or back by a tenth of the points.
 * @keyboard Home, End - Move to the first or last point.
 * @keyboard Shift + ←, Shift + → - With `selectable`: extend the range.
 * @keyboard Enter - With `selectable`: select the range.
 * @keyboard Escape - Cancel the range and hide the tooltip.
 * @keyboard Tab - With `toggleable`: move to the next legend entry. With event marks: move from the points to the marks.
 * @keyboard →, ←, Home, End - On an event mark: move to the next, previous, first or last mark.
 * @keyboard Enter, Space - On an event mark: select it (the `mark` event).
 * @keyboard Enter, Space - With `toggleable`: on a legend entry, show or hide its series.
 * @a11y A figure named by the heading, described by the summary. One tab stop in the plot; each point is an image with the values of the visible series. With `toggleable` each legend entry is a button with `aria-pressed`. Each event mark is a button named by its label and its position, with one tab stop for all marks.
 */
export declare class BkChartLine extends LitElement {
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
        variant: {
            reflect: boolean;
            useDefault: boolean;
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
            useDefault: boolean;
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
        valueFormat: {
            attribute: string;
            type: ObjectConstructor;
        };
        yDirection: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        min: {
            type: NumberConstructor;
        };
        toggleable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        persistKey: {
            attribute: string;
        };
    };
    /** Rows, one per x position. */
    data: ChartRow[];
    /** The series to draw, in fixed colour order (default: every numeric field except `x`). */
    series: ChartSeries[];
    /** Field of a row holding the x value (default `date`). */
    x: string;
    /** `time` (Dates, epoch ms, ISO strings), `category` (evenly spaced labels) or `linear` numbers. Default: detected. */
    xType: ChartLineXType | undefined;
    /** Column header of the x values in the data table (default "Category"). */
    xLabel: string | undefined;
    /** Intl.DateTimeFormat options for dates in tooltip and table (default: medium date, with time below a day). */
    xFormat: Intl.DateTimeFormatOptions | undefined;
    /** `line` (default) or `area`: a soft wash under each line (best for a single series). `bk-chart-area` uses `stacked` and `percent`. */
    variant: "line" | "area" | "stacked" | "percent";
    /** Starts the value axis at zero (always on for the area variants). */
    zero: boolean;
    /** Prints the last value at each line end. */
    labels: boolean;
    /** `auto` (default): the name of each series at its line end, for two to four series. `none`: only the legend names them. */
    seriesLabels: "auto" | "none";
    /** Rows of the previous period, one per point of `data` (matched by position, in x order). Same series keys. */
    compare: ChartRow[] | undefined;
    /** Name of the compared period in legend, tooltip and table (default "Previous period"). */
    compareLabel: string | undefined;
    /** Lets the user select a range (drag, two clicks, Shift + arrows) and zooms to it. */
    selectable: boolean;
    /** Replaces the generated one-line summary (the description of the figure). */
    summary: string | undefined;
    /** Shows the summary under the chart. */
    showSummary: boolean;
    /** The zoomed range as positions in x order, null for the full range. */
    range: [number, number] | null;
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
    /** `up` (default): larger values are higher. `down`: the value axis runs down, the smallest value is at the top and is the best (a rank). Lines only. */
    yDirection: "up" | "down";
    /** The start of the value axis, for example `1` for ranks. Default: a round value below the data (zero with `zero`); with `y-direction="down"` and whole numbers, the smallest value. */
    min: number | undefined;
    /** Makes the legend entries toggle buttons: the user shows and hides the series. At least one series stays visible. */
    toggleable: boolean;
    /** With `toggleable`: remembers the visible series in the app state (entry `chart-series:<persist-key>`, see `<bk-app-state>`). */
    persistKey: string | undefined;
    private i18n;
    private chart;
    private hot;
    private active;
    private ring;
    private order;
    /** The points in view: `order`, cut to the zoomed range. */
    private view;
    private viewStart;
    private cmpOrder;
    private sub;
    private brush;
    /** The event marks of the last render, in x order. */
    private markPoints;
    /** The mark element under the pointer or in focus. */
    private hotMark;
    /** The position of the mark with the tab stop. */
    private markFocus;
    /** The layout of the last render, for pointer and focus handlers. */
    private layoutCache;
    /** The default of `variant`. A subclass overrides it: Lit keeps the first value as the default and does not reflect it. */
    protected get defaultVariant(): BkChartLine["variant"];
    constructor();
    /** The keys that the user chose to show; null: the series without `hidden`. */
    private shown;
    private stored;
    /** True when the value axis runs down (lines only, not stacked). */
    protected get down(): boolean;
    /** The keys of the visible series, in series order. Without `toggleable`: every series. */
    get visibleKeys(): string[];
    private onLegend;
    /** How the chart stacks its series: lines do not. */
    /** True when each line gets an area wash. */
    protected get filled(): boolean;
    protected get stackMode(): "none" | "stacked" | "percent";
    /** Back to the full range (after a zoom). Fires `select` with a null range. */
    reset(): void;
    private applyRange;
    static styles: import("lit").CSSResult[];
    /** The series in effect (given, or inferred from the first row). */
    get effectiveSeries(): ChartSeries[];
    /** The x type in effect. */
    get effectiveXType(): ChartLineXType;
    private xValue;
    /** Data step below a day: show times. */
    private computeSubDay;
    private xText;
    private fmt;
    protected willUpdate(changed: PropertyValues): void;
    /** The compared value of series `j` at point `p` of the view. */
    private compareAt;
    private layout;
    private summaryText;
    private pointLabel;
    private tooltipAt;
    /** The point index nearest to a pointer event. */
    private indexAt;
    private onMove;
    private onDown;
    private onUp;
    private onLeave;
    private onFocus;
    private onBlur;
    private onKey;
    private markAt;
    private fireMark;
    private markEnter;
    /** The pointer or the focus left mark `i`. The mark stays hot while it still has the other one. */
    private markLeave;
    private onMarkKey;
    /** The hit areas of the event marks: at least `--bk-chart-hit-min` around the label, one tab stop for all. */
    private renderMarkHits;
    private tableModel;
    private renderPlot;
    private selectionStatus;
    render(): TemplateResult;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-line": BkChartLine;
    }
}
//# sourceMappingURL=bk-chart-line.d.ts.map