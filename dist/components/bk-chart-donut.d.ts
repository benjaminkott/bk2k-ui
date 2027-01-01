import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-chart-legend.js";
import "#bk/i18n/parts/en/components/bk-chart-donut.js";
import "#bk/i18n/parts/de/components/bk-chart-donut.js";
export type ChartDonutTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
export interface ChartDonutPart {
    label: string;
    value: number;
    /** A second, quieter line under the label in the legend ("12 tasks"). */
    caption?: string;
    /** Any CSS colour instead of the categorical slot. It has priority over `slot` and `tone`. */
    color?: string;
    /** Categorical slot 1–8 (default: position). It has priority over `tone`. */
    slot?: number;
    /** The colour by meaning (a part that is done: `success`): the solid colour of the tone. */
    tone?: ChartDonutTone;
}
/**
 * One whole that has a few parts, as a ring: a donut. Use it for two to five parts where the whole matters as much as
 * the parts (the share of a budget, the status of the tasks), or as a progress ring.
 *
 * ```html
 * <bk-chart-donut heading="Traffic by channel" show-total
 *   .data=${[{ label: "Search", value: 4820 }, { label: "Direct", value: 2310 }, { label: "Social", value: 1240 }]}></bk-chart-donut>
 * ```
 *
 * The ring starts at the top and runs clockwise in every writing direction. A 2px surface gap separates the parts, and
 * a part at zero draws nothing. The ring prints no numbers: the legend beside it lists each part with its share (or its
 * amount, `show="amount"`). Hover and keyboard focus (one tab stop, arrow keys) show the name, the amount and the share
 * of a part. The data table is always there for screen readers, and "Show as table" shows it.
 *
 * To compare the parts with each other, use ranked bars (`<bk-chart-bar orientation="horizontal">` or
 * `<bk-chart-bar-list>`): a length is easier to compare than an angle. For more than five parts, combine the small ones
 * into one part "Other" in the data. For a whole in a row of a list or a table, use `<bk-chart-stacked-bar variant="thin">`.
 *
 * The default slot is the centre of the ring: a figure, a short label or an icon. `show-total` puts the sum of the parts
 * and the word "Total" there when the slot is empty.
 *
 * `variant="thin"` is a thin ring with round ends: a progress ring. Give it one part and `max`, and put the share into
 * the slot. `variant="pie"` is a full disc without a centre (the slot shows nothing there).
 *
 * `max` sets the whole when the parts do not fill it (a quota, a goal). The rest of the ring stays on the track
 * (`--bk-track`), and the shares refer to `max`. `rest-label` names the rest: it shows in the legend, the tooltip, the
 * keys and the table like a part. A part can have a `tone` (the colour of its meaning) and a `caption` (a second line in
 * the legend). The colour of a part comes from `color` first, then `slot`, then `tone`, then its position.
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-donut
 * @slot - The centre of the ring (not in `variant="pie"`): a figure, a short label or an icon.
 * @csspart figure - The figure.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The square box of the ring.
 * @csspart centre - The box in the hole of the ring that contains the slot.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @csspart summary - The visible summary line (`show-summary`).
 * @cssprop --bk-chart-donut-size - Largest diameter of the ring (default 200px). A narrow container makes it smaller.
 * @cssprop --bk-chart-donut-width - Thickness of the ring (default --bk-chart-segment-tall).
 * @cssprop --bk-chart-donut-thin-width - Thickness of the thin ring (default --bk-chart-segment-thin).
 * @cssprop --bk-chart-donut-gap - Space between the ring and the legend (default --bk-space-5).
 * @cssprop --bk-chart-donut-value-size - Size of the text in the centre (default --bk-type-h3).
 * @cssprop --bk-chart-donut-label-color - Colour of the word "Total" under the sum (default --bk-text-muted).
 * @cssprop --bk-chart-surface-gap - Gap between parts (default 2px).
 * @cssprop --bk-chart-1 - Categorical colours --bk-chart-1 … --bk-chart-8, in part order.
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @cssprop --bk-chart-gap - Space between the heading and the plot (default --bk-space-3).
 * @cssprop --bk-chart-heading-size - Heading size (default --bk-type-lead, the size of a card heading).
 * @cssprop --bk-chart-heading-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-chart-heading-color - Heading colour (default --bk-text).
 * @cssprop --bk-chart-description-color - Description colour (default --bk-text-muted).
 * @cssprop --bk-chart-toggle-color - Colour of the "Show as table" button (default --bk-link).
 * @cssprop --bk-chart-tooltip-bg - Tooltip background (default --bk-layer-overlay-bg).
 * @cssprop --bk-chart-tooltip-border - Tooltip border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-chart-tooltip-shadow - Tooltip shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-chart-tooltip-max-width - Maximum tooltip width (default --bk-popup-width-md).
 * @keyboard →, ↓ - Move to the next part (clockwise).
 * @keyboard ←, ↑ - Move to the previous part.
 * @keyboard Home, End - Move to the first or last part.
 * @keyboard Escape - Hide the tooltip.
 * @a11y A `figure` that its heading names, described by the summary. The parts are one tab stop of `img` marks in a group; the name of each mark gives the label, the amount and the share. The legend is a list, and a visually hidden table contains the data.
 */
