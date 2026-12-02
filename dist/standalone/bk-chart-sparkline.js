import { f as e, o as t, p as n, s as r, t as i, u as a } from "./chunks/define-D5nfJz_H.js";
import { t as o } from "./chunks/i18n-CzvfUhTl.js";
import { t as s } from "./chunks/styles-D8KtnTo9.js";
import { i as c, t as l } from "./chunks/i18n-sSc56_Ui.js";
import { a as u } from "./chunks/format-C0w17pfR.js";
import { n as d } from "./chunks/scale-DXEyo606.js";
import { n as f, t as p } from "./chunks/frame-grQJkJaX.js";
// dist/components/bk-chart-sparkline.js
c();
var m = (e) => (e ?? "").split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite), h = class extends t {
	static properties = {
		values: { converter: {
			fromAttribute: m,
			toAttribute: (e) => e.join(" ")
		} },
		variant: { reflect: !0 },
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
	static styles = [s, n`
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
		let t = this.chart.width, n = this.chart.height, i = (this.values ?? []).filter(Number.isFinite);
		if (!t || !n || !i.length) return r;
		let a = this.chart.specs, o = a.lineWidth / 2, s = a.lineWidth;
		if (this.variant === "bar") {
			let r = Math.min(...i), o = Math.max(...i), s = d([r, o === r ? r + 1 : o], [n - a.lineWidth, 0]), c = t / i.length, l = Math.max(1, c - a.gap);
			return e`${i.map((t, r) => {
				let i = s(t), o = n - i;
				return e`<path class="bar" d=${f(r * c, i, l, o, Math.min(a.radius, l / 2), "top")}></path>`;
			})}`;
		}
		let c = Math.min(...i), l = Math.max(...i), u = d(c === l ? [c - 1, l + 1] : [c, l], [n - s, s]), p = d([0, Math.max(1, i.length - 1)], [o, t - o]), m = i.length > 1 ? i.map((e, t) => [p(t), u(e)]) : [[o, u(i[0])], [t - o, u(i[0])]], h = m.map(([e, t]) => `${e.toFixed(1)},${t.toFixed(1)}`).join("L");
		return e`<defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
        <stop class="fill-top" offset="0"></stop><stop class="fill-bottom" offset="1"></stop></linearGradient></defs>
      <path class="area" d=${`M${m[0][0]},${n}L${h}L${m[m.length - 1][0]},${n}Z`} fill="url(#fill)"></path>
      <path class="line" d=${`M${h}`}></path>`;
	}
	render() {
		let e = this.chart.width, t = this.chart.height;
		return a`<div class="spark" role=${this.decorative ? r : "img"} aria-label=${this.decorative ? r : this.summary}
      aria-hidden=${this.decorative ? "true" : r}>
      <svg width=${e || 0} height=${t || 0} aria-hidden="true">${this.plot()}</svg>
    </div>`;
	}
};
i("bk-chart-sparkline", h);
export { h as BkChartSparkline };
