import { css, html, nothing, svg } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { emitDetail } from "../internal/events.js";
import { LinkController } from "../internal/link.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { resolveFields, fieldLabel, fieldValue, tooltipFieldsConverter } from "../charts/fields.js";
import { axisFormatter, formatTime, formatValue } from "../charts/format.js";
import { formatPercent } from "../internal/intl.js";
import { bandScale, linearScale, niceStep, niceTicks } from "../charts/scale.js";
import { Brush } from "../charts/brush.js";
import { markExtent, markStyles, marksSummary, readMarks, renderMarks } from "../charts/marks.js";
import { categorySummary, changeText } from "../charts/summary.js";
import { ChartController, barPath, chartStyles, fitText, inferSeries, measureText, num, renderEmptyPlot, renderFrame, seriesColor, seriesSlot, textureDefs } from "../charts/frame.js";
import "./bk-chart-legend.js";
import "#bk/i18n/parts/en/components/bk-chart-bar.js";
import "#bk/i18n/parts/de/components/bk-chart-bar.js";
adoptChartTokens();
function alignedTicks(start, lo, hi) {
  const m = Math.round((start.max - start.min) / start.step);
  const z = Math.round(-start.min / start.step);
  lo = Math.min(0, lo);
  hi = Math.max(0, hi);
  if (hi > 0 && m - z <= 0 || lo < 0 && z <= 0)
    return null;
  const raw = Math.max(hi > 0 ? hi / (m - z) : 0, lo < 0 ? -lo / z : 0);
  const step = niceStep(raw || 1, 1);
  const ticks = Array.from({ length: m + 1 }, (_, k) => Number(((k - z) * step).toPrecision(12)));
  return { min: ticks[0], max: ticks[m], step, ticks };
}
class BkChartBar extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
    series: { attribute: false, hasChanged: dataChanged },
    x: {},
    xLabel: { attribute: "x-label" },
    detail: {},
    detailLabel: { attribute: "detail-label" },
    orientation: { reflect: true, useDefault: true },
    mode: { reflect: true, useDefault: true },
    labels: { type: Boolean, reflect: true },
    seriesLabels: { attribute: "series-labels", reflect: true, useDefault: true },
    contiguous: { type: Boolean, reflect: true },
    compare: { attribute: false, hasChanged: dataChanged },
    compareLabel: { attribute: "compare-label" },
    selectable: { type: Boolean, reflect: true },
    href: {},
    target: {},
    rel: {},
    clickable: { type: Boolean, reflect: true },
    current: { reflect: true },
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
    range: { state: true },
    heading: {},
    level: { type: Number },
    description: {},
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    variant: { reflect: true, useDefault: true },
    valueFormat: { attribute: "value-format", type: Object },
    tooltipFields: { attribute: "tooltip-fields", converter: tooltipFieldsConverter }
  };
  i18n = new LocalizeController(this);
  chart = new ChartController(this, ".plot", {}, () => this.orientation === "horizontal");
  hot = null;
  active = { i: 0, j: 0 };
  ring = false;
  viewStart = 0;
  viewRows = [];
  layoutCache = null;
  brush = new Brush((a, b) => this.applyRange(a, b));
  links = new LinkController(this);
  constructor() {
    super();
    this.data = [];
    this.series = [];
    this.x = "label";
    this.orientation = "vertical";
    this.mode = "grouped";
    this.labels = false;
    this.seriesLabels = "auto";
    this.contiguous = false;
    this.table = false;
    this.bare = false;
    this.variant = "default";
    this.selectable = false;
    this.clickable = false;
    this.showSummary = false;
    this.range = null;
  }
  /** Back to all categories (after a zoom). Fires `select` with a null range. */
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
    const detail = { from: this.data[fa]?.[this.x], to: this.data[fb]?.[this.x], fromIndex: fa, toIndex: fb };
    if (emitDetail(this, "select", detail, true)) {
      this.range = [fa, fb];
      this.chart.hideTooltip();
    }
    this.requestUpdate();
  }
  /** How a category reacts to a click: a link (`href`), a button (`clickable`), or nothing. */
  get pickMode() {
    if (this.selectable)
      return null;
    return this.href !== void 0 ? "link" : this.clickable ? "button" : null;
  }
  /** The value of a category in `current`, `select` and the `href` template (a date as its ISO string). */
  rawKey(v) {
    return v instanceof Date ? v.toISOString() : v === void 0 || v === null ? "" : String(v);
  }
  isCurrent(row) {
    const c = this.current;
    if (c === void 0 || c === null || c === "")
      return false;
    const v = row?.[this.x];
    return this.rawKey(v) === c || v instanceof Date && this.rawKey(v).startsWith(c) || this.category(row) === c;
  }
  /**
   * The `href` of the link of a category: the template with the values of its row. A template of one field takes the
   * value as it is. Null when a field of the template has no value in the row.
   */
  categoryHref(row) {
    const template = this.href ?? "";
    const known = (key) => key in row || key === "x";
    const field = (key) => key in row ? row[key] : row[this.x];
    const blank = (v) => v === void 0 || v === null || v === "";
    const whole = /^\{([\w-]+)\}$/.exec(template);
    if (whole && known(whole[1])) {
      const v = field(whole[1]);
      return blank(v) ? null : this.rawKey(v);
    }
    let missing = false;
    const href = template.replace(/\{([\w-]+)\}/g, (m, key) => {
      if (!known(key))
        return m;
      const v = field(key);
      if (blank(v))
        missing = true;
      return encodeURIComponent(this.rawKey(v));
    });
    return missing ? null : href;
  }
  /** True when no series of the row has a value: the category draws placeholders and has no link or button. */
  isEmpty(row) {
    return this.effectiveSeries.every((se) => num(row?.[se.key]) === null);
  }
  /** The second label of a category (the `detail` field), or an empty string. */
  detailText(row) {
    if (!this.detail)
      return "";
    const v = row?.[this.detail];
    if (v instanceof Date)
      return formatTime(this.i18n.locale, v.getTime());
    return v === void 0 || v === null ? "" : String(v);
  }
  /** The name of a category in tooltips and accessible names: the category and its second label. */
  categoryName(row) {
    const category = this.category(row), detail = this.detailText(row);
    return detail ? chartT(this.i18n.locale, "chartCategoryDetail", { category, detail }) : category;
  }
  /** True when the chart reserves room for the mark of a chosen category (links, buttons, or `current`). */
  get marksCurrent() {
    return this.pickMode !== null || this.current !== void 0 && this.current !== null && this.current !== "";
  }
  /** Fires `select` for the category `i` of the view. When no listener cancels the event, the category becomes `current`. */
  choose(i) {
    const index = this.viewStart + i;
    const category = this.data[index]?.[this.x];
    const detail = { category, index, from: category, to: category, fromIndex: index, toIndex: index };
    if (emitDetail(this, "select", detail, true))
      this.current = this.rawKey(category);
  }
  /** The name of the link or button of a category: the category and its values. */
  categoryLabel(i) {
    const bars = this.layoutCache?.bars.filter((b) => b.i === i) ?? [];
    const text = bars.map((b) => this.markLabel(b, false)).join("; ");
    return this.extraFields.length && bars.length ? `${text}; ${this.extraText(this.viewRows[i])}` : text;
  }
  static styles = [base, ...chartStyles, css`
    .plot { height: var(--bk-chart-height); }
    :host([orientation="horizontal"]) .plot { height: auto; }
    .ghost { fill: var(--_bk-chart-c); fill-opacity: var(--bk-chart-band-opacity); stroke: var(--_bk-chart-c); stroke-width: 1; }
    .selection { fill: var(--bk-accent-solid); fill-opacity: var(--bk-chart-band-opacity); stroke: var(--bk-accent-solid); stroke-width: 1; shape-rendering: crispEdges; pointer-events: none; }
    :host([selectable]) svg { touch-action: pan-y; }
    /* Categories as links or buttons: one box over the band of each category, its label included. */
    .cats { position: absolute; inset: 0; }
    .cat {
      position: absolute; display: block; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit;
      border-radius: var(--bk-chart-category-radius, var(--bk-radius-sm));
      --_bk-interactive-hover: var(--bk-chart-category-hover, var(--bk-hover));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    .mark.rest { fill: var(--bk-chart-bar-rest, var(--bk-chart-other)); }
    text.current { fill: var(--bk-chart-bar-current-label, var(--bk-text)); font-weight: var(--bk-weight-medium); }
    text.detail { fill: var(--bk-chart-bar-detail, var(--bk-chart-label)); }
    .current-mark { fill: var(--bk-chart-bar-current-mark, var(--bk-accent-solid)); }
    .stub { fill: none; stroke: var(--bk-chart-bar-stub, var(--bk-chart-axis)); stroke-width: 1; }
    .series-line { fill: none; stroke: var(--_bk-chart-c); stroke-width: var(--bk-chart-line-width); stroke-linejoin: round; stroke-linecap: round; pointer-events: none; }
    .dot { fill: var(--_bk-chart-c); stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: var(--bk-chart-ring); pointer-events: none; }
    .dot.hot { fill: oklch(from var(--_bk-chart-c) calc(l + 0.07) c h); }
    .dot.rest { fill: var(--bk-chart-bar-rest, var(--bk-chart-other)); }
    @media (forced-colors: active) {
      .series-line { stroke: Highlight; } .dot, .dot.hot, .dot.rest { fill: Highlight; stroke: Canvas; }
      .ghost { fill: none; stroke: CanvasText; } .selection { fill: Highlight; stroke: Highlight; }
      .mark.rest { fill: GrayText; }
      .current-mark { fill: Highlight; }
      .stub { stroke: GrayText; }
      .cat:hover { outline: var(--bk-border-width) solid Highlight; outline-offset: var(--bk-focus-offset-inset); }
    }
  `, markStyles];
  /** The series in use (set by the app, or derived from the first row). */
  get effectiveSeries() {
    return inferSeries(this.series, this.data, this.x);
  }
  /**
   * True when the categories form a sequence (days, hours, years, bins): dates, numbers, or texts that start with a
   * digit (`2026-11-12`, `08:00`). A sequence can show every n-th label. Names must all show.
   */
  get ordered() {
    return this.contiguous || this.viewRows.every((r) => {
      const v = r?.[this.x];
      return v instanceof Date || typeof v === "number" || /^[-+]?\d/.test(String(v ?? "").trim());
    });
  }
  category(row) {
    const v = row?.[this.x];
    if (v instanceof Date)
      return formatTime(this.i18n.locale, v.getTime());
    return v === void 0 || v === null ? "" : String(v);
  }
  fmt(v) {
    return formatValue(this.i18n.locale, v, this.valueFormat);
  }
  /** A value of the series `se`: its own `format`, else the `value-format` of the chart. */
  fmtSeries(se, v) {
    return formatValue(this.i18n.locale, v, se?.format ?? this.valueFormat);
  }
  /** True when the chart draws the series as a line: `type: "line"` in a vertical chart. */
  isLine(se) {
    return se.type === "line" && this.orientation !== "horizontal";
  }
  /** The number of series that the chart draws as bars. */
  get barSeriesCount() {
    return this.effectiveSeries.filter((se) => !this.isLine(se)).length;
  }
  willUpdate(changed) {
    if (changed.has("data") || changed.has("range")) {
      if (this.range && this.range[1] >= (this.data?.length ?? 0))
        this.range = null;
      this.viewStart = this.range?.[0] ?? 0;
      this.viewRows = this.range ? (this.data ?? []).slice(this.range[0], this.range[1] + 1) : this.data ?? [];
    }
    if (changed.has("data") || changed.has("series") || changed.has("mode") || changed.has("range")) {
      const n = this.viewRows.length, k = this.effectiveSeries.length;
      this.active = { i: Math.min(this.active.i, Math.max(0, n - 1)), j: Math.min(this.active.j, Math.max(0, k - 1)) };
    }
  }
  /* ---------------------------------------------------------------- geometry */
  layout() {
    const { width: W } = this.chart;
    const s = this.chart.specs;
    const series = this.effectiveSeries;
    const rows = this.viewRows;
    const n = rows.length, k = series.length;
    const horizontal = this.orientation === "horizontal";
    const stacked = this.mode !== "grouped";
    const cmpRows = this.compare?.length && !stacked && !this.contiguous ? this.compare : null;
    const percent = this.mode === "percent";
    const isLine = series.map((se) => this.isLine(se));
    const onEnd = series.map((se, j) => isLine[j] && (se.axis === "end" || percent));
    const barPos = [];
    let kb = 0;
    series.forEach((_, j) => {
      barPos[j] = isLine[j] ? -1 : kb++;
    });
    const ghostOf = (i, j) => cmpRows && !isLine[j] ? num(cmpRows[this.viewStart + i]?.[series[j].key]) : null;
    const gh = cmpRows ? 0.5 : 0;
    const marks = readMarks(this);
    const values = rows.map((r) => series.map((se) => num(r[se.key])));
    const totals = values.map((vs) => vs.reduce((a, v, j) => a + (!isLine[j] && v && v > 0 ? v : 0), 0));
    const negTotals = values.map((vs) => vs.reduce((a, v, j) => a + (!isLine[j] && v && v < 0 ? v : 0), 0));
    const locale = this.i18n.locale;
    let lo = 0, hi = 0;
    if (percent)
      hi = 1;
    else if (stacked) {
      lo = Math.min(0, ...negTotals);
      hi = Math.max(0, ...totals);
    } else
      for (const vs of values)
        vs.forEach((v, j) => {
          if (v !== null && !isLine[j]) {
            lo = Math.min(lo, v);
            hi = Math.max(hi, v);
          }
        });
    let lo2 = 0, hi2 = 0;
    for (const vs of values)
      vs.forEach((v, j) => {
        if (v === null || !isLine[j])
          return;
        if (onEnd[j]) {
          lo2 = Math.min(lo2, v);
          hi2 = Math.max(hi2, v);
        } else {
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
      });
    const hasEnd = onEnd.some(Boolean);
    const endFormat = series.find((_, j) => onEnd[j])?.format ?? this.valueFormat;
    if (cmpRows && !percent)
      for (let i = 0; i < n; i++)
        for (let j = 0; j < k; j++) {
          const g = ghostOf(i, j);
          if (g !== null) {
            lo = Math.min(lo, g);
            hi = Math.max(hi, g);
          }
        }
    const ext = percent ? null : markExtent(marks);
    if (ext) {
      lo = Math.min(lo, ext[0]);
      hi = Math.max(hi, ext[1]);
    }
    const fs = s.labelSize, font = s.font;
    const cats = rows.map((r) => this.category(r));
    const details = rows.map((r) => this.detailText(r));
    const hasDetail = details.some(Boolean);
    const catW = Math.max(0, ...cats.map((c) => measureText(c, fs, font)), ...details.map((d) => measureText(d, fs, font)));
    const empty = rows.map((r) => this.isEmpty(r));
    const lineStep = fs + s.clear;
    const markSpace = this.marksCurrent ? s.clear + s.indicator : 0;
    const groupThick = (band) => {
      if (this.contiguous)
        return { t: Math.max(1, band - s.gap), groupW: Math.max(1, band - s.gap) };
      const per = stacked ? 1 : Math.max(1, kb);
      const pad = gh ? s.gap : 0;
      const t2 = Math.max(1, Math.min(s.barMax, (band * 0.72 - s.gap * (per - 1) - per * pad) / (per * (1 + gh))));
      return { t: t2, groupW: per * (t2 * (1 + gh) + pad) + (per - 1) * s.gap };
    };
    let H, x0, x1, y0, y1;
    const labelPad = this.labels ? fs + 4 + s.clear + s.gap : 0;
    let ticks, fmtTick;
    let ticks2 = null, fmtTick2 = (v) => String(v);
    let tilt = 0;
    if (!horizontal) {
      H = this.chart.height;
      y0 = Math.max(labelPad, fs / 2 + 2);
      const valueAxis = (bottom) => {
        const yEnd = H - bottom;
        let tk = niceTicks(lo, hi, Math.max(2, Math.round((yEnd - y0) / 48)));
        if (percent)
          tk = niceTicks(0, 1, 4);
        const fmt = axisFormatter(locale, tk.ticks, percent ? { style: "percent" } : this.valueFormat);
        const tickW = Math.max(...tk.ticks.map((v) => measureText(fmt(v), fs, font)));
        let tk2 = null, fmt2 = fmtTick2, end = W - 4;
        if (hasEnd) {
          tk2 = alignedTicks(tk, lo2, hi2) ?? niceTicks(lo2, hi2, tk.ticks.length - 1);
          fmt2 = axisFormatter(locale, tk2.ticks, endFormat);
          if (this.variant !== "minimal")
            end = W - Math.ceil(Math.max(...tk2.ticks.map((v) => measureText(fmt2(v), fs, font))) + 8);
        }
        return { yEnd, tk, fmt, tk2, fmt2, start: this.variant === "minimal" ? 0 : Math.ceil(tickW + 8), end };
      };
      let axis = valueAxis(fs + 10 + s.clear + (hasDetail ? lineStep : 0) + markSpace);
      const band = (axis.end - axis.start) / Math.max(1, n);
      if (n > 1 && !hasDetail && !this.ordered && catW + 8 > band && band >= (fs + s.clear) * Math.SQRT2) {
        tilt = Math.min(catW, Math.max(fs * 4, H * 0.4 * Math.SQRT2 - fs));
        axis = valueAxis(Math.ceil((tilt + fs) * Math.SQRT1_2) + s.clear + 4 + markSpace);
        const need = Math.min(measureText(cats[0], fs, font), tilt) * Math.SQRT1_2 + fs, half = 1 / (2 * n);
        if (axis.start + (axis.end - axis.start) * half < need)
          axis.start = Math.ceil((need - axis.end * half) / (1 - half));
      }
      ({ yEnd: y1, tk: ticks, fmt: fmtTick, tk2: ticks2, fmt2: fmtTick2, start: x0, end: x1 } = axis);
    } else {
      const per = stacked ? 1 : Math.max(1, kb);
      const groupW2 = this.contiguous ? s.barMax : per * (s.barMax * (1 + gh) + (gh ? s.gap : 0)) + (per - 1) * s.gap;
      const reach = (hasDetail ? lineStep / 2 + fs / 2 : fs / 2) + markSpace;
      const band = Math.max(groupW2 / 0.7, s.hitMin + 8, Math.ceil(2 * reach + 2 * s.clear));
      x0 = Math.ceil(Math.min(catW, W * 0.35) + 8);
      y0 = 2;
      y1 = y0 + n * band;
      H = this.variant === "minimal" ? y1 + 2 : y1 + fs + 10 + s.clear;
      ticks = percent ? niceTicks(0, 1, 4) : niceTicks(lo, hi, Math.max(2, Math.round((W - x0) / 90)));
      fmtTick = axisFormatter(locale, ticks.ticks, percent ? { style: "percent" } : this.valueFormat);
      const lastW = measureText(fmtTick(ticks.ticks[ticks.ticks.length - 1]), fs, font);
      let right = this.variant === "minimal" ? 2 : lastW / 2 + 2;
      if (this.labels && !percent) {
        const maxLabel = Math.max(0, ...values.flatMap((vs, i) => stacked ? [totals[i]] : vs).map((v) => measureText(this.fmt(v), fs, font)));
        right = Math.max(right, maxLabel + 8);
      }
      x1 = W - right;
    }
    let seriesLabels = [];
    if (!horizontal && stacked && !hasEnd && kb >= 2 && kb <= 4 && n > 0 && this.seriesLabels !== "none") {
      const maxW = Math.max(...series.filter((_, j) => !isLine[j]).map((se) => measureText(se.label, fs, font)));
      if (W - x0 - (maxW + 12) >= 200) {
        x1 = W - (maxW + 12);
        seriesLabels = series.map((se, j) => ({ j, y: 0, text: se.label })).filter((l) => !isLine[l.j]);
      }
    }
    if (this.variant === "minimal" && !percent && hi > lo)
      ticks = { ...ticks, min: Math.min(0, lo), max: Math.max(0, hi) };
    if (ticks2 && this.variant === "minimal" && hi2 > lo2)
      ticks2 = { ...ticks2, min: Math.min(0, lo2), max: Math.max(0, hi2) };
    const endScale = ticks2 ? linearScale([ticks2.min, ticks2.max], [y1, y0]) : null;
    const valueScale = horizontal ? linearScale([ticks.min, ticks.max], [x0, x1]) : linearScale([ticks.min, ticks.max], [y1, y0]);
    const bands = horizontal ? bandScale(n, [y0, y1]) : bandScale(n, [x0, x1]);
    const { t, groupW } = groupThick(bands.width);
    const zero = valueScale(0);
    const bars = [];
    const ghosts = [];
    for (let i = 0; i < n; i++) {
      const start = bands.center(i) - groupW / 2;
      let pos = 0, neg = 0;
      const lastPos = stacked ? values[i].reduce((a, v, j) => !isLine[j] && v && v > 0 ? j : a, -1) : -1;
      const lastNeg = stacked ? values[i].reduce((a, v, j) => !isLine[j] && v && v < 0 ? j : a, -1) : -1;
      for (let j = 0; j < k; j++) {
        const raw = values[i][j];
        if (isLine[j]) {
          const cx = bands.center(i), py = raw === null ? zero : (onEnd[j] && endScale ? endScale : valueScale)(raw);
          const m = s.marker, hs = Math.max(s.hitMin, m);
          bars.push({ i, j, value: raw, share: 0, path: "", x: cx - m / 2, y: py - m / 2, w: m, h: m, hx: cx - hs / 2, hy: py - hs / 2, hw: hs, hh: hs, ax: cx, ay: py, stub: "", line: true });
          continue;
        }
        const total = totals[i] || 1;
        const v = raw === null ? null : percent ? Math.max(0, raw) / total : raw;
        const share = raw !== null && totals[i] ? Math.max(0, raw) / totals[i] : 0;
        let a = 0, b = v ?? 0, outer = true, first = true;
        if (stacked && v !== null) {
          if (v >= 0) {
            a = pos;
            b = pos + v;
            first = pos === 0;
            pos = b;
            outer = j === lastPos;
          } else {
            a = neg;
            b = neg + v;
            first = neg === 0;
            neg = b;
            outer = j === lastNeg;
          }
        }
        const slot = t * (1 + gh) + (gh ? s.gap : 0);
        const off = stacked ? start : start + barPos[j] * (slot + s.gap) + (gh ? t * gh + s.gap : 0);
        let pa = valueScale(a), pb = valueScale(b);
        if (stacked && !first && v !== null && v !== 0) {
          const dir = Math.sign(pb - pa);
          pa += dir * s.gap;
          if (Math.sign(pb - pa) !== dir)
            pa = pb;
        }
        const negative = (v ?? 0) < 0;
        let bar;
        if (!horizontal) {
          const y = Math.min(pa, pb), h = Math.abs(pb - pa);
          const end = !outer ? "none" : negative ? "bottom" : "top";
          const hw = stacked ? Math.max(t, Math.min(s.hitMin, bands.width)) : Math.max(t + s.gap, Math.min(s.hitMin, bands.width / Math.max(1, kb)));
          const hx = off + t / 2 - hw / 2;
          const [hy, hh] = stacked ? [y - s.gap / 2, Math.max(h + s.gap, 4)] : [y0, y1 - y0];
          bar = { i, j, value: raw, share, path: v === null ? "" : barPath(off, y, t, h, s.radius, end), x: off, y, w: t, h, hx, hy, hw, hh, ax: off + t / 2, ay: negative ? y + h : y, stub: "" };
        } else {
          const x = Math.min(pa, pb), w = Math.abs(pb - pa);
          const end = !outer ? "none" : negative ? "left" : "right";
          const hh = stacked ? Math.max(t, Math.min(s.hitMin, bands.width)) : Math.max(t + s.gap, Math.min(s.hitMin, bands.width / Math.max(1, k)));
          const hy = off + t / 2 - hh / 2;
          const [hx, hw] = stacked ? [x - s.gap / 2, Math.max(w + s.gap, 4)] : [x0, x1 - x0];
          bar = { i, j, value: raw, share, path: v === null ? "" : barPath(x, off, w, t, s.radius, end), x, y: off, w, h: t, hx, hy, hw, hh, ax: negative ? x : x + w, ay: off + t / 2, stub: "" };
        }
        if (raw === null && (!stacked || empty[i] && j === 0)) {
          const len = Math.max(s.clear, Math.round(t / 2));
          bar.stub = horizontal ? barPath(zero, off, len, t, s.radius, "right") : barPath(off, zero - len, t, len, s.radius, "top");
        }
        bars.push(bar);
        const g = ghostOf(i, j);
        if (g !== null) {
          const gOff = off - t * gh - s.gap, gt = t * gh;
          const pg = valueScale(g), end = g < 0 ? horizontal ? "left" : "bottom" : horizontal ? "right" : "top";
          ghosts.push({ j, path: horizontal ? barPath(Math.min(zero, pg), gOff, Math.abs(pg - zero), gt, s.radius, end) : barPath(gOff, Math.min(zero, pg), gt, Math.abs(pg - zero), s.radius, end) });
        }
      }
    }
    if (seriesLabels.length) {
      const last = bars.filter((b) => b.i === n - 1);
      seriesLabels = seriesLabels.map((l) => {
        const b = last.find((bb) => bb.j === l.j);
        return { ...l, y: b && b.value && b.h >= fs ? b.y + b.h / 2 : NaN };
      }).filter((l) => Number.isFinite(l.y));
      const ys = seriesLabels.map((l) => l.y).sort((a, b) => a - b);
      if (ys.some((y, idx) => idx && y - ys[idx - 1] < fs + 2))
        seriesLabels = [];
    }
    const lines = series.map((_, j) => {
      if (!isLine[j])
        return null;
      let d = "", pen = false;
      for (const b of bars) {
        if (b.j !== j)
          continue;
        if (b.value === null) {
          pen = false;
          continue;
        }
        d += `${pen ? "L" : "M"}${b.ax},${b.ay}`;
        pen = true;
      }
      return { j, d };
    }).filter((l) => l !== null);
    return { H, x0, x1, y0, y1, ticks, fmtTick, ticks2, fmtTick2, endScale, valueScale, bands, bars, ghosts, lines, marks, cmp: !!cmpRows, t, zero, cats, details, hasDetail, empty, lineStep, tilt, values, totals, seriesLabels, horizontal, stacked, percent, series, n, k, kb };
  }
  /* ---------------------------------------------------------------- interaction */
  markLabel(b, extras = true) {
    const se = this.effectiveSeries[b.j];
    const cat = this.categoryName(this.viewRows[b.i]);
    const value = b.value === null ? chartT(this.i18n.locale, "chartNoValue") : this.mode === "percent" && !b.line ? `${formatPercent(this.i18n.locale, b.share, 1)} (${this.fmt(b.value)})` : this.fmtSeries(se, b.value);
    const text = chartT(this.i18n.locale, "chartMark", { category: cat, series: se?.label ?? "", value });
    return extras && this.extraFields.length ? `${text}; ${this.extraText(this.viewRows[b.i])}` : text;
  }
  /** The extra fields of the tooltip (`tooltip-fields`). */
  get extraFields() {
    return resolveFields(this.tooltipFields);
  }
  /** The extra fields of a row as one text: "Prints 12, Likes 3". */
  extraText(row) {
    return this.extraFields.map((f) => `${fieldLabel(f)} ${fieldValue(this.i18n.locale, row, f)}`).join(", ");
  }
  tooltipFor(b) {
    const series = this.effectiveSeries;
    const row = this.viewRows[b.i];
    const locale = this.i18n.locale;
    const total = series.reduce((a, se) => a + (this.isLine(se) ? 0 : Math.max(0, num(row[se.key]) ?? 0)), 0);
    const rows = series.map((se, j) => {
      const v = num(row[se.key]);
      const line = this.isLine(se);
      const value = this.mode === "percent" && v !== null && !line ? `${formatPercent(locale, total ? Math.max(0, v) / total : 0, 1)} \xB7 ${this.fmt(v)}` : this.fmtSeries(se, v);
      return { label: se.label, value, color: seriesColor(se, j, series.length), marker: line ? "line" : "rect", active: j === b.j && series.length > 1 };
    });
    if (this.layoutCache?.cmp) {
      const cmpLabel = this.compareLabel || chartT(locale, "chartPrevious");
      series.forEach((se, j) => {
        if (this.isLine(se))
          return;
        const before = num(this.compare[this.viewStart + b.i]?.[se.key] ?? null);
        const v = num(row[se.key]);
        const change = v !== null && before !== null ? ` (${changeText(locale, v, before, (n) => this.fmt(n))})` : "";
        rows.push({ label: series.length > 1 ? `${se.label} \xB7 ${cmpLabel}` : cmpLabel, value: this.fmt(before) + change, color: seriesColor(se, j, series.length), marker: "rect", active: false });
      });
    }
    if (this.mode !== "grouped" && this.barSeriesCount > 1)
      rows.push({ label: chartT(locale, "chartTotal"), value: this.fmt(total), color: "", marker: "rect", active: false });
    for (const f of this.extraFields)
      rows.push({ label: fieldLabel(f), value: fieldValue(locale, row, f), color: "", marker: "rect", active: false });
    return { title: this.categoryName(row), rows, x: b.ax, y: b.ay };
  }
  enter(b) {
    this.hot = { i: b.i, j: b.j };
    this.chart.showTooltip(this.tooltipFor(b));
  }
  onFocus(e, b) {
    this.active = { i: b.i, j: b.j };
    this.ring = e.target.matches(":focus-visible");
    this.enter(b);
  }
  onBlur() {
    this.ring = false;
    this.hot = null;
    this.chart.hideTooltip();
  }
  onLeave() {
    if (this.renderRoot.querySelector(".hit:focus, .cat:focus"))
      return;
    this.hot = null;
    this.chart.hideTooltip();
  }
  /** The category under a pointer event. */
  indexAt(e) {
    const L = this.layoutCache;
    if (!L || !L.n)
      return -1;
    const r = e.currentTarget.getBoundingClientRect();
    const pos = L.horizontal ? e.clientY - r.top - L.y0 : e.clientX - r.left - L.x0;
    return Math.max(0, Math.min(L.n - 1, Math.floor(pos / L.bands.width)));
  }
  onDown(e) {
    if (!this.selectable || e.button !== 0)
      return;
    const i = this.indexAt(e);
    if (i >= 0)
      this.brush.pointerDown(i);
  }
  onMove(e) {
    if (!this.selectable)
      return;
    const i = this.indexAt(e);
    if (i >= 0 && this.brush.pointerMove(i))
      this.requestUpdate();
  }
  onUp(e) {
    if (!this.selectable)
      return;
    const i = this.indexAt(e);
    if (i >= 0)
      this.brush.pointerUp(i);
    this.requestUpdate();
  }
  async onKey(e) {
    const n = this.viewRows.length, k = this.effectiveSeries.length;
    if (!n || !k)
      return;
    let { i, j } = this.active;
    const h = this.orientation === "horizontal";
    const nextCat = h ? "ArrowDown" : "ArrowRight", prevCat = h ? "ArrowUp" : "ArrowLeft";
    const nextSer = h ? "ArrowRight" : this.mode === "grouped" ? "ArrowDown" : "ArrowUp";
    const prevSer = h ? "ArrowLeft" : this.mode === "grouped" ? "ArrowUp" : "ArrowDown";
    switch (e.key) {
      case nextCat:
        i = Math.min(n - 1, i + 1);
        break;
      case prevCat:
        i = Math.max(0, i - 1);
        break;
      case nextSer:
        j = Math.min(k - 1, j + 1);
        break;
      case prevSer:
        j = Math.max(0, j - 1);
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
    if (this.selectable && i !== this.active.i) {
      if (e.shiftKey)
        this.brush.extend(this.active.i, i);
      else
        this.brush.follow(i);
    }
    this.active = { i, j };
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector(`.hit[data-i="${i}"][data-j="${j}"]`)?.focus();
  }
  /**
   * Keys on the links or buttons of the categories: arrow keys, Home and End move the focus; Escape hides the tooltip.
   * The keys skip a category without a link or button. The chart draws from left to right in every writing direction,
   * and the arrow keys follow the drawing.
   */
  onCategoryKey = async (e) => {
    const from = e.target.closest("a.cat, button.cat");
    const items = [...this.renderRoot.querySelectorAll("a.cat, button.cat")];
    const at = from ? items.indexOf(from) : -1;
    if (at < 0)
      return;
    const h = this.orientation === "horizontal";
    let to = at;
    switch (e.key) {
      case (h ? "ArrowDown" : "ArrowRight"):
        to = Math.min(items.length - 1, at + 1);
        break;
      case (h ? "ArrowUp" : "ArrowLeft"):
        to = Math.max(0, at - 1);
        break;
      case "Home":
        to = 0;
        break;
      case "End":
        to = items.length - 1;
        break;
      case "Escape":
        this.chart.hideTooltip();
        return;
      default:
        return;
    }
    const i = Number(items[to].dataset.i);
    e.preventDefault();
    this.active = { i, j: this.active.j };
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector(`.cat[data-i="${i}"]`)?.focus();
  };
  toggleTable() {
    this.table = !this.table;
    this.chart.hideTooltip();
  }
  /* ---------------------------------------------------------------- render */
  tableModel() {
    const locale = this.i18n.locale;
    const series = this.effectiveSeries;
    const stacked = this.mode !== "grouped" && this.barSeriesCount > 1;
    const cmp = !!this.compare?.length && this.mode === "grouped" && !this.contiguous;
    const line = series.map((se) => this.isLine(se));
    const cmpLabel = this.compareLabel || chartT(locale, "chartPrevious");
    const columns = [this.xLabel || chartT(locale, "chartCategory")];
    if (this.detail)
      columns.push(this.detailLabel || chartT(locale, "chartDetail"));
    series.forEach((se, j) => columns.push(se.label, ...cmp && !line[j] ? [`${se.label} \xB7 ${cmpLabel}`, `${se.label} \xB7 ${chartT(locale, "chartChange")}`] : []));
    if (stacked)
      columns.push(chartT(locale, "chartTotal"));
    const extra = this.extraFields;
    for (const f of extra)
      columns.push(fieldLabel(f));
    const rows = (this.data ?? []).map((r, i) => {
      const vs = series.map((s) => num(r[s.key]));
      const cells = [this.category(r)];
      if (this.detail)
        cells.push(this.detailText(r));
      vs.forEach((v, j) => {
        cells.push(this.fmtSeries(series[j], v));
        if (cmp && !line[j]) {
          const before = num(this.compare[i]?.[series[j].key] ?? null);
          cells.push(this.fmt(before), v !== null && before !== null ? changeText(locale, v, before, (n) => this.fmt(n)) : "\u2013");
        }
      });
      if (stacked)
        cells.push(this.fmt(vs.reduce((a, v, j) => a + (line[j] ? 0 : v ?? 0), 0)));
      for (const f of extra)
        cells.push(fieldValue(locale, r, f));
      return cells;
    });
    return { caption: this.heading || chartT(locale, "chartData"), columns, rows };
  }
  renderPlot() {
    const W = this.chart.width;
    if (!W || !this.chart.height && this.orientation !== "horizontal")
      return html`<div class="plot" part="plot"></div>`;
    const L = this.chart.keep("layout", () => this.layout());
    this.layoutCache = L;
    const s = this.chart.specs;
    const fs = s.labelSize, font = s.font;
    const locale = this.i18n.locale;
    if (!L.n || !L.k)
      return renderEmptyPlot(locale, W, this.chart.height || 120);
    const h = L.horizontal;
    const minimal = this.variant === "minimal";
    const grid = L.ticks.ticks.filter((t) => !minimal || t === 0).map((t) => {
      const p = L.valueScale(t);
      if (minimal)
        return h ? svg`<line class="axis" x1=${Math.round(p) + 0.5} x2=${Math.round(p) + 0.5} y1=${L.y0} y2=${L.y1}></line>` : svg`<line class="axis" x1=${L.x0} x2=${L.x1} y1=${Math.round(p) + 0.5} y2=${Math.round(p) + 0.5}></line>`;
      return h ? svg`<line class=${t === 0 ? "axis" : "grid"} x1=${Math.round(p) + 0.5} x2=${Math.round(p) + 0.5} y1=${L.y0} y2=${L.y1}></line>
          <text class="tick" x=${p} y=${L.y1 + fs + 4 + s.clear} text-anchor="middle">${L.fmtTick(t)}</text>` : svg`<line class=${t === 0 ? "axis" : "grid"} x1=${L.x0} x2=${L.x1} y1=${Math.round(p) + 0.5} y2=${Math.round(p) + 0.5}></line>
          <text class="tick" x=${L.x0 - 8} y=${p} dy="0.32em" text-anchor="end">${L.fmtTick(t)}</text>`;
    });
    const cur = this.viewRows.map((r) => this.isCurrent(r));
    const anyCur = cur.some(Boolean);
    let catLabels;
    const width = (text) => measureText(text, fs, font);
    const currentMark = (cx, w, base2, anchor) => {
      const mw = Math.max(Math.round(w), Math.round(L.t), s.hitMin);
      const x = anchor === "middle" ? Math.round(cx - mw / 2) : Math.round(cx - mw);
      const y = Math.round(base2 + fs * 0.25 + s.clear / 2);
      return svg`<rect class="current-mark" x=${x} y=${y} width=${mw} height=${s.indicator} rx=${s.indicator / 2}></rect>`;
    };
    if (!h && L.tilt) {
      const y = L.y1 + s.clear + fs / 2;
      catLabels = L.cats.map((c, i) => {
        const x = L.bands.center(i);
        const text = fitText(c, Math.min(L.tilt, (x - 2) * Math.SQRT2 - fs), fs, font);
        return svg`<text class=${cur[i] ? "tilted current" : "tilted"} x=${x} y=${y} dy="0.32em" text-anchor="end" transform="rotate(-45 ${x} ${y})">${text}</text>`;
      });
    } else if (!h) {
      const base1 = L.y1 + fs + 4 + s.clear, base2 = base1 + L.lineStep;
      const maxW = Math.max(...L.cats.map(width), ...L.details.map(width));
      const place = (w, i) => Math.min(Math.max(L.bands.center(i), L.x0 + w / 2), L.x1 - w / 2);
      const pick = (every2, from) => L.cats.map((c, i) => {
        if (i < from || (i - from) % every2)
          return null;
        const text = fitText(c, L.bands.width * every2 - 4, fs, font);
        const detail = L.details[i] ? fitText(L.details[i], L.bands.width * every2 - 4, fs, font) : "";
        const w = Math.max(width(text), width(detail));
        return { text, detail, x: place(w, i), w, moved: Math.abs(place(w, i) - L.bands.center(i)) > 0.5 };
      });
      const clear = (shown2) => shown2.filter((p) => p !== null).every((p, j, all) => j === 0 || p.x - p.w / 2 >= all[j - 1].x + all[j - 1].w / 2 + 4);
      const choose = (every2) => {
        for (let from = 0; from < Math.min(every2, L.n); from++) {
          const shown3 = pick(every2, from);
          if (shown3[from]?.moved)
            continue;
          for (let i = L.n - 1; i > from && (!shown3[i] || shown3[i].moved); i--)
            shown3[i] = null;
          if (!shown3.some((p) => p?.moved) && clear(shown3))
            return shown3;
        }
        const shown2 = pick(every2, 0);
        return clear(shown2) ? shown2 : null;
      };
      let every = Math.max(1, Math.ceil((maxW + 8) / Math.max(1, L.bands.width)));
      let shown = choose(every);
      while (!shown && every < L.n)
        shown = choose(++every);
      shown ??= pick(every, 0);
      catLabels = shown.map((p, i) => {
        const mark = cur[i] ? currentMark(p?.x ?? L.bands.center(i), Math.min(p?.w ?? 0, L.bands.width), L.hasDetail ? base2 : base1, "middle") : nothing;
        if (!p)
          return svg`${mark}`;
        return svg`<text class=${cur[i] ? "current" : ""} x=${p.x} y=${base1} text-anchor="middle">${p.text}</text>
          ${p.detail ? svg`<text class="detail" x=${p.x} y=${base2} text-anchor="middle">${p.detail}</text>` : nothing}${mark}`;
      });
    } else {
      const room = L.x0 - 8;
      catLabels = L.cats.map((c, i) => {
        const centre = L.bands.center(i);
        const text = fitText(c, room, fs, font), detail = L.details[i] ? fitText(L.details[i], room, fs, font) : "";
        const y1 = L.hasDetail ? centre - L.lineStep / 2 : centre, y2 = centre + L.lineStep / 2;
        const mark = cur[i] ? currentMark(room, Math.max(width(text), width(detail)), (L.hasDetail ? y2 : y1) + fs * 0.32, "end") : nothing;
        return svg`<text class=${cur[i] ? "current" : ""} x=${room} y=${y1} dy="0.32em" text-anchor="end">${text}</text>
          ${detail ? svg`<text class="detail" x=${room} y=${y2} dy="0.32em" text-anchor="end">${detail}</text>` : nothing}${mark}`;
      });
    }
    const endTicks = L.ticks2 && L.endScale && !minimal ? L.ticks2.ticks.map((t) => svg`<text class="tick" x=${L.x1 + 8} y=${L.endScale(t)} dy="0.32em" text-anchor="start">${L.fmtTick2(t)}</text>`) : [];
    const series = L.series;
    const hot = this.hot;
    const ghosts = L.ghosts.map((g) => svg`<path class="ghost" style=${styleMap({ "--_bk-chart-c": seriesColor(series[g.j], g.j, series.length) })} d=${g.path}></path>`);
    const markGeo = renderMarks(L.marks, {
      vertical: !h,
      inset: s.clear,
      x0: L.x0,
      x1: L.x1,
      y0: L.y0,
      y1: L.y1,
      fs,
      font,
      value: L.valueScale,
      fmt: (v) => this.fmt(v),
      span: (raw) => {
        let i = L.cats.indexOf(String(raw));
        if (i < 0)
          i = this.viewRows.findIndex((r) => r[this.x] instanceof Date ? r[this.x].toISOString().startsWith(String(raw)) : String(r[this.x]) === String(raw));
        if (i < 0)
          return null;
        const a2 = L.bands.start(i);
        return [a2, a2 + L.bands.width];
      }
    }, locale);
    const sel = this.brush.span;
    const selection = sel && this.selectable ? h ? svg`<rect class="selection" x=${L.x0} y=${L.bands.start(sel[0])} width=${L.x1 - L.x0} height=${(sel[1] - sel[0] + 1) * L.bands.width}></rect>` : svg`<rect class="selection" x=${L.bands.start(sel[0])} y=${L.y0} width=${(sel[1] - sel[0] + 1) * L.bands.width} height=${L.y1 - L.y0}></rect>` : nothing;
    const marks = L.bars.map((b) => b.path ? svg`<path class="mark ${hot && hot.i === b.i && hot.j === b.j ? "hot" : ""} ${anyCur && !cur[b.i] ? "rest" : ""}" data-slot=${seriesSlot(series[b.j], b.j)}
      style=${styleMap({ "--_bk-chart-c": seriesColor(series[b.j], b.j, series.length) })} d=${b.path}></path>` : svg``);
    const stubs = L.bars.map((b) => b.stub ? svg`<path class="stub" d=${b.stub}></path>` : svg``);
    const lines = svg`${L.lines.map((l) => svg`<path class="series-line" data-slot=${seriesSlot(series[l.j], l.j)}
      style=${styleMap({ "--_bk-chart-c": seriesColor(series[l.j], l.j, series.length) })} d=${l.d}></path>`)}${L.bars.filter((b) => b.line && b.value !== null).map((b) => svg`<circle
      class="dot ${hot && hot.i === b.i && hot.j === b.j ? "hot" : ""} ${anyCur && !cur[b.i] ? "rest" : ""}" style=${styleMap({ "--_bk-chart-c": seriesColor(series[b.j], b.j, series.length) })}
      cx=${b.ax} cy=${b.ay} r=${s.marker / 2}></circle>`)}`;
    const valueLabels = [];
    if (this.labels && !L.percent) {
      const ends = L.stacked ? L.totals.map((tot, i) => {
        const col = L.bars.filter((b) => b.i === i && b.path);
        if (!col.length)
          return null;
        const far = h ? col.reduce((a2, b) => b.x + b.w > a2.x + a2.w ? b : a2) : col.reduce((a2, b) => b.y < a2.y ? b : a2);
        return { b: far, v: tot, neg: false };
      }).filter((e) => e !== null) : L.bars.filter((b) => b.value !== null && !b.line).map((b) => ({ b, v: b.value, neg: b.value < 0 }));
      const kb = Math.max(1, L.kb);
      const slot = h ? Infinity : L.stacked ? L.bands.width : L.t + s.gap + Math.max(0, (L.bands.width - (L.t + s.gap) * kb) / kb);
      for (const e of ends) {
        if (!e)
          continue;
        const text = this.fmt(e.v);
        const tw = measureText(text, fs, font);
        if (tw > slot)
          continue;
        if (!h && e.neg && e.b.y + e.b.h + fs + 2 > L.y1)
          continue;
        if (h && e.neg && e.b.x - tw - 4 < L.x0)
          continue;
        valueLabels.push(h ? svg`<text class="value-label" x=${e.neg ? e.b.x - 4 : e.b.x + e.b.w + 4} y=${e.b.y + e.b.h / 2} dy="0.32em" text-anchor=${e.neg ? "end" : "start"}>${text}</text>` : svg`<text class="value-label" x=${e.b.x + e.b.w / 2} y=${e.neg ? e.b.y + e.b.h + fs : e.b.y - s.clear - s.gap} text-anchor="middle">${text}</text>`);
      }
    }
    const seriesLabels = L.seriesLabels.map((l) => svg`<text x=${L.x1 + 8} y=${l.y} dy="0.32em">${l.text}</text>`);
    const a = this.active;
    const mode = this.pickMode;
    if (mode) {
      const box = (i) => {
        const p0 = Math.round(L.bands.start(i)), p1 = Math.round(L.bands.start(i) + L.bands.width);
        return h ? { left: "0px", top: `${p0}px`, width: `${Math.round(W)}px`, height: `${p1 - p0}px` } : { left: `${p0}px`, top: "0px", width: `${p1 - p0}px`, height: `${Math.round(L.H)}px` };
      };
      const first = (i) => L.bars.find((b) => b.i === i && b.j === Math.min(a.j, L.k - 1)) ?? L.bars.find((b) => b.i === i);
      const on = {
        enter: (i) => this.enter(first(i)),
        focus: (i) => {
          this.active = { i, j: a.j };
          this.enter(first(i));
        }
      };
      const hrefs = L.cats.map((_, i) => mode === "link" && !L.empty[i] ? this.categoryHref(this.viewRows[i]) : null);
      const live = (i) => mode === "link" ? hrefs[i] !== null : !L.empty[i];
      const tab = live(a.i) ? a.i : L.cats.findIndex((_, i) => live(i));
      const cats = L.cats.map((_, i) => !live(i) ? html`<div class="cat" data-i=${i} role="img" aria-label=${this.categoryLabel(i)} aria-current=${cur[i] ? mode === "link" ? "page" : "true" : nothing}
            style=${styleMap(box(i))} @pointerenter=${() => on.enter(i)}></div>` : mode === "link" ? html`<a class="cat interactive" part="category" data-i=${i} href=${this.links.href(hrefs[i])}
            target=${ifDefined(this.target)} rel=${ifDefined(this.rel)} aria-current=${cur[i] ? "page" : nothing} aria-label=${this.categoryLabel(i)}
            style=${styleMap(box(i))} @click=${this.links.click} @pointerenter=${() => on.enter(i)} @focus=${() => on.focus(i)} @blur=${this.onBlur}></a>` : html`<button type="button" class="cat interactive" part="category" data-i=${i} tabindex=${i === tab ? 0 : -1}
            aria-current=${cur[i] ? "true" : nothing} aria-label=${this.categoryLabel(i)}
            style=${styleMap(box(i))} @click=${() => this.choose(i)} @pointerenter=${() => on.enter(i)} @focus=${() => on.focus(i)} @blur=${this.onBlur}></button>`);
      return html`<div class="plot" part="plot" style=${styleMap(h ? { height: `${L.H}px` } : {})}>
        <svg width=${W} height=${L.H} aria-hidden="true">
          ${textureDefs()}
          <g>${grid}${endTicks}${catLabels}</g>
          <g>${markGeo.back}${ghosts}${marks}${stubs}${lines}${markGeo.front}</g>
          <g>${valueLabels}${seriesLabels}</g>
        </svg>
        <div class="cats" role=${mode === "button" ? "toolbar" : "group"} aria-orientation=${ifDefined(mode === "button" ? h ? "vertical" : "horizontal" : void 0)}
          aria-label=${this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData")}
          @keydown=${this.onCategoryKey} @pointerleave=${this.onLeave}>${cats}</div>
      </div>`;
    }
    const hits = L.bars.map((b) => svg`<rect class="hit" data-i=${b.i} data-j=${b.j} role="img" aria-label=${this.markLabel(b)}
      tabindex=${b.i === a.i && b.j === a.j ? 0 : -1} x=${b.hx} y=${b.hy} width=${Math.max(1, b.hw)} height=${Math.max(1, b.hh)}
      @pointerenter=${() => this.enter(b)} @focus=${(e) => this.onFocus(e, b)} @blur=${this.onBlur}></rect>`);
    const ab = this.ring ? L.bars.find((b) => b.i === a.i && b.j === a.j) : void 0;
    const pad = 3;
    const ring = ab ? svg`<rect class="ring" x=${ab.x - pad} y=${ab.y - pad} width=${ab.w + 2 * pad}
      height=${Math.max(ab.h, 1) + 2 * pad} rx=${ab.line ? ab.w / 2 + pad : s.radius + 2}></rect>` : nothing;
    return html`<div class="plot" part="plot" style=${styleMap(h ? { height: `${L.H}px` } : {})}>
      <svg width=${W} height=${L.H} role="group" aria-label=${this.heading || chartT(locale, "chartData")}
        @keydown=${this.onKey} @pointerleave=${this.onLeave} @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp}>
        ${textureDefs()}
        <g aria-hidden="true">${grid}${endTicks}${catLabels}</g>
        <g aria-hidden="true">${markGeo.back}${selection}${ghosts}${marks}${stubs}${lines}${markGeo.front}</g>
        <g aria-hidden="true">${valueLabels}${seriesLabels}</g>
        <g>${hits}</g>
        ${ring}
      </svg>
    </div>`;
  }
  summaryText() {
    if (this.summary !== void 0)
      return this.summary;
    const locale = this.i18n.locale;
    const series = this.effectiveSeries;
    const rows = this.viewRows;
    if (!rows.length || !series.length)
      return "";
    const fmt = (v) => this.fmt(v);
    const names = rows.map((r) => this.category(r));
    const parts = [];
    if (this.mode !== "grouped" && this.barSeriesCount > 1) {
      const items = rows.map((r, i) => ({ name: names[i], value: series.reduce((a, se) => a + (this.isLine(se) ? 0 : Math.max(0, num(r[se.key]) ?? 0)), 0) }));
      parts.push(categorySummary(locale, this.heading || chartT(locale, "chartTotal"), items, fmt));
      series.filter((se) => this.isLine(se)).slice(0, 2).forEach((se) => parts.push(categorySummary(locale, se.label, rows.map((r, i) => ({ name: names[i], value: num(r[se.key]) })), (v) => this.fmtSeries(se, v))));
    } else {
      series.slice(0, 3).forEach((se) => parts.push(categorySummary(locale, se.label, rows.map((r, i) => ({ name: names[i], value: num(r[se.key]) })), (v) => this.fmtSeries(se, v))));
    }
    if (this.compare?.length && this.mode === "grouped" && !this.contiguous) {
      const now = rows.reduce((a, r) => a + (num(r[series[0].key]) ?? 0), 0);
      const before = rows.reduce((a, _, i) => a + (num(this.compare[this.viewStart + i]?.[series[0].key] ?? null) ?? 0), 0);
      parts.push(chartT(locale, "chartSummaryCompare", { previous: this.compareLabel || chartT(locale, "chartPrevious"), change: changeText(locale, now, before, fmt) }));
    }
    parts.push(marksSummary(locale, readMarks(this), fmt, (raw) => String(raw)));
    return parts.filter(Boolean).join(" ");
  }
  selectionStatus() {
    if (!this.selectable)
      return void 0;
    const locale = this.i18n.locale;
    const sp = this.brush.span;
    const text = (i) => this.category(this.viewRows[i] ?? {});
    if (sp)
      return sp[0] === sp[1] ? chartT(locale, "chartSelectionStart", { from: text(sp[0]) }) : chartT(locale, "chartSelectionRange", { from: text(sp[0]), to: text(sp[1]) });
    if (this.range)
      return chartT(locale, "chartZoomed", { from: text(0), to: text(this.viewRows.length - 1) });
    return "";
  }
  render() {
    const locale = this.i18n.locale;
    const series = this.effectiveSeries;
    const items = series.map((s, i) => ({ label: s.label, color: seriesColor(s, i, series.length), ...this.isLine(s) ? { marker: "line" } : {} }));
    if (this.compare?.length && this.mode === "grouped" && !this.contiguous)
      items.push({ label: this.compareLabel || chartT(locale, "chartPrevious"), color: items[0]?.color, pattern: "outlined" });
    const legend = items.length >= 2 ? html`<bk-chart-legend marker="rect" .items=${items}></bk-chart-legend>` : nothing;
    const tools = this.range ? html`<div class="tools"><button type="button" class="toggle interactive" part="reset" @click=${() => this.reset()}>${chartT(locale, "chartResetZoom")}</button></div>` : nothing;
    return renderFrame({
      locale,
      heading: this.heading,
      level: this.level,
      description: this.description,
      bare: this.bare,
      table: this.table,
      onToggle: () => this.toggleTable(),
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
define("bk-chart-bar", BkChartBar);
export {
  BkChartBar
};
//# sourceMappingURL=bk-chart-bar.js.map
