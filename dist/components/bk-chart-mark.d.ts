import { LitElement } from "lit";
import type { MarkTone } from "../charts/marks.js";
/**
 * A reference mark inside a chart: a target line, a shaded band, a labelled event. It draws
 * nothing itself; the chart reads its attributes and draws it in the plot (bands under the data,
 * lines over it), lists it in its summary and keeps the axis wide enough to show it.
 *
 * `value` is a line, `from` and `to` are a band. The position is on the value axis; with
 * `axis="category"` it is on the x axis (a date, a number or a category name).
 *
 * ```html
 * <bk-chart-line heading="p95 latency" x="time" .data=${rows}>
 *   <bk-chart-mark value="250" label="SLO" tone="danger"></bk-chart-mark>
 *   <bk-chart-mark from="120" to="180" label="Normal range"></bk-chart-mark>
 *   <bk-chart-mark axis="category" value="2026-11-02T09:00" label="Release"></bk-chart-mark>
 * </bk-chart-line>
 * ```
 *
 * Works in `bk-chart-line`, `bk-chart-area` and `bk-chart-bar`.
 *
 * @tag bk-chart-mark
 */
export declare class BkChartMark extends LitElement {
    static properties: {
        axis: {
            reflect: boolean;
        };
        value: {};
        from: {};
        to: {};
        label: {};
        tone: {
            reflect: boolean;
        };
    };
    /** `value` (default): the position is on the value axis. `category`: on the x or category axis. */
    axis: "value" | "category";
    /** Position of a line. */
    value: string | number | Date | undefined;
    /** Start of a band. */
    from: string | number | Date | undefined;
    /** End of a band. */
    to: string | number | Date | undefined;
    /** Text next to the mark; a value line adds its value ("SLO 250"). */
    label: string | undefined;
    /** Colour by meaning: `neutral` (default), `accent`, `info`, `success`, `warning`, `danger`, `attention`. */
    tone: MarkTone;
    constructor();
    static styles: import("lit").CSSResult;
    private chart?;
    protected updated(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The chart draws the marks: tell it to render again. */
    private notify;
    render(): symbol;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-mark": BkChartMark;
    }
}
//# sourceMappingURL=bk-chart-mark.d.ts.map