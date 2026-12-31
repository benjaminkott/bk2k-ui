import "./chunks/tokens-B-dk20vn.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/guard-Cd8hr6Ei.js";
import "./chunks/style-map-BYZZXTL2.js";
import { a as e, n, s, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { c, t as a } from "./chunks/i18n-CZhU98gG.js";
import { t as o } from "./chunks/styles-BzahBZEO.js";
import { r } from "./chunks/chart-tokens-Dj0XLP24.js";
import { t as l } from "./chunks/i18n-oKbGCBne.js";
import { i as d } from "./chunks/format-Z9fhsxPC.js";
import { n as f } from "./chunks/scale-OaxuIBya.js";
import { n as p, t as m } from "./chunks/frame-BKAD5AnG.js";
// dist/components/bk-chart-sparkline.js
c("en", "components/bk-chart-sparkline", {
	chartNoData: "No data",
	chartSummary: "{label}: minimum {min}, maximum {max}, last {last}",
	chartTrend: "Trend"
}), r();
var h = (e) => (e ?? "").split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite), g = class extends i {
	static properties = {
		values: { converter: {
			fromAttribute: h,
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
	i18n = new a(this);
	chart = new m(this, ".spark");
	constructor() {
		super(), this.values = [], this.variant = "line", this.decorative = !1;
	}
	static styles = [o, u`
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
		let e = (this.values ?? []).filter(Number.isFinite), n = this.i18n.locale, s = this.label || l(n, "chartTrend");
		if (!e.length) return `${s}: ${l(n, "chartNoData")}`;
		let u = (e) => d(n, e, this.valueFormat);
		return l(n, "chartSummary", {
			label: s,
			min: u(Math.min(...e)),
			max: u(Math.max(...e)),
			last: u(e[e.length - 1])
		});
	}
	plot() {
		let e = this.chart.width, u = this.chart.height, i = (this.values ?? []).filter(Number.isFinite);
		if (!e || !u || !i.length) return n;
		let t = this.chart.specs, c = t.lineWidth / 2, a = t.lineWidth;
		if (this.variant === "bar") {
			let n = Math.min(...i), c = Math.max(...i), a = f([n, c === n ? n + 1 : c], [u - t.lineWidth, 0]), o = e / i.length, r = Math.max(1, o - t.gap);
			return s`${i.map((e, n) => {
				let i = a(e), c = u - i;
				return s`<path class="bar" d=${p(n * o, i, r, c, Math.min(t.radius, r / 2), "top")}></path>`;
			})}`;
		}
		let o = Math.min(...i), r = Math.max(...i), l = f(o === r ? [o - 1, r + 1] : [o, r], [u - a, a]), d = f([0, Math.max(1, i.length - 1)], [c, e - c]), m = i.length > 1 ? i.map((e, n) => [d(n), l(e)]) : [[c, l(i[0])], [e - c, l(i[0])]], h = m.map(([e, n]) => `${e.toFixed(1)},${n.toFixed(1)}`).join("L");
		return s`<defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
        <stop class="fill-top" offset="0"></stop><stop class="fill-bottom" offset="1"></stop></linearGradient></defs>
      <path class="area" d=${`M${m[0][0]},${u}L${h}L${m[m.length - 1][0]},${u}Z`} fill="url(#fill)"></path>
      <path class="line" d=${`M${h}`}></path>`;
	}
	render() {
		let s = this.chart.width, u = this.chart.height;
		return e`<div class="spark" role=${this.decorative ? n : "img"} aria-label=${this.decorative ? n : this.summary}
      aria-hidden=${this.decorative ? "true" : n}>
      <svg width=${s || 0} height=${u || 0} aria-hidden="true">${this.plot()}</svg>
    </div>`;
	}
};
t("bk-chart-sparkline", g);
export { g as BkChartSparkline };
