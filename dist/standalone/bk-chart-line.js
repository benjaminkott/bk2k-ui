import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/guard-Cd8hr6Ei.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import { a as e, n as t, s as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t as a } from "./chunks/define-DGRS8iyw.js";
import { t as o } from "./chunks/same-data-Cn9XjJGn.js";
import { t as s } from "./chunks/style-map-BYZZXTL2.js";
import { c, t as l } from "./chunks/i18n-B_REup1t.js";
import { t as u } from "./chunks/styles-BzahBZEO.js";
import { n as L } from "./chunks/events-CslF_ewR.js";
import { r as f } from "./chunks/chart-tokens-Dj0XLP24.js";
import { t as p } from "./chunks/i18n-BoLYGHaZ.js";
import { a as z, i as R, n as g, r as _, t as v } from "./chunks/brush-CM0xJrLZ.js";
import { a as y, i as b, r as x, t as S } from "./chunks/format-Z9fhsxPC.js";
import { i as C } from "./chunks/intl-B_XMJ9rF.js";
import { a as w, n as T, o as E, r as D, s as ee } from "./chunks/scale-OaxuIBya.js";
import { a as O, i as k, n as te, o as A, r as j, t as M } from "./chunks/marks-CN9HJH8u.js";
import { i as N, n as P, r as F } from "./chunks/summary-Dcd84kco.js";
import { a as I, d, h, m, o as B, p as V, r as H, s as U, t as ne, u as W } from "./chunks/frame-BHZ1YTRe.js";
import "./bk-chart-legend.js";
import { t as G } from "./chunks/state-C-udOcvX.js";
import "./chunks/compare-CNDQujtZ.js";
// dist/components/bk-chart-line.js
c("en", "components/bk-chart-line", {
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
}), f();
function K(e) {
	return e instanceof Date ? e.getTime() : typeof e == "number" ? e : typeof e == "string" ? Date.parse(e) : NaN;
}
var q = class extends i {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: o
		},
		series: {
			attribute: !1,
			hasChanged: o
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
			hasChanged: o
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
			converter: z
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
	i18n = new l(this);
	chart = new ne(this);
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
	stored = new G(this, () => this.toggleable && this.persistKey && `chart-series:${this.persistKey}`, { onChange: (e) => {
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
		this.shown = i, this.stored.set(i), this.hot = -1, this.chart.hideTooltip(), this.requestUpdate(), L(this, "change", { visible: i });
	}
	get filled() {
		return this.variant !== "line";
	}
	get stackMode() {
		return "none";
	}
	reset() {
		this.range && (this.range = null, this.brush.cancel(), this.chart.hideTooltip(), L(this, "select", {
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
		L(this, "select", a, !0) && (this.range = [n, r], this.chart.hideTooltip()), this.requestUpdate();
	}
	static styles = [
		u,
		...H,
		r`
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
		j
	];
	get effectiveSeries() {
		return I(this.series, this.data, this.x);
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
		let e = this.chart.width, t = this.chart.height, n = this.chart.specs, r = n.labelSize, i = n.font, a = this.i18n.locale, o = this.effectiveSeries, s = this.data ?? [], c = this.effectiveXType, l = this.view, u = this.stackMode, L = l.map((e) => this.xValue(s[e], e, c)), f = new Set(this.visibleKeys), p = o.map((e) => f.has(e.key)), z = o.map((e, t) => l.map((n) => p[t] ? U(s[n][e.key]) : null)), R = this.compare?.length ? o.map((e, t) => l.map((e, n) => p[t] ? this.compareAt(t, n) : null)) : null, g = l.map((e, t) => z.reduce((e, n) => e + Math.max(0, n[t] ?? 0), 0)), _ = z;
		if (u !== "none") {
			let e = l.map(() => 0);
			_ = z.map((t) => t.map((t, n) => (e[n] += Math.max(0, t ?? 0), u === "percent" ? g[n] ? e[n] / g[n] : 0 : e[n])));
		}
		let v = 1e400, b = -1e400;
		for (let e of _) for (let t of e) t !== null && (v = Math.min(v, t), b = Math.max(b, t));
		for (let e of R ?? []) for (let t of e) t !== null && (v = Math.min(v, t), b = Math.max(b, t));
		let x = O(this), C = te(x);
		C && (v = Math.min(v, C[0]), b = Math.max(b, C[1])), Number.isFinite(v) || (v = 0, b = 1);
		let D = r / 2 + 2, k = t - (r + 10 + n.clear), A = Math.max(2, Math.round((k - D) / 48)), j = u !== "percent" && [...z, ...R ?? []].every((e) => e.every((e) => e === null || Number.isInteger(e))), M = this.down, N = Number.isFinite(this.min) ? Math.min(v, this.min) : M && j ? v : NaN;
		Number.isFinite(N) && (v = N);
		let P = u === "percent" ? w(0, 1, Math.min(A, 5)) : w(v, b, A, this.zero || this.filled && !M || u !== "none", j), F = u === "none" && Number.isFinite(N) && N >= P.min && !this.zero ? E(P, N) : P, I = S(a, F.ticks, u === "percent" ? { style: "percent" } : this.valueFormat), d = Math.ceil(Math.max(...F.ticks.map((e) => B(I(e), r, i))) + 8), h = p.filter(Boolean).length, m = _.map((e, t) => {
			if (!p[t]) return -1;
			for (let t = e.length - 1; t >= 0; t--) if (e[t] !== null) return t;
			return -1;
		}), V = o.map((e, t) => {
			let n = [];
			return h >= 2 && h <= 4 && this.seriesLabels !== "none" && n.push(e.label), this.labels && m[t] >= 0 && n.push(this.fmt(z[t][m[t]])), n.join(" ");
		}), H = T([F.min, F.max], M ? [D, k] : [k, D]), ne = (e) => {
			let t = m[e];
			return t < 0 ? NaN : H(u === "none" ? _[e][t] : (_[e][t] + (e ? _[e - 1][t] : 0)) / 2);
		}, W = o.map((e, t) => ({
			j: t,
			y: ne(t),
			text: V[t],
			i: m[t]
		})).filter((e) => e.text && Number.isFinite(e.y)), G = W.map((e) => e.y).sort((e, t) => e - t);
		G.some((e, t) => t && e - G[t - 1] < r + 2) && (W = []);
		let K = Math.max(0, ...W.map((e) => B(e.text, r, i))), q = e - Math.max(8, K ? K + 12 : 0);
		q - d < 160 && (q = e - 8, W = []);
		let J = L[0] ?? 0, Y = L[L.length - 1] ?? 1, X = T(J === Y ? [J - 1, Y + 1] : [J, Y], [d, q]), Z = [], Q = (e) => B(e.text, r, i), re = (t) => t.x - Q(t) / 2 >= 0 && t.x + Q(t) / 2 <= e, $ = Math.max(2, Math.floor((q - d) / 90));
		if (c === "time") {
			let e = ee(J, Y, $), t = y(a, e.unit);
			Z = e.ticks.map((e, n) => ({
				x: X(e),
				text: t(e, n)
			}));
		} else if (c === "linear") for (let e = $; e <= $ + 4; e++) {
			let t = w(J, Y, e, !1), n = S(a, t.ticks), r = t.ticks.filter((e) => e >= J && e <= Y).map((e) => ({
				x: X(e),
				text: n(e)
			})).filter(re), i = r.every((e, t) => !t || e.x - r[t - 1].x >= (Q(e) + Q(r[t - 1])) / 2 + 8);
			if ((e === $ || i) && (Z = r), Z.length > 1) break;
		}
		else {
			let e = l.map((e) => this.xText(s[e])), t = Math.max(0, ...e.map((e) => B(e, r, i))), n = l.length > 1 ? (q - d) / (l.length - 1) : q - d, a = Math.max(1, Math.ceil((t + 12) / Math.max(1, n)));
			Z = e.map((e, t) => ({
				x: X(t),
				text: e
			})).filter((e, t) => t % a === 0);
		}
		Z = Z.filter(re);
		let ie = W.map((e) => ({
			...e,
			x: X(L[e.i])
		}));
		return {
			W: e,
			H: t,
			x0: d,
			x1: q,
			y0: D,
			y1: k,
			xs: L,
			vals: _,
			raw: z,
			cmp: R,
			totals: g,
			marks: x,
			stack: u,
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
		if (this.stackMode === "none") n.slice(0, 4).forEach((t) => s.push(N(e, t.label, r.map((e, n) => ({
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
			let t = this.effectiveSeries.indexOf(n[0]), a = r.reduce((e, t) => e + (U(i[t][n[0].key]) ?? 0), 0), c = r.reduce((e, n, r) => e + (this.compareAt(t, r) ?? 0), 0), l = this.down ? F(e, a / r.length, c / r.length, o) : P(e, a, c, o);
			s.push(p(e, "chartSummaryCompare", {
				previous: this.compareLabel || p(e, "chartPrevious"),
				change: l
			}));
		}
		let c = this.sub;
		return s.push(k(e, O(this), (e) => this.fmt(e), (t) => this.effectiveXType === "time" ? x(e, K(t), this.xFormat, c) : String(t))), s.filter(Boolean).join(" ");
	}
	pointLabel(e) {
		let t = this.data[this.view[e]], n = new Set(this.visibleKeys), r = this.effectiveSeries.filter((e) => n.has(e.key)).map((e) => `${e.label} ${this.valueText(U(t[e.key]))}`), i = R(this.tooltipFields).map((e) => `${g(e)} ${_(this.i18n.locale, t, e)}`);
		return `${this.xText(t)}: ${r.concat(i).join(", ")}`;
	}
	tooltipAt(e, t) {
		let n = this.i18n.locale, r = this.data[this.view[e]], i = this.effectiveSeries, a = [], o = (e, r) => (t.down ? F : P)(n, e, r, (e) => this.fmt(e));
		i.forEach((s, c) => {
			if (!t.on[c]) return;
			let l = V(s, c, i.length), u = U(r[s.key]), L = t.stack === "percent" && u !== null && t.totals[e] ? ` · ${C(n, Math.max(0, u) / t.totals[e], 1)}` : "", f = t.down && !t.cmp && e > 0 ? t.raw[c][e - 1] : null, z = u !== null && f !== null ? ` (${o(u, f)})` : "";
			a.push({
				label: s.label,
				value: this.valueText(u) + L + z,
				color: l,
				marker: t.stack === "none" ? "line" : "rect"
			});
			let R = t.cmp?.[c][e];
			if (t.cmp && R !== void 0) {
				let e = u !== null && R !== null ? ` (${o(u, R)})` : "";
				a.push({
					label: `${i.length > 1 ? `${s.label} · ` : ""}${this.compareLabel || p(n, "chartPrevious")}`,
					value: this.valueText(R) + e,
					color: l,
					marker: "line"
				});
			}
		}), t.stack !== "none" && i.length > 1 && a.push({
			label: p(n, "chartTotal"),
			value: this.fmt(t.totals[e])
		});
		for (let e of R(this.tooltipFields)) a.push({
			label: g(e),
			value: _(n, r, e)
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
		return L(this, "mark", {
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
					color: M(n.spec.tone)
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
        aria-label=${p(r, "chartMarkAt", {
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
		let e = this.i18n.locale, t = this.effectiveSeries, n = this.stackMode !== "none" && t.length > 1, r = this.compareLabel || p(e, "chartPrevious"), i = !!this.compare?.length, a = [this.xLabel || p(e, "chartCategory")];
		for (let n of t) a.push(n.label), i && a.push(`${n.label} · ${r}`, `${n.label} · ${p(e, "chartChange")}`);
		n && a.push(p(e, "chartTotal"));
		let o = R(this.tooltipFields);
		for (let e of o) a.push(g(e));
		let s = this.order.map((r, a) => {
			let s = [this.xText(this.data[r])];
			t.forEach((t, n) => {
				let o = U(this.data[r][t.key]);
				if (s.push(this.fmt(o)), i) {
					let t = this.compareAt(n, a - this.viewStart);
					s.push(this.fmt(t), o !== null && t !== null ? (this.down ? F : P)(e, o, t, (e) => this.fmt(e)) : "–");
				}
			}), n && s.push(this.fmt(t.reduce((e, t) => e + Math.max(0, U(this.data[r][t.key]) ?? 0), 0)));
			for (let t of o) s.push(_(e, this.data[r], t));
			return s;
		});
		return {
			caption: this.heading || p(e, "chartData"),
			columns: a,
			rows: s
		};
	}
	renderPlot() {
		if (!this.chart.width || !this.chart.height) return e`<div class="plot" part="plot"></div>`;
		let r = this.i18n.locale, i = this.chart.specs, a = i.labelSize, o = i.font;
		if (!this.view.length || !this.effectiveSeries.length) return this.layoutCache = null, W(r, this.chart.width, this.chart.height);
		let c = this.chart.keep("layout", () => this.layout());
		this.layoutCache = c;
		let { xScale: l, yScale: u } = c, L = c.down ? c.y1 : u(Math.max(c.ticks.min, Math.min(0, c.ticks.max))), f = c.ticks.ticks.map((e) => n`<line class=${e === 0 && !c.down ? "axis" : "grid"} x1=${c.x0} x2=${c.x1} y1=${Math.round(u(e)) + .5} y2=${Math.round(u(e)) + .5}></line>
      <text class="tick" x=${c.x0 - 8} y=${u(e)} dy="0.32em" text-anchor="end">${c.fmtTick(e)}</text>`), z = c.xTicks.map((e) => n`<text class="tick" x=${e.x} y=${c.y1 + a + 4 + i.clear} text-anchor="middle">${e.text}</text>`), R = c.ticks.min !== 0 || c.down ? n`<line class="axis" x1=${c.x0} x2=${c.x1} y1=${Math.round(c.y1) + .5} y2=${Math.round(c.y1) + .5}></line>` : t, g = (e) => e.map(([e, t]) => `${e.toFixed(1)},${t.toFixed(1)}`).join("L"), _ = (e) => {
			let t = [], n = [];
			return e.forEach((e, r) => {
				e === null ? (n.length && t.push(n), n = []) : n.push([l(c.xs[r]), u(e)]);
			}), n.length && t.push(n), t;
		}, v = c.series.map((e, r) => {
			if (!c.on[r]) return t;
			let a = { "--_bk-chart-c": V(e, r, c.series.length) }, o = m(e, r);
			if (c.stack !== "none") {
				let e = c.xs.map((e, t) => [l(e), u(c.vals[r][t])]), t = c.xs.map((e, t) => [l(e), r ? u(c.vals[r - 1][t]) : L]).reverse();
				return n`<g style=${s(a)}><path class="layer" data-slot=${o} d=${`M${g(e)}L${g(t)}Z`}></path></g>`;
			}
			let f = _(c.vals[r]), p = f.filter((e) => e.length > 1).map((e) => `M${g(e)}`).join(""), z = (e.gaps ?? this.gaps) === "connect", R = z ? f.slice(1).map((e, t) => `M${g([f[t][f[t].length - 1], e[0]])}`).join("") : "", v = z && f.length > 1 ? [f.flat()] : f.filter((e) => e.length > 1), y = this.filled ? v.map((e) => `M${e[0][0].toFixed(1)},${L}L${g(e)}L${e[e.length - 1][0].toFixed(1)},${L}Z`).join("") : "", b = f.filter((e) => e.length === 1).map(([[e, t]]) => n`<circle class="dot" cx=${e} cy=${t} r=${i.marker / 2}></circle>`), x = c.cmp ? _(c.cmp[r]).filter((e) => e.length > 1).map((e) => `M${g(e)}`).join("") : "";
			return n`<g style=${s(a)}>${y ? n`<path class="area" d=${y}></path>` : t}${x ? n`<path class="line compare" d=${x}></path>` : t}<path class="line" data-slot=${o} d=${p}></path>${R ? n`<path class="line gap" d=${R}></path>` : t}${b}</g>`;
		}), y = c.type, b = y === "category" ? this.view.map((e) => this.xText(this.data[e])) : [], x = this.hotMark ? c.marks.map((e) => e.el === this.hotMark ? {
			...e,
			active: !0
		} : e) : c.marks, S = A(x, {
			vertical: !0,
			inset: i.clear,
			hitMin: i.hitMin,
			x0: c.x0,
			x1: c.x1,
			y0: c.y0,
			y1: c.y1,
			fs: a,
			font: o,
			value: u,
			fmt: (e) => this.fmt(e),
			span: (e) => {
				let t;
				if (t = y === "category" ? b.indexOf(String(e)) : y === "time" ? K(e) : U(e) ?? NaN, !Number.isFinite(t) || t < 0) return null;
				let n = l(t);
				return [n, n];
			}
		}, r), C = c.ends.map((e) => n`<text x=${e.x + 8} y=${e.y} dy="0.32em">${e.text}</text>`), w = this.brush.span, T = w && this.selectable ? n`<rect class="selection" x=${l(c.xs[w[0]])} y=${c.y0} width=${Math.max(1, l(c.xs[w[1]]) - l(c.xs[w[0]]))} height=${c.y1 - c.y0}></rect>` : t, E = this.hot, D = E >= 0 && E < c.xs.length ? n`<line class=${this.ring ? "focus" : "crosshair"} x1=${Math.round(l(c.xs[E])) + .5} x2=${Math.round(l(c.xs[E])) + .5} y1=${c.y0} y2=${c.y1}></line>
      ${c.series.map((e, r) => !c.on[r] || c.vals[r][E] === null ? t : n`<circle class="dot" style=${s({ "--_bk-chart-c": V(e, r, c.series.length) })}
        cx=${l(c.xs[E])} cy=${u(c.vals[r][E])} r=${i.marker / 2 + i.ring / 2}></circle>`)}` : t, ee = c.xs.length, O = c.xs.map((e, t) => {
			let r = t ? (l(c.xs[t - 1]) + l(e)) / 2 : c.x0, i = t < ee - 1 ? (l(e) + l(c.xs[t + 1])) / 2 : c.x1;
			return n`<rect class="band" data-i=${t} role="img" aria-label=${this.pointLabel(t)} tabindex=${t === this.active ? 0 : -1}
        x=${r} y=${c.y0} width=${Math.max(1, i - r)} height=${c.y1 - c.y0} @focus=${(e) => this.onFocus(e, t)} @blur=${this.onBlur}></rect>`;
		});
		return e`<div class="plot" part="plot">
      <svg width=${c.W} height=${c.H} role="group" aria-label=${this.heading || p(r, "chartData")}
        @pointermove=${this.onMove} @pointerleave=${this.onLeave} @pointerdown=${this.onDown} @pointerup=${this.onUp} @keydown=${this.onKey}>
        ${c.stack === "none" ? t : h()}
        <g aria-hidden="true">${f}${R}${z}</g>
        <g aria-hidden="true">${S.back}${T}${v}${S.front}${C}${D}</g>
        <g>${O}</g>
        <g>${this.renderMarkHits(S.points)}</g>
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
		let n = this.i18n.locale, r = this.effectiveSeries, i = !!this.compare?.length && this.stackMode === "none", a = this.toggleable ? new Set(this.visibleKeys) : null, o = r.map((e, t) => ({
			label: e.label,
			color: V(e, t, r.length),
			pressed: a ? a.has(e.key) : void 0
		}));
		i && o.push({
			label: this.compareLabel || p(n, "chartPrevious"),
			color: o[0]?.color,
			pattern: "dashed"
		});
		let s = o.length >= 2 ? e`<bk-chart-legend marker=${this.stackMode === "none" ? "line" : "rect"} .items=${o} @change=${this.onLegend}></bk-chart-legend>` : t, c = this.range ? e`<div class="tools"><button type="button" class="toggle interactive" part="reset" @click=${() => this.reset()}>${p(n, "chartResetZoom")}</button></div>` : t;
		return d({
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
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary,
			tools: c,
			status: this.selectionStatus()
		});
	}
};
a("bk-chart-line", q);
export { q as BkChartLine };
