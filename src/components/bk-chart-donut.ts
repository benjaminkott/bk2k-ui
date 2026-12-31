import { css, html, nothing, svg, type PropertyValues } from "lit";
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
import { ChartController, chartStyles, partColor, partSlot, renderFrame, textureDefs, type TableModel, type TooltipModel } from "../charts/frame.js";
import "./bk-chart-legend.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-donut.js";
import "#bk/i18n/parts/de/components/bk-chart-donut.js";
import "#bk/i18n/parts/load/components/bk-chart-donut.js";
// end of texts

adoptChartTokens();

export type ChartDonutTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";

export interface ChartDonutPart {
  label: string;
  value: number;
  /** A second, quieter line under the label in the legend ("12 tasks"). */
  caption?: string;
  /** Any CSS colour instead of the categorical slot. It has priority over `slot` and `tone`. */
  color?: string;
  /** Categorical slot 1–8 (default: position). It has priority over `tone`. */
  slot?: number;
  /** The colour by meaning (a part that is done: `success`): the solid colour of the tone. */
  tone?: ChartDonutTone;
}

/** A segment of the ring: angles in radians from the top, clockwise. */
interface Seg { i: number; a0: number; a1: number; share: number; part: ChartDonutPart; color: string; slot: number; rest: boolean }

const TAU = Math.PI * 2;
/** Room around the ring for the focus ring (px). */
const PAD = 6;

/** The point at angle `a` (0 = top, clockwise) and radius `rho` around the centre `c`. */
const at = (c: number, rho: number, a: number) => `${c + rho * Math.sin(a)},${c - rho * Math.cos(a)}`;

/** A full ring (or a full disc when `r` is 0) as one path with the even-odd rule. */
function annulus(c: number, r: number, R: number): string {
  const outer = `M${c},${c - R}A${R},${R} 0 1 1 ${c},${c + R}A${R},${R} 0 1 1 ${c},${c - R}Z`;
  return r > 0 ? `${outer}M${c},${c - r}A${r},${r} 0 1 0 ${c},${c + r}A${r},${r} 0 1 0 ${c},${c - r}Z` : outer;
}

/**
 * A sector of the ring between the radii `r` and `R`, from `a0` to `a1`. Its straight edges stay parallel to the edges
 * of the neighbours, `gap` px away (a negative gap widens the sector: the outline of the focus ring). With `r` 0 it is a
 * slice of a pie.
 */
function sector(c: number, r: number, R: number, a0: number, a1: number, gap: number): string {
  if (a1 - a0 >= TAU - 1e-9) return annulus(c, r, R);
  const off = (rho: number) => (rho > 0 ? Math.asin(Math.max(-1, Math.min(1, gap / 2 / rho))) : 0);
  const mid = (a0 + a1) / 2;
  // A part too small for its gap keeps a sliver of one pixel at the outer edge.
  const half = Math.max(0.5 / R, (a1 - a0) / 2 - off(R));
  const o0 = mid - half, o1 = mid + half;
  const outer = `M${at(c, R, o0)}A${R},${R} 0 ${2 * half > Math.PI ? 1 : 0} 1 ${at(c, R, o1)}`;
  if (r <= 0) {
    // The edges of a slice meet on its bisector, gap / 2 away from each neighbour.
    const span = a1 - a0;
    const d = span < Math.PI ? Math.max(-R / 4, Math.min(R / 4, gap / 2 / Math.sin(span / 2))) : 0;
    return `${outer}L${at(c, d, mid)}Z`;
  }
  const ih = Math.max(0, (a1 - a0) / 2 - off(r));
  const i0 = mid - ih, i1 = mid + ih;
  return `${outer}L${at(c, r, i1)}A${r},${r} 0 ${2 * ih > Math.PI ? 1 : 0} 0 ${at(c, r, i0)}Z`;
}

