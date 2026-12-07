import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import { a as e, n as t, s as n, t as r, u as i } from "./chunks/lit-D8x-qXgH.js";
import { t as a } from "./chunks/style-map-BMvn17E7.js";
import { t as o } from "./chunks/if-defined-z_20pBRr.js";
import { t as s } from "./chunks/define-Bn9pvQ8I.js";
import { c, l, t as u } from "./chunks/i18n-BcvrIcOe.js";
import { t as d } from "./chunks/styles-DasXxGNe.js";
import { n as f } from "./chunks/events-CslF_ewR.js";
import { t as p } from "./chunks/link-B4wBIz9J.js";
import { r as m } from "./chunks/chart-tokens-DWrB_qhN.js";
import { t as h } from "./chunks/i18n-BoL_HsaT.js";
import { a as g, i as _, n as v, r as y, t as b } from "./chunks/brush-BlfTZisw.js";
import { a as x, i as S, n as C, t as w } from "./chunks/format-DEwvmPPd.js";
import { a as T, i as E, n as D, t as O } from "./chunks/scale-BcW5wHaU.js";
import { a as k, i as A, n as j, o as M, r as N } from "./chunks/marks-CSvWJui-.js";
import { n as P, t as F } from "./chunks/summary-Dj_eUYLS.js";
import { a as I, d as ee, h as L, i as R, m as te, n as z, o as B, p as V, r as ne, s as H, t as re, u as ie } from "./chunks/frame-DBPbmiwL.js";
import "./bk-chart-legend.js";
import "./chunks/grid-BV0_DQ5v.js";
// dist/components/bk-chart-bar.js
l("en", "components/bk-chart-bar", {
	chartCategory: "Category",
	chartCategoryDetail: "{category}, {detail}",
	chartChange: "Change",
	chartData: "Chart data",
	chartDetail: "Detail",
	chartMark: "{category}, {series}: {value}",
	chartNoValue: "no value",
	chartPrevious: "Previous period",
	chartResetZoom: "Reset zoom",
	chartSelectionRange: "Range {from} to {to}. Press Enter to apply or Escape to cancel.",
	chartSelectionStart: "Range starts at {from}. Move to the end, then press Enter.",
	chartSummaryCompare: "Compared with {previous}: {change}.",
	chartTotal: "Total",
	chartZoomed: "Showing {from} to {to}"
}), c("components/bk-chart-bar", { de: () => import("./chunks/bk-chart-bar-BJPE8w1i.js") }), m();
function ae(e, t, n) {
	let r = Math.round((e.max - e.min) / e.step), i = Math.round(-e.min / e.step);
	if (t = Math.min(0, t), n = Math.max(0, n), n > 0 && r - i <= 0 || t < 0 && i <= 0) return null;
	let a = Math.max(n > 0 ? n / (r - i) : 0, t < 0 ? -t / i : 0), o = E(a || 1, 1), s = Array.from({ length: r + 1 }, (e, t) => Number(((t - i) * o).toPrecision(12)));
	return {
		min: s[0],
		max: s[r],
		step: o,
		ticks: s
	};
}
var U = class extends r {
	static properties = {
		data: { attribute: !1 },
		series: { attribute: !1 },
		x: {},
		xLabel: { attribute: "x-label" },
		detail: {},
		detailLabel: { attribute: "detail-label" },
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		mode: {
			reflect: !0,
			useDefault: !0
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
		contiguous: {
			type: Boolean,
			reflect: !0
		},
		compare: { attribute: !1 },
		compareLabel: { attribute: "compare-label" },
		selectable: {
			type: Boolean,
			reflect: !0
		},
		href: {},
		target: {},
		rel: {},
		clickable: {
			type: Boolean,
			reflect: !0
		},
		current: { reflect: !0 },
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
		variant: {
			reflect: !0,
			useDefault: !0
		},
		valueFormat: {
			attribute: "value-format",
			type: Object
		},
		tooltipFields: {
			attribute: "tooltip-fields",
			converter: g
		}
	};
	i18n = new u(this);
	chart = new re(this);
	hot = null;
	active = {
		i: 0,
		j: 0
	};
	ring = !1;
	viewStart = 0;
	viewRows = [];
	layoutCache = null;
	brush = new b((e, t) => this.applyRange(e, t));
	links = new p(this);
	constructor() {
		super(), this.data = [], this.series = [], this.x = "label", this.orientation = "vertical", this.mode = "grouped", this.labels = !1, this.seriesLabels = "auto", this.contiguous = !1, this.table = !1, this.bare = !1, this.variant = "default", this.selectable = !1, this.clickable = !1, this.showSummary = !1, this.range = null;
	}
	reset() {
		this.range && (this.range = null, this.brush.cancel(), this.chart.hideTooltip(), f(this, "select", {
			from: null,
			to: null,
			fromIndex: -1,
			toIndex: -1
		}));
	}
	applyRange(e, t) {
		let n = this.viewStart + e, r = this.viewStart + t, i = {
			from: this.data[n]?.[this.x],
			to: this.data[r]?.[this.x],
			fromIndex: n,
			toIndex: r
		};
		f(this, "select", i, !0) && (this.range = [n, r], this.chart.hideTooltip()), this.requestUpdate();
	}
	get pickMode() {
		return this.selectable ? null : this.href === void 0 ? this.clickable ? "button" : null : "link";
	}
	rawKey(e) {
		return e instanceof Date ? e.toISOString() : e == null ? "" : String(e);
	}
	isCurrent(e) {
		let t = this.current;
		if (t == null || t === "") return !1;
		let n = e?.[this.x];
		return this.rawKey(n) === t || n instanceof Date && this.rawKey(n).startsWith(t) || this.category(e) === t;
	}
	categoryHref(e) {
		let t = this.href ?? "", n = (t) => t in e || t === "x", r = (t) => t in e ? e[t] : e[this.x], i = (e) => e == null || e === "", a = /^\{([\w-]+)\}$/.exec(t);
		if (a && n(a[1])) {
			let e = r(a[1]);
			return i(e) ? null : this.rawKey(e);
		}
		let o = !1, s = t.replace(/\{([\w-]+)\}/g, (e, t) => {
			if (!n(t)) return e;
			let a = r(t);
			return i(a) && (o = !0), encodeURIComponent(this.rawKey(a));
		});
		return o ? null : s;
	}
	isEmpty(e) {
		return this.effectiveSeries.every((t) => H(e?.[t.key]) === null);
	}
	detailText(e) {
		if (!this.detail) return "";
		let t = e?.[this.detail];
		return t instanceof Date ? S(this.i18n.locale, t.getTime()) : t == null ? "" : String(t);
	}
	categoryName(e) {
		let t = this.category(e), n = this.detailText(e);
		return n ? h(this.i18n.locale, "chartCategoryDetail", {
			category: t,
			detail: n
		}) : t;
	}
	get marksCurrent() {
		return this.pickMode !== null || this.current !== void 0 && this.current !== null && this.current !== "";
	}
	choose(e) {
		let t = this.viewStart + e, n = this.data[t]?.[this.x], r = {
			category: n,
			index: t,
			from: n,
			to: n,
			fromIndex: t,
			toIndex: t
		};
		f(this, "select", r, !0) && (this.current = this.rawKey(n));
	}
	categoryLabel(e) {
		let t = this.layoutCache?.bars.filter((t) => t.i === e) ?? [], n = t.map((e) => this.markLabel(e, !1)).join("; ");
		return this.extraFields.length && t.length ? `${n}; ${this.extraText(this.viewRows[e])}` : n;
	}
	static styles = [
		d,
		...ne,
		i`
    .plot { height: var(--bk-chart-height); }
    :host([orientation="horizontal"]) .plot { height: auto; }
    .ghost { fill: var(--_bk-chart-c); fill-opacity: var(--bk-chart-band-opacity); stroke: var(--_bk-chart-c); stroke-width: 1; }
    .selection { fill: var(--bk-accent-solid); fill-opacity: var(--bk-chart-band-opacity); stroke: var(--bk-accent-solid); stroke-width: 1; shape-rendering: crispEdges; pointer-events: none; }
    :host([selectable]) svg { touch-action: pan-y; }
    /* Categories as links or buttons: one box over the band of each category, its label included. */
    .cats { position: absolute; inset: 0; }
    .cat {
      position: absolute; display: block; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit;
      border-radius: var(--bk-chart-category-radius, var(--bk-radius-sm));
      --_bk-interactive-hover: var(--bk-chart-category-hover, var(--bk-hover));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    .mark.rest { fill: var(--bk-chart-bar-rest, var(--bk-chart-other)); }
    text.current { fill: var(--bk-chart-bar-current-label, var(--bk-text)); font-weight: var(--bk-weight-medium); }
    text.detail { fill: var(--bk-chart-bar-detail, var(--bk-chart-label)); }
    .current-mark { fill: var(--bk-chart-bar-current-mark, var(--bk-accent-solid)); }
    .stub { fill: none; stroke: var(--bk-chart-bar-stub, var(--bk-chart-axis)); stroke-width: 1; }
    .series-line { fill: none; stroke: var(--_bk-chart-c); stroke-width: var(--bk-chart-line-width); stroke-linejoin: round; stroke-linecap: round; pointer-events: none; }
    .dot { fill: var(--_bk-chart-c); stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: var(--bk-chart-ring); pointer-events: none; }
    .dot.hot { fill: oklch(from var(--_bk-chart-c) calc(l + 0.07) c h); }
    .dot.rest { fill: var(--bk-chart-bar-rest, var(--bk-chart-other)); }
    @media (forced-colors: active) {
      .series-line { stroke: Highlight; } .dot, .dot.hot, .dot.rest { fill: Highlight; stroke: Canvas; }
      .ghost { fill: none; stroke: CanvasText; } .selection { fill: Highlight; stroke: Highlight; }
      .mark.rest { fill: GrayText; }
      .current-mark { fill: Highlight; }
      .stub { stroke: GrayText; }
      .cat:hover { outline: var(--bk-border-width) solid Highlight; outline-offset: var(--bk-focus-offset-inset); }
    }
  `,
		N
	];
	get effectiveSeries() {
		return I(this.series, this.data, this.x);
	}
	category(e) {
		let t = e?.[this.x];
		return t instanceof Date ? S(this.i18n.locale, t.getTime()) : t == null ? "" : String(t);
	}
	fmt(e) {
		return x(this.i18n.locale, e, this.valueFormat);
	}
	fmtSeries(e, t) {
		return x(this.i18n.locale, t, e?.format ?? this.valueFormat);
	}
	isLine(e) {
		return e.type === "line" && this.orientation !== "horizontal";
	}
	get barSeriesCount() {
		return this.effectiveSeries.filter((e) => !this.isLine(e)).length;
	}
	willUpdate(e) {
		if ((e.has("data") || e.has("range")) && (this.range && this.range[1] >= (this.data?.length ?? 0) && (this.range = null), this.viewStart = this.range?.[0] ?? 0, this.viewRows = this.range ? (this.data ?? []).slice(this.range[0], this.range[1] + 1) : this.data ?? []), e.has("data") || e.has("series") || e.has("mode") || e.has("range")) {
			let e = this.viewRows.length, t = this.effectiveSeries.length;
			this.active = {
				i: Math.min(this.active.i, Math.max(0, e - 1)),
				j: Math.min(this.active.j, Math.max(0, t - 1))
			};
		}
	}
	layout() {
		let { width: e } = this.chart, t = this.chart.specs, n = this.effectiveSeries, r = this.viewRows, i = r.length, a = n.length, o = this.orientation === "horizontal", s = this.mode !== "grouped", c = this.compare?.length && !s && !this.contiguous ? this.compare : null, l = this.mode === "percent", u = n.map((e) => this.isLine(e)), d = n.map((e, t) => u[t] && (e.axis === "end" || l)), f = [], p = 0;
		n.forEach((e, t) => {
			f[t] = u[t] ? -1 : p++;
		});
		let m = (e, t) => c && !u[t] ? H(c[this.viewStart + e]?.[n[t].key]) : null, h = c ? .5 : 0, g = k(this), _ = r.map((e) => n.map((t) => H(e[t.key]))), v = _.map((e) => e.reduce((e, t, n) => e + (!u[n] && t && t > 0 ? t : 0), 0)), y = _.map((e) => e.reduce((e, t, n) => e + (!u[n] && t && t < 0 ? t : 0), 0)), b = this.i18n.locale, x = 0, S = 0;
		if (l) S = 1;
		else if (s) x = Math.min(0, ...y), S = Math.max(0, ...v);
		else for (let e of _) e.forEach((e, t) => {
			e !== null && !u[t] && (x = Math.min(x, e), S = Math.max(S, e));
		});
		let C = 0, E = 0;
		for (let e of _) e.forEach((e, t) => {
			e !== null && u[t] && (d[t] ? (C = Math.min(C, e), E = Math.max(E, e)) : (x = Math.min(x, e), S = Math.max(S, e)));
		});
		let A = d.some(Boolean), M = n.find((e, t) => d[t])?.format ?? this.valueFormat;
		if (c && !l) for (let e = 0; e < i; e++) for (let t = 0; t < a; t++) {
			let n = m(e, t);
			n !== null && (x = Math.min(x, n), S = Math.max(S, n));
		}
		let N = l ? null : j(g);
		N && (x = Math.min(x, N[0]), S = Math.max(S, N[1]));
		let P = t.labelSize, F = t.font, I = r.map((e) => this.category(e)), ee = r.map((e) => this.detailText(e)), L = ee.some(Boolean), R = Math.max(0, ...I.map((e) => B(e, P, F)), ...ee.map((e) => B(e, P, F))), te = r.map((e) => this.isEmpty(e)), V = P + t.clear, ne = this.marksCurrent ? t.clear + t.indicator : 0, re = (e) => {
			if (this.contiguous) return {
				t: Math.max(1, e - t.gap),
				groupW: Math.max(1, e - t.gap)
			};
			let n = s ? 1 : Math.max(1, p), r = h ? t.gap : 0, i = Math.max(1, Math.min(t.barMax, (e * .72 - t.gap * (n - 1) - n * r) / (n * (1 + h))));
			return {
				t: i,
				groupW: n * (i * (1 + h) + r) + (n - 1) * t.gap
			};
		}, ie, U, W, G, K, oe = this.labels ? P + 4 + t.clear + t.gap : 0, q, se, J = null, ce = (e) => String(e);
		if (o) {
			let n = s ? 1 : Math.max(1, p), r = this.contiguous ? t.barMax : n * (t.barMax * (1 + h) + (h ? t.gap : 0)) + (n - 1) * t.gap, a = (L ? V / 2 + P / 2 : P / 2) + ne, o = Math.max(r / .7, t.hitMin + 8, Math.ceil(2 * a + 2 * t.clear));
			U = Math.ceil(Math.min(R, e * .35) + 8), G = 2, K = G + i * o, ie = this.variant === "minimal" ? K + 2 : K + P + 10 + t.clear, q = l ? T(0, 1, 4) : T(x, S, Math.max(2, Math.round((e - U) / 90))), se = w(b, q.ticks, l ? { style: "percent" } : this.valueFormat);
			let c = B(se(q.ticks[q.ticks.length - 1]), P, F), u = this.variant === "minimal" ? 2 : c / 2 + 2;
			if (this.labels && !l) {
				let e = Math.max(0, ..._.flatMap((e, t) => s ? [v[t]] : e).map((e) => B(this.fmt(e), P, F)));
				u = Math.max(u, e + 8);
			}
			W = e - u;
		} else {
			ie = this.chart.height, G = Math.max(oe, P / 2 + 2), K = ie - (P + 10 + t.clear + (L ? V : 0) + ne), q = T(x, S, Math.max(2, Math.round((K - G) / 48))), l && (q = T(0, 1, 4)), se = w(b, q.ticks, l ? { style: "percent" } : this.valueFormat);
			let n = Math.max(...q.ticks.map((e) => B(se(e), P, F)));
			U = this.variant === "minimal" ? 0 : Math.ceil(n + 8), W = e - 4, A && (J = ae(q, C, E) ?? T(C, E, q.ticks.length - 1), ce = w(b, J.ticks, M), this.variant !== "minimal" && (W = e - Math.ceil(Math.max(...J.ticks.map((e) => B(ce(e), P, F))) + 8)));
		}
		let Y = [];
		if (!o && s && !A && p >= 2 && p <= 4 && i > 0 && this.seriesLabels !== "none") {
			let t = Math.max(...n.filter((e, t) => !u[t]).map((e) => B(e.label, P, F)));
			e - U - (t + 12) >= 200 && (W = e - (t + 12), Y = n.map((e, t) => ({
				j: t,
				y: 0,
				text: e.label
			})).filter((e) => !u[e.j]));
		}
		this.variant === "minimal" && !l && S > x && (q = {
			...q,
			min: Math.min(0, x),
			max: Math.max(0, S)
		}), J && this.variant === "minimal" && E > C && (J = {
			...J,
			min: Math.min(0, C),
			max: Math.max(0, E)
		});
		let le = J ? D([J.min, J.max], [K, G]) : null, X = o ? D([q.min, q.max], [U, W]) : D([q.min, q.max], [K, G]), Z = o ? O(i, [G, K]) : O(i, [U, W]), { t: Q, groupW: ue } = re(Z.width), $ = X(0), de = [], fe = [];
		for (let e = 0; e < i; e++) {
			let n = Z.center(e) - ue / 2, r = 0, i = 0, c = s ? _[e].reduce((e, t, n) => !u[n] && t && t > 0 ? n : e, -1) : -1, g = s ? _[e].reduce((e, t, n) => !u[n] && t && t < 0 ? n : e, -1) : -1;
			for (let y = 0; y < a; y++) {
				let b = _[e][y];
				if (u[y]) {
					let n = Z.center(e), r = b === null ? $ : (d[y] && le ? le : X)(b), i = t.marker, a = Math.max(t.hitMin, i);
					de.push({
						i: e,
						j: y,
						value: b,
						share: 0,
						path: "",
						x: n - i / 2,
						y: r - i / 2,
						w: i,
						h: i,
						hx: n - a / 2,
						hy: r - a / 2,
						hw: a,
						hh: a,
						ax: n,
						ay: r,
						stub: "",
						line: !0
					});
					continue;
				}
				let x = v[e] || 1, S = b === null ? null : l ? Math.max(0, b) / x : b, C = b !== null && v[e] ? Math.max(0, b) / v[e] : 0, w = 0, T = S ?? 0, E = !0, D = !0;
				s && S !== null && (S >= 0 ? (w = r, T = r + S, D = r === 0, r = T, E = y === c) : (w = i, T = i + S, D = i === 0, i = T, E = y === g));
				let O = Q * (1 + h) + (h ? t.gap : 0), k = s ? n : n + f[y] * (O + t.gap) + (h ? Q * h + t.gap : 0), A = X(w), j = X(T);
				if (s && !D && S !== null && S !== 0) {
					let e = Math.sign(j - A);
					A += e * t.gap, Math.sign(j - A) !== e && (A = j);
				}
				let M = (S ?? 0) < 0, N;
				if (o) {
					let n = Math.min(A, j), r = Math.abs(j - A), i = E ? M ? "left" : "right" : "none", o = s ? Math.max(Q, Math.min(t.hitMin, Z.width)) : Math.max(Q + t.gap, Math.min(t.hitMin, Z.width / Math.max(1, a))), c = k + Q / 2 - o / 2, [l, u] = s ? [n - t.gap / 2, Math.max(r + t.gap, 4)] : [U, W - U];
					N = {
						i: e,
						j: y,
						value: b,
						share: C,
						path: S === null ? "" : z(n, k, r, Q, t.radius, i),
						x: n,
						y: k,
						w: r,
						h: Q,
						hx: l,
						hy: c,
						hw: u,
						hh: o,
						ax: M ? n : n + r,
						ay: k + Q / 2,
						stub: ""
					};
				} else {
					let n = Math.min(A, j), r = Math.abs(j - A), i = E ? M ? "bottom" : "top" : "none", a = s ? Math.max(Q, Math.min(t.hitMin, Z.width)) : Math.max(Q + t.gap, Math.min(t.hitMin, Z.width / Math.max(1, p))), o = k + Q / 2 - a / 2, [c, l] = s ? [n - t.gap / 2, Math.max(r + t.gap, 4)] : [G, K - G];
					N = {
						i: e,
						j: y,
						value: b,
						share: C,
						path: S === null ? "" : z(k, n, Q, r, t.radius, i),
						x: k,
						y: n,
						w: Q,
						h: r,
						hx: o,
						hy: c,
						hw: a,
						hh: l,
						ax: k + Q / 2,
						ay: M ? n + r : n,
						stub: ""
					};
				}
				if (b === null && (!s || te[e] && y === 0)) {
					let e = Math.max(t.clear, Math.round(Q / 2));
					N.stub = o ? z($, k, e, Q, t.radius, "right") : z(k, $ - e, Q, e, t.radius, "top");
				}
				de.push(N);
				let P = m(e, y);
				if (P !== null) {
					let e = k - Q * h - t.gap, n = Q * h, r = X(P), i = P < 0 ? o ? "left" : "bottom" : o ? "right" : "top";
					fe.push({
						j: y,
						path: o ? z(Math.min($, r), e, Math.abs(r - $), n, t.radius, i) : z(e, Math.min($, r), n, Math.abs(r - $), t.radius, i)
					});
				}
			}
		}
		if (Y.length) {
			let e = de.filter((e) => e.i === i - 1);
			Y = Y.map((t) => {
				let n = e.find((e) => e.j === t.j);
				return {
					...t,
					y: n && n.value && n.h >= P ? n.y + n.h / 2 : NaN
				};
			}).filter((e) => Number.isFinite(e.y));
			let t = Y.map((e) => e.y).sort((e, t) => e - t);
			t.some((e, n) => n && e - t[n - 1] < P + 2) && (Y = []);
		}
		let pe = n.map((e, t) => {
			if (!u[t]) return null;
			let n = "", r = !1;
			for (let e of de) e.j === t && (e.value === null ? r = !1 : (n += `${r ? "L" : "M"}${e.ax},${e.ay}`, r = !0));
			return {
				j: t,
				d: n
			};
		}).filter((e) => e !== null);
		return {
			H: ie,
			x0: U,
			x1: W,
			y0: G,
			y1: K,
			ticks: q,
			fmtTick: se,
			ticks2: J,
			fmtTick2: ce,
			endScale: le,
			valueScale: X,
			bands: Z,
			bars: de,
			ghosts: fe,
			lines: pe,
			marks: g,
			cmp: !!c,
			t: Q,
			zero: $,
			cats: I,
			details: ee,
			hasDetail: L,
			empty: te,
			lineStep: V,
			values: _,
			totals: v,
			seriesLabels: Y,
			horizontal: o,
			stacked: s,
			percent: l,
			series: n,
			n: i,
			k: a,
			kb: p
		};
	}
	markLabel(e, t = !0) {
		let n = this.effectiveSeries[e.j], r = this.categoryName(this.viewRows[e.i]), i = e.value === null ? h(this.i18n.locale, "chartNoValue") : this.mode === "percent" && !e.line ? `${C(this.i18n.locale, e.share, 1)} (${this.fmt(e.value)})` : this.fmtSeries(n, e.value), a = h(this.i18n.locale, "chartMark", {
			category: r,
			series: n?.label ?? "",
			value: i
		});
		return t && this.extraFields.length ? `${a}; ${this.extraText(this.viewRows[e.i])}` : a;
	}
	get extraFields() {
		return _(this.tooltipFields);
	}
	extraText(e) {
		return this.extraFields.map((t) => `${v(t)} ${y(this.i18n.locale, e, t)}`).join(", ");
	}
	tooltipFor(e) {
		let t = this.effectiveSeries, n = this.viewRows[e.i], r = this.i18n.locale, i = t.reduce((e, t) => e + (this.isLine(t) ? 0 : Math.max(0, H(n[t.key]) ?? 0)), 0), a = t.map((a, o) => {
			let s = H(n[a.key]), c = this.isLine(a), l = this.mode === "percent" && s !== null && !c ? `${C(r, i ? Math.max(0, s) / i : 0, 1)} · ${this.fmt(s)}` : this.fmtSeries(a, s);
			return {
				label: a.label,
				value: l,
				color: V(a, o, t.length),
				marker: c ? "line" : "rect",
				active: o === e.j && t.length > 1
			};
		});
		if (this.layoutCache?.cmp) {
			let i = this.compareLabel || h(r, "chartPrevious");
			t.forEach((o, s) => {
				if (this.isLine(o)) return;
				let c = H(this.compare[this.viewStart + e.i]?.[o.key] ?? null), l = H(n[o.key]), u = l !== null && c !== null ? ` (${P(r, l, c, (e) => this.fmt(e))})` : "";
				a.push({
					label: t.length > 1 ? `${o.label} · ${i}` : i,
					value: this.fmt(c) + u,
					color: V(o, s, t.length),
					marker: "rect",
					active: !1
				});
			});
		}
		this.mode !== "grouped" && this.barSeriesCount > 1 && a.push({
			label: h(r, "chartTotal"),
			value: this.fmt(i),
			color: "",
			marker: "rect",
			active: !1
		});
		for (let e of this.extraFields) a.push({
			label: v(e),
			value: y(r, n, e),
			color: "",
			marker: "rect",
			active: !1
		});
		return {
			title: this.categoryName(n),
			rows: a,
			x: e.ax,
			y: e.ay
		};
	}
	enter(e) {
		this.hot = {
			i: e.i,
			j: e.j
		}, this.chart.showTooltip(this.tooltipFor(e));
	}
	onFocus(e, t) {
		this.active = {
			i: t.i,
			j: t.j
		}, this.ring = e.target.matches(":focus-visible"), this.enter(t);
	}
	onBlur() {
		this.ring = !1, this.hot = null, this.chart.hideTooltip();
	}
	onLeave() {
		this.renderRoot.querySelector(".hit:focus, .cat:focus") || (this.hot = null, this.chart.hideTooltip());
	}
	indexAt(e) {
		let t = this.layoutCache;
		if (!t || !t.n) return -1;
		let n = e.currentTarget.getBoundingClientRect(), r = t.horizontal ? e.clientY - n.top - t.y0 : e.clientX - n.left - t.x0;
		return Math.max(0, Math.min(t.n - 1, Math.floor(r / t.bands.width)));
	}
	onDown(e) {
		if (!this.selectable || e.button !== 0) return;
		let t = this.indexAt(e);
		t >= 0 && this.brush.pointerDown(t);
	}
	onMove(e) {
		if (!this.selectable) return;
		let t = this.indexAt(e);
		t >= 0 && this.brush.pointerMove(t) && this.requestUpdate();
	}
	onUp(e) {
		if (!this.selectable) return;
		let t = this.indexAt(e);
		t >= 0 && this.brush.pointerUp(t), this.requestUpdate();
	}
	async onKey(e) {
		let t = this.viewRows.length, n = this.effectiveSeries.length;
		if (!t || !n) return;
		let { i: r, j: i } = this.active, a = this.orientation === "horizontal", o = a ? "ArrowDown" : "ArrowRight", s = a ? "ArrowUp" : "ArrowLeft", c = a ? "ArrowRight" : this.mode === "grouped" ? "ArrowDown" : "ArrowUp", l = a ? "ArrowLeft" : this.mode === "grouped" ? "ArrowUp" : "ArrowDown";
		switch (e.key) {
			case o:
				r = Math.min(t - 1, r + 1);
				break;
			case s:
				r = Math.max(0, r - 1);
				break;
			case c:
				i = Math.min(n - 1, i + 1);
				break;
			case l:
				i = Math.max(0, i - 1);
				break;
			case "Home":
				r = 0;
				break;
			case "End":
				r = t - 1;
				break;
			case "Enter":
				this.selectable && this.brush.commit(r) && (e.preventDefault(), this.requestUpdate());
				return;
			case "Escape":
				this.selectable && this.brush.cancel() && (e.stopPropagation(), this.requestUpdate()), this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), this.selectable && r !== this.active.i && (e.shiftKey ? this.brush.extend(this.active.i, r) : this.brush.follow(r)), this.active = {
			i: r,
			j: i
		}, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.hit[data-i="${r}"][data-j="${i}"]`)?.focus();
	}
	onCategoryKey = async (e) => {
		let t = e.target.closest("a.cat, button.cat"), n = [...this.renderRoot.querySelectorAll("a.cat, button.cat")], r = t ? n.indexOf(t) : -1;
		if (r < 0) return;
		let i = this.orientation === "horizontal", a = r;
		switch (e.key) {
			case i ? "ArrowDown" : "ArrowRight":
				a = Math.min(n.length - 1, r + 1);
				break;
			case i ? "ArrowUp" : "ArrowLeft":
				a = Math.max(0, r - 1);
				break;
			case "Home":
				a = 0;
				break;
			case "End":
				a = n.length - 1;
				break;
			case "Escape":
				this.chart.hideTooltip();
				return;
			default: return;
		}
		let o = Number(n[a].dataset.i);
		e.preventDefault(), this.active = {
			i: o,
			j: this.active.j
		}, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.cat[data-i="${o}"]`)?.focus();
	};
	toggleTable() {
		this.table = !this.table, this.chart.hideTooltip();
	}
	tableModel() {
		let e = this.i18n.locale, t = this.effectiveSeries, n = this.mode !== "grouped" && this.barSeriesCount > 1, r = !!this.compare?.length && this.mode === "grouped" && !this.contiguous, i = t.map((e) => this.isLine(e)), a = this.compareLabel || h(e, "chartPrevious"), o = [this.xLabel || h(e, "chartCategory")];
		this.detail && o.push(this.detailLabel || h(e, "chartDetail")), t.forEach((t, n) => o.push(t.label, ...r && !i[n] ? [`${t.label} · ${a}`, `${t.label} · ${h(e, "chartChange")}`] : [])), n && o.push(h(e, "chartTotal"));
		let s = this.extraFields;
		for (let e of s) o.push(v(e));
		let c = (this.data ?? []).map((a, o) => {
			let c = t.map((e) => H(a[e.key])), l = [this.category(a)];
			this.detail && l.push(this.detailText(a)), c.forEach((n, a) => {
				if (l.push(this.fmtSeries(t[a], n)), r && !i[a]) {
					let r = H(this.compare[o]?.[t[a].key] ?? null);
					l.push(this.fmt(r), n !== null && r !== null ? P(e, n, r, (e) => this.fmt(e)) : "–");
				}
			}), n && l.push(this.fmt(c.reduce((e, t, n) => e + (i[n] ? 0 : t ?? 0), 0)));
			for (let t of s) l.push(y(e, a, t));
			return l;
		});
		return {
			caption: this.heading || h(e, "chartData"),
			columns: o,
			rows: c
		};
	}
	renderPlot() {
		let r = this.chart.width;
		if (!r || !this.chart.height && this.orientation !== "horizontal") return e`<div class="plot" part="plot"></div>`;
		let i = this.layout();
		this.layoutCache = i;
		let s = this.chart.specs, c = s.labelSize, l = s.font, u = this.i18n.locale;
		if (!i.n || !i.k) return ie(u, r, this.chart.height || 120);
		let d = i.horizontal, f = this.variant === "minimal", p = i.ticks.ticks.filter((e) => !f || e === 0).map((e) => {
			let t = i.valueScale(e);
			return f ? d ? n`<line class="axis" x1=${Math.round(t) + .5} x2=${Math.round(t) + .5} y1=${i.y0} y2=${i.y1}></line>` : n`<line class="axis" x1=${i.x0} x2=${i.x1} y1=${Math.round(t) + .5} y2=${Math.round(t) + .5}></line>` : d ? n`<line class=${e === 0 ? "axis" : "grid"} x1=${Math.round(t) + .5} x2=${Math.round(t) + .5} y1=${i.y0} y2=${i.y1}></line>
          <text class="tick" x=${t} y=${i.y1 + c + 4 + s.clear} text-anchor="middle">${i.fmtTick(e)}</text>` : n`<line class=${e === 0 ? "axis" : "grid"} x1=${i.x0} x2=${i.x1} y1=${Math.round(t) + .5} y2=${Math.round(t) + .5}></line>
          <text class="tick" x=${i.x0 - 8} y=${t} dy="0.32em" text-anchor="end">${i.fmtTick(e)}</text>`;
		}), m = this.viewRows.map((e) => this.isCurrent(e)), g = m.some(Boolean), _, v = (e) => B(e, c, l), y = (e, t, r, a) => {
			let o = Math.max(Math.round(t), Math.round(i.t), s.hitMin), l = Math.round(a === "middle" ? e - o / 2 : e - o), u = Math.round(r + c * .25 + s.clear / 2);
			return n`<rect class="current-mark" x=${l} y=${u} width=${o} height=${s.indicator} rx=${s.indicator / 2}></rect>`;
		};
		if (d) {
			let e = i.x0 - 8;
			_ = i.cats.map((r, a) => {
				let o = i.bands.center(a), s = R(r, e, c, l), u = i.details[a] ? R(i.details[a], e, c, l) : "", d = i.hasDetail ? o - i.lineStep / 2 : o, f = o + i.lineStep / 2, p = m[a] ? y(e, Math.max(v(s), v(u)), (i.hasDetail ? f : d) + c * .32, "end") : t;
				return n`<text class=${m[a] ? "current" : ""} x=${e} y=${d} dy="0.32em" text-anchor="end">${s}</text>
          ${u ? n`<text class="detail" x=${e} y=${f} dy="0.32em" text-anchor="end">${u}</text>` : t}${p}`;
			});
		} else {
			let e = i.y1 + c + 4 + s.clear, r = e + i.lineStep, a = Math.max(...i.cats.map(v), ...i.details.map(v)), o = (e, t) => Math.min(Math.max(i.bands.center(t), i.x0 + e / 2), i.x1 - e / 2), u = (e) => i.cats.map((t, n) => {
				if (n % e) return null;
				let r = R(t, i.bands.width * e - 4, c, l), a = i.details[n] ? R(i.details[n], i.bands.width * e - 4, c, l) : "", s = Math.max(v(r), v(a));
				return {
					text: r,
					detail: a,
					x: o(s, n),
					w: s
				};
			}), d = (e) => e.filter((e) => e !== null).every((e, t, n) => t === 0 || e.x - e.w / 2 >= n[t - 1].x + n[t - 1].w / 2 + 4), f = Math.max(1, Math.ceil((a + 8) / Math.max(1, i.bands.width))), p = u(f);
			for (; f < i.cats.length && !d(p);) p = u(++f);
			_ = p.map((a, o) => {
				let s = m[o] ? y(a?.x ?? i.bands.center(o), Math.min(a?.w ?? 0, i.bands.width), i.hasDetail ? r : e, "middle") : t;
				return a ? n`<text class=${m[o] ? "current" : ""} x=${a.x} y=${e} text-anchor="middle">${a.text}</text>
          ${a.detail ? n`<text class="detail" x=${a.x} y=${r} text-anchor="middle">${a.detail}</text>` : t}${s}` : n`${s}`;
			});
		}
		let b = i.ticks2 && i.endScale && !f ? i.ticks2.ticks.map((e) => n`<text class="tick" x=${i.x1 + 8} y=${i.endScale(e)} dy="0.32em" text-anchor="start">${i.fmtTick2(e)}</text>`) : [], x = i.series, S = this.hot, C = i.ghosts.map((e) => n`<path class="ghost" style=${a({ "--_bk-chart-c": V(x[e.j], e.j, x.length) })} d=${e.path}></path>`), w = M(i.marks, {
			vertical: !d,
			inset: s.clear,
			x0: i.x0,
			x1: i.x1,
			y0: i.y0,
			y1: i.y1,
			fs: c,
			font: l,
			value: i.valueScale,
			fmt: (e) => this.fmt(e),
			span: (e) => {
				let t = i.cats.indexOf(String(e));
				if (t < 0 && (t = this.viewRows.findIndex((t) => t[this.x] instanceof Date ? t[this.x].toISOString().startsWith(String(e)) : String(t[this.x]) === String(e))), t < 0) return null;
				let n = i.bands.start(t);
				return [n, n + i.bands.width];
			}
		}, u), T = this.brush.span, E = T && this.selectable ? d ? n`<rect class="selection" x=${i.x0} y=${i.bands.start(T[0])} width=${i.x1 - i.x0} height=${(T[1] - T[0] + 1) * i.bands.width}></rect>` : n`<rect class="selection" x=${i.bands.start(T[0])} y=${i.y0} width=${(T[1] - T[0] + 1) * i.bands.width} height=${i.y1 - i.y0}></rect>` : t, D = i.bars.map((e) => e.path ? n`<path class="mark ${S && S.i === e.i && S.j === e.j ? "hot" : ""} ${g && !m[e.i] ? "rest" : ""}" data-slot=${te(x[e.j], e.j)}
      style=${a({ "--_bk-chart-c": V(x[e.j], e.j, x.length) })} d=${e.path}></path>` : n``), O = i.bars.map((e) => e.stub ? n`<path class="stub" d=${e.stub}></path>` : n``), k = n`${i.lines.map((e) => n`<path class="series-line" data-slot=${te(x[e.j], e.j)}
      style=${a({ "--_bk-chart-c": V(x[e.j], e.j, x.length) })} d=${e.d}></path>`)}${i.bars.filter((e) => e.line && e.value !== null).map((e) => n`<circle
      class="dot ${S && S.i === e.i && S.j === e.j ? "hot" : ""} ${g && !m[e.i] ? "rest" : ""}" style=${a({ "--_bk-chart-c": V(x[e.j], e.j, x.length) })}
      cx=${e.ax} cy=${e.ay} r=${s.marker / 2}></circle>`)}`, A = [];
		if (this.labels && !i.percent) {
			let e = i.stacked ? i.totals.map((e, t) => {
				let n = i.bars.filter((e) => e.i === t && e.path);
				return n.length ? {
					b: d ? n.reduce((e, t) => t.x + t.w > e.x + e.w ? t : e) : n.reduce((e, t) => t.y < e.y ? t : e),
					v: e,
					neg: !1
				} : null;
			}).filter((e) => e !== null) : i.bars.filter((e) => e.value !== null && !e.line).map((e) => ({
				b: e,
				v: e.value,
				neg: e.value < 0
			})), t = Math.max(1, i.kb), r = d ? 1e400 : i.stacked ? i.bands.width : i.t + s.gap + Math.max(0, (i.bands.width - (i.t + s.gap) * t) / t);
			for (let t of e) {
				if (!t) continue;
				let e = this.fmt(t.v), a = B(e, c, l);
				a > r || !d && t.neg && t.b.y + t.b.h + c + 2 > i.y1 || d && t.neg && t.b.x - a - 4 < i.x0 || A.push(d ? n`<text class="value-label" x=${t.neg ? t.b.x - 4 : t.b.x + t.b.w + 4} y=${t.b.y + t.b.h / 2} dy="0.32em" text-anchor=${t.neg ? "end" : "start"}>${e}</text>` : n`<text class="value-label" x=${t.b.x + t.b.w / 2} y=${t.neg ? t.b.y + t.b.h + c : t.b.y - s.clear - s.gap} text-anchor="middle">${e}</text>`);
			}
		}
		let j = i.seriesLabels.map((e) => n`<text x=${i.x1 + 8} y=${e.y} dy="0.32em">${e.text}</text>`), N = this.active, P = this.pickMode;
		if (P) {
			let n = (e) => {
				let t = Math.round(i.bands.start(e)), n = Math.round(i.bands.start(e) + i.bands.width);
				return d ? {
					left: "0px",
					top: `${t}px`,
					width: `${Math.round(r)}px`,
					height: `${n - t}px`
				} : {
					left: `${t}px`,
					top: "0px",
					width: `${n - t}px`,
					height: `${Math.round(i.H)}px`
				};
			}, s = (e) => i.bars.find((t) => t.i === e && t.j === Math.min(N.j, i.k - 1)) ?? i.bars.find((t) => t.i === e), c = {
				enter: (e) => this.enter(s(e)),
				focus: (e) => {
					this.active = {
						i: e,
						j: N.j
					}, this.enter(s(e));
				}
			}, l = i.cats.map((e, t) => P === "link" && !i.empty[t] ? this.categoryHref(this.viewRows[t]) : null), f = (e) => P === "link" ? l[e] !== null : !i.empty[e], g = f(N.i) ? N.i : i.cats.findIndex((e, t) => f(t)), v = i.cats.map((r, i) => f(i) ? P === "link" ? e`<a class="cat interactive" part="category" data-i=${i} href=${this.links.href(l[i])}
            target=${o(this.target)} rel=${o(this.rel)} aria-current=${m[i] ? "page" : t} aria-label=${this.categoryLabel(i)}
            style=${a(n(i))} @click=${this.links.click} @pointerenter=${() => c.enter(i)} @focus=${() => c.focus(i)} @blur=${this.onBlur}></a>` : e`<button type="button" class="cat interactive" part="category" data-i=${i} tabindex=${i === g ? 0 : -1}
            aria-current=${m[i] ? "true" : t} aria-label=${this.categoryLabel(i)}
            style=${a(n(i))} @click=${() => this.choose(i)} @pointerenter=${() => c.enter(i)} @focus=${() => c.focus(i)} @blur=${this.onBlur}></button>` : e`<div class="cat" data-i=${i} role="img" aria-label=${this.categoryLabel(i)} aria-current=${m[i] ? P === "link" ? "page" : "true" : t}
            style=${a(n(i))} @pointerenter=${() => c.enter(i)}></div>`);
			return e`<div class="plot" part="plot" style=${a(d ? { height: `${i.H}px` } : {})}>
        <svg width=${r} height=${i.H} aria-hidden="true">
          ${L()}
          <g>${p}${b}${_}</g>
          <g>${w.back}${C}${D}${O}${k}${w.front}</g>
          <g>${A}${j}</g>
        </svg>
        <div class="cats" role=${P === "button" ? "toolbar" : "group"} aria-orientation=${o(P === "button" ? d ? "vertical" : "horizontal" : void 0)}
          aria-label=${this.heading || this.getAttribute("aria-label") || h(u, "chartData")}
          @keydown=${this.onCategoryKey} @pointerleave=${this.onLeave}>${v}</div>
      </div>`;
		}
		let F = i.bars.map((e) => n`<rect class="hit" data-i=${e.i} data-j=${e.j} role="img" aria-label=${this.markLabel(e)}
      tabindex=${e.i === N.i && e.j === N.j ? 0 : -1} x=${e.hx} y=${e.hy} width=${Math.max(1, e.hw)} height=${Math.max(1, e.hh)}
      @pointerenter=${() => this.enter(e)} @focus=${(t) => this.onFocus(t, e)} @blur=${this.onBlur}></rect>`), I = this.ring ? i.bars.find((e) => e.i === N.i && e.j === N.j) : void 0, ee = I ? n`<rect class="ring" x=${I.x - 3} y=${I.y - 3} width=${I.w + 6}
      height=${Math.max(I.h, 1) + 6} rx=${I.line ? I.w / 2 + 3 : s.radius + 2}></rect>` : t;
		return e`<div class="plot" part="plot" style=${a(d ? { height: `${i.H}px` } : {})}>
      <svg width=${r} height=${i.H} role="group" aria-label=${this.heading || h(u, "chartData")}
        @keydown=${this.onKey} @pointerleave=${this.onLeave} @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp}>
        ${L()}
        <g aria-hidden="true">${p}${b}${_}</g>
        <g aria-hidden="true">${w.back}${E}${C}${D}${O}${k}${w.front}</g>
        <g aria-hidden="true">${A}${j}</g>
        <g>${F}</g>
        ${ee}
      </svg>
    </div>`;
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.i18n.locale, t = this.effectiveSeries, n = this.viewRows;
		if (!n.length || !t.length) return "";
		let r = (e) => this.fmt(e), i = n.map((e) => this.category(e)), a = [];
		if (this.mode !== "grouped" && this.barSeriesCount > 1) {
			let o = n.map((e, n) => ({
				name: i[n],
				value: t.reduce((t, n) => t + (this.isLine(n) ? 0 : Math.max(0, H(e[n.key]) ?? 0)), 0)
			}));
			a.push(F(e, this.heading || h(e, "chartTotal"), o, r)), t.filter((e) => this.isLine(e)).slice(0, 2).forEach((t) => a.push(F(e, t.label, n.map((e, n) => ({
				name: i[n],
				value: H(e[t.key])
			})), (e) => this.fmtSeries(t, e))));
		} else t.slice(0, 3).forEach((t) => a.push(F(e, t.label, n.map((e, n) => ({
			name: i[n],
			value: H(e[t.key])
		})), (e) => this.fmtSeries(t, e))));
		if (this.compare?.length && this.mode === "grouped" && !this.contiguous) {
			let i = n.reduce((e, n) => e + (H(n[t[0].key]) ?? 0), 0), o = n.reduce((e, n, r) => e + (H(this.compare[this.viewStart + r]?.[t[0].key] ?? null) ?? 0), 0);
			a.push(h(e, "chartSummaryCompare", {
				previous: this.compareLabel || h(e, "chartPrevious"),
				change: P(e, i, o, r)
			}));
		}
		return a.push(A(e, k(this), r, (e) => String(e))), a.filter(Boolean).join(" ");
	}
	selectionStatus() {
		if (!this.selectable) return;
		let e = this.i18n.locale, t = this.brush.span, n = (e) => this.category(this.viewRows[e] ?? {});
		return t ? t[0] === t[1] ? h(e, "chartSelectionStart", { from: n(t[0]) }) : h(e, "chartSelectionRange", {
			from: n(t[0]),
			to: n(t[1])
		}) : this.range ? h(e, "chartZoomed", {
			from: n(0),
			to: n(this.viewRows.length - 1)
		}) : "";
	}
	render() {
		let n = this.i18n.locale, r = this.effectiveSeries, i = r.map((e, t) => ({
			label: e.label,
			color: V(e, t, r.length),
			...this.isLine(e) ? { marker: "line" } : {}
		}));
		this.compare?.length && this.mode === "grouped" && !this.contiguous && i.push({
			label: this.compareLabel || h(n, "chartPrevious"),
			color: i[0]?.color,
			pattern: "outlined"
		});
		let a = i.length >= 2 ? e`<bk-chart-legend marker="rect" .items=${i}></bk-chart-legend>` : t, o = this.range ? e`<div class="tools"><button type="button" class="toggle interactive" part="reset" @click=${() => this.reset()}>${h(n, "chartResetZoom")}</button></div>` : t;
		return ee({
			locale: n,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => this.toggleTable(),
			legend: a,
			plot: this.renderPlot(),
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.summaryText(),
			showSummary: this.showSummary,
			tools: o,
			status: this.selectionStatus()
		});
	}
};
s("bk-chart-bar", U);
export { U as BkChartBar };
