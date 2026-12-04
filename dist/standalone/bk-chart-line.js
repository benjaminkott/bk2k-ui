import { a as e, l as t, n, s as r, t as i } from "./chunks/lit-CWIsG8Ds.js";
import { t as a } from "./chunks/style-map-Fcud7uZw.js";
import { t as o } from "./chunks/define-WVebaTDP.js";
import { t as s } from "./chunks/i18n-CHlNIJFG.js";
import { t as c } from "./chunks/styles-QDmRJ8kG.js";
import { n as l } from "./chunks/events-DQ4e9cPN.js";
import { r as u } from "./chunks/chart-tokens-J44ZIERt.js";
import { t as d } from "./chunks/i18n-Csf_c5bL.js";
import { a as f, i as p, n as m, s as h, t as g } from "./chunks/format-DEwvmPPd.js";
import { a as _, n as v, o as y, r as b } from "./chunks/scale-DXEyo606.js";
import { t as x } from "./chunks/brush-Bn3lPdHN.js";
import { a as S, i as C, n as w, r as T, t as E } from "./chunks/marks-BRzE8x8B.js";
import { n as D, r as O } from "./chunks/summary-DCT3L4eq.js";
import { a as k, c as A, d as j, f as M, l as N, o as P, p as F, r as I, s as L, t as R } from "./chunks/frame-DqTJxzo5.js";
import "./bk-chart-legend.js";
import "./chunks/compare-DGPeqUw7.js";
// dist/components/bk-chart-line.js
u();
function z(e) {
	return e instanceof Date ? e.getTime() : typeof e == "number" ? e : typeof e == "string" ? Date.parse(e) : NaN;
}
var B = class extends i {
	static properties = {
		data: { attribute: !1 },
		series: { attribute: !1 },
		x: {},
		xType: { attribute: "x-type" },
		xLabel: { attribute: "x-label" },
		xFormat: {
			attribute: "x-format",
			type: Object
		},
		variant: { reflect: !0 },
		zero: {
			type: Boolean,
			reflect: !0
		},
		labels: {
			type: Boolean,
			reflect: !0
		},
		seriesLabels: {
			attribute: "series-labels",
			reflect: !0
		},
		compare: { attribute: !1 },
		compareLabel: { attribute: "compare-label" },
		selectable: {
			type: Boolean,
			reflect: !0
		},
		summary: {},
		showSummary: {
			attribute: "show-summary",
			type: Boolean,
			reflect: !0
		},
		range: { state: !0 },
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
	i18n = new s(this);
	chart = new R(this);
	hot = -1;
	active = 0;
	ring = !1;
	order = [];
	view = [];
	viewStart = 0;
	cmpOrder = [];
	sub = !1;
	brush = new x((e, t) => this.applyRange(e, t));
	layoutCache = null;
	constructor() {
		super(), this.data = [], this.series = [], this.x = "date", this.variant = "line", this.zero = !1, this.labels = !1, this.seriesLabels = "auto", this.table = !1, this.bare = !1, this.selectable = !1, this.showSummary = !1, this.range = null;
	}
	get filled() {
		return this.variant !== "line";
	}
	get stackMode() {
		return "none";
	}
	reset() {
		this.range && (this.range = null, this.brush.cancel(), this.chart.hideTooltip(), l(this, "select", {
			from: null,
			to: null,
			fromIndex: -1,
			toIndex: -1
		}));
	}
	applyRange(e, t) {
		let n = this.viewStart + e, r = this.viewStart + t, i = this.data, a = {
			from: i[this.order[n]]?.[this.x],
			to: i[this.order[r]]?.[this.x],
			fromIndex: this.order[n],
			toIndex: this.order[r]
		};
		l(this, "select", a, !0) && (this.range = [n, r], this.chart.hideTooltip()), this.requestUpdate();
	}
	static styles = [
		c,
		...I,
		t`
    .plot { height: var(--bk-chart-height); }
    .line { fill: none; stroke: var(--_bk-chart-c); stroke-width: var(--bk-chart-line-width); stroke-linejoin: round; stroke-linecap: round; }
    .area { fill: var(--_bk-chart-c); opacity: var(--bk-chart-area-opacity); stroke: none; }
    .dot { fill: var(--_bk-chart-c); stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: var(--bk-chart-ring); }
    .crosshair { stroke: var(--bk-chart-axis); stroke-width: 1; shape-rendering: crispEdges; pointer-events: none; }
    .compare { stroke-dasharray: 6 4; opacity: var(--bk-chart-compare-opacity); }
    .layer { fill: var(--_bk-chart-c); stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: var(--bk-chart-surface-gap); stroke-linejoin: round; }
    .selection { fill: var(--bk-accent-solid); fill-opacity: var(--bk-chart-band-opacity); stroke: var(--bk-accent-solid); stroke-width: 1; shape-rendering: crispEdges; pointer-events: none; }
    :host([selectable]) svg { touch-action: pan-y; }
    .reference { stroke: var(--bk-chart-reference); stroke-width: 1; stroke-dasharray: 4 3; shape-rendering: crispEdges; }
    .reference-label { fill: var(--bk-chart-reference); paint-order: stroke; stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: 3px; stroke-linejoin: round; }
    .band { fill: transparent; outline: none; }
    .band:focus-visible { stroke: none; }
    .focus { stroke: var(--bk-accent-solid); stroke-width: var(--bk-focus-width); shape-rendering: crispEdges; }
    @media (forced-colors: active) {
      .layer { fill: CanvasText; stroke: Canvas; }
      .layer[data-slot="2"] { fill: url(#bk-tex-2); } .layer[data-slot="3"] { fill: url(#bk-tex-3); }
      .layer[data-slot="4"] { fill: url(#bk-tex-4); } .layer[data-slot="5"] { fill: url(#bk-tex-5); }
      .layer[data-slot="6"] { fill: url(#bk-tex-6); } .layer[data-slot="7"] { fill: url(#bk-tex-7); }
      .layer[data-slot="8"] { fill: url(#bk-tex-8); }
      .selection { fill: Highlight; stroke: Highlight; }
      .line { stroke: CanvasText; } .area { fill: CanvasText; } .dot { fill: CanvasText; stroke: Canvas; }
      .line[data-slot="2"] { stroke-dasharray: 6 3; } .line[data-slot="3"] { stroke-dasharray: 2 3; }
      .line[data-slot="4"] { stroke-dasharray: 8 3 2 3; } .line[data-slot="5"] { stroke-dasharray: 12 4; }
      .crosshair, .reference { stroke: GrayText; } .focus { stroke: Highlight; }
    }
  `,
		w
	];
	get effectiveSeries() {
		return k(this.series, this.data, this.x);
	}
	get effectiveXType() {
		if (this.xType) return this.xType;
		let e = this.data?.find((e) => e?.[this.x] !== void 0 && e?.[this.x] !== null)?.[this.x];
		return e instanceof Date ? "time" : typeof e == "string" ? /^\d{4}-\d{2}(-\d{2})?([T ][\d:.]+)?(Z|[+-][\d:]+)?$/.test(e) && !Number.isNaN(Date.parse(e)) ? "time" : "category" : typeof e == "number" ? "linear" : "category";
	}
	xValue(e, t, n) {
		return n === "category" ? t : n === "time" ? z(e[this.x]) : L(e[this.x]) ?? NaN;
	}
	computeSubDay() {
		if (this.effectiveXType !== "time") return !1;
		let e = (this.data ?? []).map((e) => z(e[this.x])).filter(Number.isFinite).sort((e, t) => e - t);
		for (let t = 1; t < e.length; t++) if (e[t] - e[t - 1] < 864e5 && e[t] !== e[t - 1]) return !0;
		return e.some((e) => {
			let t = new Date(e);
			return t.getHours() + t.getMinutes() !== 0;
		});
	}
	xText(e) {
		let t = this.effectiveXType, n = e?.[this.x];
		return t === "time" ? p(this.i18n.locale, z(n), this.xFormat, this.sub) : t === "linear" ? f(this.i18n.locale, L(n)) : n == null ? "" : String(n);
	}
	fmt(e) {
		return f(this.i18n.locale, e, this.valueFormat);
	}
	willUpdate(e) {
		let t = e.has("data") || e.has("x") || e.has("xType");
		if (t) {
			let e = this.effectiveXType, t = this.data ?? [];
			this.sub = this.computeSubDay(), this.order = t.map((e, t) => t).filter((n) => Number.isFinite(this.xValue(t[n], n, e))).sort((n, r) => this.xValue(t[n], n, e) - this.xValue(t[r], r, e)), this.range && this.range[1] >= this.order.length && (this.range = null);
		}
		if (t || e.has("compare")) {
			let e = this.effectiveXType, t = this.compare ?? [], n = t.map((t, n) => this.xValue(t, n, e)), r = t.map((e, t) => t);
			this.cmpOrder = n.every(Number.isFinite) ? r.sort((e, t) => n[e] - n[t]) : r;
		}
		(t || e.has("range")) && (this.viewStart = this.range?.[0] ?? 0, this.view = this.range ? this.order.slice(this.range[0], this.range[1] + 1) : this.order, this.active = Math.min(this.active, Math.max(0, this.view.length - 1)), this.hot = -1);
	}
	compareAt(e, t) {
		let n = this.compare?.[this.cmpOrder[this.viewStart + t]], r = this.effectiveSeries[e];
		return n && r ? L(n[r.key]) : null;
	}
	layout() {
		let e = this.chart.width, t = this.chart.height, n = this.chart.specs, r = n.labelSize, i = n.font, a = this.i18n.locale, o = this.effectiveSeries, s = this.data ?? [], c = this.effectiveXType, l = this.view, u = this.stackMode, d = l.map((e) => this.xValue(s[e], e, c)), f = o.map((e) => l.map((t) => L(s[t][e.key]))), p = this.compare?.length ? o.map((e, t) => l.map((e, n) => this.compareAt(t, n))) : null, m = l.map((e, t) => f.reduce((e, n) => e + Math.max(0, n[t] ?? 0), 0)), b = f;
		if (u !== "none") {
			let e = l.map(() => 0);
			b = f.map((t) => t.map((t, n) => (e[n] += Math.max(0, t ?? 0), u === "percent" ? m[n] ? e[n] / m[n] : 0 : e[n])));
		}
		let x = 1e400, S = -1e400;
		for (let e of b) for (let t of e) t !== null && (x = Math.min(x, t), S = Math.max(S, t));
		for (let e of p ?? []) for (let t of e) t !== null && (x = Math.min(x, t), S = Math.max(S, t));
		let w = C(this), T = E(w);
		T && (x = Math.min(x, T[0]), S = Math.max(S, T[1])), Number.isFinite(x) || (x = 0, S = 1);
		let D = r / 2 + 2, O = t - (r + 10 + n.clear), k = Math.max(2, Math.round((O - D) / 48)), A = u === "percent" ? _(0, 1, Math.min(k, 5)) : _(x, S, k, this.zero || this.filled || u !== "none"), j = g(a, A.ticks, u === "percent" ? { style: "percent" } : this.valueFormat), M = Math.ceil(Math.max(...A.ticks.map((e) => P(j(e), r, i))) + 8), N = o.length, F = b.map((e) => {
			for (let t = e.length - 1; t >= 0; t--) if (e[t] !== null) return t;
			return -1;
		}), I = o.map((e, t) => {
			let n = [];
			return N >= 2 && N <= 4 && this.seriesLabels !== "none" && n.push(e.label), this.labels && F[t] >= 0 && n.push(this.fmt(f[t][F[t]])), n.join(" ");
		}), R = v([A.min, A.max], [O, D]), z = (e) => {
			let t = F[e];
			return t < 0 ? NaN : R(u === "none" ? b[e][t] : (b[e][t] + (e ? b[e - 1][t] : 0)) / 2);
		}, B = o.map((e, t) => ({
			j: t,
			y: z(t),
			text: I[t],
			i: F[t]
		})).filter((e) => e.text && Number.isFinite(e.y)), V = B.map((e) => e.y).sort((e, t) => e - t);
		V.some((e, t) => t && e - V[t - 1] < r + 2) && (B = []);
		let H = Math.max(0, ...B.map((e) => P(e.text, r, i))), U = e - Math.max(8, H ? H + 12 : 0);
		U - M < 160 && (U = e - 8, B = []);
		let W = d[0] ?? 0, G = d[d.length - 1] ?? 1, K = v(W === G ? [W - 1, G + 1] : [W, G], [M, U]), q = [], J = Math.max(2, Math.floor((U - M) / 90));
		if (c === "time") {
			let e = y(W, G, J), t = h(a, e.unit);
			q = e.ticks.map((e, n) => ({
				x: K(e),
				text: t(e, n)
			}));
		} else if (c === "linear") {
			let e = _(W, G, J, !1), t = g(a, e.ticks);
			q = e.ticks.filter((e) => e >= W && e <= G).map((e) => ({
				x: K(e),
				text: t(e)
			}));
		} else {
			let e = l.map((e) => this.xText(s[e])), t = Math.max(0, ...e.map((e) => P(e, r, i))), n = l.length > 1 ? (U - M) / (l.length - 1) : U - M, a = Math.max(1, Math.ceil((t + 12) / Math.max(1, n)));
			q = e.map((e, t) => ({
				x: K(t),
				text: e
			})).filter((e, t) => t % a === 0);
		}
		q = q.filter((t) => {
			let n = P(t.text, r, i) / 2;
			return t.x - n >= 0 && t.x + n <= e;
		});
		let Y = B.map((e) => ({
			...e,
			x: K(d[e.i])
		}));
		return {
			W: e,
			H: t,
			x0: M,
			x1: U,
			y0: D,
			y1: O,
			xs: d,
			vals: b,
			raw: f,
			cmp: p,
			totals: m,
			marks: w,
			stack: u,
			ticks: A,
			fmtTick: j,
			yScale: R,
			xScale: K,
			xTicks: q,
			ends: Y,
			series: o,
			type: c
		};
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.i18n.locale, t = this.effectiveSeries, n = this.view;
		if (!n.length || !t.length) return "";
		let r = this.data, i = n.map((e) => this.xText(r[e])), a = (e) => this.fmt(e), o = [];
		if (this.stackMode === "none") t.slice(0, 4).forEach((t) => o.push(O(e, t.label, n.map((e, n) => ({
			at: i[n],
			value: L(r[e][t.key])
		})), a)));
		else {
			let i = n.map((e) => t.reduce((t, n) => t + Math.max(0, L(r[e][n.key]) ?? 0), 0)), s = t.map((e) => n.reduce((t, n) => t + Math.max(0, L(r[n][e.key]) ?? 0), 0)), c = s.reduce((e, t) => e + t, 0), l = s.indexOf(Math.max(...s));
			o.push(d(e, "chartSummaryLayers", {
				label: this.heading || d(e, "chartData"),
				count: t.length,
				top: t[l].label,
				share: new Intl.NumberFormat(e, {
					style: "percent",
					maximumFractionDigits: 0
				}).format(c ? s[l] / c : 0),
				first: a(i[0]),
				last: a(i[i.length - 1])
			}));
		}
		if (this.compare?.length && this.stackMode === "none") {
			let i = n.reduce((e, n) => e + (L(r[n][t[0].key]) ?? 0), 0), s = n.reduce((e, t, n) => e + (this.compareAt(0, n) ?? 0), 0);
			o.push(d(e, "chartSummaryCompare", {
				previous: this.compareLabel || d(e, "chartPrevious"),
				change: D(e, i, s, a)
			}));
		}
		let s = this.sub;
		return o.push(T(e, C(this), (e) => this.fmt(e), (t) => this.effectiveXType === "time" ? p(e, z(t), this.xFormat, s) : String(t))), o.filter(Boolean).join(" ");
	}
	pointLabel(e) {
		let t = this.data[this.view[e]], n = this.effectiveSeries.map((e) => `${e.label} ${this.fmt(L(t[e.key]))}`);
		return `${this.xText(t)}: ${n.join(", ")}`;
	}
	tooltipAt(e, t) {
		let n = this.i18n.locale, r = this.data[this.view[e]], i = this.effectiveSeries, a = [];
		return i.forEach((o, s) => {
			let c = j(o, s, i.length), l = L(r[o.key]), u = t.stack === "percent" && l !== null && t.totals[e] ? ` · ${m(n, Math.max(0, l) / t.totals[e], 1)}` : "";
			a.push({
				label: o.label,
				value: this.fmt(l) + u,
				color: c,
				marker: t.stack === "none" ? "line" : "rect"
			});
			let f = t.cmp?.[s][e];
			if (t.cmp && f !== void 0) {
				let e = l !== null && f !== null ? ` (${D(n, l, f, (e) => this.fmt(e))})` : "";
				a.push({
					label: `${i.length > 1 ? `${o.label} · ` : ""}${this.compareLabel || d(n, "chartPrevious")}`,
					value: this.fmt(f) + e,
					color: c,
					marker: "line"
				});
			}
		}), t.stack !== "none" && i.length > 1 && a.push({
			label: d(n, "chartTotal"),
			value: this.fmt(t.totals[e])
		}), {
			title: this.xText(r),
			rows: a,
			x: t.xScale(t.xs[e]),
			y: t.y0,
			placement: "beside"
		};
	}
	indexAt(e) {
		let t = this.layoutCache;
		if (!t || !t.xs.length) return -1;
		let n = e.clientX - e.currentTarget.getBoundingClientRect().left;
		return b(t.xs, t.xScale.invert(n));
	}
	onMove(e) {
		let t = this.layoutCache, n = this.indexAt(e);
		n < 0 || !t || (this.selectable && this.brush.pointerMove(n) && this.requestUpdate(), n !== this.hot && (this.hot = n, this.chart.showTooltip(this.tooltipAt(n, t))));
	}
	onDown(e) {
		if (!this.selectable || e.button !== 0) return;
		let t = this.indexAt(e);
		t >= 0 && this.brush.pointerDown(t);
	}
	onUp(e) {
		if (!this.selectable) return;
		let t = this.indexAt(e);
		t >= 0 && this.brush.pointerUp(t), this.requestUpdate();
	}
	onLeave() {
		this.renderRoot.querySelector(".band:focus") || (this.hot = -1, this.chart.hideTooltip());
	}
	onFocus(e, t) {
		this.active = t, this.hot = t, this.ring = e.target.matches(":focus-visible"), this.layoutCache && this.chart.showTooltip(this.tooltipAt(t, this.layoutCache));
	}
	onBlur() {
		this.ring = !1, this.hot = -1, this.chart.hideTooltip();
	}
	async onKey(e) {
		let t = this.view.length;
		if (!t) return;
		let n = this.active, r = Math.max(1, Math.round(t / 10));
		switch (e.key) {
			case "ArrowRight":
			case "ArrowUp":
				n = Math.min(t - 1, n + 1);
				break;
			case "ArrowLeft":
			case "ArrowDown":
				n = Math.max(0, n - 1);
				break;
			case "PageUp":
				n = Math.min(t - 1, n + r);
				break;
			case "PageDown":
				n = Math.max(0, n - r);
				break;
			case "Home":
				n = 0;
				break;
			case "End":
				n = t - 1;
				break;
			case "Enter":
				this.selectable && this.brush.commit(n) && (e.preventDefault(), this.requestUpdate());
				return;
			case "Escape":
				this.selectable && this.brush.cancel() && (e.stopPropagation(), this.requestUpdate()), this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), this.selectable && (e.shiftKey ? this.brush.extend(this.active, n) : this.brush.follow(n)), this.active = n, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.band[data-i="${n}"]`)?.focus();
	}
	tableModel() {
		let e = this.i18n.locale, t = this.effectiveSeries, n = this.stackMode !== "none" && t.length > 1, r = this.compareLabel || d(e, "chartPrevious"), i = !!this.compare?.length, a = [this.xLabel || d(e, "chartCategory")];
		for (let n of t) a.push(n.label), i && a.push(`${n.label} · ${r}`, `${n.label} · ${d(e, "chartChange")}`);
		n && a.push(d(e, "chartTotal"));
		let o = this.order.map((r, a) => {
			let o = [this.xText(this.data[r])];
			return t.forEach((t, n) => {
				let s = L(this.data[r][t.key]);
				if (o.push(this.fmt(s)), i) {
					let t = this.compareAt(n, a - this.viewStart);
					o.push(this.fmt(t), s !== null && t !== null ? D(e, s, t, (e) => this.fmt(e)) : "–");
				}
			}), n && o.push(this.fmt(t.reduce((e, t) => e + Math.max(0, L(this.data[r][t.key]) ?? 0), 0))), o;
		});
		return {
			caption: this.heading || d(e, "chartData"),
			columns: a,
			rows: o
		};
	}
	renderPlot() {
		if (!this.chart.width || !this.chart.height) return e`<div class="plot" part="plot"></div>`;
		let t = this.i18n.locale, i = this.chart.specs, o = i.labelSize, s = i.font;
		if (!this.view.length || !this.effectiveSeries.length) return this.layoutCache = null, A(t, this.chart.width, this.chart.height);
		let c = this.layout();
		this.layoutCache = c;
		let { xScale: l, yScale: u } = c, f = u(Math.max(c.ticks.min, Math.min(0, c.ticks.max))), p = c.ticks.ticks.map((e) => r`<line class=${e === 0 ? "axis" : "grid"} x1=${c.x0} x2=${c.x1} y1=${Math.round(u(e)) + .5} y2=${Math.round(u(e)) + .5}></line>
      <text class="tick" x=${c.x0 - 8} y=${u(e)} dy="0.32em" text-anchor="end">${c.fmtTick(e)}</text>`), m = c.xTicks.map((e) => r`<text class="tick" x=${e.x} y=${c.y1 + o + 4 + i.clear} text-anchor="middle">${e.text}</text>`), h = c.ticks.min === 0 ? n : r`<line class="axis" x1=${c.x0} x2=${c.x1} y1=${Math.round(c.y1) + .5} y2=${Math.round(c.y1) + .5}></line>`, g = (e) => e.map(([e, t]) => `${e.toFixed(1)},${t.toFixed(1)}`).join("L"), _ = (e) => {
			let t = [], n = [];
			return e.forEach((e, r) => {
				e === null ? (n.length && t.push(n), n = []) : n.push([l(c.xs[r]), u(e)]);
			}), n.length && t.push(n), t;
		}, v = c.series.map((e, t) => {
			let o = a({ "--_bk-chart-c": j(e, t, c.series.length) }), s = M(e, t);
			if (c.stack !== "none") {
				let e = c.xs.map((e, n) => [l(e), u(c.vals[t][n])]), n = c.xs.map((e, n) => [l(e), t ? u(c.vals[t - 1][n]) : f]).reverse();
				return r`<g style=${o}><path class="layer" data-slot=${s} d=${`M${g(e)}L${g(n)}Z`}></path></g>`;
			}
			let d = _(c.vals[t]), p = d.filter((e) => e.length > 1).map((e) => `M${g(e)}`).join(""), m = this.filled ? d.filter((e) => e.length > 1).map((e) => `M${e[0][0].toFixed(1)},${f}L${g(e)}L${e[e.length - 1][0].toFixed(1)},${f}Z`).join("") : "", h = d.filter((e) => e.length === 1).map(([[e, t]]) => r`<circle class="dot" cx=${e} cy=${t} r=${i.marker / 2}></circle>`), v = c.cmp ? _(c.cmp[t]).filter((e) => e.length > 1).map((e) => `M${g(e)}`).join("") : "";
			return r`<g style=${o}>${m ? r`<path class="area" d=${m}></path>` : n}${v ? r`<path class="line compare" d=${v}></path>` : n}<path class="line" data-slot=${s} d=${p}></path>${h}</g>`;
		}), y = c.type, b = y === "category" ? this.view.map((e) => this.xText(this.data[e])) : [], x = S(c.marks, {
			vertical: !0,
			inset: i.clear,
			x0: c.x0,
			x1: c.x1,
			y0: c.y0,
			y1: c.y1,
			fs: o,
			font: s,
			value: u,
			fmt: (e) => this.fmt(e),
			span: (e) => {
				let t;
				if (t = y === "category" ? b.indexOf(String(e)) : y === "time" ? z(e) : L(e) ?? NaN, !Number.isFinite(t) || t < 0) return null;
				let n = l(t);
				return [n, n];
			}
		}, t), C = c.ends.map((e) => r`<text x=${e.x + 8} y=${e.y} dy="0.32em">${e.text}</text>`), w = this.brush.span, T = w && this.selectable ? r`<rect class="selection" x=${l(c.xs[w[0]])} y=${c.y0} width=${Math.max(1, l(c.xs[w[1]]) - l(c.xs[w[0]]))} height=${c.y1 - c.y0}></rect>` : n, E = this.hot, D = E >= 0 && E < c.xs.length ? r`<line class=${this.ring ? "focus" : "crosshair"} x1=${Math.round(l(c.xs[E])) + .5} x2=${Math.round(l(c.xs[E])) + .5} y1=${c.y0} y2=${c.y1}></line>
      ${c.series.map((e, t) => c.vals[t][E] === null ? n : r`<circle class="dot" style=${a({ "--_bk-chart-c": j(e, t, c.series.length) })}
        cx=${l(c.xs[E])} cy=${u(c.vals[t][E])} r=${i.marker / 2 + i.ring / 2}></circle>`)}` : n, O = c.xs.length, k = c.xs.map((e, t) => {
			let n = t ? (l(c.xs[t - 1]) + l(e)) / 2 : c.x0, i = t < O - 1 ? (l(e) + l(c.xs[t + 1])) / 2 : c.x1;
			return r`<rect class="band" data-i=${t} role="img" aria-label=${this.pointLabel(t)} tabindex=${t === this.active ? 0 : -1}
        x=${n} y=${c.y0} width=${Math.max(1, i - n)} height=${c.y1 - c.y0} @focus=${(e) => this.onFocus(e, t)} @blur=${this.onBlur}></rect>`;
		});
		return e`<div class="plot" part="plot">
      <svg width=${c.W} height=${c.H} role="group" aria-label=${this.heading || d(t, "chartData")}
        @pointermove=${this.onMove} @pointerleave=${this.onLeave} @pointerdown=${this.onDown} @pointerup=${this.onUp} @keydown=${this.onKey}>
        ${c.stack === "none" ? n : F()}
        <g aria-hidden="true">${p}${h}${m}</g>
        <g aria-hidden="true">${x.back}${T}${v}${x.front}${C}${D}</g>
        <g>${k}</g>
      </svg>
    </div>`;
	}
	selectionStatus() {
		if (!this.selectable) return;
		let e = this.i18n.locale, t = this.brush.span, n = (e) => this.xText(this.data[this.view[e]] ?? {});
		return t ? t[0] === t[1] ? d(e, "chartSelectionStart", { from: n(t[0]) }) : d(e, "chartSelectionRange", {
			from: n(t[0]),
			to: n(t[1])
		}) : this.range ? d(e, "chartZoomed", {
			from: n(0),
			to: n(this.view.length - 1)
		}) : "";
	}
	render() {
		let t = this.i18n.locale, r = this.effectiveSeries, i = !!this.compare?.length && this.stackMode === "none", a = r.map((e, t) => ({
			label: e.label,
			color: j(e, t, r.length)
		}));
		i && a.push({
			label: this.compareLabel || d(t, "chartPrevious"),
			color: a[0]?.color,
			pattern: "dashed"
		});
		let o = a.length >= 2 ? e`<bk-chart-legend marker=${this.stackMode === "none" ? "line" : "rect"} .items=${a}></bk-chart-legend>` : n, s = this.range ? e`<div class="tools"><button type="button" class="toggle interactive" part="reset" @click=${() => this.reset()}>${d(t, "chartResetZoom")}</button></div>` : n;
		return N({
			locale: t,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			legend: o,
			plot: this.renderPlot(),
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.summaryText(),
			showSummary: this.showSummary,
			tools: s,
			status: this.selectionStatus()
		});
	}
};
o("bk-chart-line", B);
export { B as BkChartLine };
