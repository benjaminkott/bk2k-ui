import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/i18n-1ETkcsDi.js";
import { t as a } from "./chunks/styles-DGcyDZbc.js";
import { i as o, t as s } from "./chunks/i18n-B8J8SuG6.js";
import { a as c } from "./chunks/format-C0w17pfR.js";
import { i as l } from "./chunks/scale-DXEyo606.js";
import "./bk-bar-chart.js";
// dist/components/bk-histogram.js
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
var d = class extends e {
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
		super(), this.bins = [], this.values = [], this.binCount = 10, this.labels = !1, this.table = !1, this.bare = !1;
	}
	static styles = [a, t`:host { display: block; min-width: 0; }`];
	get effectiveBins() {
		return this.bins?.length ? this.bins : u(this.values ?? [], this.binCount);
	}
	render() {
		let e = this.i18n.locale, t = (t) => c(e, t, this.valueFormat), r = this.effectiveBins.map((e) => ({
			range: `${t(e.from)}–${t(e.to)}`,
			count: e.count
		}));
		return n`<bk-bar-chart part="chart" contiguous x="range" x-label=${this.rangeLabel || s(e, "chartRange")}
      .heading=${this.heading} .level=${this.level} .description=${this.description} ?labels=${this.labels} ?bare=${this.bare}
      .table=${this.table} @click=${this.syncTable}
      .data=${r} .series=${[{
			key: "count",
			label: this.countLabel || s(e, "chartCount")
		}]}></bk-bar-chart>`;
	}
	syncTable = async () => {
		let e = this.renderRoot.querySelector("bk-bar-chart");
		await e?.updateComplete, e && e.table !== this.table && (this.table = e.table);
	};
};
r("bk-histogram", d);
export { d as BkHistogram, u as binValues };
