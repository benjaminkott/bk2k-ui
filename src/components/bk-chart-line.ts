import { LitElement, css, html, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { axisFormatter, formatTime, formatValue, timeTickFormatter } from "../charts/format.js";
import { linearScale, nearestIndex, niceTicks, timeTicks } from "../charts/scale.js";
import {
  ChartController, chartStyles, fitText, inferSeries, measureText, num, renderEmptyPlot, renderFrame, seriesColor, seriesSlot,
  type ChartRow, type ChartSeries, type TableModel,
} from "../charts/frame.js";
import "./bk-chart-legend.js";

adoptChartTokens();

export type ChartLineXType = "time" | "category" | "linear";

/** Epoch ms from a Date, a number or a date string; NaN otherwise. */
function toTime(v: unknown): number {
  if (v instanceof Date) return v.getTime();
  if (typeof v === "number") return v;
  if (typeof v === "string") return Date.parse(v);
  return NaN;
}

/**
 * Lines for trends over time (or over ordered categories): one or more series on one value axis,
 * with an optional soft area wash (`area`) and a reference line (`reference`).
 *
 * ```html
 * <bk-chart-line heading="Requests" x="date" area
 *   .data=${[{ date: "2026-10-01", req: 1200 }, …]} .series=${[{ key: "req", label: "Requests" }]}></bk-chart-line>
 * ```
 *
 * Dataviz method: 2px lines with round joins, categorical colours in fixed order, area at ~10 %,
 * recessive hairline grid, one value axis (never two). Hovering anywhere in the plot snaps a
 * crosshair to the nearest x, shows ≥ 8px markers (with a surface ring) on every series and one
 * tooltip listing every series. The keyboard reaches the same through one tab stop and the arrow
 * keys (Home/End jump to the ends). Two to four series get direct labels at the line ends unless
 * they would collide (then the legend and tooltip carry identity); a legend is always shown for
 * two or more. `series-labels="none"` leaves the names to the legend: the plot gets the room of
 * the labels. A data table is always there for screen readers and "Show as table" shows it.
 *
 * Content, no surface: put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-line
 * @csspart figure - The figure around heading, legend and plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-height - Plot height, axis labels included (default 240px).
 * @cssprop --bk-chart-line-width - Line width (default 2px).
 * @cssprop --bk-chart-marker-size - Hover marker diameter (default 8px).
 * @cssprop --bk-chart-ring - Surface ring around markers (default 2px).
 * @cssprop --bk-chart-surface - Colour of the marker ring: the surface the chart sits on (default --bk-layer-raised-bg).
 * @cssprop --bk-chart-area-opacity - Area wash opacity (default 0.1).
 * @cssprop --bk-chart-single - Colour of a single series (default --bk-accent-solid).
 * @cssprop --bk-chart-1 - Categorical colours --bk-chart-1 … --bk-chart-8, in series order (two or more series).
 * @cssprop --bk-chart-grid - Gridlines (default --bk-line).
 * @cssprop --bk-chart-axis - Baseline and crosshair (default --bk-line-mid).
 * @cssprop --bk-chart-reference - Reference line and its label (default --bk-text-muted).
 * @cssprop --bk-chart-label - Tick labels (default --bk-text-muted).
 * @cssprop --bk-chart-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-chart-gap - Space between heading, legend and plot (default --bk-space-3).
 * @cssprop --bk-chart-heading-size - Heading size (default --bk-type-lead, the size of a card heading).
 * @cssprop --bk-chart-heading-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-chart-heading-color - Heading colour (default --bk-text).
 * @cssprop --bk-chart-description-color - Description colour (default --bk-text-muted).
 * @cssprop --bk-chart-toggle-color - Colour of the "Show as table" button (default --bk-link).
 * @cssprop --bk-chart-tooltip-bg - Tooltip background (default --bk-layer-overlay-bg).
 * @cssprop --bk-chart-tooltip-border - Tooltip border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-chart-tooltip-shadow - Tooltip shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-chart-tooltip-max-width - Tooltip width cap (default --bk-popup-width-md).
 */
export class BkChartLine extends LitElement {
  static properties = {
    data: { attribute: false },
    series: { attribute: false },
    x: {},
    xType: { attribute: "x-type" },
    xLabel: { attribute: "x-label" },
    xFormat: { attribute: "x-format", type: Object },
    area: { type: Boolean, reflect: true },
    zero: { type: Boolean, reflect: true },
    labels: { type: Boolean, reflect: true },
    seriesLabels: { attribute: "series-labels", reflect: true },
    reference: { type: Number },
    referenceLabel: { attribute: "reference-label" },
    heading: {},
    level: { type: Number },
    description: {},
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    valueFormat: { attribute: "value-format", type: Object },
  };

  /** Rows, one per x position. */
  declare data: ChartRow[];
  /** The series to draw, in fixed colour order (default: every numeric field except `x`). */
  declare series: ChartSeries[];
  /** Field of a row holding the x value (default `date`). */
  declare x: string;
  /** `time` (Dates, epoch ms, ISO strings), `category` (evenly spaced labels) or `linear` numbers. Default: detected. */
  declare xType: ChartLineXType | undefined;
  /** Column header of the x values in the data table (default "Category"). */
  declare xLabel: string | undefined;
  /** Intl.DateTimeFormat options for dates in tooltip and table (default: medium date, with time below a day). */
  declare xFormat: Intl.DateTimeFormatOptions | undefined;
  /** Soft area wash under each line (best for a single series). */
  declare area: boolean;
  /** Starts the value axis at zero (always on with `area`). */
  declare zero: boolean;
  /** Prints the last value at each line end. */
  declare labels: boolean;
  /** `auto` (default): the name of each series at its line end, for two to four series. `none`: only the legend names them. */
  declare seriesLabels: "auto" | "none";
  /** Value of a horizontal reference line (target, limit, average). */
  declare reference: number | undefined;
  /** Label of the reference line (default "Reference"). */
  declare referenceLabel: string | undefined;
  /** Visible title; names the figure. */
  declare heading: string | undefined;
  /** Makes the heading a heading of this level (1–6). */
  declare level: number | undefined;
  /** One line under the heading. */
  declare description: string | undefined;
  /** Shows the data table instead of the plot. */
  declare table: boolean;
  /** Plot only: no heading row and no table toggle. */
  declare bare: boolean;
  /** Intl.NumberFormat options for values. */
  declare valueFormat: Intl.NumberFormatOptions | undefined;

  private i18n = new LocalizeController(this);
  private chart = new ChartController(this);
  private hot = -1;
  private active = 0;
  private ring = false;
  private order: number[] = [];
  /** The layout of the last render, for pointer and focus handlers. */
  private layoutCache: ReturnType<BkChartLine["layout"]> | null = null;

  constructor() {
    super();
    this.data = [];
    this.series = [];
    this.x = "date";
    this.area = false;
    this.zero = false;
    this.labels = false;
    this.seriesLabels = "auto";
    this.table = false;
    this.bare = false;
  }

  static styles = [base, ...chartStyles, css`
    .plot { height: var(--bk-chart-height); }
    .line { fill: none; stroke: var(--_c); stroke-width: var(--bk-chart-line-width); stroke-linejoin: round; stroke-linecap: round; }
    .area { fill: var(--_c); opacity: var(--bk-chart-area-opacity); stroke: none; }
    .dot { fill: var(--_c); stroke: var(--bk-chart-surface); stroke-width: var(--bk-chart-ring); }
    .crosshair { stroke: var(--bk-chart-axis); stroke-width: 1; shape-rendering: crispEdges; pointer-events: none; }
    .reference { stroke: var(--bk-chart-reference); stroke-width: 1; stroke-dasharray: 4 3; shape-rendering: crispEdges; }
    .reference-label { fill: var(--bk-chart-reference); paint-order: stroke; stroke: var(--bk-chart-surface); stroke-width: 3px; stroke-linejoin: round; }
    .band { fill: transparent; outline: none; }
    .band:focus-visible { stroke: none; }
    .focus { stroke: var(--bk-accent-solid); stroke-width: var(--bk-focus-width); shape-rendering: crispEdges; }
    @media (forced-colors: active) {
      .line { stroke: CanvasText; } .area { fill: CanvasText; } .dot { fill: CanvasText; stroke: Canvas; }
      .line[data-slot="2"] { stroke-dasharray: 6 3; } .line[data-slot="3"] { stroke-dasharray: 2 3; }
      .line[data-slot="4"] { stroke-dasharray: 8 3 2 3; } .line[data-slot="5"] { stroke-dasharray: 12 4; }
      .crosshair, .reference { stroke: GrayText; } .focus { stroke: Highlight; }
    }
  `];

  /** The series in effect (given, or inferred from the first row). */
  get effectiveSeries(): ChartSeries[] {
    return inferSeries(this.series, this.data, this.x);
  }

  /** The x type in effect. */
  get effectiveXType(): ChartLineXType {
    if (this.xType) return this.xType;
    const v = this.data?.find((r) => r?.[this.x] !== undefined && r?.[this.x] !== null)?.[this.x];
    if (v instanceof Date) return "time";
    if (typeof v === "string") return /^\d{4}-\d{2}(-\d{2})?([T ][\d:.]+)?(Z|[+-][\d:]+)?$/.test(v) && !Number.isNaN(Date.parse(v)) ? "time" : "category";
    if (typeof v === "number") return "linear";
    return "category";
  }

  private xValue(row: ChartRow, i: number, type: ChartLineXType): number {
    if (type === "category") return i;
    return type === "time" ? toTime(row[this.x]) : (num(row[this.x]) ?? NaN);
  }

  /** Data step below a day: show times. */
  private subDay(): boolean {
    if (this.effectiveXType !== "time") return false;
    const ts = (this.data ?? []).map((r) => toTime(r[this.x])).filter(Number.isFinite).sort((a, b) => a - b);
    for (let i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] < 86_400_000 && ts[i] !== ts[i - 1]) return true;
    return ts.some((t) => { const d = new Date(t); return d.getHours() + d.getMinutes() !== 0; });
  }

  private xText(row: ChartRow): string {
    const type = this.effectiveXType;
    const v = row?.[this.x];
    if (type === "time") return formatTime(this.i18n.locale, toTime(v), this.xFormat, this.subDay());
    if (type === "linear") return formatValue(this.i18n.locale, num(v));
    return v === undefined || v === null ? "" : String(v);
  }

  private fmt(v: number | null) {
    return formatValue(this.i18n.locale, v, this.valueFormat);
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("data") || changed.has("x") || changed.has("xType")) {
      const type = this.effectiveXType;
      const rows = this.data ?? [];
      this.order = rows.map((_, i) => i).filter((i) => Number.isFinite(this.xValue(rows[i], i, type)))
        .sort((a, b) => this.xValue(rows[a], a, type) - this.xValue(rows[b], b, type));
      this.active = Math.min(this.active, Math.max(0, this.order.length - 1));
      this.hot = -1;
    }
  }

  /* ---------------------------------------------------------------- geometry */

  private layout() {
    const W = this.chart.width, H = this.chart.height;
    const s = this.chart.specs;
    const fs = s.labelSize, font = s.font;
    const locale = this.i18n.locale;
    const series = this.effectiveSeries;
    const rows = this.data ?? [];
    const type = this.effectiveXType;
    const order = this.order;
    const xs = order.map((i) => this.xValue(rows[i], i, type));
    const vals = series.map((se) => order.map((i) => num(rows[i][se.key])));

    let lo = Infinity, hi = -Infinity;
    for (const vs of vals) for (const v of vs) if (v !== null) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    if (this.reference !== undefined && Number.isFinite(this.reference)) { lo = Math.min(lo, this.reference); hi = Math.max(hi, this.reference); }
    if (!Number.isFinite(lo)) { lo = 0; hi = 1; }
    const y0 = fs / 2 + 2, y1 = H - (fs + 10);
    const ticks = niceTicks(lo, hi, Math.max(2, Math.round((y1 - y0) / 48)), this.zero || this.area);
    const fmtTick = axisFormatter(locale, ticks.ticks, this.valueFormat);
    const x0 = Math.ceil(Math.max(...ticks.ticks.map((t) => measureText(fmtTick(t), fs, font))) + 8);

    // Right margin: end labels (series names for 2–4 series, last values with `labels`)
    const k = series.length;
    const lastIdx = vals.map((vs) => { for (let i = vs.length - 1; i >= 0; i--) if (vs[i] !== null) return i; return -1; });
    const endText = series.map((se, j) => {
      const parts: string[] = [];
      if (k >= 2 && k <= 4 && this.seriesLabels !== "none") parts.push(se.label);
      if (this.labels && lastIdx[j] >= 0) parts.push(this.fmt(vals[j][lastIdx[j]]));
      return parts.join(" ");
    });
    const yScale = linearScale([ticks.min, ticks.max], [y1, y0]);
    // End labels: dropped as a set when any two collide (no nudging away from their lines)
    let ends = series.map((_, j) => ({ j, y: lastIdx[j] >= 0 ? yScale(vals[j][lastIdx[j]]!) : NaN, text: endText[j], i: lastIdx[j] }))
      .filter((e) => e.text && Number.isFinite(e.y));
    const ys = ends.map((e) => e.y).sort((a, b) => a - b);
    if (ys.some((y, i) => i && y - ys[i - 1] < fs + 2)) ends = [];
    const endW = Math.max(0, ...ends.map((e) => measureText(e.text, fs, font)));
    let x1 = W - Math.max(8, endW ? endW + 12 : 0);
    if (x1 - x0 < 160) { x1 = W - 8; ends = []; } // too narrow: legend + tooltip carry identity

    const xmin = xs[0] ?? 0, xmax = xs[xs.length - 1] ?? 1;
    const xScale = linearScale(xmin === xmax ? [xmin - 1, xmax + 1] : [xmin, xmax], [x0, x1]);

    // X ticks
    let xTicks: { x: number; text: string }[] = [];
    const count = Math.max(2, Math.floor((x1 - x0) / 90));
    if (type === "time") {
      const t = timeTicks(xmin, xmax, count);
      const f = timeTickFormatter(locale, t.unit);
      xTicks = t.ticks.map((v, i) => ({ x: xScale(v), text: f(v, i) }));
    } else if (type === "linear") {
      const t = niceTicks(xmin, xmax, count, false);
      const f = axisFormatter(locale, t.ticks);
      xTicks = t.ticks.filter((v) => v >= xmin && v <= xmax).map((v) => ({ x: xScale(v), text: f(v) }));
    } else {
      const labels = order.map((i) => this.xText(rows[i]));
      const maxW = Math.max(0, ...labels.map((l) => measureText(l, fs, font)));
      const stepPx = order.length > 1 ? (x1 - x0) / (order.length - 1) : x1 - x0;
      const every = Math.max(1, Math.ceil((maxW + 12) / Math.max(1, stepPx)));
      xTicks = labels.map((l, i) => ({ x: xScale(i), text: l })).filter((_, i) => i % every === 0);
    }
    // Keep edge labels inside the box
    xTicks = xTicks.filter((t) => {
      const w = measureText(t.text, fs, font) / 2;
      return t.x - w >= 0 && t.x + w <= W;
    });

    const endsAt = ends.map((e) => ({ ...e, x: xScale(xs[e.i]) }));

    return { W, H, x0, x1, y0, y1, xs, vals, ticks, fmtTick, yScale, xScale, xTicks, ends: endsAt, series, type };
  }

  /* ---------------------------------------------------------------- interaction */

  private pointLabel(idx: number): string {
    const row = this.data[this.order[idx]];
    const parts = this.effectiveSeries.map((se) => `${se.label} ${this.fmt(num(row[se.key]))}`);
    return `${this.xText(row)}: ${parts.join(", ")}`;
  }

  private tooltipAt(idx: number, L: ReturnType<BkChartLine["layout"]>) {
    const row = this.data[this.order[idx]];
    const series = this.effectiveSeries;
    const rows = series.map((se, j) => ({ label: se.label, value: this.fmt(num(row[se.key])), color: seriesColor(se, j, series.length), marker: "line" as const }));
    return { title: this.xText(row), rows, x: L.xScale(L.xs[idx]), y: L.y0, placement: "beside" as const };
  }

  private onMove(e: PointerEvent) {
    const L = this.layoutCache;
    if (!L || !L.xs.length) return;
    const svgEl = e.currentTarget as SVGSVGElement;
    const px = e.clientX - svgEl.getBoundingClientRect().left;
    const idx = nearestIndex(L.xs, L.xScale.invert(px));
    if (idx === this.hot) return;
    this.hot = idx;
    this.chart.showTooltip(this.tooltipAt(idx, L));
  }

  private onLeave() {
    if (this.renderRoot.querySelector(".band:focus")) return;
    this.hot = -1;
    this.chart.hideTooltip();
  }

  private onFocus(e: FocusEvent, idx: number) {
    this.active = idx;
    this.hot = idx;
    this.ring = (e.target as Element).matches(":focus-visible");
    if (this.layoutCache) this.chart.showTooltip(this.tooltipAt(idx, this.layoutCache));
  }

  private onBlur() {
    this.ring = false;
    this.hot = -1;
    this.chart.hideTooltip();
  }

  private async onKey(e: KeyboardEvent) {
    const n = this.order.length;
    if (!n) return;
    let i = this.active;
    const page = Math.max(1, Math.round(n / 10));
    switch (e.key) {
      case "ArrowRight": case "ArrowUp": i = Math.min(n - 1, i + 1); break;
      case "ArrowLeft": case "ArrowDown": i = Math.max(0, i - 1); break;
      case "PageUp": i = Math.min(n - 1, i + page); break;
      case "PageDown": i = Math.max(0, i - page); break;
      case "Home": i = 0; break;
      case "End": i = n - 1; break;
      case "Escape": this.chart.hideTooltip(); return;
      default: return;
    }
    e.preventDefault();
    this.active = i;
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector<SVGElement>(`.band[data-i="${i}"]`)?.focus();
  }

  /* ---------------------------------------------------------------- render */

  private tableModel(): TableModel {
    const locale = this.i18n.locale;
    const series = this.effectiveSeries;
    return {
      caption: this.heading || chartT(locale, "chartData"),
      columns: [this.xLabel || chartT(locale, "chartCategory"), ...series.map((s) => s.label)],
      rows: this.order.map((i) => [this.xText(this.data[i]), ...series.map((s) => this.fmt(num(this.data[i][s.key])))]),
    };
  }

  private renderPlot(): TemplateResult {
    if (!this.chart.width || !this.chart.height) return html`<div class="plot" part="plot"></div>`;
    const locale = this.i18n.locale;
    const s = this.chart.specs;
    const fs = s.labelSize, font = s.font;
    if (!this.order.length || !this.effectiveSeries.length) {
      this.layoutCache = null;
      return renderEmptyPlot(locale, this.chart.width, this.chart.height);
    }
    const L = this.layout();
    this.layoutCache = L;
    const { xScale: X, yScale: Y } = L;
    const base0 = Y(Math.max(L.ticks.min, Math.min(0, L.ticks.max)));

    const grid = L.ticks.ticks.map((t) => svg`<line class=${t === 0 ? "axis" : "grid"} x1=${L.x0} x2=${L.x1} y1=${Math.round(Y(t)) + 0.5} y2=${Math.round(Y(t)) + 0.5}></line>
      <text class="tick" x=${L.x0 - 8} y=${Y(t)} dy="0.32em" text-anchor="end">${L.fmtTick(t)}</text>`);
    const xLabels = L.xTicks.map((t) => svg`<text class="tick" x=${t.x} y=${L.y1 + fs + 4} text-anchor="middle">${t.text}</text>`);
    const baseline = L.ticks.min !== 0 ? svg`<line class="axis" x1=${L.x0} x2=${L.x1} y1=${Math.round(L.y1) + 0.5} y2=${Math.round(L.y1) + 0.5}></line>` : nothing;

    // Lines (broken at missing values), areas, isolated points
    const paths = L.series.map((se, j) => {
      const segs: [number, number][][] = [];
      let cur: [number, number][] = [];
      L.vals[j].forEach((v, i) => {
        if (v === null) { if (cur.length) segs.push(cur); cur = []; }
        else cur.push([X(L.xs[i]), Y(v)]);
      });
      if (cur.length) segs.push(cur);
      const d = segs.filter((p) => p.length > 1).map((p) => `M${p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L")}`).join("");
      const area = this.area ? segs.filter((p) => p.length > 1).map((p) =>
        `M${p[0][0].toFixed(1)},${base0}L${p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L")}L${p[p.length - 1][0].toFixed(1)},${base0}Z`).join("") : "";
      const singles = segs.filter((p) => p.length === 1).map(([[x, y]]) => svg`<circle class="dot" cx=${x} cy=${y} r=${s.marker / 2}></circle>`);
      const style = styleMap({ "--_c": seriesColor(se, j, L.series.length) });
      const slot = seriesSlot(se, j);
      return svg`<g style=${style}>${area ? svg`<path class="area" d=${area}></path>` : nothing}<path class="line" data-slot=${slot} d=${d}></path>${singles}</g>`;
    });

    const ref = this.reference !== undefined && Number.isFinite(this.reference) ? (() => {
      const y = Math.round(Y(this.reference!)) + 0.5;
      const label = this.referenceLabel || chartT(locale, "chartReference");
      const text = fitText(`${label} ${this.fmt(this.reference!)}`, L.x1 - L.x0, fs, font);
      // The label goes to the end where the lines keep furthest from it.
      const w = measureText(text, fs, font);
      const clearance = (from: number, to: number) => Math.min(Infinity, ...L.vals.flatMap((vs) => vs.map((v, i) => {
        const x = X(L.xs[i]);
        return v === null || x < from || x > to ? Infinity : Math.abs(Y(v) - (y - fs / 2 - 4));
      })));
      const right = clearance(L.x1 - w, L.x1) >= clearance(L.x0, L.x0 + w);
      return svg`<line class="reference" x1=${L.x0} x2=${L.x1} y1=${y} y2=${y}></line>
        <text class="reference-label" x=${right ? L.x1 : L.x0 + 4} y=${y - 4} text-anchor=${right ? "end" : "start"}>${text}</text>`;
    })() : nothing;

    const ends = L.ends.map((e) => svg`<text x=${e.x + 8} y=${e.y} dy="0.32em">${e.text}</text>`);

    // Crosshair + markers at the hot index
    const h = this.hot;
    const cross = h >= 0 && h < L.xs.length ? svg`<line class=${this.ring ? "focus" : "crosshair"} x1=${Math.round(X(L.xs[h])) + 0.5} x2=${Math.round(X(L.xs[h])) + 0.5} y1=${L.y0} y2=${L.y1}></line>
      ${L.series.map((se, j) => L.vals[j][h] === null ? nothing : svg`<circle class="dot" style=${styleMap({ "--_c": seriesColor(se, j, L.series.length) })}
        cx=${X(L.xs[h])} cy=${Y(L.vals[j][h]!)} r=${s.marker / 2 + s.ring / 2}></circle>`)}` : nothing;

    // Keyboard targets: one band per x, roving tabindex
    const n = L.xs.length;
    const bands = L.xs.map((xv, i) => {
      const left = i ? (X(L.xs[i - 1]) + X(xv)) / 2 : L.x0;
      const right = i < n - 1 ? (X(xv) + X(L.xs[i + 1])) / 2 : L.x1;
      return svg`<rect class="band" data-i=${i} role="img" aria-label=${this.pointLabel(i)} tabindex=${i === this.active ? 0 : -1}
        x=${left} y=${L.y0} width=${Math.max(1, right - left)} height=${L.y1 - L.y0} @focus=${(e: FocusEvent) => this.onFocus(e, i)} @blur=${this.onBlur}></rect>`;
    });

    return html`<div class="plot" part="plot">
      <svg width=${L.W} height=${L.H} role="group" aria-label=${this.heading || chartT(locale, "chartData")}
        @pointermove=${this.onMove} @pointerleave=${this.onLeave} @keydown=${this.onKey}>
        <g aria-hidden="true">${grid}${baseline}${xLabels}</g>
        <g aria-hidden="true">${paths}${ref}${ends}${cross}</g>
        <g>${bands}</g>
      </svg>
    </div>`;
  }

  render() {
    const series = this.effectiveSeries;
    const legend = series.length >= 2
      ? html`<bk-chart-legend marker="line" .items=${series.map((s, i) => ({ label: s.label, color: seriesColor(s, i, series.length) }))}></bk-chart-legend>`
      : nothing;
    return renderFrame({
      locale: this.i18n.locale,
      heading: this.heading, level: this.level, description: this.description, bare: this.bare,
      table: this.table, onToggle: () => { this.table = !this.table; this.chart.hideTooltip(); },
      legend, plot: this.renderPlot(), model: this.tableModel(), tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? undefined,
    });
  }
}

define("bk-chart-line", BkChartLine);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-line": BkChartLine; }
}
