import { a as e, l as t, n, s as r, t as i } from "./chunks/lit-CWIsG8Ds.js";
import { t as a } from "./chunks/define-CPJ_o_GO.js";
import { t as o } from "./chunks/i18n-CEhOMRwM.js";
import { t as s } from "./chunks/styles-Bz8F79EW.js";
import { r as c } from "./chunks/chart-tokens-55iQeinR.js";
import { t as l } from "./chunks/i18n-B0dVm2rb.js";
import { a as u } from "./chunks/format-DEwvmPPd.js";
import { n as d } from "./chunks/scale-BcW5wHaU.js";
import { n as f, t as p } from "./chunks/frame-C5uA8sc0.js";
// dist/components/bk-chart-sparkline.js
c();
var m = (e) => (e ?? "").split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite), h = class extends i {
	static properties = {
		values: { converter: {
			fromAttribute: m,
			toAttribute: (e) => e.join(" ")
		} },
		variant: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		decorative: {
			type: Boolean,
			reflect: !0
		},
		valueFormat: {
			attribute: "value-format",
			type: Object
		}
	};
	i18n = new o(this);
	chart = new p(this, ".spark");
	constructor() {
		super(), this.values = [], this.variant = "line", this.decorative = !1;
	}
	static styles = [s, t`
    :host {
      display: inline-block; vertical-align: middle;
      width: var(--bk-chart-sparkline-width, 100%); min-width: var(--bk-space-16);
      --_bk-chart-c: var(--bk-chart-sparkline-color, var(--bk-chart-single));
    }
    .spark { height: var(--bk-chart-sparkline-height, var(--bk-icon-lg)); }
    svg { display: block; overflow: visible; }
    .line { fill: none; stroke: var(--_bk-chart-c); stroke-width: var(--bk-chart-line-width); stroke-linejoin: round; stroke-linecap: round; }
    .fill-top { stop-color: var(--_bk-chart-c); stop-opacity: var(--bk-chart-sparkline-area-opacity, var(--bk-chart-area-fill-opacity)); }
    .fill-bottom { stop-color: var(--_bk-chart-c); stop-opacity: 0; }
    .bar { fill: var(--_bk-chart-c); }
    @media (forced-colors: active) {
      .line { stroke: CanvasText; } .area { fill: none; } .bar { fill: CanvasText; }
    }
  `];
	get summary() {
		let e = (this.values ?? []).filter(Number.isFinite), t = this.i18n.locale, n = this.label || l(t, "chartTrend");
		if (!e.length) return `${n}: ${l(t, "chartNoData")}`;
		let r = (e) => u(t, e, this.valueFormat);
		return l(t, "chartSummary", {
			label: n,
			min: r(Math.min(...e)),
			max: r(Math.max(...e)),
			last: r(e[e.length - 1])
		});
	}
	plot() {
		let e = this.chart.width, t = this.chart.height, i = (this.values ?? []).filter(Number.isFinite);
		if (!e || !t || !i.length) return n;
		let a = this.chart.specs, o = a.lineWidth / 2, s = a.lineWidth;
		if (this.variant === "bar") {
			let n = Math.min(...i), o = Math.max(...i), s = d([n, o === n ? n + 1 : o], [t - a.lineWidth, 0]), c = e / i.length, l = Math.max(1, c - a.gap);
			return r`${i.map((e, n) => {
				let i = s(e), o = t - i;
				return r`<path class="bar" d=${f(n * c, i, l, o, Math.min(a.radius, l / 2), "top")}></path>`;
			})}`;
		}
		let c = Math.min(...i), l = Math.max(...i), u = d(c === l ? [c - 1, l + 1] : [c, l], [t - s, s]), p = d([0, Math.max(1, i.length - 1)], [o, e - o]), m = i.length > 1 ? i.map((e, t) => [p(t), u(e)]) : [[o, u(i[0])], [e - o, u(i[0])]], h = m.map(([e, t]) => `${e.toFixed(1)},${t.toFixed(1)}`).join("L");
		return r`<defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
        <stop class="fill-top" offset="0"></stop><stop class="fill-bottom" offset="1"></stop></linearGradient></defs>
      <path class="area" d=${`M${m[0][0]},${t}L${h}L${m[m.length - 1][0]},${t}Z`} fill="url(#fill)"></path>
      <path class="line" d=${`M${h}`}></path>`;
	}
	render() {
		let t = this.chart.width, r = this.chart.height;
		return e`<div class="spark" role=${this.decorative ? n : "img"} aria-label=${this.decorative ? n : this.summary}
      aria-hidden=${this.decorative ? "true" : n}>
      <svg width=${t || 0} height=${r || 0} aria-hidden="true">${this.plot()}</svg>
    </div>`;
	}
};
a("bk-chart-sparkline", h);
export { h as BkChartSparkline };
