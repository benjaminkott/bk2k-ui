import "./chunks/tokens-B-dk20vn.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/guard-Cd8hr6Ei.js";
import "./chunks/frame-BKAD5AnG.js";
import "./chunks/brush-BrbKDHVN.js";
import "./chunks/marks-CUqC7g-v.js";
import "./chunks/summary-L_goZJ4g.js";
import "./bk-chart-legend.js";
import { a, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { t as n } from "./chunks/same-data-Cn9XjJGn.js";
import { c, t as o } from "./chunks/i18n-CZhU98gG.js";
import { t as s } from "./chunks/styles-BzahBZEO.js";
import { r } from "./chunks/chart-tokens-Dj0XLP24.js";
import { t as l } from "./chunks/i18n-oKbGCBne.js";
import { i as e } from "./chunks/format-Z9fhsxPC.js";
import { i as d } from "./chunks/scale-OaxuIBya.js";
import "./bk-chart-bar.js";
// dist/components/bk-chart-histogram.js
c("en", "components/bk-chart-histogram", {
	chartCount: "Count",
	chartRange: "Range"
}), r();
function f(a, u = 10) {
	let i = a.filter(Number.isFinite);
	if (!i.length) return [];
	let t = Math.min(...i), n = Math.max(...i);
	if (t === n) return [{
		from: t,
		to: t + 1,
		count: i.length
	}];
	let c = d(n - t, Math.max(1, u)), o = Math.floor(t / c) * c, s = Math.max(1, Math.ceil((n - o) / c + 1e-9)), r = Array.from({ length: s }, (a, u) => ({
		from: +(o + u * c).toPrecision(12),
		to: +(o + (u + 1) * c).toPrecision(12),
		count: 0
	}));
	for (let a of i) r[Math.min(s - 1, Math.floor((a - o) / c))].count++;
	return r;
}
var p = class extends i {
	static properties = {
		bins: { attribute: !1 },
		values: {
			attribute: !1,
			hasChanged: n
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
	i18n = new o(this);
	constructor() {
		super(), this.bins = [], this.values = [], this.binCount = 10, this.labels = !1, this.showSummary = !1, this.table = !1, this.bare = !1;
	}
	static styles = [s, u`:host { display: block; min-width: 0; }`];
	get effectiveBins() {
		return this.bins?.length ? this.bins : f(this.values ?? [], this.binCount);
	}
	render() {
		let u = this.i18n.locale, i = (a) => e(u, a, this.valueFormat), t = this.effectiveBins.map((a) => ({
			range: `${i(a.from)}–${i(a.to)}`,
			count: a.count
		}));
		return a`<bk-chart-bar part="chart" contiguous x="range" x-label=${this.rangeLabel || l(u, "chartRange")}
      .heading=${this.heading} .level=${this.level} .description=${this.description} ?labels=${this.labels} ?bare=${this.bare}
      .summary=${this.summary} ?show-summary=${this.showSummary} .table=${this.table} @click=${this.syncTable}
      .data=${t} .series=${[{
			key: "count",
			label: this.countLabel || l(u, "chartCount")
		}]}></bk-chart-bar>`;
	}
	syncTable = async () => {
		let a = this.renderRoot.querySelector("bk-chart-bar");
		await a?.updateComplete, a && a.table !== this.table && (this.table = a.table);
	};
};
t("bk-chart-histogram", p);
export { p as BkChartHistogram, f as binValues };
