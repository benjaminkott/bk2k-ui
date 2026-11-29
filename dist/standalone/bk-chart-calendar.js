import { f as e, o as t, p as n, s as r, t as i, u as a } from "./chunks/define-DLAUWXzs.js";
import { t as o } from "./chunks/style-map-B46sQ5Yf.js";
import { t as s } from "./chunks/i18n-Da_0Hx4k.js";
import { t as c } from "./chunks/styles-cWiQpthe.js";
import { i as l, t as u } from "./chunks/i18n-CNBFjFc0.js";
import { a as d, i as f } from "./chunks/format-C0w17pfR.js";
import { n as p, r as m, t as h } from "./chunks/ramp-C1cvTcgH.js";
import { c as g, l as _, o as v, r as y, s as b, t as x } from "./chunks/frame-CfTIAkX9.js";
// dist/components/bk-chart-calendar.js
l();
var S = (e) => String(e).padStart(2, "0"), C = (e) => `${e.getFullYear()}-${S(e.getMonth() + 1)}-${S(e.getDate())}`, w = (e, t, n) => new Date(e, t, n, 12);
function T(e) {
	if (e instanceof Date) return Number.isNaN(e.getTime()) ? null : w(e.getFullYear(), e.getMonth(), e.getDate());
	if (typeof e == "string") {
		let t = /^(\d{4})-(\d{2})-(\d{2})/.exec(e);
		if (t) return w(+t[1], t[2] - 1, +t[3]);
		let n = Date.parse(e);
		return Number.isNaN(n) ? null : T(new Date(n));
	}
	return typeof e == "number" && Number.isFinite(e) ? T(new Date(e)) : null;
}
var E = class extends t {
	static properties = {
		data: { attribute: !1 },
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
	i18n = new s(this);
	chart = new x(this);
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
		c,
		...y,
		p,
		n`
    .plot { overflow-x: auto; }
    .cell { outline: none; }
    .cell.hot { stroke: var(--bk-chart-axis); stroke-width: 1; }
  `
	];
	fmt(e) {
		return d(this.i18n.locale, e, this.valueFormat);
	}
	dayText(e) {
		return f(this.i18n.locale, e, {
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
			let i = T(e[this.x]);
			if (!i) continue;
			(!n || i < n) && (n = i), (!r || i > r) && (r = i);
			let a = b(e[this.value]);
			a !== null && t.set(C(i), (t.get(C(i)) ?? 0) + a);
		}
		let i = T(this.from) ?? n, a = T(this.to) ?? r;
		if (this.days = [], i && a && a >= i) {
			let e = this.weekStart() % 7, n = (i.getDay() - e + 7) % 7, r = new Date(i);
			for (let e = 0; r <= a && e < 3700; e++) {
				let i = n + e;
				this.days.push({
					key: C(r),
					time: r.getTime(),
					value: t.get(C(r)) ?? null,
					week: Math.floor(i / 7),
					row: i % 7
				}), r.setDate(r.getDate() + 1);
			}
		}
		this.weeks = this.days.length ? this.days[this.days.length - 1].week + 1 : 0;
		let o = this.days.map((e) => e.value).filter((e) => e !== null);
		this.lo = this.min ?? (o.length ? Math.min(...o) : 0), this.hi = this.max ?? (o.length ? Math.max(...o) : 0), this.active = Math.min(this.active, Math.max(0, this.days.length - 1));
	}
	layout() {
		let e = this.chart.width, t = this.chart.specs, n = t.labelSize, r = t.font, i = this.i18n.locale, a = this.weekStart() % 7, o = (e) => f(i, w(2026, 0, 4 + (a + e) % 7).getTime(), { weekday: "short" }), s = [
			1,
			3,
			5
		].map((e) => ({
			row: e,
			text: o(e)
		})), c = Math.ceil(Math.max(0, ...s.map((e) => v(e.text, n, r))) + 8), l = Math.max(10 + t.gap, Math.min(20, Math.floor((e - c) / Math.max(1, this.weeks)))), u = n + 8, d = [], p = -Infinity, m = (e) => f(i, e, { month: "short" });
		return this.days.forEach((e, t) => {
			if (new Date(e.time).getDate() !== 1 && t !== 0 || t === 0 && new Date(e.time).getDate() > 20) return;
			let i = c + e.week * l, a = m(e.time);
			i < p + 4 || (d.push({
				x: i,
				text: a
			}), p = i + v(a, n, r));
		}), {
			W: e,
			H: u + 7 * l,
			x0: c,
			y0: u,
			pitch: l,
			width: c + this.weeks * l,
			dayLabels: s,
			months: d,
			fs: n,
			gap: t.gap
		};
	}
	showTip(e, t) {
		let n = this.days[e], r = this.renderRoot.querySelector(".plot"), i = this.i18n.locale;
		this.chart.showTooltip({
			title: this.dayText(n.time),
			rows: [{
				label: this.valueLabel || u(i, "chartValue"),
				value: n.value === null ? u(i, "chartNoData") : this.fmt(n.value),
				color: n.value === null ? void 0 : `var(--bk-chart-seq-${h(n.value, this.lo, this.hi) + 1})`,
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
		let n = getComputedStyle(this).direction === "rtl", r = this.active, i = (e) => {
			let t = new Date(this.days[r].time);
			t.setMonth(t.getMonth() + e);
			let n = t.getTime();
			return e > 0 ? this.days.findIndex((e) => e.time >= n) : this.days.findLastIndex((e) => e.time <= n);
		};
		switch (e.key) {
			case "ArrowRight":
				r += n ? -7 : 7;
				break;
			case "ArrowLeft":
				r += n ? 7 : -7;
				break;
			case "ArrowDown":
				r += 1;
				break;
			case "ArrowUp":
				--r;
				break;
			case "PageDown": {
				let e = i(1);
				r = e < 0 ? t - 1 : e;
				break;
			}
			case "PageUp": {
				let e = i(-1);
				r = e < 0 ? 0 : e;
				break;
			}
			case "Home":
				r = 0;
				break;
			case "End":
				r = t - 1;
				break;
			case "Escape":
				this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), r = Math.max(0, Math.min(t - 1, r)), this.active = r, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.cell[data-i="${r}"]`)?.focus();
	}
	tableModel() {
		let e = this.i18n.locale;
		return {
			caption: this.heading || u(e, "chartData"),
			columns: [u(e, "chartDate"), this.valueLabel || u(e, "chartValue")],
			rows: this.days.filter((e) => e.value !== null).map((e) => [this.dayText(e.time), this.fmt(e.value)])
		};
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.days.filter((e) => e.value !== null);
		if (!e.length) return "";
		let t = e.reduce((e, t) => e + t.value, 0), n = e.reduce((e, t) => t.value > e.value ? t : e, e[0]), r = (e) => f(this.i18n.locale, e);
		return u(this.i18n.locale, "chartSummaryDays", {
			label: this.heading || u(this.i18n.locale, "chartData"),
			count: e.length,
			total: this.fmt(t),
			from: r(this.days[0].time),
			to: r(this.days[this.days.length - 1].time),
			max: this.fmt(n.value),
			maxAt: r(n.time)
		});
	}
	renderPlot() {
		if (!this.chart.width) return a`<div class="plot" part="plot"></div>`;
		let t = this.i18n.locale;
		if (!this.days.length) return this.layoutCache = null, g(t, this.chart.width, this.chart.height || 120);
		let n = this.layout();
		this.layoutCache = n;
		let i = n.dayLabels.map((t) => e`<text x=${n.x0 - 8} y=${n.y0 + (t.row + .5) * n.pitch} dy="0.32em" text-anchor="end">${t.text}</text>`), s = n.months.map((t) => e`<text x=${t.x} y=${n.fs + 2}>${t.text}</text>`), c = n.pitch - n.gap, l = Math.min(4, c / 4), d = this.days.map((i, a) => e`<rect class="cell ${i.value === null ? "empty" : ""} ${this.hot === a ? "hot" : ""}" data-level=${i.value === null ? r : h(i.value, this.lo, this.hi)} data-i=${a}
      role="img" aria-label=${u(t, "chartDay", {
			date: this.dayText(i.time),
			value: i.value === null ? u(t, "chartNoData") : this.fmt(i.value)
		})} tabindex=${a === this.active ? 0 : -1}
      x=${n.x0 + i.week * n.pitch + n.gap / 2} y=${n.y0 + i.row * n.pitch + n.gap / 2} width=${c} height=${c} rx=${l}
      @pointerenter=${() => this.enter(a)} @focus=${(e) => this.onFocus(e, a)} @blur=${this.onBlur}></rect>`), f = this.days[this.active], p = this.ring && f ? e`<rect class="ring" x=${n.x0 + f.week * n.pitch} y=${n.y0 + f.row * n.pitch} width=${n.pitch} height=${n.pitch} rx=${l + 2}></rect>` : r;
		return a`<div class="plot" part="plot" style=${o({ height: `${n.H + 2}px` })}>
      <svg width=${n.width} height=${n.H} role="group" aria-label=${this.heading || u(t, "chartData")} @keydown=${this.onKey} @pointerleave=${this.onLeave}>
        <g aria-hidden="true">${i}${s}</g>
        <g>${d}</g>
        ${p}
      </svg>
    </div>`;
	}
	render() {
		let e = this.i18n.locale;
		return _({
			locale: e,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			legend: this.days.length ? m(e, this.fmt(this.lo), this.fmt(this.hi)) : r,
			plot: this.renderPlot(),
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.summaryText(),
			showSummary: this.showSummary
		});
	}
};
i("bk-chart-calendar", E);
export { E as BkChartCalendar };
