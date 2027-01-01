import { css, html, nothing, svg } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { emitDetail } from "../internal/events.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { resolveFields, fieldLabel, fieldValue, tooltipFieldsConverter } from "../charts/fields.js";
import { axisFormatter, formatTime, formatValue, timeTickFormatter } from "../charts/format.js";
import { formatPercent } from "../internal/intl.js";
import { linearScale, nearestIndex, niceTicks, ticksFrom, timeTicks } from "../charts/scale.js";
import { Brush } from "../charts/brush.js";
import { markColor, markExtent, markStyles, marksSummary, readMarks, renderMarks } from "../charts/marks.js";
import { changeText, rankChangeText, trendSummary } from "../charts/summary.js";
import { ChartController, chartStyles, inferSeries, measureText, num, renderEmptyPlot, renderFrame, seriesColor, seriesSlot, textureDefs } from "../charts/frame.js";
import "./bk-chart-legend.js";
import { StateController } from "../internal/state.js";
import "../icons/set/compare.js";
import "#bk/i18n/parts/en/components/bk-chart-line.js";
import "#bk/i18n/parts/de/components/bk-chart-line.js";
adoptChartTokens();
function toTime(v) {
  if (v instanceof Date)
    return v.getTime();
  if (typeof v === "number")
    return v;
  if (typeof v === "string")
    return Date.parse(v);
  return NaN;
}
class BkChartLine extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
    series: { attribute: false, hasChanged: dataChanged },
    x: {},
    xType: { attribute: "x-type" },
    xLabel: { attribute: "x-label" },
    xFormat: { attribute: "x-format", type: Object },
    variant: { reflect: true, useDefault: true },
    zero: { type: Boolean, reflect: true },
    labels: { type: Boolean, reflect: true },
    seriesLabels: { attribute: "series-labels", reflect: true, useDefault: true },
    compare: { attribute: false, hasChanged: dataChanged },
    compareLabel: { attribute: "compare-label" },
    selectable: { type: Boolean, reflect: true },
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
    range: { state: true },
    heading: {},
    level: { type: Number },
    description: {},
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    valueFormat: { attribute: "value-format", type: Object },
    tooltipFields: { attribute: "tooltip-fields", converter: tooltipFieldsConverter },
    yDirection: { attribute: "y-direction", reflect: true, useDefault: true },
    min: { type: Number },
    toggleable: { type: Boolean, reflect: true },
    persistKey: { attribute: "persist-key" },
    gaps: { reflect: true, useDefault: true }
  };
  i18n = new LocalizeController(this);
  chart = new ChartController(this);
  hot = -1;
  active = 0;
  ring = false;
  order = [];
  /** The points in view: `order`, cut to the zoomed range. */
  view = [];
  viewStart = 0;
  cmpOrder = [];
  sub = false;
  brush = new Brush((a, b) => this.applyRange(a, b));
  /** The event marks of the last render, in x order. */
  markPoints = [];
  /** The mark element under the pointer or with focus. */
  hotMark = null;
  /** The position of the mark that has the tab stop. */
  markFocus = 0;
  /** The layout of the last render, for pointer and focus handlers. */
  layoutCache = null;
  /** The default of `variant`. A subclass overrides it: Lit keeps the first value as the default and does not reflect it. */
  get defaultVariant() {
    return "line";
  }
  constructor() {
    super();
    this.data = [];
    this.series = [];
    this.x = "date";
    this.variant = this.defaultVariant;
    this.zero = false;
    this.labels = false;
    this.seriesLabels = "auto";
    this.table = false;
    this.bare = false;
    this.selectable = false;
    this.showSummary = false;
    this.range = null;
    this.yDirection = "up";
    this.toggleable = false;
    this.gaps = "break";
  }
  /** The keys that the user chooses to show. Null: the series without `hidden`. */
  shown = null;
  stored = new StateController(this, () => this.toggleable && this.persistKey && `chart-series:${this.persistKey}`, {
    onChange: (v) => {
      this.shown = Array.isArray(v) ? v : null;
    }
  });
  /** True when the value axis runs down (lines only, not stacked). */
  get down() {
    return this.yDirection === "down" && this.stackMode === "none";
  }
  /** The keys of the visible series, in series order. Without `toggleable`: every series. */
  get visibleKeys() {
    const all = this.effectiveSeries;
    if (!this.toggleable)
      return all.map((s) => s.key);
    const want = this.shown ? all.filter((s) => this.shown.includes(s.key)) : all.filter((s) => !s.hidden);
    return (want.length ? want : all.slice(0, 1)).map((s) => s.key);
  }
  onLegend(e) {
    e.stopPropagation();
    const series = this.effectiveSeries;
    const se = series[e.detail.index];
    if (!se)
      return;
    const on = new Set(this.visibleKeys);
    if (e.detail.pressed)
      on.add(se.key);
    else
      on.delete(se.key);
    if (!on.size)
      return;
    const visible = series.filter((s) => on.has(s.key)).map((s) => s.key);
    this.shown = visible;
    this.stored.set(visible);
    this.hot = -1;
    this.chart.hideTooltip();
    this.requestUpdate();
    emitDetail(this, "change", { visible });
  }
  /** How the chart stacks its series: lines do not. */
  /** True when each line has an area wash. */
  get filled() {
    return this.variant !== "line";
  }
  get stackMode() {
    return "none";
  }
  /** Restores the full range (after a zoom). Fires `select` with a null range. */
  reset() {
    if (!this.range)
      return;
    this.range = null;
    this.brush.cancel();
    this.chart.hideTooltip();
    emitDetail(this, "select", { from: null, to: null, fromIndex: -1, toIndex: -1 });
  }
  applyRange(a, b) {
    const fa = this.viewStart + a, fb = this.viewStart + b;
    const rows = this.data;
    const detail = { from: rows[this.order[fa]]?.[this.x], to: rows[this.order[fb]]?.[this.x], fromIndex: this.order[fa], toIndex: this.order[fb] };
    if (emitDetail(this, "select", detail, true)) {
      this.range = [fa, fb];
      this.chart.hideTooltip();
    }
    this.requestUpdate();
  }
  static styles = [base, ...chartStyles, css`
    .plot { height: var(--bk-chart-height); }
    .line { fill: none; stroke: var(--_bk-chart-c); stroke-width: var(--bk-chart-line-width); stroke-linejoin: round; stroke-linecap: round; }
    .area { fill: var(--_bk-chart-c); opacity: var(--bk-chart-area-opacity); stroke: none; }
    .dot { fill: var(--_bk-chart-c); stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: var(--bk-chart-ring); }
    .crosshair { stroke: var(--bk-chart-axis); stroke-width: 1; shape-rendering: crispEdges; pointer-events: none; }
    .gap { stroke-dasharray: var(--bk-chart-line-gap-dash, none); }
    .compare { stroke-dasharray: 6 4; opacity: var(--bk-chart-compare-opacity); }
    .layer { fill: var(--_bk-chart-c); stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: var(--bk-chart-surface-gap); stroke-linejoin: round; }
    .selection { fill: var(--bk-accent-solid); fill-opacity: var(--bk-chart-band-opacity); stroke: var(--bk-accent-solid); stroke-width: 1; shape-rendering: crispEdges; pointer-events: none; }
    :host([selectable]) svg { touch-action: pan-y; }
    .reference { stroke: var(--bk-chart-reference); stroke-width: 1; stroke-dasharray: 4 3; shape-rendering: crispEdges; }
    .reference-label { fill: var(--bk-chart-reference); paint-order: stroke; stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: 3px; stroke-linejoin: round; }
    .band { fill: transparent; outline: none; }
    .band:focus-visible { stroke: none; }
    .mark-hit { fill: transparent; outline: none; cursor: pointer; }
    .mark-hit:focus-visible { stroke: var(--bk-accent-solid); stroke-width: var(--bk-focus-width); }
    .focus { stroke: var(--bk-accent-solid); stroke-width: var(--bk-focus-width); shape-rendering: crispEdges; }
    @media (forced-colors: active) {
      .layer { fill: CanvasText; stroke: Canvas; }
      .layer[data-slot="2"] { fill: url(#bk-tex-2); } .layer[data-slot="3"] { fill: url(#bk-tex-3); }
      .layer[data-slot="4"] { fill: url(#bk-tex-4); } .layer[data-slot="5"] { fill: url(#bk-tex-5); }
      .layer[data-slot="6"] { fill: url(#bk-tex-6); } .layer[data-slot="7"] { fill: url(#bk-tex-7); }
      .layer[data-slot="8"] { fill: url(#bk-tex-8); }
      .selection { fill: Highlight; stroke: Highlight; }
      .line { stroke: CanvasText; } .area { fill: CanvasText; } .dot { fill: CanvasText; stroke: Canvas; }
      .line[data-slot="2"] { stroke-dasharray: 6 3; } .line[data-slot="3"] { stroke-dasharray: 2 3; }
      .line[data-slot="4"] { stroke-dasharray: 8 3 2 3; } .line[data-slot="5"] { stroke-dasharray: 12 4; }
      .crosshair, .reference { stroke: GrayText; } .focus, .mark-hit:focus-visible { stroke: Highlight; }
    }
  `, markStyles];
  /** The series in use (set by the app, or derived from the first row). */
  get effectiveSeries() {
    return inferSeries(this.series, this.data, this.x);
  }
  /** The x type in use. */
  get effectiveXType() {
    if (this.xType)
      return this.xType;
    return this.chart.keep("xType", () => this.readXType());
  }
  readXType() {
    const v = this.data?.find((r) => r?.[this.x] !== void 0 && r?.[this.x] !== null)?.[this.x];
    if (v instanceof Date)
      return "time";
    if (typeof v === "string")
      return /^\d{4}-\d{2}(-\d{2})?([T ][\d:.]+)?(Z|[+-][\d:]+)?$/.test(v) && !Number.isNaN(Date.parse(v)) ? "time" : "category";
    if (typeof v === "number")
      return "linear";
    return "category";
  }
  xValue(row, i, type) {
    if (type === "category")
      return i;
    return type === "time" ? toTime(row[this.x]) : num(row[this.x]) ?? NaN;
  }
  /** Data step below a day: the chart shows times. */
  computeSubDay() {
    if (this.effectiveXType !== "time")
      return false;
    const ts = (this.data ?? []).map((r) => toTime(r[this.x])).filter(Number.isFinite).sort((a, b) => a - b);
    for (let i = 1; i < ts.length; i++)
      if (ts[i] - ts[i - 1] < 864e5 && ts[i] !== ts[i - 1])
        return true;
    return ts.some((t) => {
      const d = new Date(t);
      return d.getHours() + d.getMinutes() !== 0;
    });
  }
  xText(row) {
    const type = this.effectiveXType;
    const v = row?.[this.x];
    if (type === "time")
      return formatTime(this.i18n.locale, toTime(v), this.xFormat, this.sub);
    if (type === "linear")
      return formatValue(this.i18n.locale, num(v));
    return v === void 0 || v === null ? "" : String(v);
  }
  fmt(v) {
    return formatValue(this.i18n.locale, v, this.valueFormat);
  }
  /** A value for the tooltip and the name of a point: a missing value is "no value", not a dash. */
  valueText(v) {
    return v === null ? chartT(this.i18n.locale, "chartNoValue") : this.fmt(v);
  }
  willUpdate(changed) {
    const dataChanged2 = changed.has("data") || changed.has("x") || changed.has("xType");
    if (dataChanged2) {
      const type = this.effectiveXType;
      const rows = this.data ?? [];
      this.sub = this.computeSubDay();
      this.order = rows.map((_, i) => i).filter((i) => Number.isFinite(this.xValue(rows[i], i, type))).sort((a, b) => this.xValue(rows[a], a, type) - this.xValue(rows[b], b, type));
      if (this.range && this.range[1] >= this.order.length)
        this.range = null;
    }
    if (dataChanged2 || changed.has("compare")) {
      const type = this.effectiveXType;
      const rows = this.compare ?? [];
      const ks = rows.map((r, i) => this.xValue(r, i, type));
      const idx = rows.map((_, i) => i);
      this.cmpOrder = ks.every(Number.isFinite) ? idx.sort((a, b) => ks[a] - ks[b]) : idx;
    }
    if (dataChanged2 || changed.has("range")) {
      this.viewStart = this.range?.[0] ?? 0;
      this.view = this.range ? this.order.slice(this.range[0], this.range[1] + 1) : this.order;
      this.active = Math.min(this.active, Math.max(0, this.view.length - 1));
      this.hot = -1;
    }
  }
  /* ---------------------------------------------------------------- geometry */
  /** The compared value of series `j` at point `p` of the view. */
  compareAt(j, p) {
    const row = this.compare?.[this.cmpOrder[this.viewStart + p]];
    const se = this.effectiveSeries[j];
    return row && se ? num(row[se.key]) : null;
  }
  layout() {
    const W = this.chart.width, H = this.chart.height;
    const s = this.chart.specs;
    const fs = s.labelSize, font = s.font;
    const locale = this.i18n.locale;
    const series = this.effectiveSeries;
    const rows = this.data ?? [];
    const type = this.effectiveXType;
    const order = this.view;
    const stack = this.stackMode;
    const xs = order.map((i) => this.xValue(rows[i], i, type));
    const visible = new Set(this.visibleKeys);
    const on = series.map((se) => visible.has(se.key));
    const raw = series.map((se, j) => order.map((i) => on[j] ? num(rows[i][se.key]) : null));
    const cmp = this.compare?.length ? series.map((_, j) => order.map((_2, p) => on[j] ? this.compareAt(j, p) : null)) : null;
    const totals = order.map((_, p) => raw.reduce((a, vs) => a + Math.max(0, vs[p] ?? 0), 0));
    let vals = raw;
    if (stack !== "none") {
      const run = order.map(() => 0);
      vals = raw.map((vs) => vs.map((v, p) => {
        run[p] += Math.max(0, v ?? 0);
        return stack === "percent" ? totals[p] ? run[p] / totals[p] : 0 : run[p];
      }));
    }
    let lo = Infinity, hi = -Infinity;
    for (const vs of vals)
      for (const v of vs)
        if (v !== null) {
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
    for (const vs of cmp ?? [])
      for (const v of vs)
        if (v !== null) {
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
    const marks = readMarks(this);
    const ext = markExtent(marks);
    if (ext) {
      lo = Math.min(lo, ext[0]);
      hi = Math.max(hi, ext[1]);
    }
    if (!Number.isFinite(lo)) {
      lo = 0;
      hi = 1;
    }
    const y0 = fs / 2 + 2, y1 = H - (fs + 10 + s.clear);
    const count = Math.max(2, Math.round((y1 - y0) / 48));
    const whole = stack !== "percent" && [...raw, ...cmp ?? []].every((vs) => vs.every((v) => v === null || Number.isInteger(v)));
    const down = this.down;
    const floor = Number.isFinite(this.min) ? Math.min(lo, this.min) : down && whole ? lo : NaN;
    if (Number.isFinite(floor))
      lo = floor;
    const nice = stack === "percent" ? niceTicks(0, 1, Math.min(count, 5)) : niceTicks(lo, hi, count, this.zero || this.filled && !down || stack !== "none", whole);
    const ticks = stack === "none" && Number.isFinite(floor) && floor >= nice.min && !this.zero ? ticksFrom(nice, floor) : nice;
    const fmtTick = axisFormatter(locale, ticks.ticks, stack === "percent" ? { style: "percent" } : this.valueFormat);
    const x0 = Math.ceil(Math.max(...ticks.ticks.map((t) => measureText(fmtTick(t), fs, font))) + 8);
    const k = on.filter(Boolean).length;
    const lastIdx = vals.map((vs, j) => {
      if (!on[j])
        return -1;
      for (let i = vs.length - 1; i >= 0; i--)
        if (vs[i] !== null)
          return i;
      return -1;
    });
    const endText = series.map((se, j) => {
      const parts = [];
      if (k >= 2 && k <= 4 && this.seriesLabels !== "none")
        parts.push(se.label);
      if (this.labels && lastIdx[j] >= 0)
        parts.push(this.fmt(raw[j][lastIdx[j]]));
      return parts.join(" ");
    });
    const yScale = linearScale([ticks.min, ticks.max], down ? [y0, y1] : [y1, y0]);
    const endY = (j) => {
      const i = lastIdx[j];
      if (i < 0)
        return NaN;
      return yScale(stack === "none" ? vals[j][i] : (vals[j][i] + (j ? vals[j - 1][i] : 0)) / 2);
    };
    let ends = series.map((_, j) => ({ j, y: endY(j), text: endText[j], i: lastIdx[j] })).filter((e) => e.text && Number.isFinite(e.y));
    const ys = ends.map((e) => e.y).sort((a, b) => a - b);
    if (ys.some((y, i) => i && y - ys[i - 1] < fs + 2))
      ends = [];
    const endW = Math.max(0, ...ends.map((e) => measureText(e.text, fs, font)));
    let x1 = W - Math.max(8, endW ? endW + 12 : 0);
    if (x1 - x0 < 160) {
      x1 = W - 8;
      ends = [];
    }
    const xmin = xs[0] ?? 0, xmax = xs[xs.length - 1] ?? 1;
    const xScale = linearScale(xmin === xmax ? [xmin - 1, xmax + 1] : [xmin, xmax], [x0, x1]);
    let xTicks = [];
    const width = (tick) => measureText(tick.text, fs, font);
    const inside = (tick) => tick.x - width(tick) / 2 >= 0 && tick.x + width(tick) / 2 <= W;
    const xCount = Math.max(2, Math.floor((x1 - x0) / 90));
    if (type === "time") {
      const t = timeTicks(xmin, xmax, xCount);
      const f = timeTickFormatter(locale, t.unit);
      xTicks = t.ticks.map((v, i) => ({ x: xScale(v), text: f(v, i) }));
    } else if (type === "linear") {
      for (let count2 = xCount; count2 <= xCount + 4; count2++) {
        const t = niceTicks(xmin, xmax, count2, false);
        const f = axisFormatter(locale, t.ticks);
        const found = t.ticks.filter((v) => v >= xmin && v <= xmax).map((v) => ({ x: xScale(v), text: f(v) })).filter(inside);
        const apart = found.every((tick, i) => !i || tick.x - found[i - 1].x >= (width(tick) + width(found[i - 1])) / 2 + 8);
        if (count2 === xCount || apart)
          xTicks = found;
        if (xTicks.length > 1)
          break;
      }
    } else {
      const labels = order.map((i) => this.xText(rows[i]));
      const maxW = Math.max(0, ...labels.map((l) => measureText(l, fs, font)));
      const stepPx = order.length > 1 ? (x1 - x0) / (order.length - 1) : x1 - x0;
      const every = Math.max(1, Math.ceil((maxW + 12) / Math.max(1, stepPx)));
      xTicks = labels.map((l, i) => ({ x: xScale(i), text: l })).filter((_, i) => i % every === 0);
    }
    xTicks = xTicks.filter(inside);
    const endsAt = ends.map((e) => ({ ...e, x: xScale(xs[e.i]) }));
    return { W, H, x0, x1, y0, y1, xs, vals, raw, cmp, totals, marks, stack, ticks, fmtTick, yScale, xScale, xTicks, ends: endsAt, series, type, on, down };
  }
  /* ---------------------------------------------------------------- summary */
  summaryText() {
    if (this.summary !== void 0)
      return this.summary;
    const locale = this.i18n.locale;
    const shown = new Set(this.visibleKeys);
    const series = this.effectiveSeries.filter((se) => shown.has(se.key));
    const order = this.view;
    if (!order.length || !series.length)
      return "";
    const rows = this.data;
    const at = order.map((i) => this.xText(rows[i]));
    const fmt = (v) => this.fmt(v);
    const parts = [];
    if (this.stackMode === "none") {
      series.slice(0, 4).forEach((se) => parts.push(trendSummary(locale, se.label, order.map((i, p) => ({ at: at[p], value: num(rows[i][se.key]) })), fmt, this.down ? "down" : "up")));
    } else {
      const totals = order.map((i) => series.reduce((a, se) => a + Math.max(0, num(rows[i][se.key]) ?? 0), 0));
      const sums = series.map((se) => order.reduce((a, i) => a + Math.max(0, num(rows[i][se.key]) ?? 0), 0));
      const all = sums.reduce((a, v) => a + v, 0);
      const top = sums.indexOf(Math.max(...sums));
      parts.push(chartT(locale, "chartSummaryLayers", {
        label: this.heading || chartT(locale, "chartData"),
        count: series.length,
        top: series[top].label,
        share: new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(all ? sums[top] / all : 0),
        first: fmt(totals[0]),
        last: fmt(totals[totals.length - 1])
      }));
    }
    if (this.compare?.length && this.stackMode === "none") {
      const j = this.effectiveSeries.indexOf(series[0]);
      const now = order.reduce((a, i) => a + (num(rows[i][series[0].key]) ?? 0), 0);
      const before = order.reduce((a, _, p) => a + (this.compareAt(j, p) ?? 0), 0);
      const change = this.down ? rankChangeText(locale, now / order.length, before / order.length, fmt) : changeText(locale, now, before, fmt);
      parts.push(chartT(locale, "chartSummaryCompare", { previous: this.compareLabel || chartT(locale, "chartPrevious"), change }));
    }
    const sub = this.sub;
    parts.push(marksSummary(locale, readMarks(this), (v) => this.fmt(v), (raw) => this.effectiveXType === "time" ? formatTime(locale, toTime(raw), this.xFormat, sub) : String(raw)));
    return parts.filter(Boolean).join(" ");
  }
  /* ---------------------------------------------------------------- interaction */
  pointLabel(idx) {
    const row = this.data[this.view[idx]];
    const shown = new Set(this.visibleKeys);
    const parts = this.effectiveSeries.filter((se) => shown.has(se.key)).map((se) => `${se.label} ${this.valueText(num(row[se.key]))}`);
    const extra = resolveFields(this.tooltipFields).map((f) => `${fieldLabel(f)} ${fieldValue(this.i18n.locale, row, f)}`);
    return `${this.xText(row)}: ${parts.concat(extra).join(", ")}`;
  }
  tooltipAt(idx, L) {
    const locale = this.i18n.locale;
    const row = this.data[this.view[idx]];
    const series = this.effectiveSeries;
    const rows = [];
    const delta = (now, before) => (L.down ? rankChangeText : changeText)(locale, now, before, (n) => this.fmt(n));
    series.forEach((se, j) => {
      if (!L.on[j])
        return;
      const color = seriesColor(se, j, series.length);
      const v = num(row[se.key]);
      const share = L.stack === "percent" && v !== null && L.totals[idx] ? ` \xB7 ${formatPercent(locale, Math.max(0, v) / L.totals[idx], 1)}` : "";
      const prev = L.down && !L.cmp && idx > 0 ? L.raw[j][idx - 1] : null;
      const step = v !== null && prev !== null ? ` (${delta(v, prev)})` : "";
      rows.push({ label: se.label, value: this.valueText(v) + share + step, color, marker: L.stack === "none" ? "line" : "rect" });
      const before = L.cmp?.[j][idx];
      if (L.cmp && before !== void 0) {
        const change = v !== null && before !== null ? ` (${delta(v, before)})` : "";
        rows.push({ label: `${series.length > 1 ? `${se.label} \xB7 ` : ""}${this.compareLabel || chartT(locale, "chartPrevious")}`, value: this.valueText(before) + change, color, marker: "line" });
      }
    });
    if (L.stack !== "none" && series.length > 1)
      rows.push({ label: chartT(locale, "chartTotal"), value: this.fmt(L.totals[idx]) });
    for (const f of resolveFields(this.tooltipFields))
      rows.push({ label: fieldLabel(f), value: fieldValue(locale, row, f) });
    return { title: this.xText(row), rows, x: L.xScale(L.xs[idx]), y: L.y0, placement: "beside" };
  }
  /** The point index nearest to a pointer event. */
  indexAt(e) {
    const L = this.layoutCache;
    if (!L || !L.xs.length)
      return -1;
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    return nearestIndex(L.xs, L.xScale.invert(px));
  }
  onMove(e) {
    if (e.target.classList?.contains("mark-hit"))
      return;
    const L = this.layoutCache;
    const idx = this.indexAt(e);
    if (idx < 0 || !L)
      return;
    if (this.selectable && this.brush.pointerMove(idx))
      this.requestUpdate();
    if (idx === this.hot)
      return;
    this.hot = idx;
    this.chart.showTooltip(this.tooltipAt(idx, L));
  }
  onDown(e) {
    if (!this.selectable || e.button !== 0)
      return;
    const idx = this.indexAt(e);
    if (idx >= 0)
      this.brush.pointerDown(idx);
  }
  onUp(e) {
    if (!this.selectable)
      return;
    const idx = this.indexAt(e);
    if (idx >= 0)
      this.brush.pointerUp(idx);
    this.requestUpdate();
  }
  onLeave() {
    if (this.renderRoot.querySelector(".band:focus"))
      return;
    this.hot = -1;
    this.chart.hideTooltip();
  }
  onFocus(e, idx) {
    this.active = idx;
    this.hot = idx;
    this.ring = e.target.matches(":focus-visible");
    if (this.layoutCache)
      this.chart.showTooltip(this.tooltipAt(idx, this.layoutCache));
  }
  onBlur() {
    this.ring = false;
    this.hot = -1;
    this.chart.hideTooltip();
  }
  async onKey(e) {
    if (e.target.classList?.contains("mark-hit"))
      return this.onMarkKey(e);
    const n = this.view.length;
    if (!n)
      return;
    let i = this.active;
    const page = Math.max(1, Math.round(n / 10));
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        i = Math.min(n - 1, i + 1);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        i = Math.max(0, i - 1);
        break;
      case "PageUp":
        i = Math.min(n - 1, i + page);
        break;
      case "PageDown":
        i = Math.max(0, i - page);
        break;
      case "Home":
        i = 0;
        break;
      case "End":
        i = n - 1;
        break;
      case "Enter":
        if (this.selectable && this.brush.commit(i)) {
          e.preventDefault();
          this.requestUpdate();
        }
        return;
      case "Escape":
        if (this.selectable && this.brush.cancel()) {
          e.stopPropagation();
          this.requestUpdate();
        }
        this.chart.hideTooltip();
        return;
      default:
        return;
    }
    e.preventDefault();
    if (this.selectable) {
      if (e.shiftKey)
        this.brush.extend(this.active, i);
      else
        this.brush.follow(i);
    }
    this.active = i;
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector(`.band[data-i="${i}"]`)?.focus();
  }
  /* ---------------------------------------------------------------- event marks */
  markAt(p) {
    const raw = p.spec.value;
    return this.effectiveXType === "time" ? formatTime(this.i18n.locale, toTime(raw), this.xFormat, this.sub) : String(raw);
  }
  fireMark(kind, p) {
    const el = p.spec.el;
    return emitDetail(this, "mark", { kind, mark: el, id: el.id, value: p.spec.value, label: p.spec.label || p.spec.short }, kind === "select");
  }
  markEnter(i, focus = false) {
    const p = this.markPoints[i];
    if (!p?.spec.el)
      return;
    if (focus)
      this.markFocus = i;
    if (this.hotMark === p.spec.el)
      return;
    if (this.hotMark) {
      const old = this.markPoints.find((q) => q.spec.el === this.hotMark);
      if (old)
        this.fireMark("leave", old);
    }
    this.hotMark = p.spec.el;
    this.hot = -1;
    this.chart.showTooltip({
      title: this.markAt(p),
      x: p.x,
      y: p.box.y,
      placement: "beside",
      rows: [{ label: p.spec.label, value: p.spec.short, color: markColor(p.spec.tone) }]
    });
    this.fireMark("enter", p);
  }
  /** The pointer or the focus leaves mark `i`. The mark stays active while it still has the other one. */
  markLeave(e, i) {
    const p = this.markPoints[i];
    const target = e.currentTarget;
    if (!p || this.hotMark !== p.spec.el)
      return;
    if (e.type === "pointerleave" ? target.matches(":focus") : target.matches(":hover"))
      return;
    this.hotMark = null;
    this.chart.hideTooltip();
    this.fireMark("leave", p);
  }
  async onMarkKey(e) {
    const n = this.markPoints.length;
    if (!n)
      return;
    let i = Math.min(this.markFocus, n - 1);
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        i = Math.min(n - 1, i + 1);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        i = Math.max(0, i - 1);
        break;
      case "Home":
        i = 0;
        break;
      case "End":
        i = n - 1;
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        this.fireMark("select", this.markPoints[i]);
        return;
      case "Escape":
        this.chart.hideTooltip();
        return;
      default:
        return;
    }
    e.preventDefault();
    this.markFocus = i;
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector(`.mark-hit[data-m="${i}"]`)?.focus();
  }
  /** The hit areas of the event marks: at least `--bk-chart-hit-min` around the label, and one tab stop for all. */
  renderMarkHits(points) {
    this.markPoints = points;
    const min = this.chart.specs.hitMin;
    const locale = this.i18n.locale;
    const focus = Math.min(this.markFocus, points.length - 1);
    return points.map((p, i) => {
      const w = Math.max(p.box.w, min), h = Math.max(p.box.h, min);
      const x = Math.round(p.box.x + p.box.w / 2 - w / 2), y = Math.round(p.box.y + p.box.h / 2 - h / 2);
      return svg`<rect class="mark-hit" data-m=${i} role="button" tabindex=${i === focus ? 0 : -1}
        aria-label=${chartT(locale, "chartMarkAt", { label: p.spec.label || p.spec.short, value: this.markAt(p) })}
        x=${x} y=${y} width=${w} height=${h}
        @pointerenter=${() => this.markEnter(i)} @pointerleave=${(e) => this.markLeave(e, i)}
        @pointerdown=${(e) => e.stopPropagation()} @click=${() => this.fireMark("select", p)}
        @focus=${() => this.markEnter(i, true)} @blur=${(e) => this.markLeave(e, i)}></rect>`;
    });
  }
  /* ---------------------------------------------------------------- render */
  tableModel() {
    const locale = this.i18n.locale;
    const series = this.effectiveSeries;
    const stacked = this.stackMode !== "none" && series.length > 1;
    const cmpLabel = this.compareLabel || chartT(locale, "chartPrevious");
    const withCmp = !!this.compare?.length;
    const columns = [this.xLabel || chartT(locale, "chartCategory")];
    for (const se of series) {
      columns.push(se.label);
      if (withCmp)
        columns.push(`${se.label} \xB7 ${cmpLabel}`, `${se.label} \xB7 ${chartT(locale, "chartChange")}`);
    }
    if (stacked)
      columns.push(chartT(locale, "chartTotal"));
    const extra = resolveFields(this.tooltipFields);
    for (const f of extra)
      columns.push(fieldLabel(f));
    const rows = this.order.map((i, p) => {
      const cells = [this.xText(this.data[i])];
      series.forEach((se, j) => {
        const v = num(this.data[i][se.key]);
        cells.push(this.fmt(v));
        if (withCmp) {
          const before = this.compareAt(j, p - this.viewStart);
          cells.push(this.fmt(before), v !== null && before !== null ? (this.down ? rankChangeText : changeText)(locale, v, before, (n) => this.fmt(n)) : "\u2013");
        }
      });
      if (stacked)
        cells.push(this.fmt(series.reduce((a, se) => a + Math.max(0, num(this.data[i][se.key]) ?? 0), 0)));
      for (const f of extra)
        cells.push(fieldValue(locale, this.data[i], f));
      return cells;
    });
    return { caption: this.heading || chartT(locale, "chartData"), columns, rows };
  }
  renderPlot() {
    if (!this.chart.width || !this.chart.height)
      return html`<div class="plot" part="plot"></div>`;
    const locale = this.i18n.locale;
    const s = this.chart.specs;
    const fs = s.labelSize, font = s.font;
    if (!this.view.length || !this.effectiveSeries.length) {
      this.layoutCache = null;
      return renderEmptyPlot(locale, this.chart.width, this.chart.height);
    }
    const L = this.chart.keep("layout", () => this.layout());
    this.layoutCache = L;
    const { xScale: X, yScale: Y } = L;
    const base0 = L.down ? L.y1 : Y(Math.max(L.ticks.min, Math.min(0, L.ticks.max)));
    const grid = L.ticks.ticks.map((t) => svg`<line class=${t === 0 && !L.down ? "axis" : "grid"} x1=${L.x0} x2=${L.x1} y1=${Math.round(Y(t)) + 0.5} y2=${Math.round(Y(t)) + 0.5}></line>
      <text class="tick" x=${L.x0 - 8} y=${Y(t)} dy="0.32em" text-anchor="end">${L.fmtTick(t)}</text>`);
    const xLabels = L.xTicks.map((t) => svg`<text class="tick" x=${t.x} y=${L.y1 + fs + 4 + s.clear} text-anchor="middle">${t.text}</text>`);
    const baseline = L.ticks.min !== 0 || L.down ? svg`<line class="axis" x1=${L.x0} x2=${L.x1} y1=${Math.round(L.y1) + 0.5} y2=${Math.round(L.y1) + 0.5}></line>` : nothing;
    const pathD = (pts) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L");
    const segments = (vs) => {
      const segs = [];
      let cur = [];
      vs.forEach((v, i) => {
        if (v === null) {
          if (cur.length)
            segs.push(cur);
          cur = [];
        } else
          cur.push([X(L.xs[i]), Y(v)]);
      });
      if (cur.length)
        segs.push(cur);
      return segs;
    };
    const paths = L.series.map((se, j) => {
      if (!L.on[j])
        return nothing;
      const style = { "--_bk-chart-c": seriesColor(se, j, L.series.length) };
      const slot = seriesSlot(se, j);
      if (L.stack !== "none") {
        const top = L.xs.map((xv, i) => [X(xv), Y(L.vals[j][i])]);
        const bottom = L.xs.map((xv, i) => [X(xv), j ? Y(L.vals[j - 1][i]) : base0]).reverse();
        return svg`<g style=${styleMap(style)}><path class="layer" data-slot=${slot} d=${`M${pathD(top)}L${pathD(bottom)}Z`}></path></g>`;
      }
      const segs = segments(L.vals[j]);
      const d = segs.filter((p) => p.length > 1).map((p) => `M${pathD(p)}`).join("");
      const connect = (se.gaps ?? this.gaps) === "connect";
      const gaps = connect ? segs.slice(1).map((p, k) => `M${pathD([segs[k][segs[k].length - 1], p[0]])}`).join("") : "";
      const runs = connect && segs.length > 1 ? [segs.flat()] : segs.filter((p) => p.length > 1);
      const area = this.filled ? runs.map((p) => `M${p[0][0].toFixed(1)},${base0}L${pathD(p)}L${p[p.length - 1][0].toFixed(1)},${base0}Z`).join("") : "";
      const singles = segs.filter((p) => p.length === 1).map(([[x, y]]) => svg`<circle class="dot" cx=${x} cy=${y} r=${s.marker / 2}></circle>`);
      const before = L.cmp ? segments(L.cmp[j]).filter((p) => p.length > 1).map((p) => `M${pathD(p)}`).join("") : "";
      return svg`<g style=${styleMap(style)}>${area ? svg`<path class="area" d=${area}></path>` : nothing}${before ? svg`<path class="line compare" d=${before}></path>` : nothing}<path class="line" data-slot=${slot} d=${d}></path>${gaps ? svg`<path class="line gap" d=${gaps}></path>` : nothing}${singles}</g>`;
    });
    const type = L.type;
    const labels = type === "category" ? this.view.map((i) => this.xText(this.data[i])) : [];
    const specs = this.hotMark ? L.marks.map((m) => m.el === this.hotMark ? { ...m, active: true } : m) : L.marks;
    const marks = renderMarks(specs, {
      vertical: true,
      inset: s.clear,
      hitMin: s.hitMin,
      x0: L.x0,
      x1: L.x1,
      y0: L.y0,
      y1: L.y1,
      fs,
      font,
      value: Y,
      fmt: (v) => this.fmt(v),
      span: (raw) => {
        let t;
        if (type === "category")
          t = labels.indexOf(String(raw));
        else
          t = type === "time" ? toTime(raw) : num(raw) ?? NaN;
        if (!Number.isFinite(t) || t < 0)
          return null;
        const px = X(t);
        return [px, px];
      }
    }, locale);
    const ends = L.ends.map((e) => svg`<text x=${e.x + 8} y=${e.y} dy="0.32em">${e.text}</text>`);
    const sel = this.brush.span;
    const selection = sel && this.selectable ? svg`<rect class="selection" x=${X(L.xs[sel[0]])} y=${L.y0} width=${Math.max(1, X(L.xs[sel[1]]) - X(L.xs[sel[0]]))} height=${L.y1 - L.y0}></rect>` : nothing;
    const h = this.hot;
    const cross = h >= 0 && h < L.xs.length ? svg`<line class=${this.ring ? "focus" : "crosshair"} x1=${Math.round(X(L.xs[h])) + 0.5} x2=${Math.round(X(L.xs[h])) + 0.5} y1=${L.y0} y2=${L.y1}></line>
      ${L.series.map((se, j) => !L.on[j] || L.vals[j][h] === null ? nothing : svg`<circle class="dot" style=${styleMap({ "--_bk-chart-c": seriesColor(se, j, L.series.length) })}
        cx=${X(L.xs[h])} cy=${Y(L.vals[j][h])} r=${s.marker / 2 + s.ring / 2}></circle>`)}` : nothing;
    const n = L.xs.length;
    const bands = L.xs.map((xv, i) => {
      const left = i ? (X(L.xs[i - 1]) + X(xv)) / 2 : L.x0;
      const right = i < n - 1 ? (X(xv) + X(L.xs[i + 1])) / 2 : L.x1;
      return svg`<rect class="band" data-i=${i} role="img" aria-label=${this.pointLabel(i)} tabindex=${i === this.active ? 0 : -1}
        x=${left} y=${L.y0} width=${Math.max(1, right - left)} height=${L.y1 - L.y0} @focus=${(e) => this.onFocus(e, i)} @blur=${this.onBlur}></rect>`;
    });
    return html`<div class="plot" part="plot">
      <svg width=${L.W} height=${L.H} role="group" aria-label=${this.heading || chartT(locale, "chartData")}
        @pointermove=${this.onMove} @pointerleave=${this.onLeave} @pointerdown=${this.onDown} @pointerup=${this.onUp} @keydown=${this.onKey}>
        ${L.stack !== "none" ? textureDefs() : nothing}
        <g aria-hidden="true">${grid}${baseline}${xLabels}</g>
        <g aria-hidden="true">${marks.back}${selection}${paths}${marks.front}${ends}${cross}</g>
        <g>${bands}</g>
        <g>${this.renderMarkHits(marks.points)}</g>
      </svg>
    </div>`;
  }
  selectionStatus() {
    if (!this.selectable)
      return void 0;
    const locale = this.i18n.locale;
    const sp = this.brush.span;
    const text = (i) => this.xText(this.data[this.view[i]] ?? {});
    if (sp)
      return sp[0] === sp[1] ? chartT(locale, "chartSelectionStart", { from: text(sp[0]) }) : chartT(locale, "chartSelectionRange", { from: text(sp[0]), to: text(sp[1]) });
    if (this.range)
      return chartT(locale, "chartZoomed", { from: text(0), to: text(this.view.length - 1) });
    return "";
  }
  render() {
    const locale = this.i18n.locale;
    const series = this.effectiveSeries;
    const compare = !!this.compare?.length && this.stackMode === "none";
    const shown = this.toggleable ? new Set(this.visibleKeys) : null;
    const items = series.map((s, i) => ({ label: s.label, color: seriesColor(s, i, series.length), pressed: shown ? shown.has(s.key) : void 0 }));
    if (compare)
      items.push({ label: this.compareLabel || chartT(locale, "chartPrevious"), color: items[0]?.color, pattern: "dashed" });
    const legend = items.length >= 2 ? html`<bk-chart-legend marker=${this.stackMode === "none" ? "line" : "rect"} .items=${items} @change=${this.onLegend}></bk-chart-legend>` : nothing;
    const tools = this.range ? html`<div class="tools"><button type="button" class="toggle interactive" part="reset" @click=${() => this.reset()}>${chartT(locale, "chartResetZoom")}</button></div>` : nothing;
    return renderFrame({
      locale,
      heading: this.heading,
      level: this.level,
      description: this.description,
      bare: this.bare,
      table: this.table,
      onToggle: () => {
        this.table = !this.table;
        this.chart.hideTooltip();
      },
      legend,
      plot: this.renderPlot(),
      model: this.chart.keep("table", () => this.tableModel()),
      tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? void 0,
      summary: this.chart.keep("summary", () => this.summaryText()),
      showSummary: this.showSummary,
      tools,
      status: this.selectionStatus()
    });
  }
}
define("bk-chart-line", BkChartLine);
export {
  BkChartLine
};
//# sourceMappingURL=bk-chart-line.js.map
