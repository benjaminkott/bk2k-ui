import { type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { type ChartRow } from "../charts/frame.js";
import "#bk/i18n/parts/en/components/bk-chart-calendar.js";
import "#bk/i18n/parts/de/components/bk-chart-calendar.js";
/**
 * One value per day, as the weeks of a year. Columns are weeks, rows are weekdays, and the colour is
 * one of five steps of the sequential ramp (commits per day, check-ins, incidents). One row of
 * `data` is one day (`x` names the date field, `value` the value). The range is `from` to `to`
 * (default: the first to the last day of the data), in whole weeks. The week starts on the day that the
 * language uses (`first-day` sets it: 1 Monday … 7 Sunday). A day without data is empty
 * (outlined), and a day with the value 0 is the lowest step. Narrow containers scroll sideways
 * and do not shrink the cells below 10px.
 *
 * Keyboard: there is one tab stop. Left and Right move one week, Up and Down one day, PageUp and PageDown one
 * month, Home and End move to the first and last day, and Esc closes the tooltip. A data table (days with
 * data) is always there for screen readers. "Show as table" shows it.
 *
 * ```html
 * <bk-chart-calendar heading="Commits" x="day" value="commits" .data=${rows}></bk-chart-calendar>
 * ```
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-calendar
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
 * @cssprop --bk-chart-cell-radius - Corner radius of a day (default --bk-radius-xs).
 * @cssprop --bk-chart-surface-gap - Gap between days (default 2px).
 * @cssprop --bk-chart-grid - Outline of a day without data (default --bk-line).
 * @cssprop --bk-chart-label - Month and weekday labels (default --bk-text-muted).
 * @cssprop --bk-chart-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-chart-gap - Space between the heading, the legend and the plot (default --bk-space-3).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @keyboard ←, → - Move to the same weekday a week before or after. The chart and its arrow keys use one direction in every writing direction.
 * @keyboard ↑, ↓ - Move to the day before or after.
 * @keyboard PageUp, PageDown - Move to the previous or next month.
 * @keyboard Home, End - Move to the first or last day.
 * @keyboard Escape - Hide the tooltip.
 */
export declare class BkChartCalendar extends BkElement {
    static properties: {
        data: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        x: {};
        value: {};
        from: {};
        to: {};
        firstDay: {
            attribute: string;
            type: NumberConstructor;
        };
        min: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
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
    /** Rows, one per day. */
    data: ChartRow[];
    /** Field of a row that contains the date (default `date`): a Date, an ISO date or epoch ms. */
    x: string;
    /** Field of a row that contains the value (default `value`). */
    value: string;
    /** First day shown, an ISO date (default: the first day of the data). */
    from: string | undefined;
    /** Last day shown, an ISO date (default: the last day of the data). */
    to: string | undefined;
    /** First day of the week, 1 (Monday) to 7 (Sunday); default: the day that the language uses. */
    firstDay: number | undefined;
    /** Value of the lowest step (default: the lowest value). */
    min: number | undefined;
    /** Value of the highest step (default: the highest value). */
    max: number | undefined;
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
    private days;
    private weeks;
    private lo;
    private hi;
    private active;
    private ring;
    private hot;
    private layoutCache;
    constructor();
    static styles: import("lit").CSSResult[];
    private fmt;
    private dayText;
    /** The first day of the week, 1 (Monday) … 7 (Sunday). */
    private weekStart;
    protected willUpdate(changed: PropertyValues): void;
    private layout;
    private showTip;
    private enter;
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
        "bk-chart-calendar": BkChartCalendar;
    }
}
//# sourceMappingURL=bk-chart-calendar.d.ts.map