export declare class BkChartDonut extends BkElement {
    static properties: {
        data: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        show: {
            reflect: boolean;
            useDefault: boolean;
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
        max: {
            type: NumberConstructor;
        };
        restLabel: {
            attribute: string;
        };
        showTotal: {
            attribute: string;
            type: BooleanConstructor;
            reflect: boolean;
        };
        summary: {};
        showSummary: {
            attribute: string;
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The parts, clockwise from the top. */
    data: ChartDonutPart[];
    /** `default` (a ring), `thin` (a thin ring with round ends: a progress ring) or `pie` (a full disc). */
    variant: "default" | "thin" | "pie";
    /** What the legend prints after each name: `share` (default, "46 %") or `amount` ("413"). */
    show: "share" | "amount";
    /** Visible title. It names the figure. */
    heading: string | undefined;
    /** Makes the heading a heading of this level (1–6). */
    level: number | undefined;
    /** One line under the heading. */
    description: string | undefined;
    /** Shows the data table instead of the ring. */
    table: boolean;
    /** Ring only: no heading row, no toggle, no legend (the screen-reader table stays). */
    bare: boolean;
    /** Intl.NumberFormat options for amounts. */
    valueFormat: Intl.NumberFormatOptions | undefined;
    /** The whole that the ring represents (default: the sum of the parts). The rest stays on the track. */
    max: number | undefined;
    /** The name of the rest up to `max`. The rest then shows like a part. */
    restLabel: string | undefined;
    /** Shows the sum of the parts in the centre when the slot is empty. */
    showTotal: boolean;
    /** Replaces the generated one-line summary (the description of the figure). */
    summary: string | undefined;
    /** Shows the summary under the chart. */
    showSummary: boolean;
    private i18n;
    private chart;
    private hot;
    private active;
    constructor();
    static styles: import("lit").CSSResult[];
    private get parts();
    private fmt;
    private get sum();
    /** The whole that the shares refer to: `max` when it is larger than the parts, else their sum. */
    private get total();
    private share;
    private partLabel;
    protected willUpdate(changed: PropertyValues): void;
    /** The parts with a value above zero and the rest up to `max` (`rest: true`), clockwise from the top. */
    private segments;
    /** The segments that the keys and the pointer reach: the parts, and the rest when it has a name. */
    private reachable;
    /** The radii of the ring in px: the centre `c`, the outer radius `R` and the thickness `t` (`R` for a pie). */
    private geometry;
    /** The drawn shape of a segment, `grow` px wider on every side (the focus ring). */
    private shape;
    private tooltip;
    private onKey;
    private renderCentre;
    private renderPlot;
    /** The parts and, with `rest-label`, the rest: the rows of the table and the entries of the legend. */
    private namedParts;
    private tableModel;
    private summaryText;
    render(): import("lit-html").TemplateResult;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-donut": BkChartDonut;
    }
}
//# sourceMappingURL=bk-chart-donut.d.ts.map