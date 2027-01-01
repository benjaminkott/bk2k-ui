import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/guard-D9sIvZbg.js";
import { K as e, Y as t, _ as n, c as r, ct as i, it as a, ot as o, t as s, tt as c } from "./chunks/base-BmP-RTiA.js";
import { a as l, t as G } from "./chunks/common-CB91Ehn2.js";
import { _ } from "./chunks/state-C5jUTwtS.js";
import { T } from "./chunks/look-DOEVNJBy.js";
import { t as p } from "./chunks/i18n-mkIVIZ0d.js";
import { a as B, i as z, n as g, r as R, t as v } from "./chunks/brush-kRDKxpLq.js";
import { a as y, i as b, r as x, t as w } from "./chunks/format-BbXwMXuW.js";
import { A, S } from "./chunks/parts-Ck7O1K0a.js";
import { a as f, n as E, o as ee, r as D, s as O } from "./chunks/scale-OaxuIBya.js";
import { a as k, i as C, n as te, o as j, r as M, t as N } from "./chunks/marks-B3iV0Ct-.js";
import { i as P, n as F, r as I } from "./chunks/summary-DyyF7rRU.js";
import { a as L, d, h, m, o as V, p as H, r as ne, s as U, t as W, u } from "./chunks/frame-UCRlEW2H.js";
import "./bk-chart-legend.js";
import "./chunks/icons-shared-CPoecUeC.js";
// dist/components/bk-chart-line.js
r("en", "components/bk-chart-line", {
	chartCategory: "Category",
	chartChange: "Change",
	chartData: "Chart data",
	chartMarkAt: "{label} at {value}",
	chartNoValue: "no value",
	chartPrevious: "Previous period",
	chartResetZoom: "Reset zoom",
	chartSelectionRange: "Range {from} to {to}. Press Enter to apply or Escape to cancel.",
	chartSelectionStart: "Range starts at {from}. Move to the end, then press Enter.",
	chartSummaryCompare: "Compared with {previous}: {change}.",
	chartSummaryLayers: {
		one: "{label}: one layer, {top}. Total {first} at the start, {last} at the end.",
		other: "{label}: {count} layers. Largest: {top} ({share}). Total {first} at the start, {last} at the end.",
		by: "count"
	},
	chartTotal: "Total",
	chartZoomed: "Showing {from} to {to}",
	table: "Table"
}), T();
function K(e) {
	return e instanceof Date ? e.getTime() : typeof e == "number" ? e : typeof e == "string" ? Date.parse(e) : NaN;
}
var q = class extends t {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: l
		},
		series: {
			attribute: !1,
			hasChanged: l
		},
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
		compare: {
			attribute: !1,
			hasChanged: l
		},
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
		tooltipFields: {
			attribute: "tooltip-fields",
			converter: B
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
		persistKey: { attribute: "persist-key" },
		gaps: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new s(this);
	chart = new W(this);
	hot = -1;
	active = 0;
	ring = !1;
	order = [];
	view = [];
	viewStart = 0;
	cmpOrder = [];
	sub = !1;
	brush = new v((e, t) => this.applyRange(e, t));
	markPoints = [];
	hotMark = null;
	markFocus = 0;
	layoutCache = null;
	get defaultVariant() {
		return "line";
	}
	constructor() {
		super(), this.data = [], this.series = [], this.x = "date", this.variant = this.defaultVariant, this.zero = !1, this.labels = !1, this.seriesLabels = "auto", this.table = !1, this.bare = !1, this.selectable = !1, this.showSummary = !1, this.range = null, this.yDirection = "up", this.toggleable = !1, this.gaps = "break";
	}
	shown = null;
	stored = new A(this, () => this.toggleable && this.persistKey && `chart-series:${this.persistKey}`, { onChange: (e) => {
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
		this.shown = i, this.stored.set(i), this.hot = -1, this.chart.hideTooltip(), this.requestUpdate(), _(this, "change", { visible: i });
	}
	get filled() {
		return this.variant !== "line";
	}
	get stackMode() {
		return "none";
	}
	reset() {
		this.range && (this.range = null, this.brush.cancel(), this.chart.hideTooltip(), _(this, "select", {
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
		_(this, "select", a, !0) && (this.range = [n, r], this.chart.hideTooltip()), this.requestUpdate();
	}
	static styles = [
		n,
		...ne,
		i`
    .plot { height: var(--bk-chart-height); }
    .line { fill: none; stroke: var(--_bk-chart-c); stroke-width: var(--bk-chart-line-width); stroke-linejoin: round; stroke-linecap: round; }
    .area { fill: var(--_bk-chart-c); opacity: var(--bk-chart-area-opacity); stroke: none; }
    .dot { fill: var(--_bk-chart-c); stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: var(--bk-chart-ring); }
    .crosshair { stroke: var(--bk-chart-axis); stroke-width: 1; shape-rendering: crispEdges; pointer-events: none; }
    .gap { stroke-dasharray: var(--bk-chart-line-gap-dash, none); }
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
		M
	];
	get effectiveSeries() {
		return L(this.series, this.data, this.x);
	}
	get effectiveXType() {
		return this.xType ? this.xType : this.chart.keep("xType", () => this.readXType());
	}
	readXType() {
		let e = this.data?.find((e) => e?.[this.x] !== void 0 && e?.[this.x] !== null)?.[this.x];
		return e instanceof Date ? "time" : typeof e == "string" ? /^\d{4}-\d{2}(-\d{2})?([T ][\d:.]+)?(Z|[+-][\d:]+)?$/.test(e) && !Number.isNaN(Date.parse(e)) ? "time" : "category" : typeof e == "number" ? "linear" : "category";
	}
	xValue(e, t, n) {
		return n === "category" ? t : n === "time" ? K(e[this.x]) : U(e[this.x]) ?? NaN;
	}
	computeSubDay() {
		if (this.effectiveXType !== "time") return !1;
		let e = (this.data ?? []).map((e) => K(e[this.x])).filter(Number.isFinite).sort((e, t) => e - t);
		for (let t = 1; t < e.length; t++) if (e[t] - e[t - 1] < 864e5 && e[t] !== e[t - 1]) return !0;
		return e.some((e) => {
			let t = new Date(e);
			return t.getHours() + t.getMinutes() !== 0;
		});
	}
	xText(e) {
		let t = this.effectiveXType, n = e?.[this.x];
		return t === "time" ? x(this.i18n.locale, K(n), this.xFormat, this.sub) : t === "linear" ? b(this.i18n.locale, U(n)) : n == null ? "" : String(n);
	}
	fmt(e) {
		return b(this.i18n.locale, e, this.valueFormat);
	}
	valueText(e) {
		return e === null ? p(this.i18n.locale, "chartNoValue") : this.fmt(e);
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
		return n && r ? U(n[r.key]) : null;
	}
	layout() {
		let e = this.chart.width, t = this.chart.height, n = this.chart.specs, r = n.labelSize, i = n.font, a = this.i18n.locale, o = this.effectiveSeries, s = this.data ?? [], c = this.effectiveXType, l = this.view, G = this.stackMode, _ = l.map((e) => this.xValue(s[e], e, c)), T = new Set(this.visibleKeys), p = o.map((e) => T.has(e.key)), B = o.map((e, t) => l.map((n) => p[t] ? U(s[n][e.key]) : null)), z = this.compare?.length ? o.map((e, t) => l.map((e, n) => p[t] ? this.compareAt(t, n) : null)) : null, g = l.map((e, t) => B.reduce((e, n) => e + Math.max(0, n[t] ?? 0), 0)), R = B;
		if (G !== "none") {
			let e = l.map(() => 0);
			R = B.map((t) => t.map((t, n) => (e[n] += Math.max(0, t ?? 0), G === "percent" ? g[n] ? e[n] / g[n] : 0 : e[n])));
		}
		let v = 1e400, b = -1e400;
		for (let e of R) for (let t of e) t !== null && (v = Math.min(v, t), b = Math.max(b, t));
		for (let e of z ?? []) for (let t of e) t !== null && (v = Math.min(v, t), b = Math.max(b, t));
		let x = k(this), A = te(x);
		A && (v = Math.min(v, A[0]), b = Math.max(b, A[1])), Number.isFinite(v) || (v = 0, b = 1);
		let S = r / 2 + 2, D = t - (r + 10 + n.clear), C = Math.max(2, Math.round((D - S) / 48)), j = G !== "percent" && [...B, ...z ?? []].every((e) => e.every((e) => e === null || Number.isInteger(e))), M = this.down, N = Number.isFinite(this.min) ? Math.min(v, this.min) : M && j ? v : NaN;
		Number.isFinite(N) && (v = N);
		let P = G === "percent" ? f(0, 1, Math.min(C, 5)) : f(v, b, C, this.zero || this.filled && !M || G !== "none", j), F = G === "none" && Number.isFinite(N) && N >= P.min && !this.zero ? ee(P, N) : P, I = w(a, F.ticks, G === "percent" ? { style: "percent" } : this.valueFormat), L = Math.ceil(Math.max(...F.ticks.map((e) => V(I(e), r, i))) + 8), d = p.filter(Boolean).length, h = R.map((e, t) => {
			if (!p[t]) return -1;
			for (let t = e.length - 1; t >= 0; t--) if (e[t] !== null) return t;
			return -1;
		}), m = o.map((e, t) => {
			let n = [];
			return d >= 2 && d <= 4 && this.seriesLabels !== "none" && n.push(e.label), this.labels && h[t] >= 0 && n.push(this.fmt(B[t][h[t]])), n.join(" ");
		}), H = E([F.min, F.max], M ? [S, D] : [D, S]), ne = (e) => {
			let t = h[e];
			return t < 0 ? NaN : H(G === "none" ? R[e][t] : (R[e][t] + (e ? R[e - 1][t] : 0)) / 2);
		}, W = o.map((e, t) => ({
			j: t,
			y: ne(t),
			text: m[t],
			i: h[t]
		})).filter((e) => e.text && Number.isFinite(e.y)), u = W.map((e) => e.y).sort((e, t) => e - t);
		u.some((e, t) => t && e - u[t - 1] < r + 2) && (W = []);
		let K = Math.max(0, ...W.map((e) => V(e.text, r, i))), q = e - Math.max(8, K ? K + 12 : 0);
		q - L < 160 && (q = e - 8, W = []);
		let J = _[0] ?? 0, Y = _[_.length - 1] ?? 1, X = E(J === Y ? [J - 1, Y + 1] : [J, Y], [L, q]), Z = [], Q = (e) => V(e.text, r, i), re = (t) => t.x - Q(t) / 2 >= 0 && t.x + Q(t) / 2 <= e, $ = Math.max(2, Math.floor((q - L) / 90));
		if (c === "time") {
			let e = O(J, Y, $), t = y(a, e.unit);
			Z = e.ticks.map((e, n) => ({
				x: X(e),
				text: t(e, n)
			}));
		} else if (c === "linear") for (let e = $; e <= $ + 4; e++) {
			let t = f(J, Y, e, !1), n = w(a, t.ticks), r = t.ticks.filter((e) => e >= J && e <= Y).map((e) => ({
				x: X(e),
				text: n(e)
			})).filter(re), i = r.every((e, t) => !t || e.x - r[t - 1].x >= (Q(e) + Q(r[t - 1])) / 2 + 8);
			if ((e === $ || i) && (Z = r), Z.length > 1) break;
		}
		else {
			let e = l.map((e) => this.xText(s[e])), t = Math.max(0, ...e.map((e) => V(e, r, i))), n = l.length > 1 ? (q - L) / (l.length - 1) : q - L, a = Math.max(1, Math.ceil((t + 12) / Math.max(1, n)));
			Z = e.map((e, t) => ({
				x: X(t),
				text: e
			})).filter((e, t) => t % a === 0);
		}
		Z = Z.filter(re);
		let ie = W.map((e) => ({
			...e,
			x: X(_[e.i])
		}));
		return {
			W: e,
			H: t,
			x0: L,
			x1: q,
			y0: S,
			y1: D,
			xs: _,
			vals: R,
			raw: B,
			cmp: z,
			totals: g,
			marks: x,
			stack: G,
			ticks: F,
			fmtTick: I,
			yScale: H,
			xScale: X,
			xTicks: Z,
			ends: ie,
			series: o,
			type: c,
			on: p,
			down: M
		};
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.i18n.locale, t = new Set(this.visibleKeys), n = this.effectiveSeries.filter((e) => t.has(e.key)), r = this.view;
		if (!r.length || !n.length) return "";
		let i = this.data, a = r.map((e) => this.xText(i[e])), o = (e) => this.fmt(e), s = [];
		if (this.stackMode === "none") n.slice(0, 4).forEach((t) => s.push(P(e, t.label, r.map((e, n) => ({
			at: a[n],
			value: U(i[e][t.key])
		})), o, this.down ? "down" : "up")));
		else {
			let t = r.map((e) => n.reduce((t, n) => t + Math.max(0, U(i[e][n.key]) ?? 0), 0)), a = n.map((e) => r.reduce((t, n) => t + Math.max(0, U(i[n][e.key]) ?? 0), 0)), c = a.reduce((e, t) => e + t, 0), l = a.indexOf(Math.max(...a));
			s.push(p(e, "chartSummaryLayers", {
				label: this.heading || p(e, "chartData"),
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
			let t = this.effectiveSeries.indexOf(n[0]), a = r.reduce((e, t) => e + (U(i[t][n[0].key]) ?? 0), 0), c = r.reduce((e, n, r) => e + (this.compareAt(t, r) ?? 0), 0), l = this.down ? I(e, a / r.length, c / r.length, o) : F(e, a, c, o);
			s.push(p(e, "chartSummaryCompare", {
				previous: this.compareLabel || p(e, "chartPrevious"),
				change: l
			}));
		}
		let c = this.sub;
		return s.push(C(e, k(this), (e) => this.fmt(e), (t) => this.effectiveXType === "time" ? x(e, K(t), this.xFormat, c) : String(t))), s.filter(Boolean).join(" ");
	}
	pointLabel(e) {
		let t = this.data[this.view[e]], n = new Set(this.visibleKeys), r = this.effectiveSeries.filter((e) => n.has(e.key)).map((e) => `${e.label} ${this.valueText(U(t[e.key]))}`), i = z(this.tooltipFields).map((e) => `${g(e)} ${R(this.i18n.locale, t, e)}`);
		return `${this.xText(t)}: ${r.concat(i).join(", ")}`;
	}
	tooltipAt(e, t) {
		let n = this.i18n.locale, r = this.data[this.view[e]], i = this.effectiveSeries, a = [], o = (e, r) => (t.down ? I : F)(n, e, r, (e) => this.fmt(e));
		i.forEach((s, c) => {
			if (!t.on[c]) return;
			let l = H(s, c, i.length), G = U(r[s.key]), _ = t.stack === "percent" && G !== null && t.totals[e] ? ` · ${S(n, Math.max(0, G) / t.totals[e], 1)}` : "", T = t.down && !t.cmp && e > 0 ? t.raw[c][e - 1] : null, B = G !== null && T !== null ? ` (${o(G, T)})` : "";
			a.push({
				label: s.label,
				value: this.valueText(G) + _ + B,
				color: l,
				marker: t.stack === "none" ? "line" : "rect"
			});
			let z = t.cmp?.[c][e];
			if (t.cmp && z !== void 0) {
				let e = G !== null && z !== null ? ` (${o(G, z)})` : "";
				a.push({
					label: `${i.length > 1 ? `${s.label} · ` : ""}${this.compareLabel || p(n, "chartPrevious")}`,
					value: this.valueText(z) + e,
					color: l,
					marker: "line"
				});
			}
		}), t.stack !== "none" && i.length > 1 && a.push({
			label: p(n, "chartTotal"),
			value: this.fmt(t.totals[e])
		});
		for (let e of z(this.tooltipFields)) a.push({
			label: g(e),
			value: R(n, r, e)
		});
		return {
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
		return D(t.xs, t.xScale.invert(n));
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
		return this.effectiveXType === "time" ? x(this.i18n.locale, K(t), this.xFormat, this.sub) : String(t);
	}
	fireMark(e, t) {
		let n = t.spec.el;
		return _(this, "mark", {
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
					color: N(n.spec.tone)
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
		let t = this.chart.specs.hitMin, n = this.i18n.locale, r = Math.min(this.markFocus, e.length - 1);
		return e.map((e, i) => {
			let a = Math.max(e.box.w, t), s = Math.max(e.box.h, t), c = Math.round(e.box.x + e.box.w / 2 - a / 2), l = Math.round(e.box.y + e.box.h / 2 - s / 2);
			return o`<rect class="mark-hit" data-m=${i} role="button" tabindex=${i === r ? 0 : -1}
        aria-label=${p(n, "chartMarkAt", {
				label: e.spec.label || e.spec.short,
				value: this.markAt(e)
			})}
        x=${c} y=${l} width=${a} height=${s}
        @pointerenter=${() => this.markEnter(i)} @pointerleave=${(e) => this.markLeave(e, i)}
        @pointerdown=${(e) => e.stopPropagation()} @click=${() => this.fireMark("select", e)}
        @focus=${() => this.markEnter(i, !0)} @blur=${(e) => this.markLeave(e, i)}></rect>`;
		});
	}
	tableModel() {
		let e = this.i18n.locale, t = this.effectiveSeries, n = this.stackMode !== "none" && t.length > 1, r = this.compareLabel || p(e, "chartPrevious"), i = !!this.compare?.length, a = [this.xLabel || p(e, "chartCategory")];
		for (let n of t) a.push(n.label), i && a.push(`${n.label} · ${r}`, `${n.label} · ${p(e, "chartChange")}`);
		n && a.push(p(e, "chartTotal"));
		let o = z(this.tooltipFields);
		for (let e of o) a.push(g(e));
		let s = this.order.map((r, a) => {
			let s = [this.xText(this.data[r])];
			t.forEach((t, n) => {
				let o = U(this.data[r][t.key]);
				if (s.push(this.fmt(o)), i) {
					let t = this.compareAt(n, a - this.viewStart);
					s.push(this.fmt(t), o !== null && t !== null ? (this.down ? I : F)(e, o, t, (e) => this.fmt(e)) : "–");
				}
			}), n && s.push(this.fmt(t.reduce((e, t) => e + Math.max(0, U(this.data[r][t.key]) ?? 0), 0)));
			for (let t of o) s.push(R(e, this.data[r], t));
			return s;
		});
		return {
			caption: this.heading || p(e, "chartData"),
			columns: a,
			rows: s
		};
	}
	renderPlot() {
		if (!this.chart.width || !this.chart.height) return a`<div class="plot" part="plot"></div>`;
		let e = this.i18n.locale, t = this.chart.specs, n = t.labelSize, r = t.font;
		if (!this.view.length || !this.effectiveSeries.length) return this.layoutCache = null, u(e, this.chart.width, this.chart.height);
		let i = this.chart.keep("layout", () => this.layout());
		this.layoutCache = i;
		let { xScale: s, yScale: l } = i, _ = i.down ? i.y1 : l(Math.max(i.ticks.min, Math.min(0, i.ticks.max))), T = i.ticks.ticks.map((e) => o`<line class=${e === 0 && !i.down ? "axis" : "grid"} x1=${i.x0} x2=${i.x1} y1=${Math.round(l(e)) + .5} y2=${Math.round(l(e)) + .5}></line>
      <text class="tick" x=${i.x0 - 8} y=${l(e)} dy="0.32em" text-anchor="end">${i.fmtTick(e)}</text>`), B = i.xTicks.map((e) => o`<text class="tick" x=${e.x} y=${i.y1 + n + 4 + t.clear} text-anchor="middle">${e.text}</text>`), z = i.ticks.min !== 0 || i.down ? o`<line class="axis" x1=${i.x0} x2=${i.x1} y1=${Math.round(i.y1) + .5} y2=${Math.round(i.y1) + .5}></line>` : c, g = (e) => e.map(([e, t]) => `${e.toFixed(1)},${t.toFixed(1)}`).join("L"), R = (e) => {
			let t = [], n = [];
			return e.forEach((e, r) => {
				e === null ? (n.length && t.push(n), n = []) : n.push([s(i.xs[r]), l(e)]);
			}), n.length && t.push(n), t;
		}, v = i.series.map((e, n) => {
			if (!i.on[n]) return c;
			let r = { "--_bk-chart-c": H(e, n, i.series.length) }, a = m(e, n);
			if (i.stack !== "none") {
				let e = i.xs.map((e, t) => [s(e), l(i.vals[n][t])]), t = i.xs.map((e, t) => [s(e), n ? l(i.vals[n - 1][t]) : _]).reverse();
				return o`<g style=${G(r)}><path class="layer" data-slot=${a} d=${`M${g(e)}L${g(t)}Z`}></path></g>`;
			}
			let T = R(i.vals[n]), p = T.filter((e) => e.length > 1).map((e) => `M${g(e)}`).join(""), B = (e.gaps ?? this.gaps) === "connect", z = B ? T.slice(1).map((e, t) => `M${g([T[t][T[t].length - 1], e[0]])}`).join("") : "", v = B && T.length > 1 ? [T.flat()] : T.filter((e) => e.length > 1), y = this.filled ? v.map((e) => `M${e[0][0].toFixed(1)},${_}L${g(e)}L${e[e.length - 1][0].toFixed(1)},${_}Z`).join("") : "", b = T.filter((e) => e.length === 1).map(([[e, n]]) => o`<circle class="dot" cx=${e} cy=${n} r=${t.marker / 2}></circle>`), x = i.cmp ? R(i.cmp[n]).filter((e) => e.length > 1).map((e) => `M${g(e)}`).join("") : "";
			return o`<g style=${G(r)}>${y ? o`<path class="area" d=${y}></path>` : c}${x ? o`<path class="line compare" d=${x}></path>` : c}<path class="line" data-slot=${a} d=${p}></path>${z ? o`<path class="line gap" d=${z}></path>` : c}${b}</g>`;
		}), y = i.type, b = y === "category" ? this.view.map((e) => this.xText(this.data[e])) : [], x = this.hotMark ? i.marks.map((e) => e.el === this.hotMark ? {
			...e,
			active: !0
		} : e) : i.marks, w = j(x, {
			vertical: !0,
			inset: t.clear,
			hitMin: t.hitMin,
			x0: i.x0,
			x1: i.x1,
			y0: i.y0,
			y1: i.y1,
			fs: n,
			font: r,
			value: l,
			fmt: (e) => this.fmt(e),
			span: (e) => {
				let t;
				if (t = y === "category" ? b.indexOf(String(e)) : y === "time" ? K(e) : U(e) ?? NaN, !Number.isFinite(t) || t < 0) return null;
				let n = s(t);
				return [n, n];
			}
		}, e), A = i.ends.map((e) => o`<text x=${e.x + 8} y=${e.y} dy="0.32em">${e.text}</text>`), S = this.brush.span, f = S && this.selectable ? o`<rect class="selection" x=${s(i.xs[S[0]])} y=${i.y0} width=${Math.max(1, s(i.xs[S[1]]) - s(i.xs[S[0]]))} height=${i.y1 - i.y0}></rect>` : c, E = this.hot, ee = E >= 0 && E < i.xs.length ? o`<line class=${this.ring ? "focus" : "crosshair"} x1=${Math.round(s(i.xs[E])) + .5} x2=${Math.round(s(i.xs[E])) + .5} y1=${i.y0} y2=${i.y1}></line>
      ${i.series.map((e, n) => !i.on[n] || i.vals[n][E] === null ? c : o`<circle class="dot" style=${G({ "--_bk-chart-c": H(e, n, i.series.length) })}
        cx=${s(i.xs[E])} cy=${l(i.vals[n][E])} r=${t.marker / 2 + t.ring / 2}></circle>`)}` : c, D = i.xs.length, O = i.xs.map((e, t) => {
			let n = t ? (s(i.xs[t - 1]) + s(e)) / 2 : i.x0, r = t < D - 1 ? (s(e) + s(i.xs[t + 1])) / 2 : i.x1;
			return o`<rect class="band" data-i=${t} role="img" aria-label=${this.pointLabel(t)} tabindex=${t === this.active ? 0 : -1}
        x=${n} y=${i.y0} width=${Math.max(1, r - n)} height=${i.y1 - i.y0} @focus=${(e) => this.onFocus(e, t)} @blur=${this.onBlur}></rect>`;
		});
		return a`<div class="plot" part="plot">
      <svg width=${i.W} height=${i.H} role="group" aria-label=${this.heading || p(e, "chartData")}
        @pointermove=${this.onMove} @pointerleave=${this.onLeave} @pointerdown=${this.onDown} @pointerup=${this.onUp} @keydown=${this.onKey}>
        ${i.stack === "none" ? c : h()}
        <g aria-hidden="true">${T}${z}${B}</g>
        <g aria-hidden="true">${w.back}${f}${v}${w.front}${A}${ee}</g>
        <g>${O}</g>
        <g>${this.renderMarkHits(w.points)}</g>
      </svg>
    </div>`;
	}
	selectionStatus() {
		if (!this.selectable) return;
		let e = this.i18n.locale, t = this.brush.span, n = (e) => this.xText(this.data[this.view[e]] ?? {});
		return t ? t[0] === t[1] ? p(e, "chartSelectionStart", { from: n(t[0]) }) : p(e, "chartSelectionRange", {
			from: n(t[0]),
			to: n(t[1])
		}) : this.range ? p(e, "chartZoomed", {
			from: n(0),
			to: n(this.view.length - 1)
		}) : "";
	}
	render() {
		let e = this.i18n.locale, t = this.effectiveSeries, n = !!this.compare?.length && this.stackMode === "none", r = this.toggleable ? new Set(this.visibleKeys) : null, i = t.map((e, n) => ({
			label: e.label,
			color: H(e, n, t.length),
			pressed: r ? r.has(e.key) : void 0
		}));
		n && i.push({
			label: this.compareLabel || p(e, "chartPrevious"),
			color: i[0]?.color,
			pattern: "dashed"
		});
		let o = i.length >= 2 ? a`<bk-chart-legend marker=${this.stackMode === "none" ? "line" : "rect"} .items=${i} @change=${this.onLegend}></bk-chart-legend>` : c, s = this.range ? a`<div class="tools"><button type="button" class="toggle interactive" part="reset" @click=${() => this.reset()}>${p(e, "chartResetZoom")}</button></div>` : c;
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
			legend: o,
			plot: this.renderPlot(),
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary,
			tools: s,
			status: this.selectionStatus()
		});
	}
};
e("bk-chart-line", q);
export { q as BkChartLine };
