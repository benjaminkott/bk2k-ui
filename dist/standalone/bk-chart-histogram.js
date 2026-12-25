import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/frame-qzqIHBEr.js";
import "./chunks/brush-DswUOxfS.js";
import "./chunks/marks-z2qd9MfJ.js";
import "./chunks/summary-DC03iLQ2.js";
import "./bk-chart-legend.js";
import { a, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as n } from "./chunks/define-WfZfIn-y.js";
import { c, l, t as o } from "./chunks/i18n-PfFKELlG.js";
import { t as s } from "./chunks/styles-BFPFCrrC.js";
import { r } from "./chunks/chart-tokens-DCSknDEU.js";
import { t as e } from "./chunks/i18n-BwRPzBYY.js";
import { i } from "./chunks/format-Z9fhsxPC.js";
import { i as d } from "./chunks/scale-OaxuIBya.js";
import "./bk-chart-bar.js";
// dist/components/bk-chart-histogram.js
l("en", "components/bk-chart-histogram", {
	chartCount: "Count",
	chartRange: "Range"
}), c("components/bk-chart-histogram", { de: () => import("./chunks/bk-chart-histogram-8NPBDIn0.js") }), r();
function f(a, t = 10) {
	let u = a.filter(Number.isFinite);
	if (!u.length) return [];
	let n = Math.min(...u), c = Math.max(...u);
	if (n === c) return [{
		from: n,
		to: n + 1,
		count: u.length
	}];
	let l = d(c - n, Math.max(1, t)), o = Math.floor(n / l) * l, s = Math.max(1, Math.ceil((c - o) / l + 1e-9)), r = Array.from({ length: s }, (a, t) => ({
		from: +(o + t * l).toPrecision(12),
		to: +(o + (t + 1) * l).toPrecision(12),
		count: 0
	}));
	for (let a of u) r[Math.min(s - 1, Math.floor((a - o) / l))].count++;
	return r;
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
	static styles = [s, u`:host { display: block; min-width: 0; }`];
	get effectiveBins() {
		return this.bins?.length ? this.bins : f(this.values ?? [], this.binCount);
	}
	render() {
		let t = this.i18n.locale, u = (a) => i(t, a, this.valueFormat), n = this.effectiveBins.map((a) => ({
			range: `${u(a.from)}–${u(a.to)}`,
			count: a.count
		}));
		return a`<bk-chart-bar part="chart" contiguous x="range" x-label=${this.rangeLabel || e(t, "chartRange")}
      .heading=${this.heading} .level=${this.level} .description=${this.description} ?labels=${this.labels} ?bare=${this.bare}
      .summary=${this.summary} ?show-summary=${this.showSummary} .table=${this.table} @click=${this.syncTable}
      .data=${n} .series=${[{
			key: "count",
			label: this.countLabel || e(t, "chartCount")
		}]}></bk-chart-bar>`;
	}
	syncTable = async () => {
		let a = this.renderRoot.querySelector("bk-chart-bar");
		await a?.updateComplete, a && a.table !== this.table && (this.table = a.table);
	};
};
n("bk-chart-histogram", p);
export { p as BkChartHistogram, f as binValues };
