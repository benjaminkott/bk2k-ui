import { LitElement, css, html, nothing, svg } from "lit";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatPercent, formatShare, formatValue } from "../charts/format.js";
import { categorySummary } from "../charts/summary.js";
import { ChartController, chartStyles, measureText, renderFrame, roundRectPath, seriesColor, seriesSlot, textureDefs } from "../charts/frame.js";
import "./bk-chart-legend.js";
import "#bk/i18n/parts/en/components/bk-chart-stacked-bar.js";
import "#bk/i18n/parts/de/components/bk-chart-stacked-bar.js";
import "#bk/i18n/parts/load/components/bk-chart-stacked-bar.js";
adoptChartTokens();
function partColor(p, i) {
  if (p.color || p.slot !== void 0 || !p.tone)
    return seriesColor(p, i);
  return `var(--bk-${p.tone}-solid)`;
}
function partSlot(p, i) {
  return !p.color && p.slot === void 0 && p.tone ? 0 : seriesSlot(p, i);
}
class BkChartStackedBar extends LitElement {
  static properties = {
    data: { attribute: false },
    variant: { reflect: true, useDefault: true },
    show: { reflect: true, useDefault: true },
    heading: {},
    level: { type: Number },
    description: {},
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    valueFormat: { attribute: "value-format", type: Object },
    max: { type: Number },
    restLabel: { attribute: "rest-label" },
    showTotal: { attribute: "show-total", type: Boolean, reflect: true },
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
    this.variant = "tall";
    this.show = "share";
    this.table = false;
    this.bare = false;
    this.showSummary = false;
    this.showTotal = false;
  }
  static styles = [base, ...chartStyles, css`
    .plot { height: var(--bk-chart-segment-tall); }
    .track { fill: var(--bk-track); }
    .inside.rest { fill: var(--bk-text-muted); }
    /* The sum after the bar, on the middle of its line. */
    .with-total { display: flex; align-items: center; gap: var(--bk-space-3); }
    .with-total .plot { flex: 1; }
    .total { flex: none; font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; color: var(--bk-chart-value, var(--bk-text)); }

    :host([variant="thin"]) .plot { height: var(--bk-chart-segment-thin); }
    .inside {
      fill: var(--bk-chart-on-fill, oklch(from var(--_bk-chart-c) clamp(0.15, (0.6 - l) * 1000, 1) 0 0));
      font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; pointer-events: none;
    }
    @media (forced-colors: active) { .inside { display: none; } }
  `];
  get parts() {
    return (this.data ?? []).filter((p) => p && Number.isFinite(p.value));
  }
  fmt(v) {
    return formatValue(this.i18n.locale, v, this.valueFormat);
  }
  get sum() {
    return this.parts.reduce((a, p) => a + Math.max(0, p.value), 0);
  }
  /** The whole that the shares refer to: `max` when it is larger than the parts, else their sum. */
  get total() {
    return Math.max(this.sum, this.max ?? 0);
  }
  partLabel(p) {
    const t = this.total;
    const text = `${p.label}: ${this.fmt(p.value)} (${formatPercent(this.i18n.locale, t ? Math.max(0, p.value) / t : 0, 1)})`;
    return p.caption ? `${text}, ${p.caption}` : text;
  }
  willUpdate(changed) {
    if (changed.has("data"))
      this.active = Math.min(this.active, Math.max(0, this.parts.length - 1));
  }
  segments() {
    const W = this.chart.width, gap = this.chart.specs.gap;
    const parts = this.parts, total = this.total;
    const shown = parts.map((p, i) => ({ p, i })).filter(({ p }) => p.value > 0);
    const rest = total > this.sum;
    const avail = W - gap * Math.max(0, shown.length - (rest ? 0 : 1));
    let x = 0;
    return shown.map(({ p, i }) => {
      const share = total ? p.value / total : 0;
      const w = Math.max(1, share * avail);
      const seg = { i, x, w, share, part: p, color: partColor(p, i), slot: partSlot(p, i) };
      x += w + gap;
      return seg;
    });
  }
  /** The named rest as one more segment after the parts (only with `rest-label`) for hover, keys and tooltip. */
  restSeg(segs) {
    if (!this.restLabel || this.total <= this.sum)
      return void 0;
    const last = segs.at(-1), W = this.chart.width;
    const x = last ? last.x + last.w + this.chart.specs.gap : 0;
    if (x >= W)
      return void 0;
    const value = this.total - this.sum;
    return { i: this.parts.length, x, w: W - x, share: value / this.total, part: { label: this.restLabel, value }, color: "var(--bk-track)", slot: -1 };
  }
  /** The parts and the named rest: the segments that the keys and the pointer can select. */
  reachable() {
    const segs = this.segments(), rest = this.restSeg(segs);
    return rest ? [...segs, rest] : segs;
  }
  tooltip(seg) {
    return {
      title: seg.part.label,
      rows: [
        { label: chartT(this.i18n.locale, "chartShare"), value: formatPercent(this.i18n.locale, seg.share, 1), color: seg.color, marker: "rect" },
        { label: chartT(this.i18n.locale, "chartValue"), value: this.fmt(seg.part.value) },
        ...seg.part.caption ? [{ label: chartT(this.i18n.locale, "chartDetail"), value: seg.part.caption }] : []
      ],
      x: seg.x + seg.w / 2,
      y: 0
    };
  }
  async onKey(e) {
    const segs = this.reachable();
    if (!segs.length)
      return;
    let k = Math.max(0, segs.findIndex((s) => s.i === this.active));
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        k = Math.min(segs.length - 1, k + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        k = Math.max(0, k - 1);
        break;
      case "Home":
        k = 0;
        break;
      case "End":
        k = segs.length - 1;
        break;
      case "Escape":
        this.chart.hideTooltip();
        return;
      default:
        return;
    }
    e.preventDefault();
    this.active = segs[k].i;
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector(`.hit[data-i="${this.active}"]`)?.focus();
  }
  renderPlot() {
    const W = this.chart.width, H = this.chart.height;
    if (!W || !H)
      return html`<div class="plot" part="plot"></div>`;
    const s = this.chart.specs;
    const tall = this.variant !== "thin";
    const segs = this.segments();
    const reach = this.reachable();
    const fs = s.labelSize, font = s.font;
    const locale = this.i18n.locale;
    const pad = 8;
    const focusable = reach.some((g) => g.i === this.active) ? this.active : reach[0]?.i;
    const blocks = segs.map((g) => {
      const d = tall ? roundRectPath(g.x, 0, g.w, H, s.radius) : `M${g.x},0h${g.w}v${H}h${-g.w}Z`;
      const hatched = g.part.pattern === "hatched";
      const text = tall ? this.show === "amount" ? this.fmt(g.part.value) : formatPercent(locale, g.share) : "";
      const fits = text && measureText(text, fs, font, 600) + 2 * pad <= g.w;
      return svg`<g style=${styleMap({ "--_bk-chart-c": g.color })}>
        ${hatched ? svg`<defs><pattern id="bk-hatch-${g.i}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
          <rect width="3" height="6" fill=${g.color}></rect></pattern></defs>` : nothing}
        <path class="mark ${this.hot === g.i ? "hot" : ""}" data-slot=${g.slot} d=${d}
          style=${styleMap({ fill: hatched ? `url(#bk-hatch-${g.i})` : void 0 })}></path>
        ${fits ? svg`<text class="inside" x=${g.x + pad} y=${H / 2} dy="0.35em">${text}</text>` : nothing}
      </g>`;
    });
    const hits = reach.map((g) => svg`<rect class="hit" data-i=${g.i} role="img" aria-label=${this.partLabel(g.part)} tabindex=${g.i === focusable ? 0 : -1}
      x=${g.x - s.gap / 2} y=${Math.min(0, (H - s.hitMin) / 2)} width=${g.w + s.gap} height=${Math.max(H, s.hitMin)}
      @pointerenter=${() => {
      this.hot = g.i;
      this.chart.showTooltip(this.tooltip(g));
    }}
      @focus=${(e) => {
      this.active = g.i;
      this.hot = g.i;
      this.ring = e.target.matches(":focus-visible");
      this.chart.showTooltip(this.tooltip(g));
    }}
      @blur=${() => {
      this.ring = false;
      this.hot = -1;
      this.chart.hideTooltip();
    }}></rect>`);
    const a = this.ring ? reach.find((g) => g.i === this.active) : void 0;
    const ring = a ? svg`<rect class="ring" x=${a.x - 3} y=${-3} width=${a.w + 6} height=${H + 6} rx=${tall ? s.radius + 2 : H / 2 + 3}></rect>` : nothing;
    return html`<div class="plot" part="plot">
      <svg width=${W} height=${H} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
      if (!this.renderRoot.querySelector(".hit:focus")) {
        this.hot = -1;
        this.chart.hideTooltip();
      }
    }}>
        ${textureDefs()}
        ${tall ? nothing : svg`<defs><clipPath id="round"><rect width=${W} height=${H} rx=${H / 2}></rect></clipPath></defs>`}
        <g aria-hidden="true" clip-path=${tall ? nothing : "url(#round)"}>${this.total > this.sum ? this.renderRest(segs, W, H, tall) : nothing}${blocks}${this.restText(reach, H, tall)}</g>
        <g>${hits}</g>
        ${ring}
      </svg>
    </div>`;
  }
  /** The amount or the share of a named rest, inside it when it fits. */
  restText(reach, H, tall) {
    const r = reach.find((g) => g.i === this.parts.length);
    if (!r || !tall)
      return nothing;
    const text = this.show === "amount" ? this.fmt(r.part.value) : formatPercent(this.i18n.locale, r.share);
    if (measureText(text, this.chart.specs.labelSize, this.chart.specs.font, 600) + 16 > r.w)
      return nothing;
    return svg`<text class="inside rest" x=${r.x + 8} y=${H / 2} dy="0.35em">${text}</text>`;
  }
  /** The empty rest of the whole, after the last part, on the track colour. */
  renderRest(segs, W, H, tall) {
    const last = segs.at(-1);
    const x = last ? last.x + last.w + this.chart.specs.gap : 0;
    if (x >= W)
      return nothing;
    const d = tall ? roundRectPath(x, 0, W - x, H, this.chart.specs.radius) : `M${x},0h${W - x}v${H}h${x - W}Z`;
    return svg`<path class="track" d=${d}></path>`;
  }
  tableModel() {
    const locale = this.i18n.locale;
    const t = this.total;
    const named = this.namedParts();
    const detail = named.some((p) => p.caption);
    const columns = [chartT(locale, "chartCategory"), chartT(locale, "chartValue"), chartT(locale, "chartShare")];
    return {
      caption: this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData"),
      columns: detail ? [...columns, chartT(locale, "chartDetail")] : columns,
      rows: named.map((p) => {
        const row = [p.label, this.fmt(p.value), formatPercent(locale, t ? Math.max(0, p.value) / t : 0, 1)];
        return detail ? [...row, p.caption ?? ""] : row;
      })
    };
  }
  /** The parts and, with `rest-label`, the rest: the rows of the table and the entries of the legend. */
  namedParts() {
    const rest = this.total - this.sum;
    return this.restLabel && rest > 0 ? [...this.parts, { label: this.restLabel, value: rest }] : this.parts;
  }
  /** The number of a part as the bar prints it: its amount or its share. */
  blockText(value, share) {
    return this.show === "amount" ? this.fmt(value) : formatPercent(this.i18n.locale, share);
  }
  /** The parts of a tall bar whose number does not fit inside their block (the named rest counts too). */
  cutParts() {
    const cut = /* @__PURE__ */ new Set();
    if (this.variant === "thin" || !this.chart.width)
      return cut;
    const s = this.chart.specs;
    for (const g of this.reachable()) {
      if (measureText(this.blockText(g.part.value, g.share), s.labelSize, s.font, 600) + 16 > g.w)
        cut.add(g.i);
    }
    return cut;
  }
  /** The thin bar prints no numbers, so its legend does. A tall bar moves the numbers that do not fit to the legend. */
  legendValue(p, i, cut) {
    if (this.variant !== "thin" && !cut.has(i))
      return void 0;
    const t = this.total;
    return this.show === "amount" ? this.fmt(p.value) : formatShare(this.i18n.locale, t ? Math.max(0, p.value) / t : 0);
  }
  summaryText() {
    if (this.summary !== void 0)
      return this.summary;
    const parts = this.parts;
    if (!parts.length)
      return "";
    return categorySummary(this.i18n.locale, this.heading || this.getAttribute("aria-label") || chartT(this.i18n.locale, "chartTotal"), parts.map((p) => ({ name: p.label, value: p.value })), (v) => this.fmt(v ?? 0));
  }
  render() {
    const parts = this.parts;
    const cut = this.cutParts();
    const legend = !this.bare && parts.length ? html`<bk-chart-legend marker="rect" .items=${this.namedParts().map((p, i) => ({ label: p.label, caption: p.caption, color: i < parts.length ? partColor(p, i) : "var(--bk-track)", value: this.legendValue(p, i, cut), pattern: p.pattern }))}></bk-chart-legend>` : nothing;
    const plot = this.showTotal ? html`<div class="with-total">${this.renderPlot()}<span class="total" part="total">${this.fmt(this.sum)}</span></div>` : this.renderPlot();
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
      plot: html`${plot}${legend}`,
      model: this.tableModel(),
      tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? void 0,
      summary: this.summaryText(),
      showSummary: this.showSummary
    });
  }
}
define("bk-chart-stacked-bar", BkChartStackedBar);
export {
  BkChartStackedBar
};
//# sourceMappingURL=bk-chart-stacked-bar.js.map
