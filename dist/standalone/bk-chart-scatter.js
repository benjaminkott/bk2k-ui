import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/parts-Dij-JSZL.js";
import "./chunks/guard-Ft5dnAg_.js";
import { K as e, Y as t, _ as n, c as r, ct as i, it as a, ot as b, t as C, tt as c } from "./chunks/base-s3v2ML2a.js";
import { a as l, t as _ } from "./chunks/common-_JV9Pund.js";
import { T } from "./chunks/look-DOEVNJBy.js";
import { t as f } from "./chunks/i18n-yWptGl5P.js";
import { i as x, t as y } from "./chunks/format-C8ofRLEE.js";
import { a as v, n as g } from "./chunks/scale-OaxuIBya.js";
import { d, h, m, o, p, r as S, s, t as w, u } from "./chunks/frame-DydNTUPa.js";
import "./bk-chart-legend.js";
// dist/components/bk-chart-scatter.js
r("en", "components/bk-chart-scatter", {
	chartCategory: "Category",
	chartData: "Chart data",
	chartGroup: "Group",
	chartPoint: "{group}{x}, {y}",
	chartSize: "Size",
	chartSummaryPoints: {
		one: "{label}: one point.",
		other: "{label}: {count} points. {xLabel} from {xMin} to {xMax}, {yLabel} from {yMin} to {yMax}.",
		by: "count"
	},
	table: "Table"
}), T();
var E = class extends t {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: l
		},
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
	i18n = new C(this);
	chart = new w(this);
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
		n,
		...S,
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
			let r = s(e[this.x]), i = s(e[this.y]);
			if (r === null || i === null) return;
			let a = this.group && e[this.group] !== void 0 && e[this.group] !== null ? String(e[this.group]) : "";
			a && !t.includes(a) && t.push(a), this.points.push({
				i: n,
				x: r,
				y: i,
				size: this.size ? s(e[this.size]) : null,
				group: a,
				name: this.name && e[this.name] !== void 0 ? String(e[this.name]) : "",
				j: a ? t.indexOf(a) : 0
			});
		}), this.groups = t, this.active = Math.min(this.active, Math.max(0, this.points.length - 1)), this.hot = -1;
	}
	fx(e) {
		return x(this.i18n.locale, e, this.xFormat);
	}
	fy(e) {
		return x(this.i18n.locale, e, this.yFormat);
	}
	colorOf(e) {
		return p({}, e.j, this.groups.length || 1);
	}
	layout() {
		let e = this.chart.width, t = this.chart.height, n = this.chart.specs, r = n.labelSize, i = n.font, a = this.i18n.locale, b = this.points, C = b.map((e) => e.x), c = b.map((e) => e.y), l = this.yLabel ? r + 8 : r / 2 + 2, _ = t - (r + 10 + n.clear) - (this.xLabel ? r + 6 : 0), T = v(Math.min(...c), Math.max(...c), Math.max(2, Math.round((_ - l) / 48)), !1), f = y(a, T.ticks, this.yFormat), x = Math.ceil(Math.max(...T.ticks.map((e) => o(f(e), r, i))) + 8), d = e - 12, h = v(Math.min(...C), Math.max(...C), Math.max(2, Math.floor((d - x) / 90)), !1), m = y(a, h.ticks, this.xFormat), p = g([h.min, h.max], [x, d]), S = g([T.min, T.max], [_, l]), s = b.map((e) => e.size).filter((e) => e !== null), w = Math.min(...s), u = Math.max(...s), E = n.marker / 2 + 1, D = Math.max(E, n.bubbleMax / 2);
		return {
			W: e,
			H: t,
			X: p,
			Y: S,
			x0: x,
			x1: d,
			y0: l,
			y1: _,
			xTicks: h,
			yTicks: T,
			fmtX: m,
			fmtY: f,
			placed: b.map((e) => ({
				p: e,
				px: p(e.x),
				py: S(e.y),
				r: e.size === null ? E : u > w ? E + (D - E) * Math.sqrt(Math.max(0, e.size - w) / (u - w)) : (E + D) / 2
			})),
			fs: r,
			font: i
		};
	}
	labelOf(e) {
		let t = this.i18n.locale, n = this.xLabel ? `${this.xLabel} ${this.fx(e.x)}` : this.fx(e.x), r = this.yLabel ? `${this.yLabel} ${this.fy(e.y)}` : this.fy(e.y), i = e.name || e.group, a = f(t, "chartPoint", {
			group: i ? `${i}: ` : "",
			x: n,
			y: r
		});
		return e.size !== null && (a += `, ${this.sizeLabel || f(t, "chartSize")} ${x(t, e.size)}`), a;
	}
	show(e) {
		let t = this.layoutCache, n = t?.placed[e];
		if (!t || !n) return;
		let r = this.i18n.locale, i = n.p, a = this.colorOf(i), b = [{
			label: this.xLabel || "x",
			value: this.fx(i.x),
			color: a,
			marker: "rect"
		}, {
			label: this.yLabel || "y",
			value: this.fy(i.y)
		}];
		i.size !== null && b.push({
			label: this.sizeLabel || f(r, "chartSize"),
			value: x(r, i.size)
		}), this.hot = e, this.chart.showTooltip({
			title: i.name || i.group,
			rows: b,
			x: n.px,
			y: n.py - n.r
		});
	}
	onMove(e) {
		let t = this.layoutCache;
		if (!t) return;
		let n = e.currentTarget.getBoundingClientRect(), r = e.clientX - n.left, i = e.clientY - n.top, a = -1, b = 1e400;
		t.placed.forEach((e, t) => {
			let n = Math.hypot(e.px - r, e.py - i) - e.r;
			n < b && (b = n, a = t);
		}), a < 0 || b > 12 ? this.hot >= 0 && !this.renderRoot.querySelector(".mark:focus") && this.leave() : a !== this.hot && this.show(a);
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
			let a = -1, b = 1e400;
			t.placed.forEach((t, i) => {
				let C = (t.px - r.px) * e, c = (t.py - r.py) * n, l = e ? C : c, _ = Math.abs(e ? t.py - r.py : t.px - r.px);
				if (i === this.active || l <= .5) return;
				let T = l + 2 * _;
				T < b && (b = T, a = i);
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
			this.name || f(e, "chartCategory"),
			this.xLabel || "x",
			this.yLabel || "y"
		];
		this.size && t.push(this.sizeLabel || f(e, "chartSize")), this.group && t.push(f(e, "chartGroup"));
		let n = this.points.map((t) => {
			let n = [
				t.name || String(t.i + 1),
				this.fx(t.x),
				this.fy(t.y)
			];
			return this.size && n.push(t.size === null ? "–" : x(e, t.size)), this.group && n.push(t.group), n;
		});
		return {
			caption: this.heading || f(e, "chartData"),
			columns: t,
			rows: n
		};
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.points;
		if (!e.length) return "";
		let t = e.map((e) => e.x), n = e.map((e) => e.y);
		return f(this.i18n.locale, "chartSummaryPoints", {
			label: this.heading || f(this.i18n.locale, "chartData"),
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
		let e = this.i18n.locale;
		if (!this.points.length) return this.layoutCache = null, u(e, this.chart.width, this.chart.height);
		let t = this.chart.keep("layout", () => this.layout());
		this.layoutCache = t;
		let { fs: n } = t, r = [...t.yTicks.ticks.map((e) => b`<line class="grid" x1=${t.x0} x2=${t.x1} y1=${Math.round(t.Y(e)) + .5} y2=${Math.round(t.Y(e)) + .5}></line>
        <text class="tick" x=${t.x0 - 8} y=${t.Y(e)} dy="0.32em" text-anchor="end">${t.fmtY(e)}</text>`), ...t.xTicks.ticks.map((e) => b`<line class="grid" x1=${Math.round(t.X(e)) + .5} x2=${Math.round(t.X(e)) + .5} y1=${t.y0} y2=${t.y1}></line>
        <text class="tick" x=${t.X(e)} y=${t.y1 + n + 4 + this.chart.specs.clear} text-anchor="middle">${t.fmtX(e)}</text>`)], i = [this.xLabel ? b`<text class="axis-title" x=${(t.x0 + t.x1) / 2} y=${t.H - 2} text-anchor="middle">${this.xLabel}</text>` : c, this.yLabel ? b`<text class="axis-title" x=${t.x0} y=${n} text-anchor="start">${this.yLabel}</text>` : c], C = t.placed.map((e, t) => t).sort((e, n) => t.placed[n].r - t.placed[e].r).map((e) => {
			let n = t.placed[e];
			return b`<circle class="mark ${this.hot === e ? "hot" : ""}" data-i=${e} data-slot=${m({}, n.p.j)} style=${_({ "--_bk-chart-c": this.colorOf(n.p) })}
        role="img" aria-label=${this.labelOf(n.p)} tabindex=${e === this.active ? 0 : -1} cx=${n.px} cy=${n.py} r=${n.r}
        @focus=${(t) => this.onFocus(t, e)} @blur=${this.onBlur}></circle>`;
		}), l = t.placed[this.active], T = this.ring && l ? b`<circle class="ring" cx=${l.px} cy=${l.py} r=${l.r + 3}></circle>` : c;
		return a`<div class="plot" part="plot">
      <svg width=${t.W} height=${t.H} role="group" aria-label=${this.heading || f(e, "chartData")} @keydown=${this.onKey} @pointermove=${this.onMove} @pointerleave=${() => {
			this.renderRoot.querySelector(".mark:focus") || this.leave();
		}}>
        ${this.groups.length > 1 ? h() : c}
        <g aria-hidden="true">${r}${i}</g>
        <g>${C}</g>
        ${T}
      </svg>
    </div>`;
	}
	render() {
		let e = this.i18n.locale, t = this.groups.length >= 2 ? a`<bk-chart-legend marker="dot" .items=${this.groups.map((e, t) => ({
			label: e,
			color: p({}, t, this.groups.length)
		}))}></bk-chart-legend>` : c;
		return d({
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
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary
		});
	}
};
e("bk-chart-scatter", E);
export { E as BkChartScatter };
