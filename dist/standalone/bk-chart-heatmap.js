import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/guard-a55MLq9A.js";
import { X as e, _ as t, at as n, c as r, lt as i, nt as l, q as y, st as x, t as c } from "./chunks/base-BHYrK8c5.js";
import { a, t as C } from "./chunks/common-DByvcmBg.js";
import { T as _ } from "./chunks/look-DOEVNJBy.js";
import { t as f } from "./chunks/i18n-BTuH5lqA.js";
import { i as p } from "./chunks/format-BmB3gwTs.js";
import { n as m, r as h, t as g } from "./chunks/ramp-BLb9SdKu.js";
import { d, i as v, o, r as b, s, t as S, u } from "./chunks/frame-9hK1Azf2.js";
// dist/components/bk-chart-heatmap.js
r("en", "components/bk-chart-heatmap", {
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
var w = class extends e {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: a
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
	i18n = new c(this);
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
		t,
		...b,
		m,
		i`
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
				let l = this.label(i[this.x]), y = this.label(i[this.y]);
				e.add(l), t.add(y);
				let x = s(i[this.value]);
				x !== null && (this.grid.set(`${l}\0${y}`, x), n = Math.min(n, x), r = Math.max(r, x));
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
		let e = this.chart.width, t = this.chart.specs, n = t.labelSize, r = t.font, i = this.cols.length, l = this.rowsKeys.length, y = Math.min(e * .3, Math.max(0, ...this.rowsKeys.map((e) => o(e, n, r)))) + 8, x = Math.ceil(y), c = Math.max(1, (e - x) / i), a = Math.min(40, Math.max(t.hitMin, c)), C = l * a;
		return {
			W: e,
			H: C + n + 10,
			x0: x,
			x1: e,
			y1: C,
			cw: c,
			ch: a,
			nx: i,
			ny: l,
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
			let l = this.valueAt(i, e);
			l !== null && (r++, (!t || l < t.v) && (t = {
				v: l,
				xi: i,
				yi: e
			}), !n || l > n.v) && (n = {
				v: l,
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
		if (!this.chart.width) return n`<div class="plot" part="plot"></div>`;
		let e = this.i18n.locale;
		if (!this.cols.length || !this.rowsKeys.length) return this.layoutCache = null, u(e, this.chart.width, this.chart.height || 120);
		let t = this.chart.keep("layout", () => this.layout());
		this.layoutCache = t;
		let { fs: r, font: i, gap: y } = t, c = this.rowsKeys.map((e, n) => x`<text x=${t.x0 - 8} y=${(n + .5) * t.ch} dy="0.32em" text-anchor="end">${v(e, t.x0 - 8, r, i)}</text>`), a = Math.max(...this.cols.map((e) => o(e, r, i))), _ = Math.max(1, Math.ceil((a + 6) / t.cw)), p = this.cols.map((e, n) => n % _ ? null : x`<text x=${t.x0 + (n + .5) * t.cw} y=${t.y1 + r + 4} text-anchor="middle">${v(e, t.cw * _ - 4, r, i)}</text>`), m = Math.min(4, t.cw / 4), h = [];
		for (let e = 0; e < t.ny; e++) for (let n = 0; n < t.nx; n++) {
			let r = this.valueAt(n, e), i = n === this.active.xi && e === this.active.yi, c = this.hot?.xi === n && this.hot?.yi === e;
			h.push(x`<rect class="cell ${r === null ? "empty" : ""} ${c ? "hot" : ""}" data-level=${r === null ? l : g(r, this.lo, this.hi)} data-xi=${n} data-yi=${e}
        role="img" aria-label=${this.cellLabel(n, e)} tabindex=${i ? 0 : -1}
        x=${t.x0 + n * t.cw + y / 2} y=${e * t.ch + y / 2} width=${Math.max(1, t.cw - y)} height=${Math.max(1, t.ch - y)} rx=${m}
        @pointerenter=${() => this.enter(n, e)} @focus=${(t) => this.onFocus(t, n, e)} @blur=${this.onBlur}></rect>`);
		}
		let d = this.ring ? x`<rect class="ring" x=${t.x0 + this.active.xi * t.cw - 1} y=${this.active.yi * t.ch - 1} width=${t.cw + 2} height=${t.ch + 2} rx=${m + 2}></rect>` : l;
		return n`<div class="plot" part="plot" style=${C({ height: `${t.H}px` })}>
      <svg width=${t.W} height=${t.H} role="group" aria-label=${this.heading || f(e, "chartData")} @keydown=${this.onKey} @pointerleave=${this.onLeave}>
        <g aria-hidden="true">${c}${p}</g>
        <g>${h}</g>
        ${d}
      </svg>
    </div>`;
	}
	render() {
		let e = this.i18n.locale, t = this.cols.length > 0 && this.rowsKeys.length > 0 ? h(e, this.fmt(this.lo), this.fmt(this.hi)) : l;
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
			legend: t,
			plot: this.renderPlot(),
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary
		});
	}
};
y("bk-chart-heatmap", w);
export { w as BkChartHeatmap };
