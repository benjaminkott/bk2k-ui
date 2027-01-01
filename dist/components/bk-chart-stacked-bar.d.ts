import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-chart-legend.js";
import "#bk/i18n/parts/en/components/bk-chart-stacked-bar.js";
import "#bk/i18n/parts/de/components/bk-chart-stacked-bar.js";
export type ChartStackedBarTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
export interface ChartStackedBarPart {
    label: string;
    value: number;
    /** A second, quieter line under the label in the legend ("12 tasks", "due in May"). */
    caption?: string;
    /** Any CSS colour instead of the categorical slot. It has priority over `slot` and `tone`. */
    color?: string;
    /** Categorical slot 1–8 (default: position). It has priority over `tone`. */
    slot?: number;
    /** The colour by meaning (a part that is done: `success`): the solid colour of the tone. */
    tone?: ChartStackedBarTone;
    /** `hatched` stripes the part in its colour instead of filling it (a reserve, a buffer). */
    pattern?: "hatched";
}
/**
 * One whole that has parts, readable at a glance: a segmented bar (the dataviz references use it instead of
 * "a donut", which they deprioritise).
 *
 * Use it for six parts or fewer. Combine a tail that nobody needs to read into "Other". To compare the parts with
 * each other, use ranked horizontal bars (`<bk-chart-bar orientation="horizontal">`). To compare
 * several wholes, use a stacked bar chart.
 *
 * ```html
 * <bk-chart-stacked-bar heading="Keyword coverage"
 *   .data=${[{ label: "Fresh", value: 1180 }, { label: "Stale", value: 420 }, { label: "Never crawled", value: 160 }]}></bk-chart-stacked-bar>
 * ```
 *
 * `variant="tall"` (default, 28px): each part is its own block with 4px corners. The block shows its share (or
 * amount, `show="amount"`) inside at the leading edge when it fits. The legend lists the
 * names in block order without numbers. `variant="thin"` (8px, fully rounded ends, no text) is
 * beside the figures that it summarises, in list and table rows. Its legend shows the numbers
 * (share, or amount with `show="amount"`) because the bar prints none. The chart separates parts with the 2px
 * surface gap. A part at zero draws nothing. Hover and keyboard focus (one tab stop, arrow keys)
 * show the name, amount and share of each part, and the data table is always there for screen readers.
 * `bare` removes the heading row and the legend, for rows that share one legend or have their own swatches.
 *
 * `max` sets the whole that the bar represents when the parts do not fill it (a context window, a
 * quota). The rest of the bar stays empty on the track (`--bk-track`), and the shares refer to `max`.
 * `rest-label` names the rest ("Missing to the goal"). The rest then shows in the legend, the tooltip, the keys and the table
 * like a part, and prints its amount or share inside when it fits.
 *
 * `show-total` prints the sum of the parts after the bar, for a bar that is the main result of a card. When the
 * number of a part does not fit inside its block, the number moves to the legend, so every number stays on screen.
 * A part with `pattern: "hatched"` is striped in its colour (a reserve that the app does not use yet).
 * `<bk-swatch variant="hatched">` draws the same in a legend of its own.
 *
 * Each part can have a `tone` and a `caption`: then the bar is a segmented progress bar (done, in progress,
 * blocked). The colour of a part comes from `color` first, then `slot`, then `tone`, then its position.
 * The legend shows the `caption` as a second, quieter line under the label of the part.
 *
 * This is content without a surface. Put it in a `<bk-surface>`, `<bk-card>` or a list row.
 *
 * @tag bk-chart-stacked-bar
 * @csspart figure - The figure.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The bar box.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @csspart total - The sum after the bar (`show-total`).
 * @csspart summary - The visible summary line (`show-summary`).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @cssprop --bk-chart-segment-tall - Height of the tall bar (default 28px).
 * @cssprop --bk-chart-segment-thin - Height of the thin bar (default 8px).
 * @cssprop --bk-chart-bar-radius - Corners of the tall blocks (default 4px).
 * @cssprop --bk-chart-surface-gap - Gap between parts (default 2px).
 * @cssprop --bk-chart-1 - Categorical colours --bk-chart-1 … --bk-chart-8, in part order.
 * @cssprop --bk-chart-on-fill - Label colour inside a block (default: white or near-black, by the lightness of the fill).
 * @cssprop --bk-chart-gap - Space between the heading, the legend and the plot (default --bk-space-3).
 * @cssprop --bk-chart-heading-size - Heading size (default --bk-type-lead, the size of a card heading).
 * @cssprop --bk-chart-heading-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-chart-heading-color - Heading colour (default --bk-text).
 * @cssprop --bk-chart-description-color - Description colour (default --bk-text-muted).
 * @cssprop --bk-chart-toggle-color - Colour of the "Show as table" button (default --bk-link).
 * @cssprop --bk-chart-tooltip-bg - Tooltip background (default --bk-layer-overlay-bg).
 * @cssprop --bk-chart-tooltip-border - Tooltip border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-chart-tooltip-shadow - Tooltip shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-chart-tooltip-max-width - Maximum tooltip width (default --bk-popup-width-md).
 * @keyboard →, ↓ - Move to the next segment.
 * @keyboard ←, ↑ - Move to the previous segment.
 * @keyboard Home, End - Move to the first or last segment.
 * @keyboard Escape - Hide the tooltip.
 */
