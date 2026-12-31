import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatValue } from "../charts/format.js";
import { numberFormat } from "../internal/intl.js";
import { niceTicks } from "../charts/scale.js";
import { ChartController, chartStyles, type TooltipRow } from "../charts/frame.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-bullet.js";
import "#bk/i18n/parts/de/components/bk-chart-bullet.js";
import "#bk/i18n/parts/load/components/bk-chart-bullet.js";
// end of texts

adoptChartTokens();

/** The verdict of a bullet row: the value is better or worse than the reference, or there is no verdict. */
export type ChartBulletVerdict = "better" | "worse" | "neutral";

/**
 * The verdict for a value against a reference. `better` sets which direction is good. Inside the
 * relative `neutral` range (0.1 = ±10 %) there is no verdict. With a reference of 0, only the sign counts.
 */
export function bulletVerdict(value: number, reference: number, better: "higher" | "lower" | undefined, neutral = 0): ChartBulletVerdict {
  if (!better || !Number.isFinite(value) || !Number.isFinite(reference) || value === reference) return "neutral";
  if (reference !== 0 && Math.abs((value - reference) / reference) <= Math.max(0, neutral)) return "neutral";
  return (value > reference) === (better === "higher") ? "better" : "worse";
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * One value against a reference in one row (a bullet chart). The value is a bar, and the reference is
 * a marker (a market median, a target). An optional band (p25 to p75) is a shaded range behind them.
 * After the bar, the row prints the value and the relative deviation from the reference ("+38 %").
 *
 * ```html
 * <bk-chart-bullet label="Print rate" value="0.12" reference="0.087" reference-label="market"
 *   band-from="0.07" band-to="0.11" better="higher" neutral="0.1" value-format='{"style":"percent"}'></bk-chart-bullet>
 * ```
 *
 * `better="higher"` or `better="lower"` sets a tone for the row. The bar and the deviation are
 * `success` when the value is better than the reference and `danger` when it is worse. Inside the
 * relative `neutral` range (`neutral="0.1"` is ±10 %) there is no verdict, and the bar keeps the
 * colour of a single series. Without `better` there is no verdict.
 *
 * Each row has its own scale (from `min`, default 0, to a round value a little above the largest number).
 * Rows in a list line up when the app sets the same `max` on them. The columns have fixed widths
 * (`--bk-chart-bullet-label-width`, `--bk-chart-bullet-value-width`, `--bk-chart-bullet-deviation-width`).
 *
 * This is content without a surface. Put it in a `<bk-card>` or a `<bk-surface>`, and several rows in a `<bk-stack>`.
 *
 * @tag bk-chart-bullet
 * @csspart label - The name of the row.
 * @csspart plot - The track with the band, the bar and the marker (role="img").
 * @csspart band - The band.
 * @csspart bar - The bar of the value.
 * @csspart marker - The marker of the reference.
 * @csspart value - The value after the plot.
 * @csspart deviation - The deviation from the reference.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-bullet-label-width - Width of the label column (default --bk-measure-min).
 * @cssprop --bk-chart-bullet-value-width - Minimum width of the value column (default 7ch).
 * @cssprop --bk-chart-bullet-deviation-width - Minimum width of the deviation column (default 7ch).
 * @cssprop --bk-chart-bullet-gap - Space between the columns (default --bk-space-3).
 * @cssprop --bk-chart-bullet-height - Height of the track and the marker (default --bk-chart-bar-max).
 * @cssprop --bk-chart-bullet-bar-height - Height of the bar (default --bk-chart-segment-thin).
 * @cssprop --bk-chart-bullet-track - Colour of the track (default --bk-track).
 * @cssprop --bk-chart-bullet-track-radius - Corners of the track (default --bk-radius-xs).
 * @cssprop --bk-chart-bullet-band - Colour of the band (default --bk-line-mid).
 * @cssprop --bk-chart-bullet-bar - Colour of the bar without a verdict (default --bk-chart-single).
 * @cssprop --bk-chart-bullet-bar-radius - Corners at the end of the bar (default --bk-chart-bar-radius).
 * @cssprop --bk-chart-bullet-better - Colour of the bar when the value is better (default --bk-success-solid).
 * @cssprop --bk-chart-bullet-worse - Colour of the bar when the value is worse (default --bk-danger-solid).
 * @cssprop --bk-chart-bullet-marker - Colour of the marker (default --bk-chart-value).
 * @cssprop --bk-chart-bullet-marker-width - Width of the marker (default --bk-chart-line-width).
 * @cssprop --bk-chart-bullet-label-color - Colour of the label (default --bk-text).
 * @cssprop --bk-chart-bullet-value-color - Colour of the value (default --bk-chart-value).
 * @cssprop --bk-chart-bullet-deviation-color - Colour of the deviation without a verdict (default --bk-text-muted).
 * @cssprop --bk-chart-bullet-better-text - Colour of the deviation when the value is better (default --bk-success-text).
 * @cssprop --bk-chart-bullet-worse-text - Colour of the deviation when the value is worse (default --bk-danger-text).
 * @a11y The plot is an image with one tab stop. The summary of the row is its name: "Print rate 12 %, market 9 %, 38 % above". `summary` replaces it. Hover and focus show a tooltip with the value, the reference, the band and the deviation. The tone is never the only sign of the meaning: the deviation has a sign.
 */
export class BkChartBullet extends BkElement {
  static properties = {
    label: {},
    value: { type: Number },
    reference: { type: Number },
    referenceLabel: { attribute: "reference-label" },
    bandFrom: { attribute: "band-from", type: Number },
    bandTo: { attribute: "band-to", type: Number },
    bandLabel: { attribute: "band-label" },
    min: { type: Number },
    max: { type: Number },
    better: { reflect: true },
    neutral: { type: Number },
    unit: {},
    valueFormat: { attribute: "value-format", type: Object },
    summary: {},
  };

  /** The name of the row ("Print rate"). */
  declare label: string | undefined;
  /** The value of the row: the bar. */
  declare value: number | undefined;
  /** The value to compare with: the marker (a market median, a target). */
  declare reference: number | undefined;
  /** The name of the reference in the summary and the tooltip (default "Reference"). */
  declare referenceLabel: string | undefined;
  /** The start of the band behind the bar (for example the 25th percentile). */
  declare bandFrom: number | undefined;
  /** The end of the band (for example the 75th percentile). */
  declare bandTo: number | undefined;
  /** The name of the band in the summary and the tooltip (default "Typical range"). */
  declare bandLabel: string | undefined;
  /** The start of the scale (default 0, or the smallest number when it is below 0). */
  declare min: number | undefined;
  /** The end of the scale (default: a round value above the largest number). Set the same `max` on rows in a list. */
  declare max: number | undefined;
  /** Which direction is good: `higher` or `lower`. Without it, the row has no verdict. */
  declare better: "higher" | "lower" | undefined;
  /** The relative range around the reference without a verdict (0.1 = ±10 %). */
  declare neutral: number;
  /** A unit after the numbers ("ms", "per 1,000"). For percent and currencies, use `value-format`. */
  declare unit: string | undefined;
  /** Intl.NumberFormat options for the numbers. */
  declare valueFormat: Intl.NumberFormatOptions | undefined;
  /** Replaces the generated summary (the accessible name of the plot). */
  declare summary: string | undefined;

  private i18n = new LocalizeController(this);
  private chart = new ChartController(this);
  private scale: [number, number] = [0, 1];

  constructor() {
    super();
    this.neutral = 0;
  }

  static styles = [base, ...chartStyles, css`
    :host {
      display: grid; align-items: center; min-width: 0;
      grid-template-columns: minmax(0, var(--bk-chart-bullet-label-width, var(--bk-measure-min))) minmax(0, 1fr)
        minmax(var(--bk-chart-bullet-value-width, 7ch), max-content) minmax(var(--bk-chart-bullet-deviation-width, 7ch), max-content);
      column-gap: var(--bk-chart-bullet-gap, var(--bk-space-3));
      font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
      --_bk-chart-bullet-c: var(--bk-chart-bullet-bar, var(--bk-chart-single));
      --_bk-chart-bullet-t: var(--bk-chart-bullet-deviation-color, var(--bk-text-muted));
    }
    .better { --_bk-chart-bullet-c: var(--bk-chart-bullet-better, var(--bk-success-solid)); --_bk-chart-bullet-t: var(--bk-chart-bullet-better-text, var(--bk-success-text)); }
    .worse { --_bk-chart-bullet-c: var(--bk-chart-bullet-worse, var(--bk-danger-solid)); --_bk-chart-bullet-t: var(--bk-chart-bullet-worse-text, var(--bk-danger-text)); }
    .row { display: contents; }
    .label {
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      color: var(--bk-chart-bullet-label-color, var(--bk-text));
    }
    .plot {
      position: relative; height: var(--bk-chart-bullet-height, var(--bk-chart-bar-max));
      background: var(--bk-chart-bullet-track, var(--bk-track));
      border-radius: var(--bk-chart-bullet-track-radius, var(--bk-radius-xs));
      outline: none;
    }
    .plot:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .band, .bar, .marker { position: absolute; }
    .band { inset-block: 0; background: var(--bk-chart-bullet-band, var(--bk-line-mid)); }
    .bar {
      --_bk-chart-bullet-h: var(--bk-chart-bullet-bar-height, var(--bk-chart-segment-thin));
      height: var(--_bk-chart-bullet-h);
      inset-block-start: round(calc((100% - var(--_bk-chart-bullet-h)) / 2), 1px);
      background: var(--_bk-chart-bullet-c);
    }
    .bar.up { border-start-end-radius: var(--bk-chart-bullet-bar-radius, var(--bk-chart-bar-radius)); border-end-end-radius: var(--bk-chart-bullet-bar-radius, var(--bk-chart-bar-radius)); }
    .bar.down { border-start-start-radius: var(--bk-chart-bullet-bar-radius, var(--bk-chart-bar-radius)); border-end-start-radius: var(--bk-chart-bullet-bar-radius, var(--bk-chart-bar-radius)); }
    .marker {
      --_bk-chart-bullet-w: var(--bk-chart-bullet-marker-width, var(--bk-chart-line-width));
      inset-block: 0; width: var(--_bk-chart-bullet-w);
      background: var(--bk-chart-bullet-marker, var(--bk-chart-value));
    }
    .value, .deviation { text-align: end; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .value { font-weight: var(--bk-weight-semibold); color: var(--bk-chart-bullet-value-color, var(--bk-chart-value)); }
    .unit { font-weight: var(--bk-weight-regular); color: var(--bk-text-muted); }
    .deviation { font-size: var(--bk-type-small); color: var(--_bk-chart-bullet-t); }
    @media (forced-colors: active) {
      .plot { background: Canvas; border: var(--bk-border-width) solid CanvasText; }
      .band { background: GrayText; }
      .bar { background: CanvasText; }
      .marker { background: Highlight; }
      .deviation { color: CanvasText; }
    }
  `];

  protected willUpdate(changed: PropertyValues) {
    if (["value", "reference", "bandFrom", "bandTo", "min", "max"].some((k) => changed.has(k))) {
      const vals = [this.value, this.reference, this.bandFrom, this.bandTo].map(num).filter((v): v is number => v !== undefined);
      // A little room above the largest number: a marker or a bar does not end on the edge of the track.
      const nice = niceTicks(Math.min(0, ...vals), Math.max(0, ...vals) * 1.05);
      const lo = num(this.min) ?? nice.min;
      const hi = num(this.max) ?? (num(this.min) !== undefined ? Math.max(nice.max, lo + 1) : nice.max);
      this.scale = [lo, hi > lo ? hi : lo + 1];
    }
  }

  /** The position of `v` on the scale, 0 to 1. */
  private pos(v: number) {
    const [lo, hi] = this.scale;
    return clamp01((v - lo) / (hi - lo));
  }

  /** A number in the format of the row, with the unit. */
  private fmt(v: number | undefined) {
    const text = formatValue(this.i18n.locale, v, this.valueFormat);
    return this.unit && v !== undefined ? chartT(this.i18n.locale, "chartValueUnit", { value: text, unit: this.unit }) : text;
  }

  /** The relative deviation (or the difference when the reference is 0), undefined without a reference. */
  private deviation(): { share?: number; diff: number } | undefined {
    const v = num(this.value), r = num(this.reference);
    if (v === undefined || r === undefined) return undefined;
    return r === 0 ? { diff: v - r } : { share: (v - r) / Math.abs(r), diff: v - r };
  }

  /** The deviation as signed text: "+38 %", or "+3" against a reference of 0. */
  private deviationText(signed: boolean) {
    const d = this.deviation();
    if (!d) return "";
    const signDisplay = signed ? "exceptZero" : "never";
    if (d.share !== undefined) return numberFormat(this.i18n.locale, { style: "percent", maximumFractionDigits: 0, signDisplay }).format(d.share);
    return formatValue(this.i18n.locale, d.diff, { ...this.valueFormat, signDisplay });
  }

  /** The verdict of the row by `better` and `neutral`. */
  get verdict(): ChartBulletVerdict {
    const v = num(this.value), r = num(this.reference);
    return v === undefined || r === undefined ? "neutral" : bulletVerdict(v, r, this.better, num(this.neutral) ?? 0);
  }

  private referenceName() {
    return this.referenceLabel || chartT(this.i18n.locale, "chartReference");
  }

  private bandName() {
    return this.bandLabel || chartT(this.i18n.locale, "chartBulletBand");
  }

  private hasBand() {
    return num(this.bandFrom) !== undefined && num(this.bandTo) !== undefined;
  }

  /** "Print rate 12 %, market 9 %, 38 % above": the accessible name of the plot. */
  private summaryText(): string {
    if (this.summary !== undefined) return this.summary;
    const locale = this.i18n.locale;
    const label = this.label || this.getAttribute("aria-label") || chartT(locale, "chartValue");
    const value = this.fmt(num(this.value));
    const d = this.deviation();
    if (!d) return chartT(locale, "chartBulletSummaryValue", { label, value });
    const amount = this.deviationText(false);
    const deviation = d.diff > 0 ? chartT(locale, "chartBulletAbove", { deviation: amount })
      : d.diff < 0 ? chartT(locale, "chartBulletBelow", { deviation: amount }) : chartT(locale, "chartBulletEqual");
    const params = { label, value, reference: this.referenceName(), target: this.fmt(num(this.reference)), deviation };
    if (!this.hasBand()) return chartT(locale, "chartBulletSummary", params);
    const [from, to] = [num(this.bandFrom)!, num(this.bandTo)!].sort((a, b) => a - b);
    return chartT(locale, "chartBulletSummaryBand", { ...params, band: this.bandName(), from: this.fmt(from), to: this.fmt(to) });
  }

  private showTip(target: HTMLElement) {
    const locale = this.i18n.locale;
    const v = num(this.value), r = num(this.reference);
    const W = this.chart.width;
    const at = v ?? r ?? 0;
    const rtl = getComputedStyle(target).direction === "rtl";
    const x = (rtl ? 1 - this.pos(at) : this.pos(at)) * W;
    const rows: TooltipRow[] = [{ label: chartT(locale, "chartValue"), value: this.fmt(v), color: "var(--_bk-chart-bullet-c)", marker: "rect" }];
    if (r !== undefined) rows.push({ label: this.referenceName(), value: this.fmt(r), color: "var(--bk-chart-bullet-marker, var(--bk-chart-value))", marker: "line" });
    if (this.hasBand()) {
      const [from, to] = [num(this.bandFrom)!, num(this.bandTo)!].sort((a, b) => a - b);
      rows.push({ label: this.bandName(), value: chartT(locale, "chartBulletRange", { from: this.fmt(from), to: this.fmt(to) }), color: "var(--bk-chart-bullet-band, var(--bk-line-mid))", marker: "rect" });
    }
    if (this.deviation()) rows.push({ label: chartT(locale, "chartBulletDeviation"), value: this.deviationText(true) });
    this.chart.showTooltip({ title: this.label || chartT(locale, "chartValue"), rows, x, y: 0 });
  }

  render() {
    const v = num(this.value), r = num(this.reference);
    const verdict = this.verdict;
    const pct = (p: number) => `${(p * 100).toFixed(4)}%`;
    const [lo, hi] = this.scale;
    const zero = this.pos(Math.min(hi, Math.max(lo, 0)));
    let bar: unknown = nothing;
    if (v !== undefined) {
      const p = this.pos(v), start = Math.min(zero, p), size = Math.abs(p - zero);
      bar = html`<span class="bar ${p >= zero ? "up" : "down"}" part="bar"
        style=${styleMap({ "inset-inline-start": `round(${pct(start)}, 1px)`, width: `round(${pct(size)}, 1px)` })}></span>`;
    }
    let band: unknown = nothing;
    if (this.hasBand()) {
      const [a, b] = [this.pos(num(this.bandFrom)!), this.pos(num(this.bandTo)!)].sort((x, y) => x - y);
      band = html`<span class="band" part="band" style=${styleMap({ "inset-inline-start": `round(${pct(a)}, 1px)`, width: `round(${pct(b - a)}, 1px)` })}></span>`;
    }
    const marker = r !== undefined
      ? html`<span class="marker" part="marker" style=${styleMap({ "inset-inline-start": `clamp(0px, round(calc(${pct(this.pos(r))} - var(--_bk-chart-bullet-w) / 2), 1px), calc(100% - var(--_bk-chart-bullet-w)))` })}></span>`
      : nothing;
    const value = v === undefined ? "–" : formatValue(this.i18n.locale, v, this.valueFormat);
    return html`<div class="row ${verdict}">
      <span class="label" part="label" aria-hidden="true" title=${this.label || nothing}>${this.label ?? ""}</span>
      <div class="plot" part="plot" role="img" tabindex="0" aria-label=${this.summaryText()}
        @pointerenter=${(e: PointerEvent) => this.showTip(e.currentTarget as HTMLElement)}
        @pointerleave=${(e: PointerEvent) => { if (!(e.currentTarget as HTMLElement).matches(":focus")) this.chart.hideTooltip(); }}
        @focus=${(e: FocusEvent) => this.showTip(e.currentTarget as HTMLElement)}
        @blur=${() => this.chart.hideTooltip()}>${band}${bar}${marker}</div>
      <span class="value" part="value" aria-hidden="true">${value}${this.unit && v !== undefined ? html` <span class="unit">${this.unit}</span>` : nothing}</span>
      <span class="deviation" part="deviation" aria-hidden="true">${this.deviationText(true)}</span>
      ${this.chart.renderTooltip()}
    </div>`;
  }
}

define("bk-chart-bullet", BkChartBullet);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-bullet": BkChartBullet; }
}
