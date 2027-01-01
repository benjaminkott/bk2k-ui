import { css, html, nothing, svg } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatShare, formatValue } from "../charts/format.js";
import { formatPercent } from "../internal/intl.js";
import { categorySummary } from "../charts/summary.js";
import { ChartController, chartStyles, partColor, partSlot, renderFrame, textureDefs } from "../charts/frame.js";
import "./bk-chart-legend.js";
import "#bk/i18n/parts/en/components/bk-chart-donut.js";
import "#bk/i18n/parts/de/components/bk-chart-donut.js";
adoptChartTokens();
const TAU = Math.PI * 2;
const PAD = 6;
const at = (c, rho, a) => `${c + rho * Math.sin(a)},${c - rho * Math.cos(a)}`;
function annulus(c, r, R) {
  const outer = `M${c},${c - R}A${R},${R} 0 1 1 ${c},${c + R}A${R},${R} 0 1 1 ${c},${c - R}Z`;
  return r > 0 ? `${outer}M${c},${c - r}A${r},${r} 0 1 0 ${c},${c + r}A${r},${r} 0 1 0 ${c},${c - r}Z` : outer;
}
function sector(c, r, R, a0, a1, gap) {
  if (a1 - a0 >= TAU - 1e-9)
    return annulus(c, r, R);
  const off = (rho) => rho > 0 ? Math.asin(Math.max(-1, Math.min(1, gap / 2 / rho))) : 0;
  const mid = (a0 + a1) / 2;
  const half = Math.max(0.5 / R, (a1 - a0) / 2 - off(R));
  const o0 = mid - half, o1 = mid + half;
  const outer = `M${at(c, R, o0)}A${R},${R} 0 ${2 * half > Math.PI ? 1 : 0} 1 ${at(c, R, o1)}`;
  if (r <= 0) {
    const span = a1 - a0;
    const d = span < Math.PI ? Math.max(-R / 4, Math.min(R / 4, gap / 2 / Math.sin(span / 2))) : 0;
    return `${outer}L${at(c, d, mid)}Z`;
  }
  const ih = Math.max(0, (a1 - a0) / 2 - off(r));
  const i0 = mid - ih, i1 = mid + ih;
  return `${outer}L${at(c, r, i1)}A${r},${r} 0 ${2 * ih > Math.PI ? 1 : 0} 0 ${at(c, r, i0)}Z`;
}
function roundArc(c, m, h, a0, a1, gap) {
  if (a1 - a0 >= TAU - 1e-9)
    return annulus(c, m - h, m + h);
  const mid = (a0 + a1) / 2;
  const half = (a1 - a0) / 2 - (gap / 2 + h) / m;
  if (half <= 0) {
    const [x, y] = at(c, m, mid).split(",").map(Number);
    return `M${x - h},${y}a${h},${h} 0 1 0 ${2 * h},0a${h},${h} 0 1 0 ${-2 * h},0Z`;
  }
  const b0 = mid - half, b1 = mid + half, R = m + h, r = m - h, large = 2 * half > Math.PI ? 1 : 0;
  return `M${at(c, R, b0)}A${R},${R} 0 ${large} 1 ${at(c, R, b1)}A${h},${h} 0 0 1 ${at(c, r, b1)}A${r},${r} 0 ${large} 0 ${at(c, r, b0)}A${h},${h} 0 0 1 ${at(c, R, b0)}Z`;
}
class BkChartDonut extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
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
  chart = new ChartController(this, ".plot", {
    "--bk-chart-donut-width": NaN,
    "--bk-chart-donut-thin-width": NaN,
    "--bk-chart-segment-tall": 28,
    "--bk-chart-segment-thin": 8
  });
  hot = -1;
  active = 0;
  constructor() {
    super();
    this.data = [];
    this.variant = "default";
    this.show = "share";
    this.table = false;
    this.bare = false;
    this.showTotal = false;
    this.showSummary = false;
  }
  static styles = [base, ...chartStyles, css`
    /* The ring around the active mark shows keyboard focus: CSS shows it, as :focus-visible matches. */
    .ring { display: none; }
    svg:has(.hit:focus-visible) > .ring { display: inline; }
    /* The ring and the legend beside it; the legend moves under the ring when the row has no room. */
    .body { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-chart-donut-gap, var(--bk-space-5)); min-width: 0; }
    .plot { flex: none; inline-size: min(100%, var(--bk-chart-donut-size)); aspect-ratio: 1; }
    .body bk-chart-legend { flex: 1 1 0; min-width: min(100%, max-content); }
    .body bk-chart-legend::part(list) { flex-direction: column; align-items: start; }
    .track { fill: var(--bk-track); }
    .centre {
      position: absolute; inset: 25%; display: grid; place-content: center; justify-items: center; text-align: center;
      min-width: 0; overflow-wrap: anywhere; pointer-events: none;
      font-size: var(--bk-chart-donut-value-size, var(--bk-type-h3)); font-weight: var(--bk-weight-semibold);
      line-height: var(--bk-line-height-heading); font-variant-numeric: tabular-nums; color: var(--bk-chart-value, var(--bk-text));
    }
    .centre-label {
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular); line-height: var(--bk-line-height-tight);
      color: var(--bk-chart-donut-label-color, var(--bk-text-muted));
    }
    :host([variant="pie"]) .centre { display: none; }
    @media (forced-colors: active) { .track { fill: Canvas; stroke: GrayText; } }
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
  share(value) {
    const t = this.total;
    return t ? Math.max(0, value) / t : 0;
  }
  partLabel(p) {
    const text = chartT(this.i18n.locale, "chartPart", { label: p.label, value: this.fmt(p.value), share: formatPercent(this.i18n.locale, this.share(p.value), 1) });
    return p.caption ? chartT(this.i18n.locale, "chartCategoryDetail", { category: text, detail: p.caption }) : text;
  }
  willUpdate(changed) {
    if (changed.has("data"))
      this.active = Math.min(this.active, Math.max(0, this.parts.length - 1));
  }
  /** The parts with a value above zero and the rest up to `max` (`rest: true`), clockwise from the top. */
  segments() {
    const total = this.total;
    if (!total)
      return [];
    let a = 0;
    const segs = [];
    this.parts.forEach((p, i) => {
      if (p.value <= 0)
        return;
      const share = p.value / total;
      segs.push({ i, a0: a, a1: a + share * TAU, share, part: p, color: partColor(p, i), slot: partSlot(p, i), rest: false });
      a += share * TAU;
    });
    const restValue = total - this.sum;
    if (restValue > 0) {
      segs.push({ i: this.parts.length, a0: a, a1: TAU, share: restValue / total, part: { label: this.restLabel ?? "", value: restValue }, color: "var(--bk-track)", slot: -1, rest: true });
    }
    return segs;
  }
  /** The segments that the keys and the pointer reach: the parts, and the rest when it has a name. */
  reachable(segs) {
    return segs.filter((g) => !g.rest || this.restLabel);
  }
  /** The radii of the ring in px: the centre `c`, the outer radius `R` and the thickness `t` (`R` for a pie). */
  geometry() {
    const W = this.chart.width, H = this.chart.height;
    const D = Math.floor(Math.min(W, H) / 2) * 2;
    const c = D / 2, R = Math.max(1, c - PAD);
    const ex = this.chart.extra;
    const pick = (own, fallback) => Math.round(Number.isFinite(own) ? own : fallback);
    const t = this.variant === "pie" ? R : this.variant === "thin" ? Math.max(1, Math.min(R / 2, pick(ex["--bk-chart-donut-thin-width"], ex["--bk-chart-segment-thin"]))) : Math.max(1, Math.min(R / 2, pick(ex["--bk-chart-donut-width"], ex["--bk-chart-segment-tall"])));
    return { D, c, R, t, r: R - t };
  }
  /** The drawn shape of a segment, `grow` px wider on every side (the focus ring). */
  shape(g, n, grow = 0) {
    const { c, R, t, r } = this.geometry();
    const gap = (n > 1 ? this.chart.specs.gap : 0) - 2 * grow;
    if (this.variant === "thin")
      return roundArc(c, R - t / 2, t / 2 + grow, g.a0, g.a1, gap);
    return sector(c, this.variant === "pie" ? 0 : Math.max(0, r - grow), R + grow, g.a0, g.a1, gap);
  }
  tooltip(g) {
    const locale = this.i18n.locale;
    const { c, R } = this.geometry();
    const mid = (g.a0 + g.a1) / 2;
    return {
      title: g.part.label,
      rows: [
        { label: chartT(locale, "chartShare"), value: formatPercent(locale, g.share, 1), color: g.color, marker: "rect" },
        { label: chartT(locale, "chartValue"), value: this.fmt(g.part.value) },
        ...g.part.caption ? [{ label: chartT(locale, "chartDetail"), value: g.part.caption }] : []
      ],
      x: c + R * Math.sin(mid),
      y: c - R * Math.cos(mid)
    };
  }
  async onKey(e) {
    const segs = this.reachable(this.segments());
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
  renderCentre() {
    const { c, r } = this.geometry();
    const inset = this.chart.width ? { inset: `${Math.round(c - r + this.chart.specs.clear)}px` } : {};
    const locale = this.i18n.locale;
    const fallback = !this.parts.length ? html`<span class="centre-label">${chartT(locale, "chartNoData")}</span>` : this.showTotal ? html`<span>${this.fmt(this.sum)}</span><span class="centre-label">${chartT(locale, "chartTotal")}</span>` : nothing;
    return html`<div class="centre" part="centre" style=${styleMap(inset)}><slot>${fallback}</slot></div>`;
  }
  renderPlot() {
    const W = this.chart.width;
    if (!W || !this.chart.height)
      return html`<div class="plot" part="plot">${this.renderCentre()}</div>`;
    const { D, c, R, t } = this.geometry();
    const s = this.chart.specs;
    const locale = this.i18n.locale;
    const segs = this.segments();
    const reach = this.reachable(segs);
    const n = segs.length;
    const focusable = reach.some((g) => g.i === this.active) ? this.active : reach[0]?.i;
    const thin = this.variant === "thin";
    const marks = segs.map((g) => g.rest ? svg`<path class="track" d=${this.shape(g, n)}></path>` : svg`<path class="mark ${this.hot === g.i ? "hot" : ""}" data-slot=${g.slot} style=${styleMap({ "--_bk-chart-c": g.color })} d=${this.shape(g, n)}></path>`);
    const band = Math.max(t, s.hitMin);
    const hitPath = (g) => {
      const a1 = n === 1 ? g.a0 + TAU : g.a1;
      return thin ? sector(c, Math.max(0, R - t / 2 - band / 2), R - t / 2 + band / 2, g.a0, a1, 0) : sector(c, this.variant === "pie" ? 0 : R - t, R, g.a0, a1, 0);
    };
    const hits = reach.map((g) => svg`<path class="hit" data-i=${g.i} role="img" aria-label=${this.partLabel(g.part)} tabindex=${g.i === focusable ? 0 : -1}
      d=${hitPath(g)}
      @pointerenter=${() => {
      this.hot = g.i;
      this.chart.showTooltip(this.tooltip(g));
    }}
      @focus=${() => {
      this.active = g.i;
      this.hot = g.i;
      this.chart.showTooltip(this.tooltip(g));
    }}
      @blur=${() => {
      this.hot = -1;
      this.chart.hideTooltip();
    }}></path>`);
    const a = reach.find((g) => g.i === this.active);
    const ring = a ? svg`<path class="ring" d=${this.shape(a, n, 3)}></path>` : nothing;
    return html`<div class="plot" part="plot">
      <svg width=${D} height=${D} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
      if (!this.renderRoot.querySelector(".hit:focus")) {
        this.hot = -1;
        this.chart.hideTooltip();
      }
    }}>
        ${textureDefs()}
        ${n ? nothing : svg`<path class="track" d=${annulus(c, this.variant === "pie" ? 0 : R - t, R)}></path>`}
        <g aria-hidden="true">${marks}</g>
        <g>${hits}</g>
        ${ring}
      </svg>
      ${this.renderCentre()}
    </div>`;
  }
  /** The parts and, with `rest-label`, the rest: the rows of the table and the entries of the legend. */
  namedParts() {
    const rest = this.total - this.sum;
    return this.restLabel && rest > 0 ? [...this.parts, { label: this.restLabel, value: rest }] : this.parts;
  }
  tableModel() {
    const locale = this.i18n.locale;
    const named = this.namedParts();
    const detail = named.some((p) => p.caption);
    const columns = [chartT(locale, "chartCategory"), chartT(locale, "chartValue"), chartT(locale, "chartShare")];
    return {
      caption: this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData"),
      columns: detail ? [...columns, chartT(locale, "chartDetail")] : columns,
      rows: named.map((p) => {
        const row = [p.label, this.fmt(p.value), formatPercent(locale, this.share(p.value), 1)];
        return detail ? [...row, p.caption ?? ""] : row;
      })
    };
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
    const locale = this.i18n.locale;
    const legend = !this.bare && parts.length ? html`<bk-chart-legend marker="rect" .items=${this.namedParts().map((p, i) => ({
      label: p.label,
      caption: p.caption,
      color: i < parts.length ? partColor(p, i) : "var(--bk-track)",
      value: this.show === "amount" ? this.fmt(p.value) : formatShare(locale, this.share(p.value))
    }))}></bk-chart-legend>` : nothing;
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
      legend: nothing,
      plot: html`<div class="body">${this.renderPlot()}${legend}</div>`,
      model: this.chart.keep("table", () => this.tableModel()),
      tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? void 0,
      summary: this.chart.keep("summary", () => this.summaryText()),
      showSummary: this.showSummary
    });
  }
}
define("bk-chart-donut", BkChartDonut);
export {
  BkChartDonut
};
//# sourceMappingURL=bk-chart-donut.js.map
