import { type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { type ChartRow } from "../charts/frame.js";
import "./bk-chart-legend.js";
import "#bk/i18n/parts/en/components/bk-chart-scatter.js";
import "#bk/i18n/parts/de/components/bk-chart-scatter.js";
/**
 * Two measures against each other: one dot per row (latency against payload size, outlier
 * search). `x` and `y` name the numeric fields. `size` turns the dots into bubbles (the area changes
 * with the value, up to `--bk-chart-bubble-max`). `group` colours the dots by category (the
 * categorical slots in order of first appearance, with a legend), and `name` sets the title of the tooltip.
 * Dots overlap translucently with a surface ring.
 *
 * Hover selects the nearest dot. Keyboard: there is one tab stop. The arrow keys move to the nearest dot in
 * that direction, Home and End move to the first and last dot by x, and Esc closes the tooltip. A data
 * table with one row per dot is always there for screen readers. "Show as table" shows it.
 *
 * ```html
 * <bk-chart-scatter heading="Latency by payload" x="kb" y="ms" x-label="KB" y-label="ms" .data=${rows}></bk-chart-scatter>
 * ```
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-scatter
 * @csspart figure - The figure around the heading, the legend and the plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-height - Plot height, including the axis labels (default 240px).
 * @cssprop --bk-chart-marker-size - Diameter of a dot without `size` (default 8px).
 * @cssprop --bk-chart-bubble-max - Diameter of the largest bubble (default 40px).
 * @cssprop --bk-chart-ring - Surface ring around dots (default 2px).
 * @cssprop --bk-chart-surface - Colour of the ring: the surface that the chart is on (default --bk-ground, the background of its card or panel).
 * @cssprop --bk-chart-single - Colour without `group` (default --bk-accent-solid).
 * @cssprop --bk-chart-1 - Categorical colours --bk-chart-1 … --bk-chart-8, by group.
 * @cssprop --bk-chart-grid - Gridlines (default --bk-line).
 * @cssprop --bk-chart-axis - Axis lines (default --bk-line-mid).
 * @cssprop --bk-chart-label - Tick and axis labels (default --bk-text-muted).
 * @cssprop --bk-chart-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-chart-gap - Space between the heading, the legend and the plot (default --bk-space-3).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @keyboard ←, →, ↑, ↓ - Move to the nearest point in that direction. The chart and its arrow keys use one direction in every writing direction.
 * @keyboard Home, End - Move to the first or last point along the x axis.
 * @keyboard Escape - Hide the tooltip.
 */
export declare class BkChartScatter extends BkElement {
    static properties: {
        data: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        x: {};
        y: {};
        size: {};
        group: {};
        name: {};
        xLabel: {
            attribute: string;
        };
        yLabel: {
            attribute: string;
        };
        sizeLabel: {
            attribute: string;
        };
        xFormat: {
            attribute: string;
            type: ObjectConstructor;
        };
        yFormat: {
            attribute: string;
            type: ObjectConstructor;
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
    /** Rows, one per dot. */
    data: ChartRow[];
    /** Field of a row that contains the horizontal value (default `x`). */
    x: string;
    /** Field of a row that contains the vertical value (default `y`). */
    y: string;
    /** Field that contains the size. The dots become bubbles (default none). */
    size: string | undefined;
    /** Field that contains the group. The dots use the colour of their group (default none). */
    group: string | undefined;
    /** Field that contains the name of a dot, the title of its tooltip (default none). */
    name: string | undefined;
    /** Name of the horizontal measure (axis title, tooltip, table). */
    xLabel: string | undefined;
    /** Name of the vertical measure. */
    yLabel: string | undefined;
    /** Name of the size (default "Size"). */
    sizeLabel: string | undefined;
    /** Intl.NumberFormat options for x values. */
    xFormat: Intl.NumberFormatOptions | undefined;
    /** Intl.NumberFormat options for y values. */
    yFormat: Intl.NumberFormatOptions | undefined;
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
    private i18n;
    private chart;
    private points;
    private groups;
    private active;
    private hot;
    private ring;
    private layoutCache;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    private fx;
    private fy;
    private colorOf;
    private layout;
    private labelOf;
    private show;
    private onMove;
    private leave;
    private onFocus;
    private onBlur;
    private onKey;
    private tableModel;
    private summaryText;
    private renderPlot;
    render(): TemplateResult;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-scatter": BkChartScatter;
    }
}
//# sourceMappingURL=bk-chart-scatter.d.ts.map