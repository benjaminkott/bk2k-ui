import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-chart-funnel.js";
import "#bk/i18n/parts/de/components/bk-chart-funnel.js";
export interface ChartFunnelStage {
    label: string;
    value: number;
}
/**
 * The stages of a process with the number that reaches each stage: visits, sign-ups, trials, purchases. Each stage is a
 * bar, centred under the stage before it, so the bars narrow like a funnel.
 *
 * ```html
 * <bk-chart-funnel heading="Sign-up funnel"
 *   .data=${[{ label: "Visits", value: 12400 }, { label: "Sign-ups", value: 3100 }, { label: "Trials", value: 1240 }]}></bk-chart-funnel>
 * ```
 *
 * The name of each stage is at the start of its row. Its value and its share of the first stage (the overall conversion)
 * are at the end. A tapered band joins two bars and shows the conversion from one stage to the next. The bar of the
 * largest stage fills the track, and the other bars have the width of their value. All bars have the colour of a single
 * series (`--bk-chart-single`, the accent of the app).
 *
 * Hover and keyboard focus (one tab stop, arrow keys) show the value and both conversions of a stage. The data table
 * is always there for screen readers, and "Show as table" shows it. The summary names the overall conversion and the
 * largest drop. The chart formats every number and percentage with Intl in the locale of the element.
 *
 * The stages are in the order of the process. A later stage can be larger than the stage before it (a conversion above
 * 100 %): the chart draws it as it is.
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-funnel
 * @csspart figure - The figure.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @csspart summary - The visible summary line (`show-summary`).
 * @cssprop --bk-chart-funnel-color - Colour of the bars (default --bk-chart-single).
 * @cssprop --bk-chart-funnel-band-opacity - Opacity of the band between two bars (default --bk-chart-band-opacity).
 * @cssprop --bk-chart-bar-max - Thickness of a bar (default 24px).
 * @cssprop --bk-chart-bar-radius - Corners of a bar (default 4px).
 * @cssprop --bk-chart-surface-gap - Gap between a bar and the band under it (default 2px).
 * @cssprop --bk-chart-label - Names of the stages and the overall conversion (default --bk-text-muted).
 * @cssprop --bk-chart-value - Values and the conversion between two stages (default --bk-text).
 * @cssprop --bk-chart-label-size - Size of the texts (default --bk-text-xs).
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
 * @keyboard ↓, → - Move to the next stage.
 * @keyboard ↑, ← - Move to the previous stage.
 * @keyboard Home, End - Move to the first or last stage.
 * @keyboard Escape - Hide the tooltip.
 * @a11y A `figure` that its heading names, described by the summary. The stages are one tab stop of `img` marks in a group; the name of each mark gives the stage, its value and both conversions. A visually hidden table contains the data.
 */
export declare class BkChartFunnel extends BkElement {
    static properties: {
        data: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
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
        summary: {};
        showSummary: {
            attribute: string;
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The stages, in the order of the process. */
    data: ChartFunnelStage[];
    /** Visible title. It names the figure. */
    heading: string | undefined;
    /** Makes the heading a heading of this level (1–6). */
    level: number | undefined;
    /** One line under the heading. */
    description: string | undefined;
    /** Shows the data table instead of the plot. */
    table: boolean;
    /** Plot only: no heading row and no table toggle (the screen-reader table stays). */
    bare: boolean;
    /** Intl.NumberFormat options for the values. */
    valueFormat: Intl.NumberFormatOptions | undefined;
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
    private get stages();
    private fmt;
    private pct;
    protected willUpdate(changed: PropertyValues): void;
    /** The conversions of each stage: of the first stage and of the stage before it. */
    private conversions;
    private layout;
    private markLabel;
    private tooltip;
    private onKey;
    private renderPlot;
    private tableModel;
    private summaryText;
    render(): import("lit-html").TemplateResult;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-funnel": BkChartFunnel;
    }
}
//# sourceMappingURL=bk-chart-funnel.d.ts.map