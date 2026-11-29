import { f as e, o as t, p as n, s as r, t as i, u as a } from "./chunks/define-DLAUWXzs.js";
import { t as o } from "./chunks/style-map-B46sQ5Yf.js";
import { t as s } from "./chunks/i18n-BacjvcFA.js";
import { t as c } from "./chunks/styles-BOJehZUz.js";
import { i as l, t as u } from "./chunks/i18n-C9eXhcG-.js";
import { a as d, t as f } from "./chunks/format-C0w17pfR.js";
import { a as p, n as m } from "./chunks/scale-DXEyo606.js";
import { c as h, d as g, f as _, l as v, o as y, p as b, r as x, s as S, t as C } from "./chunks/frame-D4jGcQAj.js";
import "./bk-chart-legend.js";
// dist/components/bk-chart-scatter.js
l();
var w = class extends t {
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
		n`
    .plot { height: var(--bk-chart-height); }
    .mark { fill-opacity: 0.75; stroke: var(--bk-chart-surface); stroke-width: var(--bk-chart-ring); outline: none; }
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
		let n = e.currentTarget.getBoundingClientRect(), r = e.clientX - n.left, i = e.clientY - n.top, a = -1, o = Infinity;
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
		let r = t.placed[this.active], i = this.active, a = getComputedStyle(this).direction === "rtl", o = (e, n) => {
			let a = -1, o = Infinity;
			t.placed.forEach((t, i) => {
				let s = (t.px - r.px) * e, c = (t.py - r.py) * n, l = e ? s : c, u = Math.abs(e ? t.py - r.py : t.px - r.px);
				if (i === this.active || l <= .5) return;
				let d = l + 2 * u;
				d < o && (o = d, a = i);
			}), a >= 0 && (i = a);
		};
		switch (e.key) {
			case "ArrowRight":
				o(a ? -1 : 1, 0);
				break;
			case "ArrowLeft":
				o(a ? 1 : -1, 0);
				break;
			case "ArrowUp":
				o(0, -1);
				break;
			case "ArrowDown":
				o(0, 1);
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
		if (!this.chart.width || !this.chart.height) return a`<div class="plot" part="plot"></div>`;
		let t = this.i18n.locale;
		if (!this.points.length) return this.layoutCache = null, h(t, this.chart.width, this.chart.height);
		let n = this.layout();
		this.layoutCache = n;
		let { fs: i } = n, s = [...n.yTicks.ticks.map((t) => e`<line class="grid" x1=${n.x0} x2=${n.x1} y1=${Math.round(n.Y(t)) + .5} y2=${Math.round(n.Y(t)) + .5}></line>
        <text class="tick" x=${n.x0 - 8} y=${n.Y(t)} dy="0.32em" text-anchor="end">${n.fmtY(t)}</text>`), ...n.xTicks.ticks.map((t) => e`<line class="grid" x1=${Math.round(n.X(t)) + .5} x2=${Math.round(n.X(t)) + .5} y1=${n.y0} y2=${n.y1}></line>
        <text class="tick" x=${n.X(t)} y=${n.y1 + i + 4 + this.chart.specs.clear} text-anchor="middle">${n.fmtX(t)}</text>`)], c = [this.xLabel ? e`<text class="axis-title" x=${(n.x0 + n.x1) / 2} y=${n.H - 2} text-anchor="middle">${this.xLabel}</text>` : r, this.yLabel ? e`<text class="axis-title" x=${n.x0} y=${i} text-anchor="start">${this.yLabel}</text>` : r], l = n.placed.map((e, t) => t).sort((e, t) => n.placed[t].r - n.placed[e].r).map((t) => {
			let r = n.placed[t];
			return e`<circle class="mark ${this.hot === t ? "hot" : ""}" data-i=${t} data-slot=${_({}, r.p.j)} style=${o({ "--_c": this.colorOf(r.p) })}
        role="img" aria-label=${this.labelOf(r.p)} tabindex=${t === this.active ? 0 : -1} cx=${r.px} cy=${r.py} r=${r.r}
        @focus=${(e) => this.onFocus(e, t)} @blur=${this.onBlur}></circle>`;
		}), d = n.placed[this.active], f = this.ring && d ? e`<circle class="ring" cx=${d.px} cy=${d.py} r=${d.r + 3}></circle>` : r;
		return a`<div class="plot" part="plot">
      <svg width=${n.W} height=${n.H} role="group" aria-label=${this.heading || u(t, "chartData")} @keydown=${this.onKey} @pointermove=${this.onMove} @pointerleave=${() => {
			this.renderRoot.querySelector(".mark:focus") || this.leave();
		}}>
        ${this.groups.length > 1 ? b() : r}
        <g aria-hidden="true">${s}${c}</g>
        <g>${l}</g>
        ${f}
      </svg>
    </div>`;
	}
	render() {
		let e = this.i18n.locale, t = this.groups.length >= 2 ? a`<bk-chart-legend marker="dot" .items=${this.groups.map((e, t) => ({
			label: e,
			color: g({}, t, this.groups.length)
		}))}></bk-chart-legend>` : r;
		return v({
			locale: e,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.leave();
			},
			legend: t,
			plot: this.renderPlot(),
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.summaryText(),
			showSummary: this.showSummary
		});
	}
};
i("bk-chart-scatter", w);
export { w as BkChartScatter };