/**
 * An arc with round ends on the middle radius `m`, `h` px to each side, from `a0` to `a1`. The round ends stay `gap` px
 * away from the neighbours. A part too small for its ends is a dot.
 */
function roundArc(c: number, m: number, h: number, a0: number, a1: number, gap: number): string {
  if (a1 - a0 >= TAU - 1e-9) return annulus(c, m - h, m + h);
  const mid = (a0 + a1) / 2;
  const half = (a1 - a0) / 2 - (gap / 2 + h) / m;
  if (half <= 0) {
    const [x, y] = at(c, m, mid).split(",").map(Number);
    return `M${x - h},${y}a${h},${h} 0 1 0 ${2 * h},0a${h},${h} 0 1 0 ${-2 * h},0Z`;
  }
  const b0 = mid - half, b1 = mid + half, R = m + h, r = m - h, large = 2 * half > Math.PI ? 1 : 0;
  return `M${at(c, R, b0)}A${R},${R} 0 ${large} 1 ${at(c, R, b1)}A${h},${h} 0 0 1 ${at(c, r, b1)}`
    + `A${r},${r} 0 ${large} 0 ${at(c, r, b0)}A${h},${h} 0 0 1 ${at(c, R, b0)}Z`;
}

/**
 * One whole that has a few parts, as a ring: a donut. Use it for two to five parts where the whole matters as much as
 * the parts (the share of a budget, the status of the tasks), or as a progress ring.
 *
 * ```html
 * <bk-chart-donut heading="Traffic by channel" show-total
 *   .data=${[{ label: "Search", value: 4820 }, { label: "Direct", value: 2310 }, { label: "Social", value: 1240 }]}></bk-chart-donut>
 * ```
 *
 * The ring starts at the top and runs clockwise in every writing direction. A 2px surface gap separates the parts, and
 * a part at zero draws nothing. The ring prints no numbers: the legend beside it lists each part with its share (or its
 * amount, `show="amount"`). Hover and keyboard focus (one tab stop, arrow keys) show the name, the amount and the share
 * of a part. The data table is always there for screen readers, and "Show as table" shows it.
 *
 * To compare the parts with each other, use ranked bars (`<bk-chart-bar orientation="horizontal">` or
 * `<bk-chart-bar-list>`): a length is easier to compare than an angle. For more than five parts, combine the small ones
 * into one part "Other" in the data. For a whole in a row of a list or a table, use `<bk-chart-stacked-bar variant="thin">`.
 *
 * The default slot is the centre of the ring: a figure, a short label or an icon. `show-total` puts the sum of the parts
 * and the word "Total" there when the slot is empty.
 *
 * `variant="thin"` is a thin ring with round ends: a progress ring. Give it one part and `max`, and put the share into
 * the slot. `variant="pie"` is a full disc without a centre (the slot shows nothing there).
 *
 * `max` sets the whole when the parts do not fill it (a quota, a goal). The rest of the ring stays on the track
 * (`--bk-track`), and the shares refer to `max`. `rest-label` names the rest: it shows in the legend, the tooltip, the
 * keys and the table like a part. A part can have a `tone` (the colour of its meaning) and a `caption` (a second line in
 * the legend). The colour of a part comes from `color` first, then `slot`, then `tone`, then its position.
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-donut
 * @slot - The centre of the ring (not in `variant="pie"`): a figure, a short label or an icon.
 * @csspart figure - The figure.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The square box of the ring.
 * @csspart centre - The box in the hole of the ring that contains the slot.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @csspart summary - The visible summary line (`show-summary`).
 * @cssprop --bk-chart-donut-size - Largest diameter of the ring (default 200px). A narrow container makes it smaller.
 * @cssprop --bk-chart-donut-width - Thickness of the ring (default --bk-chart-segment-tall).
 * @cssprop --bk-chart-donut-thin-width - Thickness of the thin ring (default --bk-chart-segment-thin).
 * @cssprop --bk-chart-donut-gap - Space between the ring and the legend (default --bk-space-5).
 * @cssprop --bk-chart-donut-value-size - Size of the text in the centre (default --bk-type-h3).
 * @cssprop --bk-chart-donut-label-color - Colour of the word "Total" under the sum (default --bk-text-muted).
 * @cssprop --bk-chart-surface-gap - Gap between parts (default 2px).
 * @cssprop --bk-chart-1 - Categorical colours --bk-chart-1 … --bk-chart-8, in part order.
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @cssprop --bk-chart-gap - Space between the heading and the plot (default --bk-space-3).
 * @cssprop --bk-chart-heading-size - Heading size (default --bk-type-lead, the size of a card heading).
 * @cssprop --bk-chart-heading-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-chart-heading-color - Heading colour (default --bk-text).
 * @cssprop --bk-chart-description-color - Description colour (default --bk-text-muted).
 * @cssprop --bk-chart-toggle-color - Colour of the "Show as table" button (default --bk-link).
 * @cssprop --bk-chart-tooltip-bg - Tooltip background (default --bk-layer-overlay-bg).
 * @cssprop --bk-chart-tooltip-border - Tooltip border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-chart-tooltip-shadow - Tooltip shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-chart-tooltip-max-width - Maximum tooltip width (default --bk-popup-width-md).
 * @keyboard →, ↓ - Move to the next part (clockwise).
 * @keyboard ←, ↑ - Move to the previous part.
 * @keyboard Home, End - Move to the first or last part.
 * @keyboard Escape - Hide the tooltip.
 * @a11y A `figure` that its heading names, described by the summary. The parts are one tab stop of `img` marks in a group; the name of each mark gives the label, the amount and the share. The legend is a list, and a visually hidden table contains the data.
 */
