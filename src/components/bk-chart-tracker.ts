import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatPercent } from "../internal/intl.js";
import { ChartController, chartStyles, renderFrame, type TableModel } from "../charts/frame.js";
import "./bk-chart-legend.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-tracker.js";
import "#bk/i18n/parts/de/components/bk-chart-tracker.js";
import "#bk/i18n/parts/load/components/bk-chart-tracker.js";
// end of texts

adoptChartTokens();

export type ChartTrackerStatus = "success" | "warning" | "danger" | "neutral";

export interface ChartTrackerItem {
  /** The name of the entry: a day, a run ("Oct 14", "Run 212"). */
  label: string;
  status: ChartTrackerStatus;
  /** Additional text for the tooltip and the table ("Outage, 12 min"). */
  detail?: string;
}

const STATUSES: ChartTrackerStatus[] = ["success", "warning", "danger", "neutral"];
const KEY = { success: "chartStatusSuccess", warning: "chartStatusWarning", danger: "chartStatusDanger", neutral: "chartStatusNeutral" } as const;

/**
 * A row of states over time: uptime of 90 days, the last 30 job runs, a daily check-in history.
 * There is one cell per entry, oldest first (the row runs the other way in right-to-left text). The chart shows the status
 * by colour, by height (a warning is lower, a failure is lowest) and by the name in the
 * tooltip, the cell name ("Oct 14, Failure") and the legend. In forced colours, it uses outline and
 * texture. The cells share the width, so a longer history has thinner cells.
 *
 * There is one tab stop. Left and Right move between cells (Home and End move to the ends). A tooltip shows on
 * focus and hover, and Esc closes it. A data table is always there for screen readers. "Show as
 * table" shows it. The generated summary names the share of successful entries.
 *
 * ```html
 * <bk-chart-tracker heading="Uptime" start-label="90 days ago" end-label="Today"
 *   .data=${[{ label: "Oct 1", status: "success" }, { label: "Oct 2", status: "danger", detail: "Outage, 12 min" }]}></bk-chart-tracker>
 * ```
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-tracker
 * @csspart figure - The figure around the heading, the legend and the plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The row of cells.
 * @csspart cell - One entry.
 * @csspart edges - The start and end labels.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-tracker-height - Height of a cell (default --bk-space-8).
 * @cssprop --bk-chart-tracker-success - Colour of a success (default --bk-success-solid).
 * @cssprop --bk-chart-tracker-warning - Colour of a warning (default --bk-warning-solid).
 * @cssprop --bk-chart-tracker-danger - Colour of a failure (default --bk-danger-solid).
 * @cssprop --bk-chart-tracker-neutral - Colour of an entry without data (default --bk-chart-other).
 * @cssprop --bk-chart-surface-gap - Gap between cells (default 2px).
 * @cssprop --bk-chart-label - Start and end labels (default --bk-text-muted).
 * @cssprop --bk-chart-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-chart-gap - Space between the heading, the legend and the plot (default --bk-space-3).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @keyboard ←, → - Move to the previous or next block; the arrow keys follow the writing direction.
 * @keyboard Home, End - Move to the first or last block.
 * @keyboard Escape - Hide the tooltip.
 */
