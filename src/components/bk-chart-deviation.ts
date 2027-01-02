import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { formatValue } from "../charts/format.js";

adoptChartTokens();

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const PERCENT: Intl.NumberFormatOptions = { style: "percent", maximumFractionDigits: 0 };

/**
 * One deviation as a small bar that starts at a line in the middle: to the end for a value above 0, to the
 * start for a value below 0. The number follows the bar with its sign. It is made for a column of a table
 * (each row against the market, the plan or the month before), where the eye compares the rows.
 *
 * ```html
 * <td data-type="number"><bk-chart-deviation value="-0.27" max="0.5" better="higher" neutral="0.15"></bk-chart-deviation></td>
 * ```
 *
 * **One scale for all rows.** `max` is the deviation that fills one side. Set the same `max` on each row: the element does not
 * know the other rows. Choose a `max` that shows the usual rows well. A larger deviation fills its side and
 * has a slit near its end: the bar is cut, and the number tells the value.
 *
 * **Tone.** `better="higher"` or `better="lower"` colours the bar and the number: `success` for a good deviation,
 * `danger` for a bad one. Inside `neutral` (0.15 = ±15 %) there is no verdict. If the app has its own
 * verdict, it sets `better` only on the rows that have one.
 *
 * The element fills its cell, and the plot is never narrower than `--bk-chart-deviation-width`. For a value
 * with its own reference and a name, use `<bk-chart-bullet>`. For a change without a bar, use `<bk-delta>`.
 *
 * @tag bk-chart-deviation
 * @csspart plot - The area of the bar, with the line in the middle.
 * @csspart bar - The bar.
 * @csspart line - The line in the middle.
 * @csspart value - The number after the plot.
 * @cssprop --bk-chart-deviation-width - Smallest width of the plot (default --bk-width-2xs).
 * @cssprop --bk-chart-deviation-gap - Space between the plot and the number (default --bk-space-3).
 * @cssprop --bk-chart-deviation-height - Height of the line in the middle (default --bk-icon-sm).
 * @cssprop --bk-chart-deviation-bar-height - Height of the bar (default --bk-chart-segment-thin).
 * @cssprop --bk-chart-deviation-bar-radius - Corners at the end of the bar (default --bk-chart-bar-radius).
 * @cssprop --bk-chart-deviation-value-width - Smallest width of the number (default 6ch). The plots of a column are in line while each number fits in it.
 * @cssprop --bk-chart-deviation-line - Colour of the line in the middle (default --bk-line-strong).
 * @cssprop --bk-chart-deviation-bar - Colour of the bar without a verdict (default --bk-chart-other).
 * @cssprop --bk-chart-deviation-better - Colour of a good bar (default --bk-success-solid).
 * @cssprop --bk-chart-deviation-worse - Colour of a bad bar (default --bk-danger-solid).
 * @cssprop --bk-chart-deviation-value-color - Colour of the number without a verdict (default --bk-text-muted).
 * @cssprop --bk-chart-deviation-better-text - Colour of a good number (default --bk-success-text).
 * @cssprop --bk-chart-deviation-worse-text - Colour of a bad number (default --bk-danger-text).
 * @a11y A screen reader reads the number with its sign, as text. The plot is hidden from it. The header of the column tells what the number compares. The element has no tab stop, so a table with many rows stays fast to walk through. The tone is never the only sign: the side of the bar and the sign of the number say the same.
 */
export class BkChartDeviation extends BkElement {
  static properties = {
    value: { type: Number },
    max: { type: Number },
    better: {},
    neutral: { type: Number },
    valueFormat: { attribute: "value-format", type: Object },
  };

