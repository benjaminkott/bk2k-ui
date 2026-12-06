import { a as e, n as t, s as n, t as r, u as i } from "./chunks/lit-D8x-qXgH.js";
import { t as a } from "./chunks/style-map-BMvn17E7.js";
import { t as o } from "./chunks/define-BITyXiYW.js";
import { t as s } from "./chunks/i18n-DFfGgd3d.js";
import { t as c } from "./chunks/styles-CHI64FGH.js";
import { r as l } from "./chunks/chart-tokens-quExkZY5.js";
import { t as u } from "./chunks/i18n-DQAcbHkY.js";
import { a as d, t as f } from "./chunks/format-DEwvmPPd.js";
import { a as p, n as m } from "./chunks/scale-BcW5wHaU.js";
import { c as h, d as g, f as _, l as v, o as y, p as b, r as x, s as S, t as C } from "./chunks/frame-DUul2Q8a.js";
import "./bk-chart-legend.js";
import "./chunks/grid-BV0_DQ5v.js";
// dist/components/bk-chart-scatter.js
l();
var w = class extends r {
	static properties = {
		data: { attribute: !1 },
		x: {},
		y: {},
		size: {},
		group: {},
		name: {},
		xLabel: { attribute: "x-label" },
		yLabel: { attribute: "y-label" },
		sizeLabel: { attribute: "size-label" },
		xFormat: {
			attribute: "x-format",
			type: Object
		},
		yFormat: {
			attribute: "y-format",
			type: Object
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
		}
	};
	i18n = new s(this);
	chart = new C(this);
	points = [];
	groups = [];
	active = 0;
	hot = -1;
	ring = !1;
	layoutCache = null;
	constructor() {
		super(), this.data = [], this.x = "x", this.y = "y", this.showSummary = !1, this.table = !1, this.bare = !1;
	}
	static styles = [
		c,
		...x,
		i`
    .plot { height: var(--bk-chart-height); }
    .mark { fill-opacity: 0.75; stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: var(--bk-chart-ring); outline: none; }
    .axis-title { fill: var(--bk-chart-label); }
    @media (forced-colors: active) { .mark { stroke: Canvas; } }
  `
	];
	willUpdate(e) {
		if (![
			"data",
			"x",
			"y",
			"size",
			"group",
			"name"
		].some((t) => e.has(t))) return;
		let t = [];
		this.points = [], (this.data ?? []).forEach((e, n) => {
			let r = S(e[this.x]), i = S(e[this.y]);
			if (r === null || i === null) return;
			let a = this.group && e[this.group] !== void 0 && e[this.group] !== null ? String(e[this.group]) : "";
			a && !t.includes(a) && t.push(a), this.points.push({
				i: n,
				x: r,
				y: i,
				size: this.size ? S(e[this.size]) : null,
				group: a,
				name: this.name && e[this.name] !== void 0 ? String(e[this.name]) : "",
				j: a ? t.indexOf(a) : 0
			});
		}), this.groups = t, this.active = Math.min(this.active, Math.max(0, this.points.length - 1)), this.hot = -1;
	}
	fx(e) {
		return d(this.i18n.locale, e, this.xFormat);
	}
	fy(e) {
		return d(this.i18n.locale, e, this.yFormat);
	}
	colorOf(e) {
		return g({}, e.j, this.groups.length || 1);
	}
	layout() {
		let e = this.chart.width, t = this.chart.height, n = this.chart.specs, r = n.labelSize, i = n.font, a = this.i18n.locale, o = this.points, s = o.map((e) => e.x), c = o.map((e) => e.y), l = this.yLabel ? r + 8 : r / 2 + 2, u = t - (r + 10 + n.clear) - (this.xLabel ? r + 6 : 0), d = p(Math.min(...c), Math.max(...c), Math.max(2, Math.round((u - l) / 48)), !1), h = f(a, d.ticks, this.yFormat), g = Math.ceil(Math.max(...d.ticks.map((e) => y(h(e), r, i))) + 8), _ = e - 12, v = p(Math.min(...s), Math.max(...s), Math.max(2, Math.floor((_ - g) / 90)), !1), b = f(a, v.ticks, this.xFormat), x = m([v.min, v.max], [g, _]), S = m([d.min, d.max], [u, l]), C = o.map((e) => e.size).filter((e) => e !== null), w = Math.min(...C), T = Math.max(...C), E = n.marker / 2 + 1, D = Math.max(E, n.bubbleMax / 2), O = (e) => e.size === null ? E : T > w ? E + (D - E) * Math.sqrt(Math.max(0, e.size - w) / (T - w)) : (E + D) / 2;
		return {
			W: e,
			H: t,
			X: x,
			Y: S,
			x0: g,
			x1: _,
			y0: l,
			y1: u,
			xTicks: v,
			yTicks: d,
			fmtX: b,
			fmtY: h,
			placed: o.map((e) => ({
				p: e,
				px: x(e.x),
				py: S(e.y),
				r: O(e)
			})),
			fs: r,
			font: i
		};
	}
	labelOf(e) {
		let t = this.i18n.locale, n = this.xLabel ? `${this.xLabel} ${this.fx(e.x)}` : this.fx(e.x), r = this.yLabel ? `${this.yLabel} ${this.fy(e.y)}` : this.fy(e.y), i = e.name || e.group, a = u(t, "chartPoint", {
			group: i ? `${i}: ` : "",
			x: n,
			y: r
		});
		return e.size !== null && (a += `, ${this.sizeLabel || u(t, "chartSize")} ${d(t, e.size)}`), a;
	}
	show(e) {
		let t = this.layoutCache, n = t?.placed[e];
		if (!t || !n) return;
		let r = this.i18n.locale, i = n.p, a = this.colorOf(i), o = [{
			label: this.xLabel || "x",
			value: this.fx(i.x),
			color: a,
			marker: "rect"
		}, {
			label: this.yLabel || "y",
			value: this.fy(i.y)
		}];
		i.size !== null && o.push({
			label: this.sizeLabel || u(r, "chartSize"),
			value: d(r, i.size)
		}), this.hot = e, this.chart.showTooltip({
			title: i.name || i.group,
			rows: o,
			x: n.px,
			y: n.py - n.r
		});
	}
	onMove(e) {
		let t = this.layoutCache;
		if (!t) return;
		let n = e.currentTarget.getBoundingClientRect(), r = e.clientX - n.left, i = e.clientY - n.top, a = -1, o = 1e400;
		t.placed.forEach((e, t) => {
			let n = Math.hypot(e.px - r, e.py - i) - e.r;
			n < o && (o = n, a = t);
		}), a < 0 || o > 12 ? this.hot >= 0 && !this.renderRoot.querySelector(".mark:focus") && this.leave() : a !== this.hot && this.show(a);
	}
	leave() {
		this.hot = -1, this.chart.hideTooltip();
	}
	onFocus(e, t) {
		this.active = t, this.ring = e.target.matches(":focus-visible"), this.show(t);
	}
	onBlur() {
		this.ring = !1, this.leave();
	}
	async onKey(e) {
		let t = this.layoutCache, n = this.points.length;
		if (!t || !n) return;
		let r = t.placed[this.active], i = this.active, a = (e, n) => {
			let a = -1, o = 1e400;
			t.placed.forEach((t, i) => {
				let s = (t.px - r.px) * e, c = (t.py - r.py) * n, l = e ? s : c, u = Math.abs(e ? t.py - r.py : t.px - r.px);
				if (i === this.active || l <= .5) return;
				let d = l + 2 * u;
				d < o && (o = d, a = i);
			}), a >= 0 && (i = a);
		};
		switch (e.key) {
			case "ArrowRight":
				a(1, 0);
				break;
			case "ArrowLeft":
				a(-1, 0);
				break;
			case "ArrowUp":
				a(0, -1);
				break;
			case "ArrowDown":
				a(0, 1);
				break;
			case "Home":
			case "End": {
				let r = t.placed.map((e, t) => t).sort((e, n) => t.placed[e].px - t.placed[n].px || t.placed[e].py - t.placed[n].py);
				i = e.key === "Home" ? r[0] : r[n - 1];
				break;
			}
			case "Escape":
				this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), this.active = i, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.mark[data-i="${i}"]`)?.focus();
	}
	tableModel() {
		let e = this.i18n.locale, t = [
			this.name || u(e, "chartCategory"),
			this.xLabel || "x",
			this.yLabel || "y"
		];
		this.size && t.push(this.sizeLabel || u(e, "chartSize")), this.group && t.push(u(e, "chartGroup"));
		let n = this.points.map((t) => {
			let n = [
				t.name || String(t.i + 1),
				this.fx(t.x),
				this.fy(t.y)
			];
			return this.size && n.push(t.size === null ? "–" : d(e, t.size)), this.group && n.push(t.group), n;
		});
		return {
			caption: this.heading || u(e, "chartData"),
			columns: t,
			rows: n
		};
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.points;
		if (!e.length) return "";
		let t = e.map((e) => e.x), n = e.map((e) => e.y);
		return u(this.i18n.locale, "chartSummaryPoints", {
			label: this.heading || u(this.i18n.locale, "chartData"),
			count: e.length,
			xLabel: this.xLabel || "x",
			xMin: this.fx(Math.min(...t)),
			xMax: this.fx(Math.max(...t)),
			yLabel: this.yLabel || "y",
			yMin: this.fy(Math.min(...n)),
			yMax: this.fy(Math.max(...n))
		});
	}
	renderPlot() {
		if (!this.chart.width || !this.chart.height) return e`<div class="plot" part="plot"></div>`;
		let r = this.i18n.locale;
		if (!this.points.length) return this.layoutCache = null, h(r, this.chart.width, this.chart.height);
		let i = this.layout();
		this.layoutCache = i;
		let { fs: o } = i, s = [...i.yTicks.ticks.map((e) => n`<line class="grid" x1=${i.x0} x2=${i.x1} y1=${Math.round(i.Y(e)) + .5} y2=${Math.round(i.Y(e)) + .5}></line>
        <text class="tick" x=${i.x0 - 8} y=${i.Y(e)} dy="0.32em" text-anchor="end">${i.fmtY(e)}</text>`), ...i.xTicks.ticks.map((e) => n`<line class="grid" x1=${Math.round(i.X(e)) + .5} x2=${Math.round(i.X(e)) + .5} y1=${i.y0} y2=${i.y1}></line>
        <text class="tick" x=${i.X(e)} y=${i.y1 + o + 4 + this.chart.specs.clear} text-anchor="middle">${i.fmtX(e)}</text>`)], c = [this.xLabel ? n`<text class="axis-title" x=${(i.x0 + i.x1) / 2} y=${i.H - 2} text-anchor="middle">${this.xLabel}</text>` : t, this.yLabel ? n`<text class="axis-title" x=${i.x0} y=${o} text-anchor="start">${this.yLabel}</text>` : t], l = i.placed.map((e, t) => t).sort((e, t) => i.placed[t].r - i.placed[e].r).map((e) => {
			let t = i.placed[e];
			return n`<circle class="mark ${this.hot === e ? "hot" : ""}" data-i=${e} data-slot=${_({}, t.p.j)} style=${a({ "--_bk-chart-c": this.colorOf(t.p) })}
        role="img" aria-label=${this.labelOf(t.p)} tabindex=${e === this.active ? 0 : -1} cx=${t.px} cy=${t.py} r=${t.r}
        @focus=${(t) => this.onFocus(t, e)} @blur=${this.onBlur}></circle>`;
		}), d = i.placed[this.active], f = this.ring && d ? n`<circle class="ring" cx=${d.px} cy=${d.py} r=${d.r + 3}></circle>` : t;
		return e`<div class="plot" part="plot">
      <svg width=${i.W} height=${i.H} role="group" aria-label=${this.heading || u(r, "chartData")} @keydown=${this.onKey} @pointermove=${this.onMove} @pointerleave=${() => {
			this.renderRoot.querySelector(".mark:focus") || this.leave();
		}}>
        ${this.groups.length > 1 ? b() : t}
        <g aria-hidden="true">${s}${c}</g>
        <g>${l}</g>
        ${f}
      </svg>
    </div>`;
	}
	render() {
		let n = this.i18n.locale, r = this.groups.length >= 2 ? e`<bk-chart-legend marker="dot" .items=${this.groups.map((e, t) => ({
			label: e,
			color: g({}, t, this.groups.length)
		}))}></bk-chart-legend>` : t;
		return v({
			locale: n,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.leave();
			},
			legend: r,
			plot: this.renderPlot(),
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.summaryText(),
			showSummary: this.showSummary
		});
	}
};
o("bk-chart-scatter", w);
export { w as BkChartScatter };
