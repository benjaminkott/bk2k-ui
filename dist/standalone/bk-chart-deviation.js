import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/parts-wdcVs4U-.js";
import { X as e, _ as o, at as n, lt as r, nt as l, q as a, t } from "./chunks/base-BHYrK8c5.js";
import { t as s } from "./chunks/common-DByvcmBg.js";
import { T as c } from "./chunks/look-DOEVNJBy.js";
import { i } from "./chunks/format-BmB3gwTs.js";
// dist/components/bk-chart-deviation.js
c();
var u = (e) => typeof e == "number" && Number.isFinite(e) ? e : void 0, d = {
	style: "percent",
	maximumFractionDigits: 0
}, f = class extends e {
	static properties = {
		value: { type: Number },
		max: { type: Number },
		better: {},
		neutral: { type: Number },
		valueFormat: {
			attribute: "value-format",
			type: Object
		}
	};
	i18n = new t(this);
	constructor() {
		super(), this.max = 1, this.neutral = 0;
	}
	static styles = [o, r`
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
	get verdict() {
		let e = u(this.value);
		return !e || !this.better || Math.abs(e) <= (u(this.neutral) ?? 0) ? "neutral" : e > 0 == (this.better === "higher") ? "better" : "worse";
	}
	render() {
		let e = u(this.value), o = this.verdict, r = u(this.max), a = e === void 0 ? 0 : Math.abs(e) / (r && r > 0 ? r : 1), t = e ? n`<span class="bar ${e > 0 ? "above" : "below"} ${a > 1 ? "cut" : ""} ${o}" part="bar" style=${s({ "--_bk-chart-deviation-p": String(Math.min(1, a)) })}></span>` : l;
		return n`<span class="plot" part="plot" aria-hidden="true">${t}<span class="line" part="line"></span></span>
      <span class="value ${o}" part="value">${i(this.i18n.locale, e, {
			...this.valueFormat ?? d,
			signDisplay: "exceptZero"
		})}</span>`;
	}
};
a("bk-chart-deviation", f);
export { f as BkChartDeviation };