export declare class BkChartStackedBar extends BkElement {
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
    /** The parts, in block order. */
    data: ChartStackedBarPart[];
    /** `tall` (default, labels inside) or `thin` (no text, beside its figures). */
    variant: "tall" | "thin";
    /** What the tall blocks print: `share` (default, "46 %") or `amount` ("413"). */
    show: "share" | "amount";
    /** Visible title. It names the figure. */
    heading: string | undefined;
    /** Makes the heading a heading of this level (1–6). */
    level: number | undefined;
    /** One line under the heading. */
    description: string | undefined;
    /** Shows the data table instead of the bar. */
    table: boolean;
    /** Bar only: no heading row, no toggle, no legend (the screen-reader table stays). */
    bare: boolean;
    /** Intl.NumberFormat options for amounts. */
    valueFormat: Intl.NumberFormatOptions | undefined;
    /** The whole that the bar represents (default: the sum of the parts). The rest stays empty. */
    max: number | undefined;
    /** Prints the sum of the parts after the bar. */
    showTotal: boolean;
    /** The name of the empty rest up to `max`. The rest then shows like a part. */
    restLabel: string | undefined;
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
    private get parts();
    private fmt;
    private get sum();
    /** The whole that the shares refer to: `max` when it is larger than the parts, else their sum. */
    private get total();
    private partLabel;
    protected willUpdate(changed: PropertyValues): void;
    private segments;
    /** The named rest as one more segment after the parts (only with `rest-label`) for hover, keys and tooltip. */
    private restSeg;
    /** The parts and the named rest: the segments that the keys and the pointer can select. */
    private reachable;
    private tooltip;
    private onKey;
    private renderPlot;
    /** The amount or the share of a named rest, inside it when it fits. */
    private restText;
    /** The empty rest of the whole, after the last part, on the track colour. */
    private renderRest;
    private tableModel;
    /** The parts and, with `rest-label`, the rest: the rows of the table and the entries of the legend. */
    private namedParts;
    /** The number of a part as the bar prints it: its amount or its share. */
    private blockText;
    /** The parts of a tall bar whose number does not fit inside their block (the named rest counts too). */
    private cutParts;
    /** The thin bar prints no numbers, so its legend does. A tall bar moves the numbers that do not fit to the legend. */
    private legendValue;
    private summaryText;
    render(): import("lit-html").TemplateResult;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-stacked-bar": BkChartStackedBar;
    }
}
//# sourceMappingURL=bk-chart-stacked-bar.d.ts.map