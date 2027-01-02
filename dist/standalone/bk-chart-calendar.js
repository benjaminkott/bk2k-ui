import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/guard-a55MLq9A.js";
import { X as e, _ as t, at as n, c as r, lt as i, nt as l, q as y, st as x, t as c } from "./chunks/base-BHYrK8c5.js";
import { a, t as C } from "./chunks/common-DByvcmBg.js";
import { T } from "./chunks/look-DOEVNJBy.js";
import { t as f } from "./chunks/i18n-BTuH5lqA.js";
import { i as p, r as m } from "./chunks/format-BmB3gwTs.js";
import { n as h, r as g, t as _ } from "./chunks/ramp-BLb9SdKu.js";
import { d, o, r as b, s, t as S, u } from "./chunks/frame-9hK1Azf2.js";
// dist/components/bk-chart-calendar.js
r("en", "components/bk-chart-calendar", {
	chartData: "Chart data",
	chartDate: "Date",
	chartDay: "{date}: {value}",
	chartNoData: "No data",
	chartSummaryDays: {
		one: "{label}: one day with data, {total} in total.",
		other: "{label}: {total} on {count} days between {from} and {to}. Busiest day: {maxAt} ({max}).",
		by: "count"
	},
	chartValue: "Value",
	table: "Table"
}), T();
var w = (e) => String(e).padStart(2, "0"), v = (e) => `${e.getFullYear()}-${w(e.getMonth() + 1)}-${w(e.getDate())}`, E = (e, t, n) => new Date(e, t, n, 12);
function D(e) {
	if (e instanceof Date) return Number.isNaN(e.getTime()) ? null : E(e.getFullYear(), e.getMonth(), e.getDate());
	if (typeof e == "string") {
		let t = /^(\d{4})-(\d{2})-(\d{2})/.exec(e);
		if (t) return E(+t[1], t[2] - 1, +t[3]);
		let n = Date.parse(e);
		return Number.isNaN(n) ? null : D(new Date(n));
	}
	return typeof e == "number" && Number.isFinite(e) ? D(new Date(e)) : null;
}
var O = class extends e {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: a
		},
		x: {},
		value: {},
		from: {},
		to: {},
		firstDay: {
			attribute: "first-day",
			type: Number
		},
		min: { type: Number },
		max: { type: Number },
		valueLabel: { attribute: "value-label" },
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
	i18n = new c(this);
	chart = new S(this, ".plot", {}, () => !0);
	days = [];
	weeks = 0;
	lo = 0;
	hi = 0;
	active = 0;
	ring = !1;
	hot = -1;
	layoutCache = null;
	constructor() {
		super(), this.data = [], this.x = "date", this.value = "value", this.showSummary = !1, this.table = !1, this.bare = !1;
	}
	static styles = [
		t,
		...b,
		h,
		i`
    .plot { overflow-x: auto; }
    .cell { outline: none; }
    .cell.hot { stroke: var(--bk-chart-axis); stroke-width: 1; }
  `
	];
	fmt(e) {
		return p(this.i18n.locale, e, this.valueFormat);
	}
	dayText(e) {
		return m(this.i18n.locale, e, {
			weekday: "short",
			year: "numeric",
			month: "short",
			day: "numeric"
		});
	}
	weekStart() {
		if (this.firstDay && this.firstDay >= 1 && this.firstDay <= 7) return this.firstDay;
		try {
			let e = new Intl.Locale(this.i18n.locale);
			return (e.getWeekInfo?.() ?? e.weekInfo)?.firstDay ?? 1;
		} catch {
			return 1;
		}
	}
	willUpdate(e) {
		if (![
			"data",
			"x",
			"value",
			"from",
			"to",
			"firstDay",
			"min",
			"max"
		].some((t) => e.has(t))) return;
		let t = /* @__PURE__ */ new Map(), n = null, r = null;
		for (let e of this.data ?? []) {
			let i = D(e[this.x]);
			if (!i) continue;
			(!n || i < n) && (n = i), (!r || i > r) && (r = i);
			let l = s(e[this.value]);
			l !== null && t.set(v(i), (t.get(v(i)) ?? 0) + l);
		}
		let i = D(this.from) ?? n, l = D(this.to) ?? r;
		if (this.days = [], i && l && l >= i) {
			let e = this.weekStart() % 7, n = (i.getDay() - e + 7) % 7, r = new Date(i);
			for (let e = 0; r <= l && e < 3700; e++) {
				let i = n + e;
				this.days.push({
					key: v(r),
					time: r.getTime(),
					value: t.get(v(r)) ?? null,
					week: Math.floor(i / 7),
					row: i % 7
				}), r.setDate(r.getDate() + 1);
			}
		}
		this.weeks = this.days.length ? this.days[this.days.length - 1].week + 1 : 0;
		let y = this.days.map((e) => e.value).filter((e) => e !== null);
		this.lo = this.min ?? (y.length ? Math.min(...y) : 0), this.hi = this.max ?? (y.length ? Math.max(...y) : 0), this.active = Math.min(this.active, Math.max(0, this.days.length - 1));
	}
	layout() {
		let e = this.chart.width, t = this.chart.specs, n = t.labelSize, r = t.font, i = this.i18n.locale, l = this.weekStart() % 7, y = [
			1,
			3,
			5
		].map((e) => ({
			row: e,
			text: ((e) => m(i, E(2026, 0, 4 + (l + e) % 7).getTime(), { weekday: "short" }))(e)
		})), x = Math.ceil(Math.max(0, ...y.map((e) => o(e.text, n, r))) + 8), c = Math.max(10 + t.gap, Math.min(20, Math.floor((e - x) / Math.max(1, this.weeks)))), a = n + 8, C = [], T = -1e400;
		return this.days.forEach((e, t) => {
			if (new Date(e.time).getDate() !== 1 && t !== 0 || t === 0 && new Date(e.time).getDate() > 20) return;
			let l = x + e.week * c, y = ((e) => m(i, e, { month: "short" }))(e.time);
			l < T + 4 || (C.push({
				x: l,
				text: y
			}), T = l + o(y, n, r));
		}), {
			W: e,
			H: a + 7 * c,
			x0: x,
			y0: a,
			pitch: c,
			width: x + this.weeks * c,
			dayLabels: y,
			months: C,
			fs: n,
			gap: t.gap
		};
	}
	showTip(e, t) {
		let n = this.days[e], r = this.renderRoot.querySelector(".plot"), i = this.i18n.locale;
		this.chart.showTooltip({
			title: this.dayText(n.time),
			rows: [{
				label: this.valueLabel || f(i, "chartValue"),
				value: n.value === null ? f(i, "chartNoData") : this.fmt(n.value),
				color: n.value === null ? void 0 : `var(--bk-chart-seq-${_(n.value, this.lo, this.hi) + 1})`,
				marker: "rect"
			}],
			x: t.x0 + (n.week + .5) * t.pitch - (r?.scrollLeft ?? 0),
			y: t.y0 + n.row * t.pitch
		});
	}
	enter(e) {
		this.hot = e, this.layoutCache && this.showTip(e, this.layoutCache);
	}
	onFocus(e, t) {
		this.active = t, this.ring = e.target.matches(":focus-visible"), this.enter(t);
	}
	onBlur() {
		this.ring = !1, this.hot = -1, this.chart.hideTooltip();
	}
	onLeave() {
		this.renderRoot.querySelector(".cell:focus") || (this.hot = -1, this.chart.hideTooltip());
	}
	async onKey(e) {
		let t = this.days.length;
		if (!t) return;
		let n = this.active, r = (e) => {
			let t = new Date(this.days[n].time);
			t.setMonth(t.getMonth() + e);
			let r = t.getTime();
			return e > 0 ? this.days.findIndex((e) => e.time >= r) : this.days.findLastIndex((e) => e.time <= r);
		};
		switch (e.key) {
			case "ArrowRight":
				n += 7;
				break;
			case "ArrowLeft":
				n -= 7;
				break;
			case "ArrowDown":
				n += 1;
				break;
			case "ArrowUp":
				--n;
				break;
			case "PageDown": {
				let e = r(1);
				n = e < 0 ? t - 1 : e;
				break;
			}
			case "PageUp": {
				let e = r(-1);
				n = e < 0 ? 0 : e;
				break;
			}
			case "Home":
				n = 0;
				break;
			case "End":
				n = t - 1;
				break;
			case "Escape":
				this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), n = Math.max(0, Math.min(t - 1, n)), this.active = n, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.cell[data-i="${n}"]`)?.focus();
	}
	tableModel() {
		let e = this.i18n.locale;
		return {
			caption: this.heading || f(e, "chartData"),
			columns: [f(e, "chartDate"), this.valueLabel || f(e, "chartValue")],
			rows: this.days.filter((e) => e.value !== null).map((e) => [this.dayText(e.time), this.fmt(e.value)])
		};
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.days.filter((e) => e.value !== null);
		if (!e.length) return "";
		let t = e.reduce((e, t) => e + t.value, 0), n = e.reduce((e, t) => t.value > e.value ? t : e, e[0]), r = (e) => m(this.i18n.locale, e);
		return f(this.i18n.locale, "chartSummaryDays", {
			label: this.heading || f(this.i18n.locale, "chartData"),
			count: e.length,
			total: this.fmt(t),
			from: r(this.days[0].time),
			to: r(this.days[this.days.length - 1].time),
			max: this.fmt(n.value),
			maxAt: r(n.time)
		});
	}
	renderPlot() {
		if (!this.chart.width) return n`<div class="plot" part="plot"></div>`;
		let e = this.i18n.locale;
		if (!this.days.length) return this.layoutCache = null, u(e, this.chart.width, this.chart.height || 120);
		let t = this.chart.keep("layout", () => this.layout());
		this.layoutCache = t;
		let r = t.dayLabels.map((e) => x`<text x=${t.x0 - 8} y=${t.y0 + (e.row + .5) * t.pitch} dy="0.32em" text-anchor="end">${e.text}</text>`), i = t.months.map((e) => x`<text x=${e.x} y=${t.fs + 2}>${e.text}</text>`), y = t.pitch - t.gap, c = Math.min(4, y / 4), a = this.days.map((n, r) => x`<rect class="cell ${n.value === null ? "empty" : ""} ${this.hot === r ? "hot" : ""}" data-level=${n.value === null ? l : _(n.value, this.lo, this.hi)} data-i=${r}
      role="img" aria-label=${f(e, "chartDay", {
			date: this.dayText(n.time),
			value: n.value === null ? f(e, "chartNoData") : this.fmt(n.value)
		})} tabindex=${r === this.active ? 0 : -1}
      x=${t.x0 + n.week * t.pitch + t.gap / 2} y=${t.y0 + n.row * t.pitch + t.gap / 2} width=${y} height=${y} rx=${c}
      @pointerenter=${() => this.enter(r)} @focus=${(e) => this.onFocus(e, r)} @blur=${this.onBlur}></rect>`), T = this.days[this.active], p = this.ring && T ? x`<rect class="ring" x=${t.x0 + T.week * t.pitch} y=${t.y0 + T.row * t.pitch} width=${t.pitch} height=${t.pitch} rx=${c + 2}></rect>` : l;
		return n`<div class="plot" part="plot" style=${C({ height: `${t.H + 2}px` })}>
      <svg width=${t.width} height=${t.H} role="group" aria-label=${this.heading || f(e, "chartData")} @keydown=${this.onKey} @pointerleave=${this.onLeave}>
        <g aria-hidden="true">${r}${i}</g>
        <g>${a}</g>
        ${p}
      </svg>
    </div>`;
	}
	render() {
		let e = this.i18n.locale;
		return d({
			locale: e,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			legend: this.days.length ? g(e, this.fmt(this.lo), this.fmt(this.hi)) : l,
			plot: this.renderPlot(),
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary
		});
	}
};
y("bk-chart-calendar", O);
export { O as BkChartCalendar };
