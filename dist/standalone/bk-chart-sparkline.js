import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import { a as e, n, s, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as a } from "./chunks/define-bCbYtSG7.js";
import { c, l, t as o } from "./chunks/i18n-D3y5_9G0.js";
import { t as f } from "./chunks/styles-X0gPQvC3.js";
import { r } from "./chunks/chart-tokens-Ddj4-nHh.js";
import { t as d } from "./chunks/i18n-DjerCMi3.js";
import { i } from "./chunks/format-Z9fhsxPC.js";
import { n as p } from "./chunks/scale-OaxuIBya.js";
import { n as m, t as h } from "./chunks/frame-nWrFOboP.js";
// dist/components/bk-chart-sparkline.js
l("en", "components/bk-chart-sparkline", {
	chartNoData: "No data",
	chartSummary: "{label}: minimum {min}, maximum {max}, last {last}",
	chartTrend: "Trend"
}), c("components/bk-chart-sparkline", { de: () => import("./chunks/bk-chart-sparkline-B5wtsSf8.js") }), r();
var g = (e) => (e ?? "").split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite), _ = class extends t {
	static properties = {
		values: { converter: {
			fromAttribute: g,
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
	chart = new h(this, ".spark");
	constructor() {
		super(), this.values = [], this.variant = "line", this.decorative = !1;
	}
	static styles = [f, u`
    :host {
      display: inline-block; vertical-align: middle;
      width: var(--bk-chart-sparkline-width, 100%); min-width: var(--bk-space-16);
      --_bk-chart-c: var(--bk-chart-sparkline-color, var(--bk-chart-single));
    }
    /* The width comes from the host, never from the drawn SVG: the SVG has the measured width in px, and without the
       containment the min-content width of the host follows it, so a fluid sparkline never gets narrower again. */
    .spark { height: var(--bk-chart-sparkline-height, var(--bk-icon-lg)); contain: inline-size; }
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
		let e = (this.values ?? []).filter(Number.isFinite), n = this.i18n.locale, s = this.label || d(n, "chartTrend");
		if (!e.length) return `${s}: ${d(n, "chartNoData")}`;
		let t = (e) => i(n, e, this.valueFormat);
		return d(n, "chartSummary", {
			label: s,
			min: t(Math.min(...e)),
			max: t(Math.max(...e)),
			last: t(e[e.length - 1])
		});
	}
	plot() {
		let e = this.chart.width, t = this.chart.height, u = (this.values ?? []).filter(Number.isFinite);
		if (!e || !t || !u.length) return n;
		let a = this.chart.specs, c = a.lineWidth / 2, l = a.lineWidth;
		if (this.variant === "bar") {
			let n = Math.min(...u), c = Math.max(...u), l = p([n, c === n ? n + 1 : c], [t - a.lineWidth, 0]), o = e / u.length, f = Math.max(1, o - a.gap);
			return s`${u.map((e, n) => {
				let u = l(e), c = t - u;
				return s`<path class="bar" d=${m(n * o, u, f, c, Math.min(a.radius, f / 2), "top")}></path>`;
			})}`;
		}
		let o = Math.min(...u), f = Math.max(...u), r = p(o === f ? [o - 1, f + 1] : [o, f], [t - l, l]), d = p([0, Math.max(1, u.length - 1)], [c, e - c]), i = u.length > 1 ? u.map((e, n) => [d(n), r(e)]) : [[c, r(u[0])], [e - c, r(u[0])]], h = i.map(([e, n]) => `${e.toFixed(1)},${n.toFixed(1)}`).join("L");
		return s`<defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
        <stop class="fill-top" offset="0"></stop><stop class="fill-bottom" offset="1"></stop></linearGradient></defs>
      <path class="area" d=${`M${i[0][0]},${t}L${h}L${i[i.length - 1][0]},${t}Z`} fill="url(#fill)"></path>
      <path class="line" d=${`M${h}`}></path>`;
	}
	render() {
		let s = this.chart.width, t = this.chart.height;
		return e`<div class="spark" role=${this.decorative ? n : "img"} aria-label=${this.decorative ? n : this.summary}
      aria-hidden=${this.decorative ? "true" : n}>
      <svg width=${s || 0} height=${t || 0} aria-hidden="true">${this.plot()}</svg>
    </div>`;
	}
};
a("bk-chart-sparkline", _);
export { _ as BkChartSparkline };
