import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-chart-mark.js";
import "#bk/i18n/parts/en/components/bk-chart-bridge.js";
import "#bk/i18n/parts/de/components/bk-chart-bridge.js";
/** One column of a bridge: a step that adds `value` to the running sum, or a total that shows the sum. */
export interface ChartBridgeStep {
    label: string;
    /** The change of a step (positive or negative). A total ignores it. */
    value?: number;
    /** `total` shows the running sum instead of a step: a subtotal or the end. */
    kind?: "step" | "total";
    /** Any CSS colour instead of the categorical slot of the step. */
    color?: string;
    /** Categorical slot 1–8 (default: the position among the steps). */
    slot?: number;
}
/**
 * A bridge chart (in finance often called a waterfall). It goes from a start value over steps up and down to an end value. Each
 * step floats from the sum before it to the sum after it. A dashed line joins the columns, and a total shows the sum.
 * For example: old salary, plus value retention, plus a real raise, gives the new salary.
 *
 * ```html
 * <bk-chart-bridge heading="New salary" end-label="New salary">
 *   <bk-chart-mark value="4380" label="Purchasing power of then"></bk-chart-mark>
 * </bk-chart-bridge>
 * <script>chart.data = [{ label: "Old salary", value: 4200 }, { label: "Value retention", value: 180 }, { label: "Raise", value: 120 }];</script>
 * ```
 *
 * - **The values are changes.** The first value starts from zero, so it is the start: a total. `kind: "total"` shows the
 *   sum so far (a subtotal). `end-label` adds the end total.
 * - **Colours have a meaning.** Each step has its own colour of the chart palette (`color` or `slot` sets it), so a
 *   step has the same colour as the same thing in the rest of the app. The totals are neutral. `variant="change"` colours by
 *   direction instead: a step up in success, a step down in danger.
 * - **Each column shows its name.** Its name and its value are above it: a step with its sign ("+180"), a total as it
 *   is, the end total in bold and larger.
 * - **A scale above zero.** `min` starts the scale at a value, so small steps on a large start have more space. The totals then
 *   are level lines, not columns from a cut baseline (such a column would show the start as a fraction of the end). A
 *   break mark at the baseline shows the start of the scale.
 * - **Reference lines** are `<bk-chart-mark>` children, as in the other charts: a target, the purchasing power of then.
 *
 * Hover and keyboard focus (one tab stop, arrow keys) show the change and the sum. The data table is always there for
 * screen readers. This is content without a surface. Put it in a `<bk-card>` or a `<bk-surface>`.
 *
 * i18n keys: `chartData`, `chartChange`, `chartTotal`, `chartCategory`, `chartSummaryBridge`, `chartNoData`.
 *
 * @tag bk-chart-bridge
 * @slot - `bk-chart-mark` elements (reference lines and bands). They draw nothing in the light DOM.
 * @csspart figure - The figure.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart plot - The plot.
 * @csspart toggle - The "Show as table" button.
 * @csspart table - The visible table.
 * @csspart summary - The visible summary (`show-summary`).
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-height - Plot height, including the labels (default 240px).
 * @cssprop --bk-chart-bridge-total - Colour of a total (default --bk-text-muted: neutral).
 * @cssprop --bk-chart-bridge-up - Colour of a step up with `variant="change"` (default --bk-success-solid).
 * @cssprop --bk-chart-bridge-down - Colour of a step down with `variant="change"` (default --bk-danger-solid).
 * @cssprop --bk-chart-bridge-connector - Colour of the line between the columns and of the break mark (default --bk-chart-axis).
 * @cssprop --bk-chart-band-opacity - Opacity of a shaded `bk-chart-mark` band (default 0.12).
 * @cssprop --bk-chart-gap - Space between the heading and the plot (default --bk-space-3).
 * @keyboard ←, → - Move to the column before or after.
 * @keyboard Home, End - Move to the first or the last column.
 * @keyboard Escape - Hide the tooltip.
 * @a11y A `figure` that its heading names and its summary describes. The plot is one tab stop. Each column is an `img` with the name "label: change, sum". A table with the category, the change and the sum is always there for screen readers.
 */
export declare class BkChartBridge extends BkElement {
    static properties: {
        data: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        heading: {};
        level: {
            type: NumberConstructor;
        };
        description: {};
        endLabel: {
            attribute: string;
        };
        min: {
            type: NumberConstructor;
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
        summary: {};
        showSummary: {
            attribute: string;
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The columns, in order: steps (changes) and totals. */
    data: ChartBridgeStep[];
    /** `default`: each step in its own colour, the totals neutral. `change`: steps up in success, steps down in danger. */
    variant: "default" | "change";
    /** Plain-text heading. */
    heading: string | undefined;
    /** Heading level (default: no heading role, a figure caption). */
    level: number | undefined;
    /** A line under the heading. */
    description: string | undefined;
    /** Adds a total at the end with this name. It shows the end value. */
    endLabel: string | undefined;
    /** The value where the scale starts (default 0). The totals then are level lines, and a break mark shows the start. */
    min: number | undefined;
    /** Shows the data as a table instead of the plot. */
    table: boolean;
    /** No heading row, no toggle. */
    bare: boolean;
    /** `Intl.NumberFormat` options for the values (a currency, a unit). */
    valueFormat: Intl.NumberFormatOptions | undefined;
    /** Replaces the generated one-line summary (the description of the figure). */
    summary: string | undefined;
    /** Shows the summary under the chart. */
    showSummary: boolean;
    private i18n;
    private chart;
    private hot;
    private active;
    private ring;
    constructor();
    static styles: import("lit").CSSResult[];
    private fmt;
    /** The columns with their sums: a step goes from the sum before it to the sum after it, a total from zero. */
    private columns;
    protected willUpdate(changed: PropertyValues): void;
    private name;
    private tooltip;
    private onKey;
    /** The name of a column in at most two lines of the width of its band. A longer name ends with an ellipsis. */
    private nameLines;
    private renderPlot;
    private tableModel;
    private summaryText;
    render(): import("lit-html").TemplateResult;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-bridge": BkChartBridge;
    }
}
//# sourceMappingURL=bk-chart-bridge.d.ts.map