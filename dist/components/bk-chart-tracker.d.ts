import { type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-chart-legend.js";
import "#bk/i18n/parts/en/components/bk-chart-tracker.js";
import "#bk/i18n/parts/de/components/bk-chart-tracker.js";
export type ChartTrackerStatus = "success" | "warning" | "danger" | "neutral";
export interface ChartTrackerItem {
    /** The name of the entry: a day, a run ("Oct 14", "Run 212"). */
    label: string;
    status: ChartTrackerStatus;
    /** Additional text for the tooltip and the table ("Outage, 12 min"). */
    detail?: string;
}
/**
 * A row of states over time: uptime of 90 days, the last 30 job runs, a daily check-in history.
 * There is one cell per entry, oldest first (the row runs the other way in right-to-left text). The chart shows the status
 * by colour, by height (a warning is lower, a failure is lowest) and by the name in the
 * tooltip, the cell name ("Oct 14, Failure") and the legend. In forced colours, it uses outline and
 * texture. The cells share the width, so a longer history has thinner cells.
 *
 * There is one tab stop. Left and Right move between cells (Home and End move to the ends). A tooltip shows on
 * focus and hover, and Esc closes it. A data table is always there for screen readers. "Show as
 * table" shows it. The generated summary names the share of successful entries.
 *
 * ```html
 * <bk-chart-tracker heading="Uptime" start-label="90 days ago" end-label="Today"
 *   .data=${[{ label: "Oct 1", status: "success" }, { label: "Oct 2", status: "danger", detail: "Outage, 12 min" }]}></bk-chart-tracker>
 * ```
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-tracker
 * @csspart figure - The figure around the heading, the legend and the plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The row of cells.
 * @csspart cell - One entry.
 * @csspart edges - The start and end labels.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-tracker-height - Height of a cell (default --bk-space-8).
 * @cssprop --bk-chart-tracker-success - Colour of a success (default --bk-success-solid).
 * @cssprop --bk-chart-tracker-warning - Colour of a warning (default --bk-warning-solid).
 * @cssprop --bk-chart-tracker-danger - Colour of a failure (default --bk-danger-solid).
 * @cssprop --bk-chart-tracker-neutral - Colour of an entry without data (default --bk-chart-other).
 * @cssprop --bk-chart-surface-gap - Gap between cells (default 2px).
 * @cssprop --bk-chart-label - Start and end labels (default --bk-text-muted).
 * @cssprop --bk-chart-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-chart-gap - Space between the heading, the legend and the plot (default --bk-space-3).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @keyboard ←, → - Move to the previous or next block; the arrow keys follow the writing direction.
 * @keyboard Home, End - Move to the first or last block.
 * @keyboard Escape - Hide the tooltip.
 */
export declare class BkChartTracker extends BkElement {
    static properties: {
        data: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        startLabel: {
            attribute: string;
        };
        endLabel: {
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
    };
    /** Entries, oldest first. */
    data: ChartTrackerItem[];
    /** Text under the first cell ("90 days ago"). */
    startLabel: string | undefined;
    /** Text under the last cell ("Today"). */
    endLabel: string | undefined;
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
    /** Shows the data table instead of the row. */
    table: boolean;
    /** Row only: no heading row and no table toggle. */
    bare: boolean;
    private i18n;
    private chart;
    private active;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    private status;
    private cellLabel;
    private show;
    private ring;
    private onFocus;
    private onKey;
    private tableModel;
    private summaryText;
    private renderPlot;
    render(): TemplateResult;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-tracker": BkChartTracker;
    }
}
//# sourceMappingURL=bk-chart-tracker.d.ts.map