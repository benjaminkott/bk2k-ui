import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/parts-Ck7O1K0a.js";
import "./chunks/guard-D9sIvZbg.js";
import { K as e, Y as s, _ as f, c, ct as d, it as a, ot as o, t, tt as r } from "./chunks/base-BmP-RTiA.js";
import { T as l } from "./chunks/look-DOEVNJBy.js";
import { t as u } from "./chunks/i18n-mkIVIZ0d.js";
import { i } from "./chunks/format-BbXwMXuW.js";
import { n } from "./chunks/scale-OaxuIBya.js";
import { n as p, t as m } from "./chunks/frame-UCRlEW2H.js";
// dist/components/bk-chart-sparkline.js
c("en", "components/bk-chart-sparkline", {
	chartNoData: "No data",
	chartSummary: "{label}: minimum {min}, maximum {max}, last {last}",
	chartTrend: "Trend"
}), l();
var h = (e) => (e ?? "").split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite), g = class extends s {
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
	i18n = new t(this);
	chart = new m(this, ".spark");
	constructor() {
		super(), this.values = [], this.variant = "line", this.decorative = !1;
	}
	static styles = [f, d`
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
		let e = (this.values ?? []).filter(Number.isFinite), s = this.i18n.locale, f = this.label || u(s, "chartTrend");
		if (!e.length) return `${f}: ${u(s, "chartNoData")}`;
		let c = (e) => i(s, e, this.valueFormat);
		return u(s, "chartSummary", {
			label: f,
			min: c(Math.min(...e)),
			max: c(Math.max(...e)),
			last: c(e[e.length - 1])
		});
	}
	plot() {
		let e = this.chart.width, s = this.chart.height, f = (this.values ?? []).filter(Number.isFinite);
		if (!e || !s || !f.length) return r;
		let c = this.chart.specs, d = c.lineWidth / 2, a = c.lineWidth;
		if (this.variant === "bar") {
			let d = Math.min(...f), a = Math.max(...f), t = n([d, a === d ? d + 1 : a], [s - c.lineWidth, 0]), r = e / f.length, l = Math.max(1, r - c.gap);
			return o`${f.map((e, f) => {
				let d = t(e), a = s - d;
				return o`<path class="bar" d=${p(f * r, d, l, a, Math.min(c.radius, l / 2), "top")}></path>`;
			})}`;
		}
		let t = Math.min(...f), l = Math.max(...f), u = n(t === l ? [t - 1, l + 1] : [t, l], [s - a, a]), i = n([0, Math.max(1, f.length - 1)], [d, e - d]), m = f.length > 1 ? f.map((e, s) => [i(s), u(e)]) : [[d, u(f[0])], [e - d, u(f[0])]], h = m.map(([e, s]) => `${e.toFixed(1)},${s.toFixed(1)}`).join("L");
		return o`<defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
        <stop class="fill-top" offset="0"></stop><stop class="fill-bottom" offset="1"></stop></linearGradient></defs>
      <path class="area" d=${`M${m[0][0]},${s}L${h}L${m[m.length - 1][0]},${s}Z`} fill="url(#fill)"></path>
      <path class="line" d=${`M${h}`}></path>`;
	}
	render() {
		let e = this.chart.width, s = this.chart.height;
		return a`<div class="spark" role=${this.decorative ? r : "img"} aria-label=${this.decorative ? r : this.summary}
      aria-hidden=${this.decorative ? "true" : r}>
      <svg width=${e || 0} height=${s || 0} aria-hidden="true">${this.plot()}</svg>
    </div>`;
	}
};
e("bk-chart-sparkline", g);
export { g as BkChartSparkline };
