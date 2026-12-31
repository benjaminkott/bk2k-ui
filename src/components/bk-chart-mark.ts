import { css, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import type { MarkTone } from "../charts/marks.js";

/**
 * A reference mark inside a chart: a target line, a shaded band, a labelled event. It draws
 * nothing itself. The chart reads its attributes and draws it in the plot (bands under the data,
 * lines over it), lists it in its summary and keeps the axis wide enough to show it.
 *
 * `value` is a line, and `from` and `to` are a band. The position is on the value axis. With
 * `axis="category"`, it is on the x axis (a date, a number or a category name).
 *
 * ```html
 * <bk-chart-line heading="p95 latency" x="time" .data=${rows}>
 *   <bk-chart-mark value="250" label="SLO" tone="danger"></bk-chart-mark>
 *   <bk-chart-mark from="120" to="180" label="Normal range"></bk-chart-mark>
 *   <bk-chart-mark axis="category" value="2026-11-02T09:00" label="Release"></bk-chart-mark>
 * </bk-chart-line>
 * ```
 *
 * It works in `bk-chart-line`, `bk-chart-area` and `bk-chart-bar`.
 *
 * `short` is a short visible label, for example a number. The chart draws it in a pill at the top of an event
 * line. The pills of marks that are close together are in rows below each other. `label` is the full name
 * in the tooltip, the summary and the accessible name. `active` highlights the mark with a solid line and a filled
 * pill. For example, an app sets it when the user points at the row of the mark in its own table.
 *
 * In `bk-chart-line` and `bk-chart-area` an event (`axis="category"` with `value`) is a button. When the user
 * points at it or focuses it, the chart fires `mark` (see `bk-chart-line`).
 *
 * @tag bk-chart-mark
 */
export class BkChartMark extends BkElement {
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

  /** `value` (default): the position is on the value axis. `category`: the position is on the x or category axis. */
  declare axis: "value" | "category";
  /** Position of a line. */
  declare value: string | number | Date | undefined;
  /** Start of a band. */
  declare from: string | number | Date | undefined;
  /** End of a band. */
  declare to: string | number | Date | undefined;
  /** Text next to the mark. A value line adds its value ("SLO 250"). */
  declare label: string | undefined;
  /** Short visible text at an event line, for example `1`. The chart draws it instead of `label`. */
  declare short: string | undefined;
  /** Highlights the mark: a solid, wider line and a filled pill. */
  declare active: boolean;
  /** Colour by meaning: `neutral` (default), `accent`, `info`, `success`, `warning`, `danger`, `attention`. */
  declare tone: MarkTone;

  constructor() {
    super();
    this.axis = "value";
    this.tone = "neutral";
    this.active = false;
  }

  static styles = css`:host { display: none; }`;

  private chart?: { requestUpdate?: () => void };

  protected updated() { this.notify(); }
  connectedCallback() { super.connectedCallback(); this.notify(); }
  disconnectedCallback() { super.disconnectedCallback(); this.chart?.requestUpdate?.(); this.chart = undefined; }

  /** The chart draws the marks. This method tells it to render again. */
  private notify() {
    this.chart = (this.parentElement as typeof this.chart) ?? undefined;
    this.chart?.requestUpdate?.();
  }

  render() { return nothing; }
}

define("bk-chart-mark", BkChartMark);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-mark": BkChartMark; }
}
