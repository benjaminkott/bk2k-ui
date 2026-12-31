import { css, html, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatValue } from "../charts/format.js";
import { rampLevel, rampStyles, renderRamp } from "../charts/ramp.js";
import {
  ChartController, chartStyles, fitText, measureText, num, renderEmptyPlot, renderFrame,
  type ChartRow, type TableModel,
} from "../charts/frame.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-heatmap.js";
import "#bk/i18n/parts/de/components/bk-chart-heatmap.js";
import "#bk/i18n/parts/load/components/bk-chart-heatmap.js";
// end of texts

adoptChartTokens();

/**
 * A grid of cells that a value colours: load by weekday and hour, a correlation matrix. One row
 * of `data` is one cell (`x`, `y`, `value` name its fields). The order of the columns and rows is
 * the order in which the values first appear. The colour is one of five steps of the sequential
 * ramp (`--bk-chart-seq-1…5`, accent hue, validated in both themes) in equal-width steps between
 * the lowest and the highest value (`min` and `max` set them). A cell without data is empty
 * (outlined). The legend shows the ramp with both ends. The keyboard model is a grid: one tab
 * stop, the arrow keys move between cells, Home and End move to the row ends, and Esc closes the tooltip.
 * A data table is always there for screen readers. "Show as table" shows it. For days of a year,
 * use `bk-chart-calendar`.
 *
 * ```html
 * <bk-chart-heatmap heading="Load" x="hour" y="day" value="requests" .data=${rows}></bk-chart-heatmap>
 * ```
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-heatmap
 * @csspart figure - The figure around the heading and the plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart ramp - The legend of the ramp.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-seq-1 - Colour steps --bk-chart-seq-1 … --bk-chart-seq-5, lowest to highest (default: accent ramp).
 * @cssprop --bk-chart-cell-radius - Corner radius of a cell (default --bk-radius-xs).
 * @cssprop --bk-chart-surface-gap - Gap between cells (default 2px).
 * @cssprop --bk-chart-grid - Outline of a cell without data (default --bk-line).
 * @cssprop --bk-chart-label - Axis labels (default --bk-text-muted).
 * @cssprop --bk-chart-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-chart-gap - Space between the heading, the legend and the plot (default --bk-space-3).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @keyboard ←, →, ↑, ↓ - Move to the next cell in that direction. The chart and its arrow keys use one direction in every writing direction.
 * @keyboard Home, End - Move to the first or last cell of the row.
 * @keyboard Ctrl + Home, Ctrl + End - Move to the first or last cell of the chart.
 * @keyboard Escape - Hide the tooltip.
 */