export class BkChartTracker extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
    startLabel: { attribute: "start-label" },
    endLabel: { attribute: "end-label" },
    heading: {},
    level: { type: Number },
    description: {},
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
  };

  /** Entries, oldest first. */
  declare data: ChartTrackerItem[];
  /** Text under the first cell ("90 days ago"). */
  declare startLabel: string | undefined;
  /** Text under the last cell ("Today"). */
  declare endLabel: string | undefined;
  /** Visible title. It names the figure. */
  declare heading: string | undefined;
  /** Makes the heading a heading of this level (1–6). */
  declare level: number | undefined;
  /** One line under the heading. */
  declare description: string | undefined;
  /** Replaces the generated one-line summary (the description of the figure). */
  declare summary: string | undefined;
  /** Shows the summary under the chart. */
  declare showSummary: boolean;
  /** Shows the data table instead of the row. */
  declare table: boolean;
  /** Row only: no heading row and no table toggle. */
  declare bare: boolean;

  private i18n = new LocalizeController(this);
  private chart = new ChartController(this);
  private active = 0;

  constructor() {
    super();
    this.data = [];
    this.showSummary = false;
    this.table = false;
    this.bare = false;
  }

  static styles = [base, ...chartStyles, css`
    .plot { display: flex; align-items: flex-end; gap: var(--bk-chart-surface-gap); height: var(--bk-chart-tracker-height, var(--bk-space-8)); }
    .cell {
      flex: 1 1 0; min-width: 0; outline: none; border-radius: var(--bk-radius-xs);
      height: calc(var(--_bk-chart-tracker-h) * 100%); background: var(--_bk-chart-c); transition: background var(--bk-duration-fast);
    }
    .cell:hover, .cell.hot { background: oklch(from var(--_bk-chart-c) calc(l + 0.07) c h); }
    .cell:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .cell[data-status="success"] { --_bk-chart-c: var(--bk-chart-tracker-success, var(--bk-success-solid)); --_bk-chart-tracker-h: 1; }
    .cell[data-status="warning"] { --_bk-chart-c: var(--bk-chart-tracker-warning, var(--bk-warning-solid)); --_bk-chart-tracker-h: 0.75; }
    .cell[data-status="danger"] { --_bk-chart-c: var(--bk-chart-tracker-danger, var(--bk-danger-solid)); --_bk-chart-tracker-h: 0.5; }
    .cell[data-status="neutral"] { --_bk-chart-c: var(--bk-chart-tracker-neutral, var(--bk-chart-other)); --_bk-chart-tracker-h: 1; }
    .edges { display: flex; justify-content: space-between; gap: var(--bk-space-3); font-size: var(--bk-chart-label-size); color: var(--bk-chart-label); }
    @media (prefers-reduced-motion: reduce) { .cell { transition: none; } }
    @media (forced-colors: active) {
      .cell { background: CanvasText; border: var(--bk-border-width) solid CanvasText; }
      .cell:hover, .cell.hot { background: Highlight; }
      .cell[data-status="warning"] { background: repeating-linear-gradient(135deg, CanvasText 0 2px, Canvas 2px 4px); }
      .cell[data-status="danger"] { background: Canvas; border-width: calc(var(--bk-border-width) * 2); }
      .cell[data-status="neutral"] { background: Canvas; border-style: dashed; border-color: GrayText; }
    }
  `];

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("data")) this.active = Math.min(this.active, Math.max(0, (this.data?.length ?? 0) - 1));
  }

  private status(s: ChartTrackerStatus) {
    return chartT(this.i18n.locale, KEY[s] ?? KEY.neutral);
  }

  private cellLabel(it: ChartTrackerItem) {
    const base = chartT(this.i18n.locale, "chartCell", { label: it.label, status: this.status(it.status) });
    return it.detail ? `${base}. ${it.detail}` : base;
  }

  private show(i: number) {
    const el = this.renderRoot.querySelector<HTMLElement>(`.cell[data-i="${i}"]`);
    const it = this.data[i];
    if (!el || !it) return;
    this.chart.showTooltip({
      title: it.label,
      rows: [{ label: it.detail ?? "", value: this.status(it.status), color: `var(--bk-chart-tracker-${it.status}, var(--bk-${it.status === "neutral" ? "chart-other" : it.status + "-solid"}))`, marker: "rect" }],
      x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop,
    });
  }

  private ring = false;

  private onFocus(e: FocusEvent, i: number) {
    this.active = i;
    this.ring = (e.target as Element).matches(":focus-visible");
    this.show(i);
  }

  private async onKey(e: KeyboardEvent) {
    const n = this.data.length;
    if (!n) return;
    const rtl = getComputedStyle(this).direction === "rtl";
    let i = this.active;
    switch (e.key) {
      case "ArrowRight": i += rtl ? -1 : 1; break;
      case "ArrowLeft": i += rtl ? 1 : -1; break;
      case "Home": i = 0; break;
      case "End": i = n - 1; break;
      case "Escape": this.chart.hideTooltip(); return;
      default: return;
    }
    e.preventDefault();
    i = Math.max(0, Math.min(n - 1, i));
    this.active = i;
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLElement>(`.cell[data-i="${i}"]`)?.focus();
  }

  private tableModel(): TableModel {
    const locale = this.i18n.locale;
    const detail = this.data.some((d) => d.detail);
    return {
      caption: this.heading || chartT(locale, "chartData"),
      columns: [chartT(locale, "chartCategory"), chartT(locale, "chartStatus"), ...(detail ? [chartT(locale, "chartDetail")] : [])],
      rows: this.data.map((d) => [d.label, this.status(d.status), ...(detail ? [d.detail ?? ""] : [])]),
    };
  }

  private summaryText(): string {
    if (this.summary !== undefined) return this.summary;
    const locale = this.i18n.locale;
    const rated = this.data.filter((d) => d.status !== "neutral");
    if (!this.data.length) return "";
    const ok = rated.filter((d) => d.status === "success").length;
    return chartT(locale, "chartSummaryTracker", {
      label: this.heading || chartT(locale, "chartData"), count: this.data.length, status: this.status("success"),
      share: formatPercent(locale, rated.length ? ok / rated.length : 0, 1), latest: this.status(this.data[this.data.length - 1].status),
    });
  }

  private renderPlot(): TemplateResult {
    const locale = this.i18n.locale;
    const hot = this.ring ? this.active : -1;
    return html`<div class="plot" part="plot" role="group" aria-label=${this.heading || chartT(locale, "chartData")} @keydown=${this.onKey} @pointerleave=${() => { if (!this.renderRoot.querySelector(".cell:focus")) this.chart.hideTooltip(); }}>
      ${this.data.map((d, i) => html`<div class="cell ${hot === i ? "hot" : ""}" part="cell" data-i=${i} data-status=${STATUSES.includes(d.status) ? d.status : "neutral"} role="img"
        aria-label=${this.cellLabel(d)} tabindex=${i === this.active ? 0 : -1}
        @pointerenter=${() => this.show(i)} @focus=${(e: FocusEvent) => this.onFocus(e, i)} @blur=${() => { this.ring = false; this.chart.hideTooltip(); }}></div>`)}
    </div>
    ${this.startLabel || this.endLabel ? html`<div class="edges" part="edges"><span>${this.startLabel}</span><span>${this.endLabel}</span></div>` : nothing}`;
  }

  render() {
    const locale = this.i18n.locale;
    const present = STATUSES.filter((s) => this.data.some((d) => d.status === s));
    const legend = present.length >= 2
      ? html`<bk-chart-legend .items=${present.map((s) => ({ label: this.status(s), color: `var(--bk-chart-tracker-${s}, var(--bk-${s === "neutral" ? "chart-other" : s + "-solid"}))` }))}></bk-chart-legend>`
      : nothing;
    return renderFrame({
      locale,
      heading: this.heading, level: this.level, description: this.description, bare: this.bare,
      table: this.table, onToggle: () => { this.table = !this.table; this.chart.hideTooltip(); },
      legend, plot: this.renderPlot(), model: this.chart.keep("table", () => this.tableModel()), tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? undefined,
      summary: this.chart.keep("summary", () => this.summaryText()), showSummary: this.showSummary,
    });
  }
}

define("bk-chart-tracker", BkChartTracker);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-tracker": BkChartTracker; }
}
