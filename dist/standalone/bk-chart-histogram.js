import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BMvn17E7.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/frame-Br9xXKSl.js";
import "./chunks/brush-BLuiAq5L.js";
import "./chunks/marks-D18vB9yo.js";
import "./chunks/summary-CJPd_PAF.js";
import "./bk-chart-legend.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/grid-BV0_DQ5v.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-CbD8c8_C.js";
import { c as i, l as a, t as o } from "./chunks/i18n-C25ICsGB.js";
import { t as s } from "./chunks/styles-R5Ao6OjN.js";
import { r as c } from "./chunks/chart-tokens-CZqtr7kC.js";
import { t as l } from "./chunks/i18n-B58oO5_u.js";
import { a as u } from "./chunks/format-DEwvmPPd.js";
import { i as d } from "./chunks/scale-BcW5wHaU.js";
import "./bk-chart-bar.js";
// dist/components/bk-chart-histogram.js
a("en", "components/bk-chart-histogram", {
	chartCount: "Count",
	chartRange: "Range"
}), i("components/bk-chart-histogram", { de: () => import("./chunks/bk-chart-histogram-ljuQhmCv.js") }), c();
function f(e, t = 10) {
	let n = e.filter(Number.isFinite);
	if (!n.length) return [];
	let r = Math.min(...n), i = Math.max(...n);
	if (r === i) return [{
		from: r,
		to: r + 1,
		count: n.length
	}];
	let a = d(i - r, Math.max(1, t)), o = Math.floor(r / a) * a, s = Math.max(1, Math.ceil((i - o) / a + 1e-9)), c = Array.from({ length: s }, (e, t) => ({
		from: +(o + t * a).toPrecision(12),
		to: +(o + (t + 1) * a).toPrecision(12),
		count: 0
	}));
	for (let e of n) c[Math.min(s - 1, Math.floor((e - o) / a))].count++;
	return c;
}
var p = class extends t {
	static properties = {
		bins: { attribute: !1 },
		values: { attribute: !1 },
		binCount: {
			attribute: "bin-count",
			type: Number
		},
		countLabel: { attribute: "count-label" },
		rangeLabel: { attribute: "range-label" },
		labels: {
			type: Boolean,
			reflect: !0
		},
		heading: {},
		level: { type: Number },
		description: {},
		summary: {},
		showSummary: {
			attribute: "show-summary",
			type: Boolean,
			reflect: !0
		},
		table: {
			type: Boolean,
			reflect: !0
		},
		bare: {
			type: Boolean,
			reflect: !0
		},
		valueFormat: {
			attribute: "value-format",
			type: Object
		}
	};
	i18n = new o(this);
	constructor() {
		super(), this.bins = [], this.values = [], this.binCount = 10, this.labels = !1, this.showSummary = !1, this.table = !1, this.bare = !1;
	}
	static styles = [s, n`:host { display: block; min-width: 0; }`];
	get effectiveBins() {
		return this.bins?.length ? this.bins : f(this.values ?? [], this.binCount);
	}
	render() {
		let t = this.i18n.locale, n = (e) => u(t, e, this.valueFormat), r = this.effectiveBins.map((e) => ({
			range: `${n(e.from)}–${n(e.to)}`,
			count: e.count
		}));
		return e`<bk-chart-bar part="chart" contiguous x="range" x-label=${this.rangeLabel || l(t, "chartRange")}
      .heading=${this.heading} .level=${this.level} .description=${this.description} ?labels=${this.labels} ?bare=${this.bare}
      .summary=${this.summary} ?show-summary=${this.showSummary} .table=${this.table} @click=${this.syncTable}
      .data=${r} .series=${[{
			key: "count",
			label: this.countLabel || l(t, "chartCount")
		}]}></bk-chart-bar>`;
	}
	syncTable = async () => {
		let e = this.renderRoot.querySelector("bk-chart-bar");
		await e?.updateComplete, e && e.table !== this.table && (this.table = e.table);
	};
};
r("bk-chart-histogram", p);
export { p as BkChartHistogram, f as binValues };
