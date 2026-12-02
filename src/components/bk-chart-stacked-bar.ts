import { LitElement, css, html, nothing, svg, type PropertyValues } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatPercent, formatShare, formatValue } from "../charts/format.js";
import { categorySummary } from "../charts/summary.js";
import { ChartController, chartStyles, measureText, renderFrame, roundRectPath, seriesColor, seriesSlot, textureDefs, type TableModel } from "../charts/frame.js";
import "./bk-chart-legend.js";

adoptChartTokens();

export interface ChartStackedBarPart {
  label: string;
  value: number;
  /** Any CSS colour instead of the categorical slot (status colours only when the part means a state). */
  color?: string;
  /** Categorical slot 1–8 (default: position). */
  slot?: number;
  /** `hatched` stripes the part in its colour instead of filling it (a reserve, a buffer). */
  pattern?: "hatched";
}

interface Seg { i: number; x: number; w: number; share: number; part: ChartStackedBarPart; color: string; slot: number }

/**
 * One whole split into parts, read at a glance: a segmented bar (the dataviz references' answer to
 * "a donut", which they deprioritise).
 *
 * Use it for ≤ 6 parts; fold a tail nobody needs to read into "Other". To compare the parts with
 * each other use ranked horizontal bars (`<bk-chart-bar orientation="horizontal">`); to compare
 * several wholes use a stacked bar chart.
 *
 * ```html
 * <bk-chart-stacked-bar heading="Keyword coverage"
 *   .data=${[{ label: "Fresh", value: 1180 }, { label: "Stale", value: 420 }, { label: "Never crawled", value: 160 }]}></bk-chart-stacked-bar>
 * ```
 *
 * `variant="tall"` (default, 28px): each part its own block with 4px corners and its share (or
 * amount, `show="amount"`) printed inside at the leading edge when it fits; the legend lists the
 * names in block order without numbers. `variant="thin"` (8px, fully rounded ends, no text) sits
 * beside the figures it summarises, in list and table rows; its legend carries the numbers
 * (share, or amount with `show="amount"`) since the bar prints none. The chart separates parts with the 2px
 * surface gap; a part at zero draws nothing. Hover and keyboard focus (one tab stop, arrow keys)
 * show each part's name, amount and share, and the data table is always there for screen readers.
 * `bare` drops heading row and legend for rows that share one legend or carry their own swatches.
 *
 * `max` sets the whole the bar stands for when the parts don't fill it (a context window, a
 * quota): the rest of the bar stays empty on the track (`--bk-track`), and shares are of `max`.
 * A part with `pattern: "hatched"` is striped in its colour (a reserve that is not used yet);
 * `<bk-swatch variant="hatched">` draws the same in a legend of its own.
 *
 * Content, no surface: put it in a `<bk-surface>`, `<bk-card>` or a list row.
 *
 * @tag bk-chart-stacked-bar
 * @csspart figure - The figure.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The bar box.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @csspart summary - The visible summary line (`show-summary`).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @cssprop --bk-chart-segment-tall - Height of the tall bar (default 28px).
 * @cssprop --bk-chart-segment-thin - Height of the thin bar (default 8px).
 * @cssprop --bk-chart-bar-radius - Corners of the tall blocks (default 4px).
 * @cssprop --bk-chart-surface-gap - Gap between parts (default 2px).
 * @cssprop --bk-chart-1 - Categorical colours --bk-chart-1 … --bk-chart-8, in part order.
 * @cssprop --bk-chart-on-fill - Label colour inside a block (default: white or near-black by the fill's lightness).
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
 * @keyboard →, ↓ - Move to the next segment.
 * @keyboard ←, ↑ - Move to the previous segment.
 * @keyboard Home, End - Move to the first or last segment.
 * @keyboard Escape - Hide the tooltip.
 */
export class BkChartStackedBar extends LitElement {
  static properties = {
    data: { attribute: false },
    variant: { reflect: true },
    show: { reflect: true },
    heading: {},
    level: { type: Number },
    description: {},
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    valueFormat: { attribute: "value-format", type: Object },
    max: { type: Number },
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
  };

  /** The parts, in block order. */
  declare data: ChartStackedBarPart[];
  /** `tall` (default, labels inside) or `thin` (no text, beside its figures). */
  declare variant: "tall" | "thin";
  /** What the tall blocks print: `share` (default, "46 %") or `amount` ("413"). */
  declare show: "share" | "amount";
  /** Visible title; names the figure. */
  declare heading: string | undefined;
  /** Makes the heading a heading of this level (1–6). */
  declare level: number | undefined;
  /** One line under the heading. */
  declare description: string | undefined;
  /** Shows the data table instead of the bar. */
  declare table: boolean;
  /** Bar only: no heading row, no toggle, no legend (screen-reader table stays). */
  declare bare: boolean;
  /** Intl.NumberFormat options for amounts. */
  declare valueFormat: Intl.NumberFormatOptions | undefined;
  /** The whole the bar stands for (default: the sum of the parts); the rest stays empty. */
  declare max: number | undefined;

