import { BkChartLine } from "./bk-chart-line.js";
export type { ChartSelectDetail } from "./bk-chart-line.js";
/**
 * Stacked area for parts of a total over time (traffic by source, cost by service). There is one layer per
 * series, and the first layer is at the bottom. `variant="percent"` stacks to 100 % (the share of each part).
 * It is a `bk-chart-line` that stacks. It has the same data, x types, tooltip with every layer and the
 * total, keyboard (one tab stop, arrow keys), `bk-chart-mark` children, `selectable` zoom, summary
 * and data table (with a total column). A missing value counts as 0. The chart shows the layers by
 * order, the legend, direct labels and (forced colours) a texture per slot, never by colour alone.
 *
 * ```html
 * <bk-chart-area heading="Traffic by source" x="date" .data=${rows}
 *   .series=${[{ key: "direct", label: "Direct" }, { key: "search", label: "Search" }]}></bk-chart-area>
 * ```
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-area
 * @slot - `bk-chart-mark` elements.
 * @fires {CustomEvent<ChartSelectDetail>} select - The range of a `selectable` chart. The detail is `{ from, to, fromIndex, toIndex }`. The event is cancelable.
 * @cssprop --bk-chart-surface-gap - Gap between layers (default 2px).
 */
export declare class BkChartArea extends BkChartLine {
    static properties: {
        data: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        series: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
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
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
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
        tooltipFields: {
            attribute: string;
            converter: {
                fromAttribute(value: string | null): import("../charts/fields.js").ChartField[];
            };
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
        gaps: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** `stacked` (default): layers add up to the total. `percent`: stacked to 100 %. */
    variant: "stacked" | "percent";
    protected get defaultVariant(): BkChartLine["variant"];
    protected get filled(): boolean;
    protected get stackMode(): "stacked" | "percent";
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-area": BkChartArea;
    }
}
//# sourceMappingURL=bk-chart-area.d.ts.map