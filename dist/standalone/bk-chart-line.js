import { a as e, n as t, s as n, t as r, u as i } from "./chunks/lit-D8x-qXgH.js";
import { t as a } from "./chunks/style-map-BMvn17E7.js";
import { t as o } from "./chunks/define-CzVPD4Zi.js";
import { t as s } from "./chunks/i18n-CVGeNNBO.js";
import { t as c } from "./chunks/styles-DwSR-9a3.js";
import { n as l } from "./chunks/events-DQ4e9cPN.js";
import { r as u } from "./chunks/chart-tokens-D1Exf7BW.js";
import { t as d } from "./chunks/i18n-CuefFgPb.js";
import { a as f, i as p, n as m, s as h, t as g } from "./chunks/format-DEwvmPPd.js";
import { a as _, n as v, o as y, r as b, s as x } from "./chunks/scale-BcW5wHaU.js";
import { t as S } from "./chunks/brush-Bn3lPdHN.js";
import { a as C, i as w, n as T, o as E, r as D, t as O } from "./chunks/marks-CCgRonDw.js";
import { i as k, n as A, r as j } from "./chunks/summary-BKmtZyVS.js";
import { a as M, c as N, d as P, f as F, l as I, o as L, p as R, r as z, s as B, t as V } from "./chunks/frame-BdYjkNBQ.js";
import "./bk-chart-legend.js";
import { t as H } from "./chunks/state-XYmTmnOw.js";
import "./chunks/compare-DGPeqUw7.js";
import "./chunks/grid-BV0_DQ5v.js";
// dist/components/bk-chart-line.js
u();
function U(e) {
	return e instanceof Date ? e.getTime() : typeof e == "number" ? e : typeof e == "string" ? Date.parse(e) : NaN;
}
var W = class extends r {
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
		variant: {
			reflect: !0,
			useDefault: !0
		},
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
			reflect: !0,
			useDefault: !0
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
		},
		yDirection: {
			attribute: "y-direction",
			reflect: !0,
			useDefault: !0
		},
		min: { type: Number },
		toggleable: {
			type: Boolean,
			reflect: !0
		},
		persistKey: { attribute: "persist-key" }
	};
	i18n = new s(this);
	chart = new V(this);
	hot = -1;
	active = 0;
	ring = !1;
	order = [];
	view = [];
	viewStart = 0;
	cmpOrder = [];
	sub = !1;
	brush = new S((e, t) => this.applyRange(e, t));
	markPoints = [];
	hotMark = null;
	markFocus = 0;
	layoutCache = null;
	get defaultVariant() {
		return "line";
	}
	constructor() {
		super(), this.data = [], this.series = [], this.x = "date", this.variant = this.defaultVariant, this.zero = !1, this.labels = !1, this.seriesLabels = "auto", this.table = !1, this.bare = !1, this.selectable = !1, this.showSummary = !1, this.range = null, this.yDirection = "up", this.toggleable = !1;
	}
	shown = null;
	stored = new H(this, () => this.toggleable && this.persistKey && `chart-series:${this.persistKey}`, { onChange: (e) => {
		this.shown = Array.isArray(e) ? e : null;
	} });
	get down() {
		return this.yDirection === "down" && this.stackMode === "none";
	}
	get visibleKeys() {
		let e = this.effectiveSeries;
		if (!this.toggleable) return e.map((e) => e.key);
		let t = this.shown ? e.filter((e) => this.shown.includes(e.key)) : e.filter((e) => !e.hidden);
		return (t.length ? t : e.slice(0, 1)).map((e) => e.key);
	}
	onLegend(e) {
		e.stopPropagation();
		let t = this.effectiveSeries, n = t[e.detail.index];
		if (!n) return;
		let r = new Set(this.visibleKeys);
		if (e.detail.pressed ? r.add(n.key) : r.delete(n.key), !r.size) return;
		let i = t.filter((e) => r.has(e.key)).map((e) => e.key);
		this.shown = i, this.stored.set(i), this.hot = -1, this.chart.hideTooltip(), this.requestUpdate(), l(this, "change", { visible: i });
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
		...z,
		i`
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
    .mark-hit { fill: transparent; outline: none; cursor: pointer; }
    .mark-hit:focus-visible { stroke: var(--bk-accent-solid); stroke-width: var(--bk-focus-width); }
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
      .crosshair, .reference { stroke: GrayText; } .focus, .mark-hit:focus-visible { stroke: Highlight; }
    }
  `,
		D
	];
	get effectiveSeries() {
		return M(this.series, this.data, this.x);
	}
	get effectiveXType() {
		if (this.xType) return this.xType;
		let e = this.data?.find((e) => e?.[this.x] !== void 0 && e?.[this.x] !== null)?.[this.x];
		return e instanceof Date ? "time" : typeof e == "string" ? /^\d{4}-\d{2}(-\d{2})?([T ][\d:.]+)?(Z|[+-][\d:]+)?$/.test(e) && !Number.isNaN(Date.parse(e)) ? "time" : "category" : typeof e == "number" ? "linear" : "category";
	}
	xValue(e, t, n) {
		return n === "category" ? t : n === "time" ? U(e[this.x]) : B(e[this.x]) ?? NaN;
	}
	computeSubDay() {
		if (this.effectiveXType !== "time") return !1;
		let e = (this.data ?? []).map((e) => U(e[this.x])).filter(Number.isFinite).sort((e, t) => e - t);
		for (let t = 1; t < e.length; t++) if (e[t] - e[t - 1] < 864e5 && e[t] !== e[t - 1]) return !0;
		return e.some((e) => {
			let t = new Date(e);
			return t.getHours() + t.getMinutes() !== 0;
		});
	}
	xText(e) {
		let t = this.effectiveXType, n = e?.[this.x];
		return t === "time" ? p(this.i18n.locale, U(n), this.xFormat, this.sub) : t === "linear" ? f(this.i18n.locale, B(n)) : n == null ? "" : String(n);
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
		return n && r ? B(n[r.key]) : null;
	}
	layout() {
		let e = this.chart.width, t = this.chart.height, n = this.chart.specs, r = n.labelSize, i = n.font, a = this.i18n.locale, o = this.effectiveSeries, s = this.data ?? [], c = this.effectiveXType, l = this.view, u = this.stackMode, d = l.map((e) => this.xValue(s[e], e, c)), f = new Set(this.visibleKeys), p = o.map((e) => f.has(e.key)), m = o.map((e, t) => l.map((n) => p[t] ? B(s[n][e.key]) : null)), b = this.compare?.length ? o.map((e, t) => l.map((e, n) => p[t] ? this.compareAt(t, n) : null)) : null, S = l.map((e, t) => m.reduce((e, n) => e + Math.max(0, n[t] ?? 0), 0)), w = m;
		if (u !== "none") {
			let e = l.map(() => 0);
			w = m.map((t) => t.map((t, n) => (e[n] += Math.max(0, t ?? 0), u === "percent" ? S[n] ? e[n] / S[n] : 0 : e[n])));
		}
		let E = 1e400, D = -1e400;
		for (let e of w) for (let t of e) t !== null && (E = Math.min(E, t), D = Math.max(D, t));
		for (let e of b ?? []) for (let t of e) t !== null && (E = Math.min(E, t), D = Math.max(D, t));
		let O = C(this), k = T(O);
		k && (E = Math.min(E, k[0]), D = Math.max(D, k[1])), Number.isFinite(E) || (E = 0, D = 1);
		let A = r / 2 + 2, j = t - (r + 10 + n.clear), M = Math.max(2, Math.round((j - A) / 48)), N = u !== "percent" && [...m, ...b ?? []].every((e) => e.every((e) => e === null || Number.isInteger(e))), P = this.down, F = Number.isFinite(this.min) ? Math.min(E, this.min) : P && N ? E : NaN;
		Number.isFinite(F) && (E = F);
		let I = u === "percent" ? _(0, 1, Math.min(M, 5)) : _(E, D, M, this.zero || this.filled && !P || u !== "none", N), R = u === "none" && Number.isFinite(F) && F >= I.min && !this.zero ? y(I, F) : I, z = g(a, R.ticks, u === "percent" ? { style: "percent" } : this.valueFormat), V = Math.ceil(Math.max(...R.ticks.map((e) => L(z(e), r, i))) + 8), H = p.filter(Boolean).length, U = w.map((e, t) => {
			if (!p[t]) return -1;
			for (let t = e.length - 1; t >= 0; t--) if (e[t] !== null) return t;
			return -1;
		}), W = o.map((e, t) => {
			let n = [];
			return H >= 2 && H <= 4 && this.seriesLabels !== "none" && n.push(e.label), this.labels && U[t] >= 0 && n.push(this.fmt(m[t][U[t]])), n.join(" ");
		}), G = v([R.min, R.max], P ? [A, j] : [j, A]), ee = (e) => {
			let t = U[e];
			return t < 0 ? NaN : G(u === "none" ? w[e][t] : (w[e][t] + (e ? w[e - 1][t] : 0)) / 2);
		}, K = o.map((e, t) => ({
			j: t,
			y: ee(t),
			text: W[t],
			i: U[t]
		})).filter((e) => e.text && Number.isFinite(e.y)), q = K.map((e) => e.y).sort((e, t) => e - t);
		q.some((e, t) => t && e - q[t - 1] < r + 2) && (K = []);
		let J = Math.max(0, ...K.map((e) => L(e.text, r, i))), Y = e - Math.max(8, J ? J + 12 : 0);
		Y - V < 160 && (Y = e - 8, K = []);
		let X = d[0] ?? 0, Z = d[d.length - 1] ?? 1, Q = v(X === Z ? [X - 1, Z + 1] : [X, Z], [V, Y]), $ = [], te = Math.max(2, Math.floor((Y - V) / 90));
		if (c === "time") {
			let e = x(X, Z, te), t = h(a, e.unit);
			$ = e.ticks.map((e, n) => ({
				x: Q(e),
				text: t(e, n)
			}));
		} else if (c === "linear") {
			let e = _(X, Z, te, !1), t = g(a, e.ticks);
			$ = e.ticks.filter((e) => e >= X && e <= Z).map((e) => ({
				x: Q(e),
				text: t(e)
			}));
		} else {
			let e = l.map((e) => this.xText(s[e])), t = Math.max(0, ...e.map((e) => L(e, r, i))), n = l.length > 1 ? (Y - V) / (l.length - 1) : Y - V, a = Math.max(1, Math.ceil((t + 12) / Math.max(1, n)));
			$ = e.map((e, t) => ({
				x: Q(t),
				text: e
			})).filter((e, t) => t % a === 0);
		}
		$ = $.filter((t) => {
			let n = L(t.text, r, i) / 2;
			return t.x - n >= 0 && t.x + n <= e;
		});
		let ne = K.map((e) => ({
			...e,
			x: Q(d[e.i])
		}));
		return {
			W: e,
			H: t,
			x0: V,
			x1: Y,
			y0: A,
			y1: j,
			xs: d,
			vals: w,
			raw: m,
			cmp: b,
			totals: S,
			marks: O,
			stack: u,
			ticks: R,
			fmtTick: z,
			yScale: G,
			xScale: Q,
			xTicks: $,
			ends: ne,
			series: o,
			type: c,
			on: p,
			down: P
		};
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.i18n.locale, t = new Set(this.visibleKeys), n = this.effectiveSeries.filter((e) => t.has(e.key)), r = this.view;
		if (!r.length || !n.length) return "";
		let i = this.data, a = r.map((e) => this.xText(i[e])), o = (e) => this.fmt(e), s = [];
		if (this.stackMode === "none") n.slice(0, 4).forEach((t) => s.push(k(e, t.label, r.map((e, n) => ({
			at: a[n],
			value: B(i[e][t.key])
		})), o, this.down ? "down" : "up")));
		else {
			let t = r.map((e) => n.reduce((t, n) => t + Math.max(0, B(i[e][n.key]) ?? 0), 0)), a = n.map((e) => r.reduce((t, n) => t + Math.max(0, B(i[n][e.key]) ?? 0), 0)), c = a.reduce((e, t) => e + t, 0), l = a.indexOf(Math.max(...a));
			s.push(d(e, "chartSummaryLayers", {
				label: this.heading || d(e, "chartData"),
				count: n.length,
				top: n[l].label,
				share: new Intl.NumberFormat(e, {
					style: "percent",
					maximumFractionDigits: 0
				}).format(c ? a[l] / c : 0),
				first: o(t[0]),
				last: o(t[t.length - 1])
			}));
		}
		if (this.compare?.length && this.stackMode === "none") {
			let t = this.effectiveSeries.indexOf(n[0]), a = r.reduce((e, t) => e + (B(i[t][n[0].key]) ?? 0), 0), c = r.reduce((e, n, r) => e + (this.compareAt(t, r) ?? 0), 0), l = this.down ? j(e, a / r.length, c / r.length, o) : A(e, a, c, o);
			s.push(d(e, "chartSummaryCompare", {
				previous: this.compareLabel || d(e, "chartPrevious"),
				change: l
			}));
		}
		let c = this.sub;
		return s.push(w(e, C(this), (e) => this.fmt(e), (t) => this.effectiveXType === "time" ? p(e, U(t), this.xFormat, c) : String(t))), s.filter(Boolean).join(" ");
	}
	pointLabel(e) {
		let t = this.data[this.view[e]], n = new Set(this.visibleKeys), r = this.effectiveSeries.filter((e) => n.has(e.key)).map((e) => `${e.label} ${this.fmt(B(t[e.key]))}`);
		return `${this.xText(t)}: ${r.join(", ")}`;
	}
	tooltipAt(e, t) {
		let n = this.i18n.locale, r = this.data[this.view[e]], i = this.effectiveSeries, a = [], o = (e, r) => (t.down ? j : A)(n, e, r, (e) => this.fmt(e));
		return i.forEach((s, c) => {
			if (!t.on[c]) return;
			let l = P(s, c, i.length), u = B(r[s.key]), f = t.stack === "percent" && u !== null && t.totals[e] ? ` · ${m(n, Math.max(0, u) / t.totals[e], 1)}` : "", p = t.down && !t.cmp && e > 0 ? t.raw[c][e - 1] : null, h = u !== null && p !== null ? ` (${o(u, p)})` : "";
			a.push({
				label: s.label,
				value: this.fmt(u) + f + h,
				color: l,
				marker: t.stack === "none" ? "line" : "rect"
			});
			let g = t.cmp?.[c][e];
			if (t.cmp && g !== void 0) {
				let e = u !== null && g !== null ? ` (${o(u, g)})` : "";
				a.push({
					label: `${i.length > 1 ? `${s.label} · ` : ""}${this.compareLabel || d(n, "chartPrevious")}`,
					value: this.fmt(g) + e,
					color: l,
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
		if (e.target.classList?.contains("mark-hit")) return;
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
		if (e.target.classList?.contains("mark-hit")) return this.onMarkKey(e);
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
	markAt(e) {
		let t = e.spec.value;
		return this.effectiveXType === "time" ? p(this.i18n.locale, U(t), this.xFormat, this.sub) : String(t);
	}
	fireMark(e, t) {
		let n = t.spec.el;
		return l(this, "mark", {
			kind: e,
			mark: n,
			id: n.id,
			value: t.spec.value,
			label: t.spec.label || t.spec.short
		}, e === "select");
	}
	markEnter(e, t = !1) {
		let n = this.markPoints[e];
		if (n?.spec.el && (t && (this.markFocus = e), this.hotMark !== n.spec.el)) {
			if (this.hotMark) {
				let e = this.markPoints.find((e) => e.spec.el === this.hotMark);
				e && this.fireMark("leave", e);
			}
			this.hotMark = n.spec.el, this.hot = -1, this.chart.showTooltip({
				title: this.markAt(n),
				x: n.x,
				y: n.box.y,
				placement: "beside",
				rows: [{
					label: n.spec.label,
					value: n.spec.short,
					color: O(n.spec.tone)
				}]
			}), this.fireMark("enter", n);
		}
	}
	markLeave(e, t) {
		let n = this.markPoints[t], r = e.currentTarget;
		n && this.hotMark === n.spec.el && ((e.type === "pointerleave" ? r.matches(":focus") : r.matches(":hover")) || (this.hotMark = null, this.chart.hideTooltip(), this.fireMark("leave", n)));
	}
	async onMarkKey(e) {
		let t = this.markPoints.length;
		if (!t) return;
		let n = Math.min(this.markFocus, t - 1);
		switch (e.key) {
			case "ArrowRight":
			case "ArrowUp":
				n = Math.min(t - 1, n + 1);
				break;
			case "ArrowLeft":
			case "ArrowDown":
				n = Math.max(0, n - 1);
				break;
			case "Home":
				n = 0;
				break;
			case "End":
				n = t - 1;
				break;
			case "Enter":
			case " ":
				e.preventDefault(), this.fireMark("select", this.markPoints[n]);
				return;
			case "Escape":
				this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), this.markFocus = n, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.mark-hit[data-m="${n}"]`)?.focus();
	}
	renderMarkHits(e) {
		this.markPoints = e;
		let t = this.chart.specs.hitMin, r = this.i18n.locale, i = Math.min(this.markFocus, e.length - 1);
		return e.map((e, a) => {
			let o = Math.max(e.box.w, t), s = Math.max(e.box.h, t), c = Math.round(e.box.x + e.box.w / 2 - o / 2), l = Math.round(e.box.y + e.box.h / 2 - s / 2);
			return n`<rect class="mark-hit" data-m=${a} role="button" tabindex=${a === i ? 0 : -1}
        aria-label=${d(r, "chartMarkAt", {
				label: e.spec.label || e.spec.short,
				value: this.markAt(e)
			})}
        x=${c} y=${l} width=${o} height=${s}
        @pointerenter=${() => this.markEnter(a)} @pointerleave=${(e) => this.markLeave(e, a)}
        @pointerdown=${(e) => e.stopPropagation()} @click=${() => this.fireMark("select", e)}
        @focus=${() => this.markEnter(a, !0)} @blur=${(e) => this.markLeave(e, a)}></rect>`;
		});
	}
	tableModel() {
		let e = this.i18n.locale, t = this.effectiveSeries, n = this.stackMode !== "none" && t.length > 1, r = this.compareLabel || d(e, "chartPrevious"), i = !!this.compare?.length, a = [this.xLabel || d(e, "chartCategory")];
		for (let n of t) a.push(n.label), i && a.push(`${n.label} · ${r}`, `${n.label} · ${d(e, "chartChange")}`);
		n && a.push(d(e, "chartTotal"));
		let o = this.order.map((r, a) => {
			let o = [this.xText(this.data[r])];
			return t.forEach((t, n) => {
				let s = B(this.data[r][t.key]);
				if (o.push(this.fmt(s)), i) {
					let t = this.compareAt(n, a - this.viewStart);
					o.push(this.fmt(t), s !== null && t !== null ? (this.down ? j : A)(e, s, t, (e) => this.fmt(e)) : "–");
				}
			}), n && o.push(this.fmt(t.reduce((e, t) => e + Math.max(0, B(this.data[r][t.key]) ?? 0), 0))), o;
		});
		return {
			caption: this.heading || d(e, "chartData"),
			columns: a,
			rows: o
		};
	}
	renderPlot() {
		if (!this.chart.width || !this.chart.height) return e`<div class="plot" part="plot"></div>`;
		let r = this.i18n.locale, i = this.chart.specs, o = i.labelSize, s = i.font;
		if (!this.view.length || !this.effectiveSeries.length) return this.layoutCache = null, N(r, this.chart.width, this.chart.height);
		let c = this.layout();
		this.layoutCache = c;
		let { xScale: l, yScale: u } = c, f = c.down ? c.y1 : u(Math.max(c.ticks.min, Math.min(0, c.ticks.max))), p = c.ticks.ticks.map((e) => n`<line class=${e === 0 && !c.down ? "axis" : "grid"} x1=${c.x0} x2=${c.x1} y1=${Math.round(u(e)) + .5} y2=${Math.round(u(e)) + .5}></line>
      <text class="tick" x=${c.x0 - 8} y=${u(e)} dy="0.32em" text-anchor="end">${c.fmtTick(e)}</text>`), m = c.xTicks.map((e) => n`<text class="tick" x=${e.x} y=${c.y1 + o + 4 + i.clear} text-anchor="middle">${e.text}</text>`), h = c.ticks.min !== 0 || c.down ? n`<line class="axis" x1=${c.x0} x2=${c.x1} y1=${Math.round(c.y1) + .5} y2=${Math.round(c.y1) + .5}></line>` : t, g = (e) => e.map(([e, t]) => `${e.toFixed(1)},${t.toFixed(1)}`).join("L"), _ = (e) => {
			let t = [], n = [];
			return e.forEach((e, r) => {
				e === null ? (n.length && t.push(n), n = []) : n.push([l(c.xs[r]), u(e)]);
			}), n.length && t.push(n), t;
		}, v = c.series.map((e, r) => {
			if (!c.on[r]) return t;
			let o = { "--_bk-chart-c": P(e, r, c.series.length) }, s = F(e, r);
			if (c.stack !== "none") {
				let e = c.xs.map((e, t) => [l(e), u(c.vals[r][t])]), t = c.xs.map((e, t) => [l(e), r ? u(c.vals[r - 1][t]) : f]).reverse();
				return n`<g style=${a(o)}><path class="layer" data-slot=${s} d=${`M${g(e)}L${g(t)}Z`}></path></g>`;
			}
			let d = _(c.vals[r]), p = d.filter((e) => e.length > 1).map((e) => `M${g(e)}`).join(""), m = this.filled ? d.filter((e) => e.length > 1).map((e) => `M${e[0][0].toFixed(1)},${f}L${g(e)}L${e[e.length - 1][0].toFixed(1)},${f}Z`).join("") : "", h = d.filter((e) => e.length === 1).map(([[e, t]]) => n`<circle class="dot" cx=${e} cy=${t} r=${i.marker / 2}></circle>`), v = c.cmp ? _(c.cmp[r]).filter((e) => e.length > 1).map((e) => `M${g(e)}`).join("") : "";
			return n`<g style=${a(o)}>${m ? n`<path class="area" d=${m}></path>` : t}${v ? n`<path class="line compare" d=${v}></path>` : t}<path class="line" data-slot=${s} d=${p}></path>${h}</g>`;
		}), y = c.type, b = y === "category" ? this.view.map((e) => this.xText(this.data[e])) : [], x = this.hotMark ? c.marks.map((e) => e.el === this.hotMark ? {
			...e,
			active: !0
		} : e) : c.marks, S = E(x, {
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
				if (t = y === "category" ? b.indexOf(String(e)) : y === "time" ? U(e) : B(e) ?? NaN, !Number.isFinite(t) || t < 0) return null;
				let n = l(t);
				return [n, n];
			}
		}, r), C = c.ends.map((e) => n`<text x=${e.x + 8} y=${e.y} dy="0.32em">${e.text}</text>`), w = this.brush.span, T = w && this.selectable ? n`<rect class="selection" x=${l(c.xs[w[0]])} y=${c.y0} width=${Math.max(1, l(c.xs[w[1]]) - l(c.xs[w[0]]))} height=${c.y1 - c.y0}></rect>` : t, D = this.hot, O = D >= 0 && D < c.xs.length ? n`<line class=${this.ring ? "focus" : "crosshair"} x1=${Math.round(l(c.xs[D])) + .5} x2=${Math.round(l(c.xs[D])) + .5} y1=${c.y0} y2=${c.y1}></line>
      ${c.series.map((e, r) => !c.on[r] || c.vals[r][D] === null ? t : n`<circle class="dot" style=${a({ "--_bk-chart-c": P(e, r, c.series.length) })}
        cx=${l(c.xs[D])} cy=${u(c.vals[r][D])} r=${i.marker / 2 + i.ring / 2}></circle>`)}` : t, k = c.xs.length, A = c.xs.map((e, t) => {
			let r = t ? (l(c.xs[t - 1]) + l(e)) / 2 : c.x0, i = t < k - 1 ? (l(e) + l(c.xs[t + 1])) / 2 : c.x1;
			return n`<rect class="band" data-i=${t} role="img" aria-label=${this.pointLabel(t)} tabindex=${t === this.active ? 0 : -1}
        x=${r} y=${c.y0} width=${Math.max(1, i - r)} height=${c.y1 - c.y0} @focus=${(e) => this.onFocus(e, t)} @blur=${this.onBlur}></rect>`;
		});
		return e`<div class="plot" part="plot">
      <svg width=${c.W} height=${c.H} role="group" aria-label=${this.heading || d(r, "chartData")}
        @pointermove=${this.onMove} @pointerleave=${this.onLeave} @pointerdown=${this.onDown} @pointerup=${this.onUp} @keydown=${this.onKey}>
        ${c.stack === "none" ? t : R()}
        <g aria-hidden="true">${p}${h}${m}</g>
        <g aria-hidden="true">${S.back}${T}${v}${S.front}${C}${O}</g>
        <g>${A}</g>
        <g>${this.renderMarkHits(S.points)}</g>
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
		let n = this.i18n.locale, r = this.effectiveSeries, i = !!this.compare?.length && this.stackMode === "none", a = this.toggleable ? new Set(this.visibleKeys) : null, o = r.map((e, t) => ({
			label: e.label,
			color: P(e, t, r.length),
			pressed: a ? a.has(e.key) : void 0
		}));
		i && o.push({
			label: this.compareLabel || d(n, "chartPrevious"),
			color: o[0]?.color,
			pattern: "dashed"
		});
		let s = o.length >= 2 ? e`<bk-chart-legend marker=${this.stackMode === "none" ? "line" : "rect"} .items=${o} @change=${this.onLegend}></bk-chart-legend>` : t, c = this.range ? e`<div class="tools"><button type="button" class="toggle interactive" part="reset" @click=${() => this.reset()}>${d(n, "chartResetZoom")}</button></div>` : t;
		return I({
			locale: n,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			legend: s,
			plot: this.renderPlot(),
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.summaryText(),
			showSummary: this.showSummary,
			tools: c,
			status: this.selectionStatus()
		});
	}
};
o("bk-chart-line", W);
export { W as BkChartLine };
