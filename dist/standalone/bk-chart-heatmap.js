import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/guard-Cd8hr6Ei.js";
import { a as e, n as t, s as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t as a } from "./chunks/define-DhPnT8na.js";
import { t as y } from "./chunks/same-data-Cn9XjJGn.js";
import { t as x } from "./chunks/style-map-BYZZXTL2.js";
import { c, t as l } from "./chunks/i18n-CZhU98gG.js";
import { t as C } from "./chunks/styles-BzahBZEO.js";
import { r as _ } from "./chunks/chart-tokens-Dj0XLP24.js";
import { t as f } from "./chunks/i18n-oKbGCBne.js";
import { i as p } from "./chunks/format-Z9fhsxPC.js";
import { n as m, r as h, t as g } from "./chunks/ramp-BjMyHJuA.js";
import { d, i as v, o, r as b, s, t as S, u } from "./chunks/frame-BKAD5AnG.js";
// dist/components/bk-chart-heatmap.js
c("en", "components/bk-chart-heatmap", {
	chartCategory: "Category",
	chartData: "Chart data",
	chartMark: "{category}, {series}: {value}",
	chartNoData: "No data",
	chartSummaryCells: {
		one: "{label}: one cell.",
		other: "{label}: {count} cells. Highest: {max} ({maxAt}). Lowest: {min} ({minAt}).",
		by: "count"
	},
	chartValue: "Value",
	table: "Table"
}), _();
var w = class extends i {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: y
		},
		x: {},
		y: {},
		value: {},
		min: { type: Number },
		max: { type: Number },
		yLabel: { attribute: "y-label" },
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
	i18n = new l(this);
	chart = new S(this, ".plot", {}, () => !0);
	active = {
		xi: 0,
		yi: 0
	};
	ring = !1;
	cols = [];
	rowsKeys = [];
	grid = /* @__PURE__ */ new Map();
	lo = 0;
	hi = 0;
	constructor() {
		super(), this.data = [], this.x = "x", this.y = "y", this.value = "value", this.showSummary = !1, this.table = !1, this.bare = !1;
	}
	static styles = [
		C,
		...b,
		m,
		r`
    .plot { overflow-x: auto; }
    .cell { transition: fill var(--bk-duration-fast); outline: none; }
    .cell.hot { stroke: var(--bk-chart-axis); stroke-width: 1; }
    @media (prefers-reduced-motion: reduce) { .cell { transition: none; } }
  `
	];
	label(e) {
		return e == null ? "" : String(e);
	}
	fmt(e) {
		return p(this.i18n.locale, e, this.valueFormat);
	}
	willUpdate(e) {
		if (e.has("data") || e.has("x") || e.has("y") || e.has("value") || e.has("min") || e.has("max")) {
			let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set();
			this.grid = /* @__PURE__ */ new Map();
			let n = 1e400, r = -1e400;
			for (let i of this.data ?? []) {
				let a = this.label(i[this.x]), y = this.label(i[this.y]);
				e.add(a), t.add(y);
				let x = s(i[this.value]);
				x !== null && (this.grid.set(`${a}\0${y}`, x), n = Math.min(n, x), r = Math.max(r, x));
			}
			this.cols = [...e], this.rowsKeys = [...t], this.lo = this.min ?? (Number.isFinite(n) ? n : 0), this.hi = this.max ?? (Number.isFinite(r) ? r : 0), this.active = {
				xi: Math.min(this.active.xi, Math.max(0, e.size - 1)),
				yi: Math.min(this.active.yi, Math.max(0, t.size - 1))
			};
		}
	}
	valueAt(e, t) {
		return this.grid.get(`${this.cols[e]}\0${this.rowsKeys[t]}`) ?? null;
	}
	cellLabel(e, t) {
		let n = this.valueAt(e, t);
		return f(this.i18n.locale, "chartMark", {
			category: this.cols[e],
			series: this.rowsKeys[t],
			value: n === null ? f(this.i18n.locale, "chartNoData") : this.fmt(n)
		});
	}
	layout() {
		let e = this.chart.width, t = this.chart.specs, n = t.labelSize, r = t.font, i = this.cols.length, a = this.rowsKeys.length, y = Math.min(e * .3, Math.max(0, ...this.rowsKeys.map((e) => o(e, n, r)))) + 8, x = Math.ceil(y), c = Math.max(1, (e - x) / i), l = Math.min(40, Math.max(t.hitMin, c)), C = a * l;
		return {
			W: e,
			H: C + n + 10,
			x0: x,
			x1: e,
			y1: C,
			cw: c,
			ch: l,
			nx: i,
			ny: a,
			fs: n,
			font: r,
			gap: t.gap
		};
	}
	showTip(e, t, n) {
		let r = this.valueAt(e, t), i = this.renderRoot.querySelector(".plot");
		this.chart.showTooltip({
			title: `${this.cols[e]} · ${this.rowsKeys[t]}`,
			rows: [{
				label: this.valueLabel || f(this.i18n.locale, "chartValue"),
				value: r === null ? f(this.i18n.locale, "chartNoData") : this.fmt(r),
				color: r === null ? void 0 : `var(--bk-chart-seq-${g(r, this.lo, this.hi) + 1})`,
				marker: "rect"
			}],
			x: n.x0 + (e + .5) * n.cw - (i?.scrollLeft ?? 0),
			y: t * n.ch
		});
	}
	enter(e, t) {
		this.hot = {
			xi: e,
			yi: t
		}, this.layoutCache && this.showTip(e, t, this.layoutCache);
	}
	hot = null;
	layoutCache = null;
	onFocus(e, t, n) {
		this.active = {
			xi: t,
			yi: n
		}, this.ring = e.target.matches(":focus-visible"), this.enter(t, n);
	}
	onBlur() {
		this.ring = !1, this.hot = null, this.chart.hideTooltip();
	}
	onLeave() {
		this.renderRoot.querySelector(".cell:focus") || (this.hot = null, this.chart.hideTooltip());
	}
	async onKey(e) {
		let t = this.cols.length, n = this.rowsKeys.length;
		if (!t || !n) return;
		let { xi: r, yi: i } = this.active;
		switch (e.key) {
			case "ArrowRight":
				r = Math.max(0, Math.min(t - 1, r + 1));
				break;
			case "ArrowLeft":
				r = Math.max(0, Math.min(t - 1, r - 1));
				break;
			case "ArrowDown":
				i = Math.min(n - 1, i + 1);
				break;
			case "ArrowUp":
				i = Math.max(0, i - 1);
				break;
			case "Home":
				r = 0, e.ctrlKey && (i = 0);
				break;
			case "End":
				r = t - 1, e.ctrlKey && (i = n - 1);
				break;
			case "Escape":
				this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), this.active = {
			xi: r,
			yi: i
		}, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.cell[data-xi="${r}"][data-yi="${i}"]`)?.focus();
	}
	tableModel() {
		let e = this.i18n.locale;
		return {
			caption: this.heading || f(e, "chartData"),
			columns: [this.yLabel || f(e, "chartCategory"), ...this.cols],
			rows: this.rowsKeys.map((e, t) => [e, ...this.cols.map((e, n) => this.fmt(this.valueAt(n, t)))])
		};
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.i18n.locale, t = null, n = null, r = 0;
		for (let e = 0; e < this.rowsKeys.length; e++) for (let i = 0; i < this.cols.length; i++) {
			let a = this.valueAt(i, e);
			a !== null && (r++, (!t || a < t.v) && (t = {
				v: a,
				xi: i,
				yi: e
			}), !n || a > n.v) && (n = {
				v: a,
				xi: i,
				yi: e
			});
		}
		if (!t || !n) return "";
		let i = (e) => `${this.cols[e.xi]}, ${this.rowsKeys[e.yi]}`;
		return f(e, "chartSummaryCells", {
			label: this.heading || f(e, "chartData"),
			count: r,
			max: this.fmt(n.v),
			maxAt: i(n),
			min: this.fmt(t.v),
			minAt: i(t)
		});
	}
	renderPlot() {
		if (!this.chart.width) return e`<div class="plot" part="plot"></div>`;
		let r = this.i18n.locale;
		if (!this.cols.length || !this.rowsKeys.length) return this.layoutCache = null, u(r, this.chart.width, this.chart.height || 120);
		let i = this.chart.keep("layout", () => this.layout());
		this.layoutCache = i;
		let { fs: a, font: y, gap: c } = i, l = this.rowsKeys.map((e, t) => n`<text x=${i.x0 - 8} y=${(t + .5) * i.ch} dy="0.32em" text-anchor="end">${v(e, i.x0 - 8, a, y)}</text>`), C = Math.max(...this.cols.map((e) => o(e, a, y))), _ = Math.max(1, Math.ceil((C + 6) / i.cw)), p = this.cols.map((e, t) => t % _ ? null : n`<text x=${i.x0 + (t + .5) * i.cw} y=${i.y1 + a + 4} text-anchor="middle">${v(e, i.cw * _ - 4, a, y)}</text>`), m = Math.min(4, i.cw / 4), h = [];
		for (let e = 0; e < i.ny; e++) for (let r = 0; r < i.nx; r++) {
			let a = this.valueAt(r, e), y = r === this.active.xi && e === this.active.yi, x = this.hot?.xi === r && this.hot?.yi === e;
			h.push(n`<rect class="cell ${a === null ? "empty" : ""} ${x ? "hot" : ""}" data-level=${a === null ? t : g(a, this.lo, this.hi)} data-xi=${r} data-yi=${e}
        role="img" aria-label=${this.cellLabel(r, e)} tabindex=${y ? 0 : -1}
        x=${i.x0 + r * i.cw + c / 2} y=${e * i.ch + c / 2} width=${Math.max(1, i.cw - c)} height=${Math.max(1, i.ch - c)} rx=${m}
        @pointerenter=${() => this.enter(r, e)} @focus=${(t) => this.onFocus(t, r, e)} @blur=${this.onBlur}></rect>`);
		}
		let d = this.ring ? n`<rect class="ring" x=${i.x0 + this.active.xi * i.cw - 1} y=${this.active.yi * i.ch - 1} width=${i.cw + 2} height=${i.ch + 2} rx=${m + 2}></rect>` : t;
		return e`<div class="plot" part="plot" style=${x({ height: `${i.H}px` })}>
      <svg width=${i.W} height=${i.H} role="group" aria-label=${this.heading || f(r, "chartData")} @keydown=${this.onKey} @pointerleave=${this.onLeave}>
        <g aria-hidden="true">${l}${p}</g>
        <g>${h}</g>
        ${d}
      </svg>
    </div>`;
	}
	render() {
		let e = this.i18n.locale, n = this.cols.length > 0 && this.rowsKeys.length > 0 ? h(e, this.fmt(this.lo), this.fmt(this.hi)) : t;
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
			legend: n,
			plot: this.renderPlot(),
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary
		});
	}
};
a("bk-chart-heatmap", w);
export { w as BkChartHeatmap };