  /** The deviation (−0.27 for 27 % below). Without it, the element shows "–" and no bar. */
  declare value: number | undefined;
  /** The deviation that fills one side (default 1, that is 100 %). Set the same `max` on all rows of a column. */
  declare max: number;
  /** Which direction is good: `higher` or `lower`. Without it, there is no verdict. */
  declare better: "higher" | "lower" | undefined;
  /** The range on both sides of 0 without a verdict, in the unit of `value` (0.15 = ±15 %). */
  declare neutral: number;
  /** Intl.NumberFormat options for the number (default: whole percent). The sign always shows. */
  declare valueFormat: Intl.NumberFormatOptions | undefined;

  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.max = 1;
    this.neutral = 0;
  }

  static styles = [base, css`
    :host {
      display: grid; align-items: center; min-width: 0;
      grid-template-columns: minmax(var(--bk-chart-deviation-width, var(--bk-width-2xs)), 1fr) minmax(var(--bk-chart-deviation-value-width, 6ch), max-content);
      column-gap: var(--bk-chart-deviation-gap, var(--bk-space-3));
      font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .plot {
      --_bk-chart-deviation-mid: round(down, calc((100% - var(--bk-border-width)) / 2), 1px);
      position: relative; block-size: var(--bk-chart-deviation-height, var(--bk-icon-sm));
    }
    .line, .bar { position: absolute; }
    .line { inset-block: 0; inset-inline-start: var(--_bk-chart-deviation-mid); inline-size: var(--bk-border-width); background: var(--bk-chart-deviation-line, var(--bk-line-strong)); }
    .bar {
      --_bk-chart-deviation-h: var(--bk-chart-deviation-bar-height, var(--bk-chart-segment-thin));
      --_bk-chart-deviation-r: var(--bk-chart-deviation-bar-radius, var(--bk-chart-bar-radius));
      block-size: var(--_bk-chart-deviation-h); inset-block-start: round(calc((100% - var(--_bk-chart-deviation-h)) / 2), 1px);
      /* A small deviation is still one pixel: 0 alone has no bar. */
      inline-size: max(1px, round(calc(var(--_bk-chart-deviation-mid) * var(--_bk-chart-deviation-p)), 1px));
      background: var(--bk-chart-deviation-bar, var(--bk-chart-other));
    }
    .above { inset-inline-start: calc(var(--_bk-chart-deviation-mid) + var(--bk-border-width)); border-start-end-radius: var(--_bk-chart-deviation-r); border-end-end-radius: var(--_bk-chart-deviation-r); }
    .below { inset-inline-end: calc(100% - var(--_bk-chart-deviation-mid)); border-start-start-radius: var(--_bk-chart-deviation-r); border-end-start-radius: var(--_bk-chart-deviation-r); }
    /* A slit near the end: the bar is longer than its side. */
    .cut {
      --_bk-chart-deviation-slit: var(--bk-space-1-5);
      mask-image: linear-gradient(var(--_bk-chart-deviation-to), black var(--_bk-chart-deviation-slit), transparent 0 calc(var(--_bk-chart-deviation-slit) + var(--bk-chart-surface-gap)), black 0);
    }
    .above, :host(:dir(rtl)) .below { --_bk-chart-deviation-to: to left; }
    .below, :host(:dir(rtl)) .above { --_bk-chart-deviation-to: to right; }
    .value { text-align: end; color: var(--bk-chart-deviation-value-color, var(--bk-text-muted)); }
    .bar.better { background: var(--bk-chart-deviation-better, var(--bk-success-solid)); }
    .bar.worse { background: var(--bk-chart-deviation-worse, var(--bk-danger-solid)); }
    .value.better { color: var(--bk-chart-deviation-better-text, var(--bk-success-text)); }
    .value.worse { color: var(--bk-chart-deviation-worse-text, var(--bk-danger-text)); }
    @media (forced-colors: active) {
      .bar, .line { forced-color-adjust: none; background: CanvasText; }
      .value { color: CanvasText; }
    }
  `];

  /** The verdict by `better` and `neutral`. */
  get verdict(): "better" | "worse" | "neutral" {
    const v = num(this.value);
    if (!v || !this.better || Math.abs(v) <= (num(this.neutral) ?? 0)) return "neutral";
    return (v > 0) === (this.better === "higher") ? "better" : "worse";
  }

  render() {
    const v = num(this.value), verdict = this.verdict, limit = num(this.max);
    const share = v === undefined ? 0 : Math.abs(v) / (limit && limit > 0 ? limit : 1);
    const bar = v
      ? html`<span class="bar ${v > 0 ? "above" : "below"} ${share > 1 ? "cut" : ""} ${verdict}" part="bar" style=${styleMap({ "--_bk-chart-deviation-p": String(Math.min(1, share)) })}></span>`
      : nothing;
    return html`<span class="plot" part="plot" aria-hidden="true">${bar}<span class="line" part="line"></span></span>
      <span class="value ${verdict}" part="value">${formatValue(this.i18n.locale, v, { ...(this.valueFormat ?? PERCENT), signDisplay: "exceptZero" })}</span>`;
  }
}

define("bk-chart-deviation", BkChartDeviation);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-deviation": BkChartDeviation; }
}
