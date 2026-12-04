import { LitElement, css, nothing } from "lit";
import { define } from "../internal/define.js";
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
 * `short` is a short visible label, for example a number: the chart draws it in a pill at the top of an event
 * line. The pills of marks that are close together go into rows below each other. `label` stays the full name
 * in the tooltip, the summary and the accessible name. `active` highlights the mark: a solid line and a filled
 * pill. An app sets it, for example, when the user points at the row of the mark in its own table.
 *
 * In `bk-chart-line` and `bk-chart-area` an event (`axis="category"` with `value`) is a button. The user
 * points at it or focuses it, and the chart fires `mark` (see `bk-chart-line`).
 *
 * @tag bk-chart-mark
 */
export class BkChartMark extends LitElement {
    static properties = {
        axis: { reflect: true, useDefault: true },
        value: {},
        from: {},
        to: {},
        label: {},
        short: {},
        active: { type: Boolean, reflect: true },
        tone: { reflect: true, useDefault: true },
    };
    constructor() {
        super();
        this.axis = "value";
        this.tone = "neutral";
        this.active = false;
    }
    static styles = css `:host { display: none; }`;
    chart;
    updated() { this.notify(); }
    connectedCallback() { super.connectedCallback(); this.notify(); }
    disconnectedCallback() { super.disconnectedCallback(); this.chart?.requestUpdate?.(); this.chart = undefined; }
    /** The chart draws the marks: tell it to render again. */
    notify() {
        this.chart = this.parentElement ?? undefined;
        this.chart?.requestUpdate?.();
    }
    render() { return nothing; }
}
define("bk-chart-mark", BkChartMark);
//# sourceMappingURL=bk-chart-mark.js.map