export class BkChartHeatmap extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
    x: {},
    y: {},
    value: {},
    min: { type: Number },
    max: { type: Number },
    yLabel: { attribute: "y-label" },
    valueLabel: { attribute: "value-label" },
    heading: {},
    level: { type: Number },
    description: {},
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    valueFormat: { attribute: "value-format", type: Object },
  };

  /** Rows, one per cell. */
  declare data: ChartRow[];
  /** Field of a row that contains the column (default `x`). */
  declare x: string;
  /** Field of a row that contains the row (default `y`). */
  declare y: string;
  /** Field of a row that contains the value (default `value`). */
  declare value: string;
  /** Value of the lowest step (default: the lowest value). */
  declare min: number | undefined;
  /** Value of the highest step (default: the highest value). */
  declare max: number | undefined;
  /** Name of the row axis and header of the first table column (default "Category"). */
  declare yLabel: string | undefined;
  /** Name of the value in the tooltip (default "Value"). */
  declare valueLabel: string | undefined;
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
  /** Shows the data table instead of the plot. */
  declare table: boolean;
  /** Plot only: no heading row and no table toggle. */
  declare bare: boolean;
  /** Intl.NumberFormat options for values. */
  declare valueFormat: Intl.NumberFormatOptions | undefined;

  private i18n = new LocalizeController(this);
  private chart = new ChartController(this);
  private active = { xi: 0, yi: 0 };
  private ring = false;
  private cols: string[] = [];
  private rowsKeys: string[] = [];
  private grid = new Map<string, number>();
  private lo = 0;
  private hi = 0;

  constructor() {
    super();
    this.data = [];
    this.x = "x";
    this.y = "y";
    this.value = "value";
    this.showSummary = false;
    this.table = false;
    this.bare = false;
  }

  static styles = [base, ...chartStyles, rampStyles, css`
    .plot { overflow-x: auto; }
    .cell { transition: fill var(--bk-duration-fast); outline: none; }
    .cell.hot { stroke: var(--bk-chart-axis); stroke-width: 1; }
    @media (prefers-reduced-motion: reduce) { .cell { transition: none; } }
  `];

  private label(v: unknown): string {
    return v === undefined || v === null ? "" : String(v);
  }

  private fmt(v: number | null) {
    return formatValue(this.i18n.locale, v, this.valueFormat);
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("data") || changed.has("x") || changed.has("y") || changed.has("value") || changed.has("min") || changed.has("max")) {
      const xs = new Set<string>(), ys = new Set<string>();
      this.grid = new Map();
      let lo = Infinity, hi = -Infinity;
      for (const r of this.data ?? []) {
        const xk = this.label(r[this.x]), yk = this.label(r[this.y]);
        xs.add(xk); ys.add(yk);
        const v = num(r[this.value]);
        if (v !== null) { this.grid.set(`${xk}\u0000${yk}`, v); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      }
      this.cols = [...xs];
      this.rowsKeys = [...ys];
      this.lo = this.min ?? (Number.isFinite(lo) ? lo : 0);
      this.hi = this.max ?? (Number.isFinite(hi) ? hi : 0);
      this.active = { xi: Math.min(this.active.xi, Math.max(0, xs.size - 1)), yi: Math.min(this.active.yi, Math.max(0, ys.size - 1)) };
    }
  }

  private valueAt(xi: number, yi: number): number | null {
    return this.grid.get(`${this.cols[xi]}\u0000${this.rowsKeys[yi]}`) ?? null;
  }

  private cellLabel(xi: number, yi: number): string {
    const v = this.valueAt(xi, yi);
    return chartT(this.i18n.locale, "chartMark", { category: this.cols[xi], series: this.rowsKeys[yi], value: v === null ? chartT(this.i18n.locale, "chartNoData") : this.fmt(v) });
  }

  private layout() {
    const W = this.chart.width;
    const s = this.chart.specs;
    const fs = s.labelSize, font = s.font;
    const nx = this.cols.length, ny = this.rowsKeys.length;
    const yW = Math.min(W * 0.3, Math.max(0, ...this.rowsKeys.map((l) => measureText(l, fs, font)))) + 8;
    const x0 = Math.ceil(yW);
    const cw = Math.max(1, (W - x0) / nx);
    const ch = Math.min(40, Math.max(s.hitMin, cw));
    const y1 = ny * ch;
    return { W, H: y1 + fs + 10, x0, x1: W, y1, cw, ch, nx, ny, fs, font, gap: s.gap };
  }

  private showTip(xi: number, yi: number, L: ReturnType<BkChartHeatmap["layout"]>) {
    const v = this.valueAt(xi, yi);
    const plot = this.renderRoot.querySelector<HTMLElement>(".plot");
    this.chart.showTooltip({
      title: `${this.cols[xi]} · ${this.rowsKeys[yi]}`,
      rows: [{ label: this.valueLabel || chartT(this.i18n.locale, "chartValue"), value: v === null ? chartT(this.i18n.locale, "chartNoData") : this.fmt(v), color: v === null ? undefined : `var(--bk-chart-seq-${rampLevel(v, this.lo, this.hi) + 1})`, marker: "rect" }],
      x: L.x0 + (xi + 0.5) * L.cw - (plot?.scrollLeft ?? 0), y: yi * L.ch,
    });
  }

  private enter(xi: number, yi: number) {
    this.hot = { xi, yi };
    if (this.layoutCache) this.showTip(xi, yi, this.layoutCache);
  }
  private hot: { xi: number; yi: number } | null = null;
  private layoutCache: ReturnType<BkChartHeatmap["layout"]> | null = null;

  private onFocus(e: FocusEvent, xi: number, yi: number) {
    this.active = { xi, yi };
    this.ring = (e.target as Element).matches(":focus-visible");
    this.enter(xi, yi);
  }

  private onBlur() {
    this.ring = false;
    this.hot = null;
    this.chart.hideTooltip();
  }

  private onLeave() {
    if (this.renderRoot.querySelector(".cell:focus")) return;
    this.hot = null;
    this.chart.hideTooltip();
  }

  private async onKey(e: KeyboardEvent) {
    const nx = this.cols.length, ny = this.rowsKeys.length;
    if (!nx || !ny) return;
    let { xi, yi } = this.active;
    switch (e.key) {
      case "ArrowRight": xi = Math.max(0, Math.min(nx - 1, xi + 1)); break;
      case "ArrowLeft": xi = Math.max(0, Math.min(nx - 1, xi - 1)); break;
      case "ArrowDown": yi = Math.min(ny - 1, yi + 1); break;
      case "ArrowUp": yi = Math.max(0, yi - 1); break;
      case "Home": xi = 0; if (e.ctrlKey) yi = 0; break;
      case "End": xi = nx - 1; if (e.ctrlKey) yi = ny - 1; break;
      case "Escape": this.chart.hideTooltip(); return;
      default: return;
    }
    e.preventDefault();
    this.active = { xi, yi };
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector<SVGElement>(`.cell[data-xi="${xi}"][data-yi="${yi}"]`)?.focus();
  }

  private tableModel(): TableModel {
    const locale = this.i18n.locale;
    return {
      caption: this.heading || chartT(locale, "chartData"),
      columns: [this.yLabel || chartT(locale, "chartCategory"), ...this.cols],
      rows: this.rowsKeys.map((y, yi) => [y, ...this.cols.map((_, xi) => this.fmt(this.valueAt(xi, yi)))]),
    };
  }

  private summaryText(): string {
    if (this.summary !== undefined) return this.summary;
    const locale = this.i18n.locale;
    type Cell = { v: number; xi: number; yi: number };
    let min: Cell | null = null, max: Cell | null = null, count = 0;
    for (let yi = 0; yi < this.rowsKeys.length; yi++) for (let xi = 0; xi < this.cols.length; xi++) {
      const v = this.valueAt(xi, yi);
      if (v === null) continue;
      count++;
      if (!min || v < min.v) min = { v, xi, yi };
      if (!max || v > max.v) max = { v, xi, yi };
    }
    if (!min || !max) return "";
    const at = (c: { xi: number; yi: number }) => `${this.cols[c.xi]}, ${this.rowsKeys[c.yi]}`;
    return chartT(locale, "chartSummaryCells", { label: this.heading || chartT(locale, "chartData"), count, max: this.fmt(max.v), maxAt: at(max), min: this.fmt(min.v), minAt: at(min) });
  }

  private renderPlot(): TemplateResult {
    if (!this.chart.width) return html`<div class="plot" part="plot"></div>`;
    const locale = this.i18n.locale;
    if (!this.cols.length || !this.rowsKeys.length) {
      this.layoutCache = null;
      return renderEmptyPlot(locale, this.chart.width, this.chart.height || 120);
    }
    const L = this.chart.keep("layout", () => this.layout());
    this.layoutCache = L;
    const { fs, font, gap } = L;
    const rowLabels = this.rowsKeys.map((l, yi) => svg`<text x=${L.x0 - 8} y=${(yi + 0.5) * L.ch} dy="0.32em" text-anchor="end">${fitText(l, L.x0 - 8, fs, font)}</text>`);
    // Every n-th column label, as small an n as keeps them apart
    const maxW = Math.max(...this.cols.map((c) => measureText(c, fs, font)));
    const every = Math.max(1, Math.ceil((maxW + 6) / L.cw));
    const colLabels = this.cols.map((c, xi) => xi % every ? null : svg`<text x=${L.x0 + (xi + 0.5) * L.cw} y=${L.y1 + fs + 4} text-anchor="middle">${fitText(c, L.cw * every - 4, fs, font)}</text>`);
    const radius = Math.min(4, L.cw / 4);
    const cells: TemplateResult[] = [];
    for (let yi = 0; yi < L.ny; yi++) for (let xi = 0; xi < L.nx; xi++) {
      const v = this.valueAt(xi, yi);
      const isActive = xi === this.active.xi && yi === this.active.yi;
      const hot = this.hot?.xi === xi && this.hot?.yi === yi;
      cells.push(svg`<rect class="cell ${v === null ? "empty" : ""} ${hot ? "hot" : ""}" data-level=${v === null ? nothing : rampLevel(v, this.lo, this.hi)} data-xi=${xi} data-yi=${yi}
        role="img" aria-label=${this.cellLabel(xi, yi)} tabindex=${isActive ? 0 : -1}
        x=${L.x0 + xi * L.cw + gap / 2} y=${yi * L.ch + gap / 2} width=${Math.max(1, L.cw - gap)} height=${Math.max(1, L.ch - gap)} rx=${radius}
        @pointerenter=${() => this.enter(xi, yi)} @focus=${(e: FocusEvent) => this.onFocus(e, xi, yi)} @blur=${this.onBlur}></rect>`);
    }
    const ring = this.ring ? svg`<rect class="ring" x=${L.x0 + this.active.xi * L.cw - 1} y=${this.active.yi * L.ch - 1} width=${L.cw + 2} height=${L.ch + 2} rx=${radius + 2}></rect>` : nothing;
    return html`<div class="plot" part="plot" style=${styleMap({ height: `${L.H}px` })}>
      <svg width=${L.W} height=${L.H} role="group" aria-label=${this.heading || chartT(locale, "chartData")} @keydown=${this.onKey} @pointerleave=${this.onLeave}>
        <g aria-hidden="true">${rowLabels}${colLabels}</g>
        <g>${cells}</g>
        ${ring}
      </svg>
    </div>`;
  }

  render() {
    const locale = this.i18n.locale;
    const hasData = this.cols.length > 0 && this.rowsKeys.length > 0;
    const legend = hasData ? renderRamp(locale, this.fmt(this.lo), this.fmt(this.hi)) : nothing;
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

define("bk-chart-heatmap", BkChartHeatmap);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-heatmap": BkChartHeatmap; }
}
