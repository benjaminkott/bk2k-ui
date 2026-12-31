import { css, html, nothing, svg } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatValue } from "../charts/format.js";
import { formatPercent } from "../internal/intl.js";
import { ChartController, chartStyles, fitText, measureText, renderEmptyPlot, renderFrame, roundRectPath } from "../charts/frame.js";
import "#bk/i18n/parts/en/components/bk-chart-funnel.js";
import "#bk/i18n/parts/de/components/bk-chart-funnel.js";
adoptChartTokens();
class BkChartFunnel extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
    heading: {},
    level: { type: Number },
    description: {},
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    valueFormat: { attribute: "value-format", type: Object },
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  chart = new ChartController(this, ".plot", {}, () => true);
  hot = -1;
  active = 0;
  constructor() {
    super();
    this.data = [];
    this.table = false;
    this.bare = false;
    this.showSummary = false;
  }
  static styles = [base, ...chartStyles, css`
    /* The ring around the active mark shows keyboard focus: CSS shows it, as :focus-visible matches. */
    .ring { display: none; }
    svg:has(.hit:focus-visible) > .ring { display: inline; }
    :host { --_bk-chart-c: var(--bk-chart-funnel-color, var(--bk-chart-single)); }
    .band { fill: var(--_bk-chart-c); fill-opacity: var(--bk-chart-funnel-band-opacity, var(--bk-chart-band-opacity)); }
    .step { fill: var(--bk-chart-value); font-weight: var(--bk-weight-medium); font-variant-numeric: tabular-nums; }
    .value { fill: var(--bk-chart-value); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; }
    .overall { font-variant-numeric: tabular-nums; }
    @media (forced-colors: active) { .band { fill: Canvas; stroke: GrayText; } .step, .value { fill: CanvasText; } }
  `];
  get stages() {
    return (this.data ?? []).filter((d) => d && Number.isFinite(d.value));
  }
  fmt(v) {
    return formatValue(this.i18n.locale, v, this.valueFormat);
  }
  pct(share) {
    return formatPercent(this.i18n.locale, share, 1);
  }
  willUpdate(changed) {
    if (changed.has("data"))
      this.active = Math.min(this.active, Math.max(0, this.stages.length - 1));
  }
  /** The conversions of each stage: of the first stage and of the stage before it. */
  conversions() {
    const stages = this.stages;
    const first = stages[0]?.value ?? 0;
    return stages.map((d, i) => {
      const prev = i ? stages[i - 1].value : null;
      return { overall: first > 0 ? Math.max(0, d.value) / first : 0, step: prev === null ? null : prev > 0 ? Math.max(0, d.value) / prev : 0 };
    });
  }
  layout() {
    const W = this.chart.width;
    const s = this.chart.specs;
    const fs = s.labelSize, font = s.font;
    const stages = this.stages;
    const conv = this.conversions();
    const values = stages.map((d) => this.fmt(d.value));
    const overalls = conv.map((c) => this.pct(c.overall));
    const valueW = Math.ceil(Math.max(0, ...values.map((v) => measureText(v, fs, font, 600))));
    const overallW = Math.ceil(Math.max(0, ...overalls.map((v) => measureText(v, fs, font))));
    const labelW = Math.ceil(Math.min(Math.max(0, ...stages.map((d) => measureText(d.label, fs, font))), W * 0.3));
    const space = Math.round(2 * s.clear);
    const x0 = labelW + space;
    const x1 = W - valueW - overallW - 2 * space;
    const track = Math.max(1, Math.round(x1 - x0));
    const t = Math.round(s.barMax);
    const band = Math.round(Math.max(fs + 4 * s.clear, s.hitMin - t + 2 * s.gap));
    const top = Math.round(Math.max(0, (s.hitMin - t) / 2));
    const maxV = Math.max(0, ...stages.map((d) => d.value));
    const rows = stages.map((d, i) => {
      const raw = maxV > 0 ? Math.max(0, d.value) / maxV * track : 0;
      const margin = d.value > 0 ? Math.min(Math.floor((track - 1) / 2), Math.round((track - raw) / 2)) : Math.floor(track / 2);
      return { i, stage: d, x: x0 + margin, y: top + i * (t + band), w: d.value > 0 ? track - 2 * margin : 0, ...conv[i] };
    });
    const H = stages.length ? top * 2 + stages.length * t + (stages.length - 1) * band : 0;
    return { W, H, x0, track, t, band, rows, values, overalls, labelW, valueW, overallW, space };
  }
  markLabel(r) {
    const locale = this.i18n.locale;
    const value = this.fmt(r.stage.value);
    if (r.step === null)
      return chartT(locale, "chartFunnelFirst", { stage: r.stage.label, value });
    return chartT(locale, "chartFunnelMark", { stage: r.stage.label, value, step: this.pct(r.step), overall: this.pct(r.overall) });
  }
  tooltip(r, L) {
    const locale = this.i18n.locale;
    return {
      title: r.stage.label,
      rows: [
        { label: chartT(locale, "chartValue"), value: this.fmt(r.stage.value), color: "var(--bk-chart-funnel-color, var(--bk-chart-single))", marker: "rect" },
        ...r.step === null ? [] : [
          { label: chartT(locale, "chartFunnelStep"), value: this.pct(r.step) },
          { label: chartT(locale, "chartFunnelOverall"), value: this.pct(r.overall) }
        ]
      ],
      x: L.x0 + L.track / 2,
      y: r.y
    };
  }
  async onKey(e) {
    const n = this.stages.length;
    if (!n)
      return;
    let k = this.active;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowRight":
        k = Math.min(n - 1, k + 1);
        break;
      case "ArrowUp":
      case "ArrowLeft":
        k = Math.max(0, k - 1);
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
  renderPlot() {
    const W = this.chart.width;
    if (!W)
      return html`<div class="plot" part="plot"></div>`;
    const locale = this.i18n.locale;
    if (!this.stages.length)
      return renderEmptyPlot(locale, W, 120);
    const L = this.chart.keep("layout", () => this.layout());
    const s = this.chart.specs;
    const fs = s.labelSize, font = s.font;
    const mid = L.t / 2;
    const bars = L.rows.map((r) => r.w > 0 ? svg`<path class="mark ${this.hot === r.i ? "hot" : ""}" d=${roundRectPath(r.x, r.y, r.w, L.t, s.radius)}></path>` : svg`<line class="axis" x1=${L.x0 + L.track / 2 + 0.5} x2=${L.x0 + L.track / 2 + 0.5} y1=${r.y} y2=${r.y + L.t}></line>`);
    const bands = L.rows.slice(1).map((r, k) => {
      const p = L.rows[k];
      const ya = p.y + L.t + s.gap, yb = r.y - s.gap;
      const cx = L.x0 + L.track / 2;
      const [pa, pb] = p.w > 0 ? [p.x, p.x + p.w] : [cx, cx];
      const [ra, rb] = r.w > 0 ? [r.x, r.x + r.w] : [cx, cx];
      return svg`<path class="band" d="M${pa},${ya}H${pb}L${rb},${yb}H${ra}Z"></path>
        <text class="step" x=${cx} y=${(ya + yb) / 2} dy="0.35em" text-anchor="middle">${this.pct(r.step ?? 0)}</text>`;
    });
    const texts = L.rows.map((r) => svg`
      <text x="0" y=${r.y + mid} dy="0.35em">${fitText(r.stage.label, L.labelW, fs, font)}</text>
      <text class="value" x=${W - L.overallW - L.space} y=${r.y + mid} dy="0.35em" text-anchor="end">${L.values[r.i]}</text>
      <text class="overall" x=${W} y=${r.y + mid} dy="0.35em" text-anchor="end">${L.overalls[r.i]}</text>`);
    const hitH = Math.max(L.t, s.hitMin);
    const hits = L.rows.map((r) => svg`<rect class="hit" data-i=${r.i} role="img" aria-label=${this.markLabel(r)} tabindex=${r.i === this.active ? 0 : -1}
      x="0" y=${r.y + mid - hitH / 2} width=${W} height=${hitH}
      @pointerenter=${() => {
      this.hot = r.i;
      this.chart.showTooltip(this.tooltip(r, L));
    }}
      @focus=${() => {
      this.active = r.i;
      this.hot = r.i;
      this.chart.showTooltip(this.tooltip(r, L));
    }}
      @blur=${() => {
      this.hot = -1;
      this.chart.hideTooltip();
    }}></rect>`);
    const a = L.rows[this.active];
    const ring = a ? svg`<rect class="ring" x=${(a.w > 0 ? a.x : L.x0 + L.track / 2) - 3} y=${a.y - 3} width=${Math.max(a.w, 1) + 6} height=${L.t + 6} rx=${s.radius + 2}></rect>` : nothing;
    return html`<div class="plot" part="plot">
      <svg width=${W} height=${L.H} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
      if (!this.renderRoot.querySelector(".hit:focus")) {
        this.hot = -1;
        this.chart.hideTooltip();
      }
    }}>
        <g aria-hidden="true">${bands}${bars}${texts}</g>
        <g>${hits}</g>
        ${ring}
      </svg>
    </div>`;
  }
  tableModel() {
    const locale = this.i18n.locale;
    const conv = this.conversions();
    return {
      caption: this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData"),
      columns: [chartT(locale, "chartStage"), chartT(locale, "chartValue"), chartT(locale, "chartFunnelStep"), chartT(locale, "chartFunnelOverall")],
      rows: this.stages.map((d, i) => [d.label, this.fmt(d.value), conv[i].step === null ? "\u2013" : this.pct(conv[i].step), this.pct(conv[i].overall)])
    };
  }
  summaryText() {
    if (this.summary !== void 0)
      return this.summary;
    const stages = this.stages;
    if (!stages.length)
      return "";
    const locale = this.i18n.locale;
    const conv = this.conversions();
    const first = stages[0], last = stages[stages.length - 1];
    let drop = 1;
    for (let i = 1; i < stages.length; i++)
      if ((conv[i].step ?? 1) < (conv[drop].step ?? 1))
        drop = i;
    return chartT(locale, "chartSummaryFunnel", {
      label: this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData"),
      count: stages.length,
      first: this.fmt(first.value),
      from: first.label,
      last: this.fmt(last.value),
      to: last.label,
      overall: this.pct(conv[stages.length - 1].overall),
      drop: stages.length > 1 ? this.pct(Math.max(0, 1 - (conv[drop].step ?? 1))) : "",
      dropAt: stages[drop]?.label ?? ""
    });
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
      plot: this.renderPlot(),
      model: this.chart.keep("table", () => this.tableModel()),
      tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? void 0,
      summary: this.chart.keep("summary", () => this.summaryText()),
      showSummary: this.showSummary
    });
  }
}
define("bk-chart-funnel", BkChartFunnel);
export {
  BkChartFunnel
};
//# sourceMappingURL=bk-chart-funnel.js.map
