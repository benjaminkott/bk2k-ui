import { css, html, nothing, svg } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatValue } from "../charts/format.js";
import { markExtent, markStyles, marksSummary, readMarks, renderMarks } from "../charts/marks.js";
import { ChartController, chartStyles, fitText, measureText, renderEmptyPlot, renderFrame, roundRectPath, seriesColor, seriesSlot } from "../charts/frame.js";
import "./bk-chart-mark.js";
import "#bk/i18n/parts/en/components/bk-chart-bridge.js";
import "#bk/i18n/parts/de/components/bk-chart-bridge.js";
adoptChartTokens();
class BkChartBridge extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
    variant: { reflect: true, useDefault: true },
    heading: {},
    level: { type: Number },
    description: {},
    endLabel: { attribute: "end-label" },
    min: { type: Number },
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    valueFormat: { attribute: "value-format", type: Object },
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  chart = new ChartController(this);
  hot = -1;
  active = 0;
  ring = false;
  constructor() {
    super();
    this.data = [];
    this.variant = "default";
    this.table = false;
    this.bare = false;
    this.showSummary = false;
  }
  static styles = [base, ...chartStyles, css`
    .plot { height: var(--bk-chart-height); }
    .mark { fill: var(--_bk-chart-c); }
    .mark.total { fill: var(--bk-chart-bridge-total, var(--bk-text-muted)); }
    :host([variant="change"]) .mark.up { fill: var(--bk-chart-bridge-up, var(--bk-success-solid)); }
    :host([variant="change"]) .mark.down { fill: var(--bk-chart-bridge-down, var(--bk-danger-solid)); }
    .mark.hot { opacity: 0.85; }
    .connector { stroke: var(--bk-chart-bridge-connector, var(--bk-chart-axis)); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
    .baseline { stroke: var(--bk-chart-axis); stroke-width: 1; }
    .break { stroke: var(--bk-chart-bridge-connector, var(--bk-chart-axis)); stroke-width: 1.5; fill: none; }
    .value { fill: var(--bk-chart-value, var(--bk-text)); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; }
    .value.end { font-weight: var(--bk-weight-bold, 700); }
    .name { fill: var(--bk-chart-label, var(--bk-text-muted)); }
    .scale { fill: var(--bk-chart-label, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    @media (forced-colors: active) { .mark, .mark.total { fill: CanvasText; } .connector, .baseline, .break { stroke: CanvasText; } }
  `, markStyles];
  fmt(v, sign = false) {
    return formatValue(this.i18n.locale, v, sign ? { ...this.valueFormat, signDisplay: "exceptZero" } : this.valueFormat);
  }
  /** The columns with their sums: a step goes from the sum before it to the sum after it, a total from zero. */
  columns() {
    let sum = 0, step = 0;
    const rows = (this.data ?? []).filter((d) => d && (d.kind === "total" || Number.isFinite(d.value)));
    const cols = rows.map((d, i) => {
      if (d.kind === "total")
        return { i, label: d.label, total: true, change: 0, from: 0, to: sum, color: "", slot: 0 };
      const from = sum;
      sum += d.value;
      if (i === 0)
        return { i, label: d.label, total: true, change: d.value, from, to: sum, color: "", slot: 0 };
      const own = { color: d.color, slot: d.slot };
      const color = seriesColor(own, step), slot = seriesSlot(own, step);
      step++;
      return { i, label: d.label, total: false, change: d.value, from, to: sum, color, slot };
    });
    if (this.endLabel && cols.length)
      cols.push({ i: cols.length, label: this.endLabel, total: true, change: 0, from: 0, to: sum, color: "", slot: 0 });
    return cols;
  }
  willUpdate(changed) {
    if (changed.has("data"))
      this.active = Math.min(this.active, Math.max(0, this.columns().length - 1));
  }
  name(c) {
    return c.total ? `${c.label}: ${this.fmt(c.to)}` : `${c.label}: ${this.fmt(c.change, true)}, ${this.fmt(c.to)}`;
  }
  tooltip(c, y) {
    const t = (k) => chartT(this.i18n.locale, k);
    return {
      title: c.label,
      rows: c.total ? [{ label: t("chartTotal"), value: this.fmt(c.to) }] : [{ label: t("chartChange"), value: this.fmt(c.change, true), color: c.color, marker: "rect" }, { label: t("chartTotal"), value: this.fmt(c.to) }],
      x: c.x + c.w / 2,
      y
    };
  }
  async onKey(e) {
    const n = this.columns().length;
    if (!n)
      return;
    const back = getComputedStyle(this).direction === "rtl" ? 1 : -1;
    let k = this.active;
    switch (e.key) {
      case "ArrowLeft":
        k = Math.min(n - 1, Math.max(0, k + back));
        break;
      case "ArrowRight":
        k = Math.min(n - 1, Math.max(0, k - back));
        break;
      case "Home":
        k = 0;
        break;
      case "End":
        k = n - 1;
        break;
      case "Escape":
        this.chart.hideTooltip();
        return;
      default:
        return;
    }
    e.preventDefault();
    this.active = k;
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector(`.hit[data-i="${k}"]`)?.focus();
  }
  /** The name of a column in at most two lines of the width of its band. A longer name ends with an ellipsis. */
  nameLines(text, max, fs, font) {
    if (measureText(text, fs, font) <= max)
      return [text];
    const words = text.split(/\s+/);
    let first = "";
    while (words.length && measureText(first ? `${first} ${words[0]}` : words[0], fs, font) <= max)
      first = first ? `${first} ${words.shift()}` : words.shift();
    if (!first)
      return [fitText(text, max, fs, font)];
    return words.length ? [first, fitText(words.join(" "), max, fs, font)] : [first];
  }
  renderPlot() {
    const W = this.chart.width, H = this.chart.height, locale = this.i18n.locale;
    const base2 = this.columns();
    if (!W || !H)
      return html`<div class="plot" part="plot"></div>`;
    if (!base2.length)
      return renderEmptyPlot(locale, W, H);
    const s = this.chart.specs, fs = s.labelSize, font = s.font;
    const marks = readMarks(this);
    const line = Math.round(fs * 1.3), big = Math.round(fs * 1.25);
    const floor = Number.isFinite(this.min) ? this.min : 0;
    const level = floor !== 0;
    const gutter = level ? measureText(this.fmt(floor), fs, font) + 3 * s.clear : 0;
    const band = (W - gutter) / base2.length;
    const names = base2.map((c) => this.nameLines(c.label, band - s.clear, fs, font));
    const rows = Math.max(...names.map((n) => n.length));
    const top = rows * line + big + 2 * s.clear, bottom = s.clear + (level ? fs / 2 : 0);
    const ext = markExtent(marks);
    const values = base2.flatMap((c) => c.total && level ? [c.to] : [c.from, c.to]);
    const lo = Math.min(floor, ...values, ...ext ? [ext[0]] : []), hi = Math.max(floor, ...values, ...ext ? [ext[1]] : []);
    const span = hi - lo || 1;
    const y = (v) => top + (hi - v) / span * (H - top - bottom);
    const w = Math.max(2, Math.min(band * 0.6, s.barMax * 3));
    const thick = Math.max(3, Math.round(s.lineWidth * 1.5));
    const last = base2.length - 1;
    const cols = base2.map((c, i) => ({ ...c, from: c.total ? floor : c.from, x: gutter + i * band + (band - w) / 2, w }));
    const topOf = (c) => c.total && level ? y(c.to) - thick / 2 : y(Math.max(c.from, c.to));
    const bottomOf = (c) => c.total && level ? topOf(c) + thick : y(Math.min(c.from, c.to));
    const focusable = cols.some((c) => c.i === this.active) ? this.active : 0;
    const drawn = cols.map((c, i) => {
      const kind = c.total ? "total" : c.change >= 0 ? "up" : "down";
      const y0 = topOf(c), y1 = bottomOf(c);
      const end = c.total && i === last && i > 0;
      const value = c.total ? this.fmt(c.to) : this.fmt(c.change, true);
      const vy = y0 - s.clear, vs = end ? big : fs;
      const lines = names[i];
      const cx = c.x + c.w / 2;
      return svg`<g style=${styleMap({ "--_bk-chart-c": c.color || "currentColor" })}>
        <path class="mark ${kind} ${this.hot === c.i ? "hot" : ""}" data-slot=${c.slot || nothing}
          d=${roundRectPath(c.x, y0, c.w, Math.max(1, y1 - y0), Math.min(s.radius, c.w / 2, (y1 - y0) / 2))}></path>
        <text class="value ${end ? "end" : ""}" x=${cx} y=${vy} text-anchor="middle" font-size=${vs}>${value}</text>
        ${lines.map((t, k) => svg`<text class="name" x=${cx} y=${vy - vs - s.clear / 2 - (lines.length - 1 - k) * line} text-anchor="middle">${t}</text>`)}
      </g>`;
    });
    const connectors = cols.slice(0, -1).map((c, i) => {
      const next = cols[i + 1], at = y(c.to);
      return svg`<line class="connector" x1=${c.x + c.w} x2=${next.x} y1=${at} y2=${at}></line>`;
    });
    const by = y(floor);
    const baseline = svg`<line class="baseline" x1=${gutter ? gutter - s.clear : 0} x2=${W} y1=${by} y2=${by}></line>`;
    const bx = gutter - 2 * s.clear;
    const brk = level ? svg`<path class="break" d=${`M${bx},${by + 4}l4,-8M${bx + 4},${by + 4}l4,-8`}></path>
      <text class="scale" x="0" y=${by} dy="0.35em">${this.fmt(floor)}</text>` : nothing;
    const geo = renderMarks(marks, {
      vertical: true,
      x0: gutter,
      x1: W,
      y0: 0,
      y1: by,
      value: y,
      span: (raw) => {
        const k = cols.findIndex((c) => c.label === raw);
        return k < 0 ? null : [gutter + k * band, gutter + (k + 1) * band];
      },
      // A rising bridge leaves its lower start free: the label of a line stands there, not on the columns at the end.
      fs,
      font,
      inset: s.clear,
      fmt: (v) => this.fmt(v),
      labelAt: cols.at(-1).to >= cols[0].to ? "start" : "end",
      labelMax: (cols[1]?.x ?? W) - gutter - 2 * s.clear
    }, locale);
    const hits = cols.map((c) => svg`<rect class="hit" data-i=${c.i} role="img" aria-label=${this.name(c)} tabindex=${c.i === focusable ? 0 : -1}
      x=${gutter + c.i * band} y="0" width=${band} height=${H}
      @pointerenter=${() => {
      this.hot = c.i;
      this.chart.showTooltip(this.tooltip(c, topOf(c)));
      this.chart.repaint();
    }}
      @focus=${(e) => {
      this.active = c.i;
      this.hot = c.i;
      this.ring = e.target.matches(":focus-visible");
      this.chart.showTooltip(this.tooltip(c, topOf(c)));
      this.chart.repaint();
    }}
      @blur=${() => {
      this.ring = false;
      this.hot = -1;
      this.chart.hideTooltip();
      this.chart.repaint();
    }}></rect>`);
    const a = this.ring ? cols.find((c) => c.i === this.active) : void 0;
    const ring = a ? svg`<rect class="ring" x=${a.x - 3} y=${topOf(a) - 3} width=${a.w + 6} height=${Math.max(1, bottomOf(a) - topOf(a)) + 6} rx=${s.radius + 2}></rect>` : nothing;
    return html`<div class="plot" part="plot">
      <svg width=${W} height=${H} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
      if (!this.renderRoot.querySelector(".hit:focus")) {
        this.hot = -1;
        this.chart.hideTooltip();
        this.chart.repaint();
      }
    }}>
        <g aria-hidden="true">${geo.back}${baseline}${brk}${connectors}${drawn}${geo.front}</g>
        <g>${hits}</g>
        ${ring}
      </svg>
    </div>`;
  }
  tableModel() {
    const locale = this.i18n.locale;
    return {
      caption: this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData"),
      columns: [chartT(locale, "chartCategory"), chartT(locale, "chartChange"), chartT(locale, "chartTotal")],
      rows: this.columns().map((c) => [c.label, c.total ? "\u2013" : this.fmt(c.change, true), this.fmt(c.to)])
    };
  }
  summaryText() {
    if (this.summary !== void 0)
      return this.summary;
    const cols = this.columns(), steps = cols.filter((c) => !c.total);
    if (!cols.length)
      return "";
    const locale = this.i18n.locale;
    const label = this.heading || this.getAttribute("aria-label") || chartT(locale, "chartTotal");
    const top = steps.reduce((m, c) => Math.abs(c.change) > Math.abs(m.change) ? c : m, steps[0] ?? cols[0]);
    const text = chartT(locale, "chartSummaryBridge", {
      label,
      first: this.fmt(cols[0].to),
      last: this.fmt(cols.at(-1).to),
      count: Math.max(1, steps.length),
      top: top.label,
      change: this.fmt(top.change, true)
    });
    const marks = marksSummary(locale, readMarks(this), (v) => this.fmt(v), (raw) => String(raw));
    return marks ? `${text} ${marks}` : text;
  }
  render() {
    return renderFrame({
      locale: this.i18n.locale,
      heading: this.heading,
      level: this.level,
      description: this.description,
      bare: this.bare,
      table: this.table,
      onToggle: () => {
        this.table = !this.table;
        this.chart.hideTooltip();
      },
      legend: nothing,
      plot: this.renderPlot(),
      model: this.chart.keep("table", () => this.tableModel()),
      tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? void 0,
      summary: this.chart.keep("summary", () => this.summaryText()),
      showSummary: this.showSummary
    });
  }
}
define("bk-chart-bridge", BkChartBridge);
export {
  BkChartBridge
};
//# sourceMappingURL=bk-chart-bridge.js.map
