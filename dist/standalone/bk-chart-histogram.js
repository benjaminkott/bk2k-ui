import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-Ds9vvTxJ.js";
import { t as i } from "./chunks/i18n-CHlNIJFG.js";
import { t as a } from "./chunks/styles-QDmRJ8kG.js";
import { r as o } from "./chunks/chart-tokens-DiEJowj9.js";
import { t as s } from "./chunks/i18n-Csf_c5bL.js";
import { a as c } from "./chunks/format-DEwvmPPd.js";
import { i as l } from "./chunks/scale-DXEyo606.js";
import "./bk-chart-bar.js";
// dist/components/bk-chart-histogram.js
o();
function u(e, t = 10) {
	let n = e.filter(Number.isFinite);
	if (!n.length) return [];
	let r = Math.min(...n), i = Math.max(...n);
	if (r === i) return [{
		from: r,
		to: r + 1,
		count: n.length
	}];
	let a = l(i - r, Math.max(1, t)), o = Math.floor(r / a) * a, s = Math.max(1, Math.ceil((i - o) / a + 1e-9)), c = Array.from({ length: s }, (e, t) => ({
		from: +(o + t * a).toPrecision(12),
		to: +(o + (t + 1) * a).toPrecision(12),
		count: 0
	}));
	for (let e of n) c[Math.min(s - 1, Math.floor((e - o) / a))].count++;
	return c;
}
var d = class extends n {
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
	i18n = new i(this);
	constructor() {
		super(), this.bins = [], this.values = [], this.binCount = 10, this.labels = !1, this.showSummary = !1, this.table = !1, this.bare = !1;
	}
	static styles = [a, t`:host { display: block; min-width: 0; }`];
	get effectiveBins() {
		return this.bins?.length ? this.bins : u(this.values ?? [], this.binCount);
	}
	render() {
		let t = this.i18n.locale, n = (e) => c(t, e, this.valueFormat), r = this.effectiveBins.map((e) => ({
			range: `${n(e.from)}–${n(e.to)}`,
			count: e.count
		}));
		return e`<bk-chart-bar part="chart" contiguous x="range" x-label=${this.rangeLabel || s(t, "chartRange")}
      .heading=${this.heading} .level=${this.level} .description=${this.description} ?labels=${this.labels} ?bare=${this.bare}
      .summary=${this.summary} ?show-summary=${this.showSummary} .table=${this.table} @click=${this.syncTable}
      .data=${r} .series=${[{
			key: "count",
			label: this.countLabel || s(t, "chartCount")
		}]}></bk-chart-bar>`;
	}
	syncTable = async () => {
		let e = this.renderRoot.querySelector("bk-chart-bar");
		await e?.updateComplete, e && e.table !== this.table && (this.table = e.table);
	};
};
r("bk-chart-histogram", d);
export { d as BkChartHistogram, u as binValues };
