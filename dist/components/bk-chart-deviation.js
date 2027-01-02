import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { formatValue } from "../charts/format.js";
adoptChartTokens();
const num = (v) => typeof v === "number" && Number.isFinite(v) ? v : void 0;
const PERCENT = { style: "percent", maximumFractionDigits: 0 };
class BkChartDeviation extends BkElement {
  static properties = {
    value: { type: Number },
    max: { type: Number },
    better: {},
    neutral: { type: Number },
    valueFormat: { attribute: "value-format", type: Object }
  };
  i18n = new LocalizeController(this);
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
  get verdict() {
    const v = num(this.value);
    if (!v || !this.better || Math.abs(v) <= (num(this.neutral) ?? 0))
      return "neutral";
    return v > 0 === (this.better === "higher") ? "better" : "worse";
  }
  render() {
    const v = num(this.value), verdict = this.verdict, limit = num(this.max);
    const share = v === void 0 ? 0 : Math.abs(v) / (limit && limit > 0 ? limit : 1);
    const bar = v ? html`<span class="bar ${v > 0 ? "above" : "below"} ${share > 1 ? "cut" : ""} ${verdict}" part="bar" style=${styleMap({ "--_bk-chart-deviation-p": String(Math.min(1, share)) })}></span>` : nothing;
    return html`<span class="plot" part="plot" aria-hidden="true">${bar}<span class="line" part="line"></span></span>
      <span class="value ${verdict}" part="value">${formatValue(this.i18n.locale, v, { ...this.valueFormat ?? PERCENT, signDisplay: "exceptZero" })}</span>`;
  }
}
define("bk-chart-deviation", BkChartDeviation);
export {
  BkChartDeviation
};
//# sourceMappingURL=bk-chart-deviation.js.map