export class BkChartDonut extends BkElement {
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
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
  };

  /** The parts, clockwise from the top. */
  declare data: ChartDonutPart[];
  /** `default` (a ring), `thin` (a thin ring with round ends: a progress ring) or `pie` (a full disc). */
  declare variant: "default" | "thin" | "pie";
  /** What the legend prints after each name: `share` (default, "46 %") or `amount` ("413"). */
  declare show: "share" | "amount";
  /** Visible title. It names the figure. */
  declare heading: string | undefined;
  /** Makes the heading a heading of this level (1–6). */
  declare level: number | undefined;
  /** One line under the heading. */
  declare description: string | undefined;
  /** Shows the data table instead of the ring. */
  declare table: boolean;
  /** Ring only: no heading row, no toggle, no legend (the screen-reader table stays). */
  declare bare: boolean;
  /** Intl.NumberFormat options for amounts. */
  declare valueFormat: Intl.NumberFormatOptions | undefined;
  /** The whole that the ring represents (default: the sum of the parts). The rest stays on the track. */
  declare max: number | undefined;
  /** The name of the rest up to `max`. The rest then shows like a part. */
  declare restLabel: string | undefined;
  /** Shows the sum of the parts in the centre when the slot is empty. */
  declare showTotal: boolean;
  /** Replaces the generated one-line summary (the description of the figure). */
  declare summary: string | undefined;
  /** Shows the summary under the chart. */
  declare showSummary: boolean;

  private i18n = new LocalizeController(this);
  private chart = new ChartController(this, ".plot", {
    "--bk-chart-donut-width": NaN,
    "--bk-chart-donut-thin-width": NaN,
    "--bk-chart-segment-tall": 28,
    "--bk-chart-segment-thin": 8,
  });
  private hot = -1;
  private active = 0;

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

  private get parts(): ChartDonutPart[] {
    return (this.data ?? []).filter((p) => p && Number.isFinite(p.value));
  }

  private fmt(v: number) {
    return formatValue(this.i18n.locale, v, this.valueFormat);
  }

  private get sum() {
    return this.parts.reduce((a, p) => a + Math.max(0, p.value), 0);
  }

  /** The whole that the shares refer to: `max` when it is larger than the parts, else their sum. */
  private get total() {
    return Math.max(this.sum, this.max ?? 0);
  }

  private share(value: number) {
    const t = this.total;
    return t ? Math.max(0, value) / t : 0;
  }

  private partLabel(p: ChartDonutPart) {
    const text = chartT(this.i18n.locale, "chartPart", { label: p.label, value: this.fmt(p.value), share: formatPercent(this.i18n.locale, this.share(p.value), 1) });
    return p.caption ? chartT(this.i18n.locale, "chartCategoryDetail", { category: text, detail: p.caption }) : text;
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("data")) this.active = Math.min(this.active, Math.max(0, this.parts.length - 1));
  }

  /** The parts with a value above zero and the rest up to `max` (`rest: true`), clockwise from the top. */
  private segments(): Seg[] {
    const total = this.total;
    if (!total) return [];
    let a = 0;
    const segs: Seg[] = [];
    this.parts.forEach((p, i) => {
      if (p.value <= 0) return;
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
  private reachable(segs: Seg[]) {
    return segs.filter((g) => !g.rest || this.restLabel);
  }

  /** The radii of the ring in px: the centre `c`, the outer radius `R` and the thickness `t` (`R` for a pie). */
  private geometry() {
    const W = this.chart.width, H = this.chart.height;
    const D = Math.floor(Math.min(W, H) / 2) * 2;
    const c = D / 2, R = Math.max(1, c - PAD);
    const ex = this.chart.extra;
    const pick = (own: number, fallback: number) => Math.round(Number.isFinite(own) ? own : fallback);
    const t = this.variant === "pie" ? R
      : this.variant === "thin" ? Math.max(1, Math.min(R / 2, pick(ex["--bk-chart-donut-thin-width"], ex["--bk-chart-segment-thin"])))
      : Math.max(1, Math.min(R / 2, pick(ex["--bk-chart-donut-width"], ex["--bk-chart-segment-tall"])));
    return { D, c, R, t, r: R - t };
  }

  /** The drawn shape of a segment, `grow` px wider on every side (the focus ring). */
  private shape(g: Seg, n: number, grow = 0) {
    const { c, R, t, r } = this.geometry();
    const gap = (n > 1 ? this.chart.specs.gap : 0) - 2 * grow;
    if (this.variant === "thin") return roundArc(c, R - t / 2, t / 2 + grow, g.a0, g.a1, gap);
    return sector(c, this.variant === "pie" ? 0 : Math.max(0, r - grow), R + grow, g.a0, g.a1, gap);
  }

  private tooltip(g: Seg): TooltipModel {
    const locale = this.i18n.locale;
    const { c, R } = this.geometry();
    const mid = (g.a0 + g.a1) / 2;
    return {
      title: g.part.label,
      rows: [{ label: chartT(locale, "chartShare"), value: formatPercent(locale, g.share, 1), color: g.color, marker: "rect" as const },
        { label: chartT(locale, "chartValue"), value: this.fmt(g.part.value) },
        ...(g.part.caption ? [{ label: chartT(locale, "chartDetail"), value: g.part.caption }] : [])],
      x: c + R * Math.sin(mid), y: c - R * Math.cos(mid),
    };
  }

  private async onKey(e: KeyboardEvent) {
    const segs = this.reachable(this.segments());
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

  private renderCentre() {
    const { c, r } = this.geometry();
    // The box of the centre: the square around the hole, one step inside the ring.
    const inset = this.chart.width ? { inset: `${Math.round(c - r + this.chart.specs.clear)}px` } : {};
    const locale = this.i18n.locale;
    const fallback = !this.parts.length ? html`<span class="centre-label">${chartT(locale, "chartNoData")}</span>`
      : this.showTotal ? html`<span>${this.fmt(this.sum)}</span><span class="centre-label">${chartT(locale, "chartTotal")}</span>`
      : nothing;
    return html`<div class="centre" part="centre" style=${styleMap(inset)}><slot>${fallback}</slot></div>`;
  }

  private renderPlot() {
    const W = this.chart.width;
    if (!W || !this.chart.height) return html`<div class="plot" part="plot">${this.renderCentre()}</div>`;
    const { D, c, R, t } = this.geometry();
    const s = this.chart.specs;
    const locale = this.i18n.locale;
    const segs = this.segments();
    const reach = this.reachable(segs);
    const n = segs.length;
    const focusable = reach.some((g) => g.i === this.active) ? this.active : reach[0]?.i;
    const thin = this.variant === "thin";

    const marks = segs.map((g) => g.rest
      ? svg`<path class="track" d=${this.shape(g, n)}></path>`
      : svg`<path class="mark ${this.hot === g.i ? "hot" : ""}" data-slot=${g.slot} style=${styleMap({ "--_bk-chart-c": g.color })} d=${this.shape(g, n)}></path>`);
    // The hit areas tile the ring without gaps; a thin ring gets a band of at least --bk-chart-hit-min.
    const band = Math.max(t, s.hitMin);
    const hitPath = (g: Seg) => {
      const a1 = n === 1 ? g.a0 + TAU : g.a1;
      return thin ? sector(c, Math.max(0, R - t / 2 - band / 2), R - t / 2 + band / 2, g.a0, a1, 0) : sector(c, this.variant === "pie" ? 0 : R - t, R, g.a0, a1, 0);
    };
    const hits = reach.map((g) => svg`<path class="hit" data-i=${g.i} role="img" aria-label=${this.partLabel(g.part)} tabindex=${g.i === focusable ? 0 : -1}
      d=${hitPath(g)}
      @pointerenter=${() => { this.hot = g.i; this.chart.showTooltip(this.tooltip(g)); }}
      @focus=${() => { this.active = g.i; this.hot = g.i; this.chart.showTooltip(this.tooltip(g)); }}
      @blur=${() => { this.hot = -1; this.chart.hideTooltip(); }}></path>`);
    const a = reach.find((g) => g.i === this.active);
    const ring = a ? svg`<path class="ring" d=${this.shape(a, n, 3)}></path>` : nothing;

    return html`<div class="plot" part="plot">
      <svg width=${D} height=${D} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => { if (!this.renderRoot.querySelector(".hit:focus")) { this.hot = -1; this.chart.hideTooltip(); } }}>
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
  private namedParts(): ChartDonutPart[] {
    const rest = this.total - this.sum;
    return this.restLabel && rest > 0 ? [...this.parts, { label: this.restLabel, value: rest }] : this.parts;
  }

  private tableModel(): TableModel {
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
      }),
    };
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
    const locale = this.i18n.locale;
    const legend = !this.bare && parts.length
      ? html`<bk-chart-legend marker="rect" .items=${this.namedParts().map((p, i) => ({
        label: p.label, caption: p.caption, color: i < parts.length ? partColor(p, i) : "var(--bk-track)",
        value: this.show === "amount" ? this.fmt(p.value) : formatShare(locale, this.share(p.value)),
      }))}></bk-chart-legend>`
      : nothing;
    return renderFrame({
      locale,
      heading: this.heading, level: this.level, description: this.description, bare: this.bare,
      table: this.table, onToggle: () => { this.table = !this.table; this.chart.hideTooltip(); },
      legend: nothing, plot: html`<div class="body">${this.renderPlot()}${legend}</div>`, model: this.chart.keep("table", () => this.tableModel()), tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? undefined,
      summary: this.chart.keep("summary", () => this.summaryText()), showSummary: this.showSummary,
    });
  }
}

define("bk-chart-donut", BkChartDonut);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-donut": BkChartDonut; }
}
