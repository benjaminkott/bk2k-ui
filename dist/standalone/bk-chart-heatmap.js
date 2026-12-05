import { a as e, n as t, s as n, t as r, u as i } from "./chunks/lit-D8x-qXgH.js";
import { t as a } from "./chunks/style-map-BMvn17E7.js";
import { t as o } from "./chunks/define-CzVPD4Zi.js";
import { t as s } from "./chunks/i18n-CNsBRNPu.js";
import { t as c } from "./chunks/styles-DwSR-9a3.js";
import { r as l } from "./chunks/chart-tokens-D1Exf7BW.js";
import { t as u } from "./chunks/i18n-CrZgrRu9.js";
import { a as d } from "./chunks/format-DEwvmPPd.js";
import { n as f, r as p, t as m } from "./chunks/ramp-EclrETaQ.js";
import { c as h, i as g, l as _, o as v, r as y, s as b, t as x } from "./chunks/frame-BW1nKuoM.js";
// dist/components/bk-chart-heatmap.js
l();
var S = class extends r {
	static properties = {
		data: { attribute: !1 },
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
	i18n = new s(this);
	chart = new x(this);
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
		c,
		...y,
		f,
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
		return d(this.i18n.locale, e, this.valueFormat);
	}
	willUpdate(e) {
		if (e.has("data") || e.has("x") || e.has("y") || e.has("value") || e.has("min") || e.has("max")) {
			let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set();
			this.grid = /* @__PURE__ */ new Map();
			let n = 1e400, r = -1e400;
			for (let i of this.data ?? []) {
				let a = this.label(i[this.x]), o = this.label(i[this.y]);
				e.add(a), t.add(o);
				let s = b(i[this.value]);
				s !== null && (this.grid.set(`${a}\u0000${o}`, s), n = Math.min(n, s), r = Math.max(r, s));
			}
			this.cols = [...e], this.rowsKeys = [...t], this.lo = this.min ?? (Number.isFinite(n) ? n : 0), this.hi = this.max ?? (Number.isFinite(r) ? r : 0), this.active = {
				xi: Math.min(this.active.xi, Math.max(0, e.size - 1)),
				yi: Math.min(this.active.yi, Math.max(0, t.size - 1))
			};
		}
	}
	valueAt(e, t) {
		return this.grid.get(`${this.cols[e]}\u0000${this.rowsKeys[t]}`) ?? null;
	}
	cellLabel(e, t) {
		let n = this.valueAt(e, t);
		return u(this.i18n.locale, "chartMark", {
			category: this.cols[e],
			series: this.rowsKeys[t],
			value: n === null ? u(this.i18n.locale, "chartNoData") : this.fmt(n)
		});
	}
	layout() {
		let e = this.chart.width, t = this.chart.specs, n = t.labelSize, r = t.font, i = this.cols.length, a = this.rowsKeys.length, o = Math.min(e * .3, Math.max(0, ...this.rowsKeys.map((e) => v(e, n, r)))) + 8, s = Math.ceil(o), c = Math.max(1, (e - s) / i), l = Math.min(40, Math.max(t.hitMin, c)), u = a * l;
		return {
			W: e,
			H: u + n + 10,
			x0: s,
			x1: e,
			y1: u,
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
				label: this.valueLabel || u(this.i18n.locale, "chartValue"),
				value: r === null ? u(this.i18n.locale, "chartNoData") : this.fmt(r),
				color: r === null ? void 0 : `var(--bk-chart-seq-${m(r, this.lo, this.hi) + 1})`,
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
			caption: this.heading || u(e, "chartData"),
			columns: [this.yLabel || u(e, "chartCategory"), ...this.cols],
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
			}), (!n || a > n.v) && (n = {
				v: a,
				xi: i,
				yi: e
			}));
		}
		if (!t || !n) return "";
		let i = (e) => `${this.cols[e.xi]}, ${this.rowsKeys[e.yi]}`;
		return u(e, "chartSummaryCells", {
			label: this.heading || u(e, "chartData"),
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
		if (!this.cols.length || !this.rowsKeys.length) return this.layoutCache = null, h(r, this.chart.width, this.chart.height || 120);
		let i = this.layout();
		this.layoutCache = i;
		let { fs: o, font: s, gap: c } = i, l = this.rowsKeys.map((e, t) => n`<text x=${i.x0 - 8} y=${(t + .5) * i.ch} dy="0.32em" text-anchor="end">${g(e, i.x0 - 8, o, s)}</text>`), d = Math.max(...this.cols.map((e) => v(e, o, s))), f = Math.max(1, Math.ceil((d + 6) / i.cw)), p = this.cols.map((e, t) => t % f ? null : n`<text x=${i.x0 + (t + .5) * i.cw} y=${i.y1 + o + 4} text-anchor="middle">${g(e, i.cw * f - 4, o, s)}</text>`), _ = Math.min(4, i.cw / 4), y = [];
		for (let e = 0; e < i.ny; e++) for (let r = 0; r < i.nx; r++) {
			let a = this.valueAt(r, e), o = r === this.active.xi && e === this.active.yi, s = this.hot?.xi === r && this.hot?.yi === e;
			y.push(n`<rect class="cell ${a === null ? "empty" : ""} ${s ? "hot" : ""}" data-level=${a === null ? t : m(a, this.lo, this.hi)} data-xi=${r} data-yi=${e}
        role="img" aria-label=${this.cellLabel(r, e)} tabindex=${o ? 0 : -1}
        x=${i.x0 + r * i.cw + c / 2} y=${e * i.ch + c / 2} width=${Math.max(1, i.cw - c)} height=${Math.max(1, i.ch - c)} rx=${_}
        @pointerenter=${() => this.enter(r, e)} @focus=${(t) => this.onFocus(t, r, e)} @blur=${this.onBlur}></rect>`);
		}
		let b = this.ring ? n`<rect class="ring" x=${i.x0 + this.active.xi * i.cw - 1} y=${this.active.yi * i.ch - 1} width=${i.cw + 2} height=${i.ch + 2} rx=${_ + 2}></rect>` : t;
		return e`<div class="plot" part="plot" style=${a({ height: `${i.H}px` })}>
      <svg width=${i.W} height=${i.H} role="group" aria-label=${this.heading || u(r, "chartData")} @keydown=${this.onKey} @pointerleave=${this.onLeave}>
        <g aria-hidden="true">${l}${p}</g>
        <g>${y}</g>
        ${b}
      </svg>
    </div>`;
	}
	render() {
		let e = this.i18n.locale, n = this.cols.length > 0 && this.rowsKeys.length > 0 ? p(e, this.fmt(this.lo), this.fmt(this.hi)) : t;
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
			legend: n,
			plot: this.renderPlot(),
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.summaryText(),
			showSummary: this.showSummary
		});
	}
};
o("bk-chart-heatmap", S);
export { S as BkChartHeatmap };
