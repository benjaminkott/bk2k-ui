import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-B97Ikipr.js";
import { a as e, n as t, s as n, t as r, u as i } from "./chunks/lit-DhzMfPbw.js";
import { t as a } from "./chunks/define-C0eNrWwq.js";
import { c as o, l as s, t as c } from "./chunks/i18n-BSqUlzdX.js";
import { t as l } from "./chunks/styles-QZza-cKi.js";
import { r as u } from "./chunks/chart-tokens-YxpjTc_x.js";
import { t as d } from "./chunks/i18n-DBbG22td.js";
import { i as f } from "./chunks/format-DjKywGc7.js";
import { n as p } from "./chunks/scale-CeYZrZOH.js";
import { n as m, t as h } from "./chunks/frame-DijF_SNR.js";
// dist/components/bk-chart-sparkline.js
s("en", "components/bk-chart-sparkline", {
	chartNoData: "No data",
	chartSummary: "{label}: minimum {min}, maximum {max}, last {last}",
	chartTrend: "Trend"
}), o("components/bk-chart-sparkline", { de: () => import("./chunks/bk-chart-sparkline-BuRarhSs.js") }), u();
var g = (e) => (e ?? "").split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite), _ = class extends r {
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
	i18n = new c(this);
	chart = new h(this, ".spark");
	constructor() {
		super(), this.values = [], this.variant = "line", this.decorative = !1;
	}
	static styles = [l, i`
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
		let e = (this.values ?? []).filter(Number.isFinite), t = this.i18n.locale, n = this.label || d(t, "chartTrend");
		if (!e.length) return `${n}: ${d(t, "chartNoData")}`;
		let r = (e) => f(t, e, this.valueFormat);
		return d(t, "chartSummary", {
			label: n,
			min: r(Math.min(...e)),
			max: r(Math.max(...e)),
			last: r(e[e.length - 1])
		});
	}
	plot() {
		let e = this.chart.width, r = this.chart.height, i = (this.values ?? []).filter(Number.isFinite);
		if (!e || !r || !i.length) return t;
		let a = this.chart.specs, o = a.lineWidth / 2, s = a.lineWidth;
		if (this.variant === "bar") {
			let t = Math.min(...i), o = Math.max(...i), s = p([t, o === t ? t + 1 : o], [r - a.lineWidth, 0]), c = e / i.length, l = Math.max(1, c - a.gap);
			return n`${i.map((e, t) => {
				let i = s(e), o = r - i;
				return n`<path class="bar" d=${m(t * c, i, l, o, Math.min(a.radius, l / 2), "top")}></path>`;
			})}`;
		}
		let c = Math.min(...i), l = Math.max(...i), u = p(c === l ? [c - 1, l + 1] : [c, l], [r - s, s]), d = p([0, Math.max(1, i.length - 1)], [o, e - o]), f = i.length > 1 ? i.map((e, t) => [d(t), u(e)]) : [[o, u(i[0])], [e - o, u(i[0])]], h = f.map(([e, t]) => `${e.toFixed(1)},${t.toFixed(1)}`).join("L");
		return n`<defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
        <stop class="fill-top" offset="0"></stop><stop class="fill-bottom" offset="1"></stop></linearGradient></defs>
      <path class="area" d=${`M${f[0][0]},${r}L${h}L${f[f.length - 1][0]},${r}Z`} fill="url(#fill)"></path>
      <path class="line" d=${`M${h}`}></path>`;
	}
	render() {
		let n = this.chart.width, r = this.chart.height;
		return e`<div class="spark" role=${this.decorative ? t : "img"} aria-label=${this.decorative ? t : this.summary}
      aria-hidden=${this.decorative ? "true" : t}>
      <svg width=${n || 0} height=${r || 0} aria-hidden="true">${this.plot()}</svg>
    </div>`;
	}
};
a("bk-chart-sparkline", _);
export { _ as BkChartSparkline };
