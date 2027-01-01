import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/parts-BT-EPJbj.js";
import "./chunks/guard-V6dIYZkP.js";
import "./chunks/frame-CgOQlodY.js";
import "./chunks/brush-P63FQ_Vb.js";
import "./chunks/marks-DrNclrxN.js";
import "./chunks/summary-DVaTU3An.js";
import "./bk-chart-legend.js";
import { K as e, Y as o, _ as n, c, ct as u, it as s, t } from "./chunks/base-DaKMC_vQ.js";
import { a } from "./chunks/common-B4VP6NqQ.js";
import { T as r } from "./chunks/look-DOEVNJBy.js";
import { t as l } from "./chunks/i18n-Ca-uj8Cl.js";
import { i } from "./chunks/format-BlQTdxzQ.js";
import { i as d } from "./chunks/scale-OaxuIBya.js";
import "./bk-chart-bar.js";
// dist/components/bk-chart-histogram.js
c("en", "components/bk-chart-histogram", {
	chartCount: "Count",
	chartRange: "Range"
}), r();
function f(e, o = 10) {
	let n = e.filter(Number.isFinite);
	if (!n.length) return [];
	let c = Math.min(...n), u = Math.max(...n);
	if (c === u) return [{
		from: c,
		to: c + 1,
		count: n.length
	}];
	let s = d(u - c, Math.max(1, o)), t = Math.floor(c / s) * s, a = Math.max(1, Math.ceil((u - t) / s + 1e-9)), r = Array.from({ length: a }, (e, o) => ({
		from: +(t + o * s).toPrecision(12),
		to: +(t + (o + 1) * s).toPrecision(12),
		count: 0
	}));
	for (let e of n) r[Math.min(a - 1, Math.floor((e - t) / s))].count++;
	return r;
}
var p = class extends o {
	static properties = {
		bins: { attribute: !1 },
		values: {
			attribute: !1,
			hasChanged: a
		},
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
	i18n = new t(this);
	constructor() {
		super(), this.bins = [], this.values = [], this.binCount = 10, this.labels = !1, this.showSummary = !1, this.table = !1, this.bare = !1;
	}
	static styles = [n, u`:host { display: block; min-width: 0; }`];
	get effectiveBins() {
		return this.bins?.length ? this.bins : f(this.values ?? [], this.binCount);
	}
	render() {
		let e = this.i18n.locale, o = (o) => i(e, o, this.valueFormat), n = this.effectiveBins.map((e) => ({
			range: `${o(e.from)}–${o(e.to)}`,
			count: e.count
		}));
		return s`<bk-chart-bar part="chart" contiguous x="range" x-label=${this.rangeLabel || l(e, "chartRange")}
      .heading=${this.heading} .level=${this.level} .description=${this.description} ?labels=${this.labels} ?bare=${this.bare}
      .summary=${this.summary} ?show-summary=${this.showSummary} .table=${this.table} @click=${this.syncTable}
      .data=${n} .series=${[{
			key: "count",
			label: this.countLabel || l(e, "chartCount")
		}]}></bk-chart-bar>`;
	}
	syncTable = async () => {
		let e = this.renderRoot.querySelector("bk-chart-bar");
		await e?.updateComplete, e && e.table !== this.table && (this.table = e.table);
	};
};
e("bk-chart-histogram", p);
export { p as BkChartHistogram, f as binValues };
