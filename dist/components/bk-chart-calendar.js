import { css, html, nothing, svg } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatTime, formatValue } from "../charts/format.js";
import { rampLevel, rampStyles, renderRamp } from "../charts/ramp.js";
import { ChartController, chartStyles, measureText, num, renderEmptyPlot, renderFrame } from "../charts/frame.js";
import "#bk/i18n/parts/en/components/bk-chart-calendar.js";
import "#bk/i18n/parts/de/components/bk-chart-calendar.js";
adoptChartTokens();
const pad = (n) => String(n).padStart(2, "0");
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const noon = (y, m, d) => new Date(y, m, d, 12);
function toDay(v) {
  if (v instanceof Date)
    return Number.isNaN(v.getTime()) ? null : noon(v.getFullYear(), v.getMonth(), v.getDate());
  if (typeof v === "string") {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
    if (m)
      return noon(+m[1], +m[2] - 1, +m[3]);
    const t = Date.parse(v);
    return Number.isNaN(t) ? null : toDay(new Date(t));
  }
  if (typeof v === "number" && Number.isFinite(v))
    return toDay(new Date(v));
  return null;
}
class BkChartCalendar extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
    x: {},
    value: {},
    from: {},
    to: {},
    firstDay: { attribute: "first-day", type: Number },
    min: { type: Number },
    max: { type: Number },
    valueLabel: { attribute: "value-label" },
    heading: {},
    level: { type: Number },
    description: {},
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    valueFormat: { attribute: "value-format", type: Object }
  };
  i18n = new LocalizeController(this);
  chart = new ChartController(this, ".plot", {}, () => true);
  days = [];
  weeks = 0;
  lo = 0;
  hi = 0;
  active = 0;
  ring = false;
  hot = -1;
  layoutCache = null;
  constructor() {
    super();
    this.data = [];
    this.x = "date";
    this.value = "value";
    this.showSummary = false;
    this.table = false;
    this.bare = false;
  }
  static styles = [base, ...chartStyles, rampStyles, css`
    .plot { overflow-x: auto; }
    .cell { outline: none; }
    .cell.hot { stroke: var(--bk-chart-axis); stroke-width: 1; }
  `];
  fmt(v) {
    return formatValue(this.i18n.locale, v, this.valueFormat);
  }
  dayText(t) {
    return formatTime(this.i18n.locale, t, { weekday: "short", year: "numeric", month: "short", day: "numeric" });
  }
  /** The first day of the week, 1 (Monday) … 7 (Sunday). */
  weekStart() {
    if (this.firstDay && this.firstDay >= 1 && this.firstDay <= 7)
      return this.firstDay;
    try {
      const loc = new Intl.Locale(this.i18n.locale);
      return (loc.getWeekInfo?.() ?? loc.weekInfo)?.firstDay ?? 1;
    } catch {
      return 1;
    }
  }
  willUpdate(changed) {
    if (!["data", "x", "value", "from", "to", "firstDay", "min", "max"].some((k) => changed.has(k)))
      return;
    const values = /* @__PURE__ */ new Map();
    let first = null, last = null;
    for (const r of this.data ?? []) {
      const d = toDay(r[this.x]);
      if (!d)
        continue;
      if (!first || d < first)
        first = d;
      if (!last || d > last)
        last = d;
      const v = num(r[this.value]);
      if (v !== null)
        values.set(keyOf(d), (values.get(keyOf(d)) ?? 0) + v);
    }
    const from = toDay(this.from) ?? first, to = toDay(this.to) ?? last;
    this.days = [];
    if (from && to && to >= from) {
      const ws = this.weekStart() % 7;
      const lead = (from.getDay() - ws + 7) % 7;
      const cur = new Date(from);
      for (let i = 0; cur <= to && i < 3700; i++) {
        const idx = lead + i;
        this.days.push({ key: keyOf(cur), time: cur.getTime(), value: values.get(keyOf(cur)) ?? null, week: Math.floor(idx / 7), row: idx % 7 });
        cur.setDate(cur.getDate() + 1);
      }
    }
    this.weeks = this.days.length ? this.days[this.days.length - 1].week + 1 : 0;
    const vs = this.days.map((d) => d.value).filter((v) => v !== null);
    this.lo = this.min ?? (vs.length ? Math.min(...vs) : 0);
    this.hi = this.max ?? (vs.length ? Math.max(...vs) : 0);
    this.active = Math.min(this.active, Math.max(0, this.days.length - 1));
  }
  layout() {
    const W = this.chart.width;
    const s = this.chart.specs;
    const fs = s.labelSize, font = s.font;
    const locale = this.i18n.locale;
    const ws = this.weekStart() % 7;
    const weekday = (row) => formatTime(locale, noon(2026, 0, 4 + (ws + row) % 7).getTime(), { weekday: "short" });
    const dayLabels = [1, 3, 5].map((r) => ({ row: r, text: weekday(r) }));
    const x0 = Math.ceil(Math.max(0, ...dayLabels.map((l) => measureText(l.text, fs, font))) + 8);
    const pitch = Math.max(10 + s.gap, Math.min(20, Math.floor((W - x0) / Math.max(1, this.weeks))));
    const y0 = fs + 8;
    const months = [];
    let end = -Infinity;
    const f = (t) => formatTime(locale, t, { month: "short" });
    this.days.forEach((d, i) => {
      if (new Date(d.time).getDate() !== 1 && i !== 0)
        return;
      if (i === 0 && new Date(d.time).getDate() > 20)
        return;
      const x = x0 + d.week * pitch, text = f(d.time);
      if (x < end + 4)
        return;
      months.push({ x, text });
      end = x + measureText(text, fs, font);
    });
    return { W, H: y0 + 7 * pitch, x0, y0, pitch, width: x0 + this.weeks * pitch, dayLabels, months, fs, gap: s.gap };
  }
  showTip(i, L) {
    const d = this.days[i];
    const plot = this.renderRoot.querySelector(".plot");
    const locale = this.i18n.locale;
    this.chart.showTooltip({
      title: this.dayText(d.time),
      rows: [{ label: this.valueLabel || chartT(locale, "chartValue"), value: d.value === null ? chartT(locale, "chartNoData") : this.fmt(d.value), color: d.value === null ? void 0 : `var(--bk-chart-seq-${rampLevel(d.value, this.lo, this.hi) + 1})`, marker: "rect" }],
      x: L.x0 + (d.week + 0.5) * L.pitch - (plot?.scrollLeft ?? 0),
      y: L.y0 + d.row * L.pitch
    });
  }
  enter(i) {
    this.hot = i;
    if (this.layoutCache)
      this.showTip(i, this.layoutCache);
  }
  onFocus(e, i) {
    this.active = i;
    this.ring = e.target.matches(":focus-visible");
    this.enter(i);
  }
  onBlur() {
    this.ring = false;
    this.hot = -1;
    this.chart.hideTooltip();
  }
  onLeave() {
    if (this.renderRoot.querySelector(".cell:focus"))
      return;
    this.hot = -1;
    this.chart.hideTooltip();
  }
  async onKey(e) {
    const n = this.days.length;
    if (!n)
      return;
    let i = this.active;
    const month = (dir) => {
      const d = new Date(this.days[i].time);
      d.setMonth(d.getMonth() + dir);
      const t = d.getTime();
      return dir > 0 ? this.days.findIndex((x) => x.time >= t) : this.days.findLastIndex((x) => x.time <= t);
    };
    switch (e.key) {
      // The chart draws from left to right in every writing direction: the arrows follow the drawing.
      case "ArrowRight":
        i += 7;
        break;
      case "ArrowLeft":
        i -= 7;
        break;
      case "ArrowDown":
        i += 1;
        break;
      case "ArrowUp":
        i -= 1;
        break;
      case "PageDown": {
        const m = month(1);
        i = m < 0 ? n - 1 : m;
        break;
      }
      case "PageUp": {
        const m = month(-1);
        i = m < 0 ? 0 : m;
        break;
      }
      case "Home":
        i = 0;
        break;
      case "End":
        i = n - 1;
        break;
      case "Escape":
        this.chart.hideTooltip();
        return;
      default:
        return;
    }
    e.preventDefault();
    i = Math.max(0, Math.min(n - 1, i));
    this.active = i;
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector(`.cell[data-i="${i}"]`)?.focus();
  }
  tableModel() {
    const locale = this.i18n.locale;
    return {
      caption: this.heading || chartT(locale, "chartData"),
      columns: [chartT(locale, "chartDate"), this.valueLabel || chartT(locale, "chartValue")],
      rows: this.days.filter((d) => d.value !== null).map((d) => [this.dayText(d.time), this.fmt(d.value)])
    };
  }
  summaryText() {
    if (this.summary !== void 0)
      return this.summary;
    const withData = this.days.filter((d) => d.value !== null);
    if (!withData.length)
      return "";
    const total = withData.reduce((a, d) => a + d.value, 0);
    const top = withData.reduce((a, d) => d.value > a.value ? d : a, withData[0]);
    const medium = (t) => formatTime(this.i18n.locale, t);
    return chartT(this.i18n.locale, "chartSummaryDays", {
      label: this.heading || chartT(this.i18n.locale, "chartData"),
      count: withData.length,
      total: this.fmt(total),
      from: medium(this.days[0].time),
      to: medium(this.days[this.days.length - 1].time),
      max: this.fmt(top.value),
      maxAt: medium(top.time)
    });
  }
  renderPlot() {
    if (!this.chart.width)
      return html`<div class="plot" part="plot"></div>`;
    const locale = this.i18n.locale;
    if (!this.days.length) {
      this.layoutCache = null;
      return renderEmptyPlot(locale, this.chart.width, this.chart.height || 120);
    }
    const L = this.chart.keep("layout", () => this.layout());
    this.layoutCache = L;
    const dayLabels = L.dayLabels.map((l) => svg`<text x=${L.x0 - 8} y=${L.y0 + (l.row + 0.5) * L.pitch} dy="0.32em" text-anchor="end">${l.text}</text>`);
    const months = L.months.map((m) => svg`<text x=${m.x} y=${L.fs + 2}>${m.text}</text>`);
    const size = L.pitch - L.gap;
    const radius = Math.min(4, size / 4);
    const cells = this.days.map((d, i) => svg`<rect class="cell ${d.value === null ? "empty" : ""} ${this.hot === i ? "hot" : ""}" data-level=${d.value === null ? nothing : rampLevel(d.value, this.lo, this.hi)} data-i=${i}
      role="img" aria-label=${chartT(locale, "chartDay", { date: this.dayText(d.time), value: d.value === null ? chartT(locale, "chartNoData") : this.fmt(d.value) })} tabindex=${i === this.active ? 0 : -1}
      x=${L.x0 + d.week * L.pitch + L.gap / 2} y=${L.y0 + d.row * L.pitch + L.gap / 2} width=${size} height=${size} rx=${radius}
      @pointerenter=${() => this.enter(i)} @focus=${(e) => this.onFocus(e, i)} @blur=${this.onBlur}></rect>`);
    const a = this.days[this.active];
    const ring = this.ring && a ? svg`<rect class="ring" x=${L.x0 + a.week * L.pitch} y=${L.y0 + a.row * L.pitch} width=${L.pitch} height=${L.pitch} rx=${radius + 2}></rect>` : nothing;
    return html`<div class="plot" part="plot" style=${styleMap({ height: `${L.H + 2}px` })}>
      <svg width=${L.width} height=${L.H} role="group" aria-label=${this.heading || chartT(locale, "chartData")} @keydown=${this.onKey} @pointerleave=${this.onLeave}>
        <g aria-hidden="true">${dayLabels}${months}</g>
        <g>${cells}</g>
        ${ring}
      </svg>
    </div>`;
  }
  render() {
    const locale = this.i18n.locale;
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
      legend: this.days.length ? renderRamp(locale, this.fmt(this.lo), this.fmt(this.hi)) : nothing,
      plot: this.renderPlot(),
      model: this.chart.keep("table", () => this.tableModel()),
      tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? void 0,
      summary: this.chart.keep("summary", () => this.summaryText()),
      showSummary: this.showSummary
    });
  }
}
define("bk-chart-calendar", BkChartCalendar);
export {
  BkChartCalendar
};
//# sourceMappingURL=bk-chart-calendar.js.map
