import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "../icons/set/description.js";
import "#bk/i18n/parts/en/components/bk-chart-bar-list.js";
import "#bk/i18n/parts/de/components/bk-chart-bar-list.js";
export type { NavigateDetail } from "../internal/link.js";
export interface ChartBarListRow {
    /** Name of the row. */
    label: string;
    /** Second line under the name (what the row is, its count). */
    description?: string;
    value: number;
    /** Text for the value column instead of the formatted value ("<$0.01"). */
    display?: string;
    /** Icon before the name (a `<bk-icon>` name, also one registered with `registerIcons()`). */
    icon?: string;
    /** Colour of the bar and the icon of this row (any CSS colour; default --bk-chart-bar-list-bar-color). */
    color?: string;
    /** Makes the name a link (to the detail of the row). */
    href?: string;
}
/**
 * Ranked rows with a bar each. A row has a name (with an optional second line), a bar to the largest value,
 * the share of the total and the value.
 *
 * It answers "where does it go": cost by model, time by task, visits by page. The rows keep the
 * order of `data`. The app sorts them.
 *
 * ```html
 * <bk-chart-bar-list label="Cost by model" share value-format='{"style":"currency","currency":"USD"}'
 *   .data=${[{ label: "Large model", description: "Batch jobs", value: 970.61 }, { label: "Large model", description: "Interactive use", value: 491.37 }]}>
 * </bk-chart-bar-list>
 * ```
 *
 * `share` adds the share column (of `total`, default the sum of the values). The column heads
 * (`label-header`, `bar-header`, `value-header`) show when the app sets one of them. Without them, the
 * table has its heads for screen readers only. `max` sets the scale of the bars (default: the
 * largest value), so lists side by side are comparable. A row can have an `icon` before its name, its
 * own `color` for the bar and the icon (a series colour, the colour of a category) and an `href` that
 * makes its name a link. In a narrow container (below 28rem) the bar and
 * the share are hidden. The name and the value stay.
 *
 * It is a table for assistive technology (`label` names it). The bars are decoration. A one-line summary (highest and lowest
 * row) describes the table. `show-summary` shows it, and `summary` replaces it. This is content without a
 * surface. Put it in a `<bk-card>` or `<bk-surface>`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. The event bubbles, is composed and is cancelable. `preventDefault()` stops the browser, and the router of the app handles the click.
 * @tag bk-chart-bar-list
 * @csspart table - The table.
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart row - A row (also the head row).
 * @csspart label - The name of a row.
 * @csspart description - The second line of a row.
 * @csspart bar - The track of a bar.
 * @csspart fill - The filled part of a bar.
 * @csspart share - The share cell.
 * @csspart value - The value cell.
 * @cssprop --bk-chart-bar-list-bar-color - Colour of the bars (default --bk-chart-1).
 * @cssprop --bk-chart-bar-list-track - Colour of the bar tracks (default --bk-track).
 * @cssprop --bk-chart-bar-list-bar-height - Height of a bar (default --bk-chart-segment-thin).
 * @cssprop --bk-chart-bar-list-bar-width - Width of the bar column, a grid track (default minmax(4rem, 10rem)).
 * @cssprop --bk-chart-bar-list-divider - Line between rows, a border value (default hairline --bk-line).
 * @cssprop --bk-chart-bar-list-gap - Space between the columns (default --bk-space-3).
 * @cssprop --bk-chart-bar-list-padding-inline - Space at the start and end of a row (default 0). The first and the last column line up with the content edge of the container, for example the heading of a card.
 * @cssprop --bk-chart-bar-list-label-color - Colour of the names (default --bk-text).
 * @cssprop --bk-chart-bar-list-label-weight - Weight of the names (default --bk-weight-medium).
 * @cssprop --bk-chart-bar-list-description-color - Colour of the second lines (default --bk-text-muted).
 * @cssprop --bk-chart-bar-list-share-color - Colour of the shares (default --bk-text-muted).
 * @cssprop --bk-chart-bar-list-value-weight - Weight of the values (default --bk-weight-semibold).
 * @cssprop --bk-chart-bar-list-icon-color - Colour of the row icons without a row `color` (default --bk-text-muted).
 * @cssprop --bk-chart-bar-list-header-color - Colour of the column heads (default --bk-text-faint).
 * @cssprop --bk-chart-bar-list-summary-gap - Space above the visible summary (default --bk-space-2).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 */
export declare class BkChartBarList extends BkElement {
    static properties: {
        data: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        label: {};
        share: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        total: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
        };
        labelHeader: {
            attribute: string;
        };
        barHeader: {
            attribute: string;
        };
        shareHeader: {
            attribute: string;
        };
        valueHeader: {
            attribute: string;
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
    /** The rows, in the order that the chart shows them. */
    data: ChartBarListRow[];
    /** Accessible name of the table. */
    label: string | undefined;
    /** Shows the share of the total in its own column. */
    share: boolean;
    /** The total that the shares refer to (default: the sum of the values). */
    total: number | undefined;
    /** The value of a full bar (default: the largest value). */
    max: number | undefined;
    /** Visible head of the name column. */
    labelHeader: string | undefined;
    /** Visible head of the bar column. */
    barHeader: string | undefined;
    /** Visible head of the share column (default with other heads: "Share"). */
    shareHeader: string | undefined;
    /** Visible head of the value column. */
    valueHeader: string | undefined;
    /** Intl.NumberFormat options for the values. */
    valueFormat: Intl.NumberFormatOptions | undefined;
    /** Replaces the generated one-line summary (the description of the table). */
    summary: string | undefined;
    /** Shows the summary under the table. */
    showSummary: boolean;
    private i18n;
    private links;
    constructor();
    static styles: import("lit").CSSResult[];
    private get rows();
    private fmt;
    private summaryText;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-bar-list": BkChartBarList;
    }
}
//# sourceMappingURL=bk-chart-bar-list.d.ts.map