  /** Replaces the generated one-line summary (the description of the figure). */
  declare summary: string | undefined;
  /** Shows the summary under the chart. */
  declare showSummary: boolean;

  private i18n = new LocalizeController(this);
  private chart = new ChartController(this);
  private hot = -1;
  private active = 0;
  private ring = false;

  constructor() {
    super();
    this.data = [];
    this.variant = "tall";
    this.show = "share";
    this.table = false;
    this.bare = false;
    this.showSummary = false;
  }

  static styles = [base, ...chartStyles, css`
    .plot { height: var(--bk-chart-segment-tall); }
    .track { fill: var(--bk-track); }

    :host([variant="thin"]) .plot { height: var(--bk-chart-segment-thin); }
    .inside {
      fill: var(--bk-chart-on-fill, oklch(from var(--_bk-chart-c) clamp(0.15, (0.6 - l) * 1000, 1) 0 0));
      font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; pointer-events: none;
    }
    @media (forced-colors: active) { .inside { display: none; } }
  `];

  private get parts(): ChartStackedBarPart[] {
    return (this.data ?? []).filter((p) => p && Number.isFinite(p.value));
  }

  private fmt(v: number) {
    return formatValue(this.i18n.locale, v, this.valueFormat);
  }

  private get sum() {
    return this.parts.reduce((a, p) => a + Math.max(0, p.value), 0);
  }

  /** The whole the shares are of: `max` when it is larger than the parts, else their sum. */
  private get total() {
    return Math.max(this.sum, this.max ?? 0);
  }

  private partLabel(p: ChartStackedBarPart) {
    const t = this.total;
    return `${p.label}: ${this.fmt(p.value)} (${formatPercent(this.i18n.locale, t ? Math.max(0, p.value) / t : 0, 1)})`;
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("data")) this.active = Math.min(this.active, Math.max(0, this.parts.length - 1));
  }

  private segments(): Seg[] {
    const W = this.chart.width, gap = this.chart.specs.gap;
    const parts = this.parts, total = this.total;
    const shown = parts.map((p, i) => ({ p, i })).filter(({ p }) => p.value > 0);
    // An empty rest after the parts is one more block: it gets its gap too.
    const rest = total > this.sum;
    const avail = W - gap * Math.max(0, shown.length - (rest ? 0 : 1));
    let x = 0;
    return shown.map(({ p, i }) => {
      const share = total ? p.value / total : 0;
      const w = Math.max(1, share * avail);
      const seg = { i, x, w, share, part: p, color: seriesColor(p, i), slot: seriesSlot(p, i) };
      x += w + gap;
      return seg;
    });
  }

  private tooltip(seg: Seg) {
    return {
      title: seg.part.label,
      rows: [{ label: chartT(this.i18n.locale, "chartShare"), value: formatPercent(this.i18n.locale, seg.share, 1), color: seg.color, marker: "rect" as const },
        { label: chartT(this.i18n.locale, "chartValue"), value: this.fmt(seg.part.value) }],
      x: seg.x + seg.w / 2, y: 0,
    };
  }

  private async onKey(e: KeyboardEvent) {
    const segs = this.segments();
    if (!segs.length) return;
    let k = Math.max(0, segs.findIndex((s) => s.i === this.active));
    switch (e.key) {
      case "ArrowRight": case "ArrowDown": k = Math.min(segs.length - 1, k + 1); break;
      case "ArrowLeft": case "ArrowUp": k = Math.max(0, k - 1); break;
      case "Home": k = 0; break;
      case "End": k = segs.length - 1; break;
      case "Escape": this.chart.hideTooltip(); return;
      default: return;
    }
    e.preventDefault();
    this.active = segs[k].i;
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector<SVGElement>(`.hit[data-i="${this.active}"]`)?.focus();
  }

  private renderPlot() {
    const W = this.chart.width, H = this.chart.height;
    if (!W || !H) return html`<div class="plot" part="plot"></div>`;
    const s = this.chart.specs;
    const tall = this.variant !== "thin";
    const segs = this.segments();
    const fs = s.labelSize, font = s.font;
    const locale = this.i18n.locale;
    const pad = 8;
    const focusable = segs.some((g) => g.i === this.active) ? this.active : segs[0]?.i;

    const blocks = segs.map((g) => {
      const d = tall ? roundRectPath(g.x, 0, g.w, H, s.radius) : `M${g.x},0h${g.w}v${H}h${-g.w}Z`;
      const hatched = g.part.pattern === "hatched";
      const text = tall ? (this.show === "amount" ? this.fmt(g.part.value) : formatPercent(locale, g.share)) : "";
      const fits = text && measureText(text, fs, font, 600) + 2 * pad <= g.w;
      return svg`<g style=${styleMap({ "--_bk-chart-c": g.color })}>
        ${hatched ? svg`<defs><pattern id="bk-hatch-${g.i}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
          <rect width="3" height="6" fill=${g.color}></rect></pattern></defs>` : nothing}
        <path class="mark ${this.hot === g.i ? "hot" : ""}" data-slot=${g.slot} d=${d}
          style=${hatched ? `fill: url(#bk-hatch-${g.i})` : nothing}></path>
        ${fits ? svg`<text class="inside" x=${g.x + pad} y=${H / 2} dy="0.35em">${text}</text>` : nothing}
      </g>`;
    });
    const hits = segs.map((g) => svg`<rect class="hit" data-i=${g.i} role="img" aria-label=${this.partLabel(g.part)} tabindex=${g.i === focusable ? 0 : -1}
      x=${g.x - s.gap / 2} y=${Math.min(0, (H - s.hitMin) / 2)} width=${g.w + s.gap} height=${Math.max(H, s.hitMin)}
      @pointerenter=${() => { this.hot = g.i; this.chart.showTooltip(this.tooltip(g)); }}
      @focus=${(e: FocusEvent) => { this.active = g.i; this.hot = g.i; this.ring = (e.target as Element).matches(":focus-visible"); this.chart.showTooltip(this.tooltip(g)); }}
      @blur=${() => { this.ring = false; this.hot = -1; this.chart.hideTooltip(); }}></rect>`);
    const a = this.ring ? segs.find((g) => g.i === this.active) : undefined;
    const ring = a ? svg`<rect class="ring" x=${a.x - 3} y=${-3} width=${a.w + 6} height=${H + 6} rx=${tall ? s.radius + 2 : H / 2 + 3}></rect>` : nothing;

    return html`<div class="plot" part="plot">
      <svg width=${W} height=${H} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => { if (!this.renderRoot.querySelector(".hit:focus")) { this.hot = -1; this.chart.hideTooltip(); } }}>
        ${textureDefs()}
        ${tall ? nothing : svg`<defs><clipPath id="round"><rect width=${W} height=${H} rx=${H / 2}></rect></clipPath></defs>`}
        <g aria-hidden="true" clip-path=${tall ? nothing : "url(#round)"}>${this.total > this.sum ? this.renderRest(segs, W, H, tall) : nothing}${blocks}</g>
        <g>${hits}</g>
        ${ring}
      </svg>
    </div>`;
  }

  /** The empty rest of the whole, after the last part, on the track colour. */
  private renderRest(segs: Seg[], W: number, H: number, tall: boolean) {
    const last = segs.at(-1);
    const x = last ? last.x + last.w + this.chart.specs.gap : 0;
    if (x >= W) return nothing;
    const d = tall ? roundRectPath(x, 0, W - x, H, this.chart.specs.radius) : `M${x},0h${W - x}v${H}h${x - W}Z`;
    return svg`<path class="track" d=${d}></path>`;
  }

  private tableModel(): TableModel {
    const locale = this.i18n.locale;
    const t = this.total;
    return {
      caption: this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData"),
      columns: [chartT(locale, "chartCategory"), chartT(locale, "chartValue"), chartT(locale, "chartShare")],
      rows: this.parts.map((p) => [p.label, this.fmt(p.value), formatPercent(locale, t ? Math.max(0, p.value) / t : 0, 1)]),
    };
  }

  /** The thin bar prints no numbers, so its legend does. */
  private legendValue(p: { value: number }) {
    if (this.variant !== "thin") return undefined;
    const t = this.total;
    return this.show === "amount" ? this.fmt(p.value) : formatShare(this.i18n.locale, t ? Math.max(0, p.value) / t : 0);
  }

  private summaryText(): string {
    if (this.summary !== undefined) return this.summary;
    const parts = this.parts;
    if (!parts.length) return "";
    return categorySummary(this.i18n.locale, this.heading || this.getAttribute("aria-label") || chartT(this.i18n.locale, "chartTotal"),
      parts.map((p) => ({ name: p.label, value: p.value })), (v) => this.fmt(v ?? 0));
  }

  render() {
    const parts = this.parts;
    const legend = !this.bare && parts.length
      ? html`<bk-chart-legend marker="rect" .items=${parts.map((p, i) => ({ label: p.label, color: seriesColor(p, i), value: this.legendValue(p), pattern: p.pattern }))}></bk-chart-legend>`
      : nothing;
    return renderFrame({
      locale: this.i18n.locale,
      heading: this.heading, level: this.level, description: this.description, bare: this.bare,
      table: this.table, onToggle: () => { this.table = !this.table; this.chart.hideTooltip(); },
      legend: nothing, plot: html`${this.renderPlot()}${legend}`, model: this.tableModel(), tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? undefined,
      summary: this.summaryText(), showSummary: this.showSummary,
    });
  }
}

define("bk-chart-stacked-bar", BkChartStackedBar);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-stacked-bar": BkChartStackedBar; }
}
