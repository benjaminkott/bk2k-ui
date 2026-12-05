import { a as e, n as t, s as n, t as r, u as i } from "./chunks/lit-D8x-qXgH.js";
import { t as a } from "./chunks/style-map-BMvn17E7.js";
import { t as o } from "./chunks/if-defined-z_20pBRr.js";
import { t as s } from "./chunks/define-CzVPD4Zi.js";
import { t as c } from "./chunks/i18n-B6Al9xCK.js";
import { t as l } from "./chunks/styles-DwSR-9a3.js";
import { n as u } from "./chunks/events-DQ4e9cPN.js";
import { t as d } from "./chunks/link-CWSMsx04.js";
import { r as f } from "./chunks/chart-tokens-D1Exf7BW.js";
import { t as p } from "./chunks/i18n-BI16HQmm.js";
import { a as m, i as h, n as g, t as _ } from "./chunks/format-DEwvmPPd.js";
import { a as v, n as y, t as b } from "./chunks/scale-BcW5wHaU.js";
import { t as x } from "./chunks/brush-Bn3lPdHN.js";
import { a as S, i as C, n as w, o as T, r as E } from "./chunks/marks-0kbeB4n8.js";
import { n as D, t as O } from "./chunks/summary-BK-B4m5A.js";
import { a as k, c as A, d as j, f as M, i as N, l as P, n as F, o as I, p as L, r as R, s as z, t as B } from "./chunks/frame-abXBnl8a.js";
import "./bk-chart-legend.js";
import "./chunks/grid-BV0_DQ5v.js";
// dist/components/bk-chart-bar.js
f();
var V = class extends r {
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
		}
	};
	i18n = new c(this);
	chart = new B(this);
	hot = null;
	active = {
		i: 0,
		j: 0
	};
	ring = !1;
	viewStart = 0;
	viewRows = [];
	layoutCache = null;
	brush = new x((e, t) => this.applyRange(e, t));
	links = new d(this);
	constructor() {
		super(), this.data = [], this.series = [], this.x = "label", this.orientation = "vertical", this.mode = "grouped", this.labels = !1, this.seriesLabels = "auto", this.contiguous = !1, this.table = !1, this.bare = !1, this.variant = "default", this.selectable = !1, this.clickable = !1, this.showSummary = !1, this.range = null;
	}
	reset() {
		this.range && (this.range = null, this.brush.cancel(), this.chart.hideTooltip(), u(this, "select", {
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
		u(this, "select", i, !0) && (this.range = [n, r], this.chart.hideTooltip()), this.requestUpdate();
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
		return this.effectiveSeries.every((t) => z(e?.[t.key]) === null);
	}
	detailText(e) {
		if (!this.detail) return "";
		let t = e?.[this.detail];
		return t instanceof Date ? h(this.i18n.locale, t.getTime()) : t == null ? "" : String(t);
	}
	categoryName(e) {
		let t = this.category(e), n = this.detailText(e);
		return n ? p(this.i18n.locale, "chartCategoryDetail", {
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
		u(this, "select", r, !0) && (this.current = this.rawKey(n));
	}
	categoryLabel(e) {
		return (this.layoutCache?.bars.filter((t) => t.i === e) ?? []).map((e) => this.markLabel(e)).join("; ");
	}
	static styles = [
		l,
		...R,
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
    @media (forced-colors: active) {
      .ghost { fill: none; stroke: CanvasText; } .selection { fill: Highlight; stroke: Highlight; }
      .mark.rest { fill: GrayText; }
      .current-mark { fill: Highlight; }
      .stub { stroke: GrayText; }
      .cat:hover { outline: var(--bk-border-width) solid Highlight; outline-offset: var(--bk-focus-offset-inset); }
    }
  `,
		E
	];
	get effectiveSeries() {
		return k(this.series, this.data, this.x);
	}
	category(e) {
		let t = e?.[this.x];
		return t instanceof Date ? h(this.i18n.locale, t.getTime()) : t == null ? "" : String(t);
	}
	fmt(e) {
		return m(this.i18n.locale, e, this.valueFormat);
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
		let { width: e } = this.chart, t = this.chart.specs, n = this.effectiveSeries, r = this.viewRows, i = r.length, a = n.length, o = this.orientation === "horizontal", s = this.mode !== "grouped", c = this.compare?.length && !s && !this.contiguous ? this.compare : null, l = (e, t) => c ? z(c[this.viewStart + e]?.[n[t].key]) : null, u = c ? .5 : 0, d = S(this), f = this.mode === "percent", p = r.map((e) => n.map((t) => z(e[t.key]))), m = p.map((e) => e.reduce((e, t) => e + (t && t > 0 ? t : 0), 0)), h = p.map((e) => e.reduce((e, t) => e + (t && t < 0 ? t : 0), 0)), g = this.i18n.locale, x = 0, C = 0;
		if (f) C = 1;
		else if (s) x = Math.min(0, ...h), C = Math.max(0, ...m);
		else for (let e of p) for (let t of e) t !== null && (x = Math.min(x, t), C = Math.max(C, t));
		if (c && !f) for (let e = 0; e < i; e++) for (let t = 0; t < a; t++) {
			let n = l(e, t);
			n !== null && (x = Math.min(x, n), C = Math.max(C, n));
		}
		let T = f ? null : w(d);
		T && (x = Math.min(x, T[0]), C = Math.max(C, T[1]));
		let E = t.labelSize, D = t.font, O = r.map((e) => this.category(e)), k = r.map((e) => this.detailText(e)), A = k.some(Boolean), j = Math.max(0, ...O.map((e) => I(e, E, D)), ...k.map((e) => I(e, E, D))), M = r.map((e) => this.isEmpty(e)), N = E + t.clear, P = this.marksCurrent ? t.clear + t.indicator : 0, L = (e) => {
			if (this.contiguous) return {
				t: Math.max(1, e - t.gap),
				groupW: Math.max(1, e - t.gap)
			};
			let n = s ? 1 : Math.max(1, a), r = u ? t.gap : 0, i = Math.max(1, Math.min(t.barMax, (e * .72 - t.gap * (n - 1) - n * r) / (n * (1 + u))));
			return {
				t: i,
				groupW: n * (i * (1 + u) + r) + (n - 1) * t.gap
			};
		}, R, B, V, H, U, W = this.labels ? E + 4 + t.clear + t.gap : 0, G, K;
		if (o) {
			let n = s ? 1 : Math.max(1, a), r = this.contiguous ? t.barMax : n * (t.barMax * (1 + u) + (u ? t.gap : 0)) + (n - 1) * t.gap, o = (A ? N / 2 + E / 2 : E / 2) + P, c = Math.max(r / .7, t.hitMin + 8, Math.ceil(2 * o + 2 * t.clear));
			B = Math.ceil(Math.min(j, e * .35) + 8), H = 2, U = H + i * c, R = this.variant === "minimal" ? U + 2 : U + E + 10 + t.clear, G = f ? v(0, 1, 4) : v(x, C, Math.max(2, Math.round((e - B) / 90))), K = _(g, G.ticks, f ? { style: "percent" } : this.valueFormat);
			let l = I(K(G.ticks[G.ticks.length - 1]), E, D), d = this.variant === "minimal" ? 2 : l / 2 + 2;
			if (this.labels && !f) {
				let e = Math.max(0, ...p.flatMap((e, t) => s ? [m[t]] : e).map((e) => I(this.fmt(e), E, D)));
				d = Math.max(d, e + 8);
			}
			V = e - d;
		} else {
			R = this.chart.height, H = Math.max(W, E / 2 + 2), U = R - (E + 10 + t.clear + (A ? N : 0) + P), G = v(x, C, Math.max(2, Math.round((U - H) / 48))), f && (G = v(0, 1, 4)), K = _(g, G.ticks, f ? { style: "percent" } : this.valueFormat);
			let n = Math.max(...G.ticks.map((e) => I(K(e), E, D)));
			B = this.variant === "minimal" ? 0 : Math.ceil(n + 8), V = e - 4;
		}
		let q = [];
		if (!o && s && a >= 2 && a <= 4 && i > 0 && this.seriesLabels !== "none") {
			let t = Math.max(...n.map((e) => I(e.label, E, D)));
			e - B - (t + 12) >= 200 && (V = e - (t + 12), q = n.map((e, t) => ({
				j: t,
				y: 0,
				text: e.label
			})));
		}
		let J = o ? y([G.min, G.max], [B, V]) : y([G.min, G.max], [U, H]), Y = o ? b(i, [H, U]) : b(i, [B, V]), { t: X, groupW: ee } = L(Y.width), Z = J(0), Q = [], $ = [];
		for (let e = 0; e < i; e++) {
			let n = Y.center(e) - ee / 2, r = 0, i = 0, c = s ? p[e].reduce((e, t, n) => t && t > 0 ? n : e, -1) : -1, d = s ? p[e].reduce((e, t, n) => t && t < 0 ? n : e, -1) : -1;
			for (let h = 0; h < a; h++) {
				let g = p[e][h], _ = m[e] || 1, v = g === null ? null : f ? Math.max(0, g) / _ : g, y = g !== null && m[e] ? Math.max(0, g) / m[e] : 0, b = 0, x = v ?? 0, S = !0, C = !0;
				s && v !== null && (v >= 0 ? (b = r, x = r + v, C = r === 0, r = x, S = h === c) : (b = i, x = i + v, C = i === 0, i = x, S = h === d));
				let w = X * (1 + u) + (u ? t.gap : 0), T = s ? n : n + h * (w + t.gap) + (u ? X * u + t.gap : 0), E = J(b), D = J(x);
				if (s && !C && v !== null && v !== 0) {
					let e = Math.sign(D - E);
					E += e * t.gap, Math.sign(D - E) !== e && (E = D);
				}
				let O = (v ?? 0) < 0, k;
				if (o) {
					let n = Math.min(E, D), r = Math.abs(D - E), i = S ? O ? "left" : "right" : "none", o = s ? Math.max(X, Math.min(t.hitMin, Y.width)) : Math.max(X + t.gap, Math.min(t.hitMin, Y.width / Math.max(1, a))), c = T + X / 2 - o / 2, [l, u] = s ? [n - t.gap / 2, Math.max(r + t.gap, 4)] : [B, V - B];
					k = {
						i: e,
						j: h,
						value: g,
						share: y,
						path: v === null ? "" : F(n, T, r, X, t.radius, i),
						x: n,
						y: T,
						w: r,
						h: X,
						hx: l,
						hy: c,
						hw: u,
						hh: o,
						ax: O ? n : n + r,
						ay: T + X / 2,
						stub: ""
					};
				} else {
					let n = Math.min(E, D), r = Math.abs(D - E), i = S ? O ? "bottom" : "top" : "none", o = s ? Math.max(X, Math.min(t.hitMin, Y.width)) : Math.max(X + t.gap, Math.min(t.hitMin, Y.width / Math.max(1, a))), c = T + X / 2 - o / 2, [l, u] = s ? [n - t.gap / 2, Math.max(r + t.gap, 4)] : [H, U - H];
					k = {
						i: e,
						j: h,
						value: g,
						share: y,
						path: v === null ? "" : F(T, n, X, r, t.radius, i),
						x: T,
						y: n,
						w: X,
						h: r,
						hx: c,
						hy: l,
						hw: o,
						hh: u,
						ax: T + X / 2,
						ay: O ? n + r : n,
						stub: ""
					};
				}
				if (g === null && (!s || M[e] && h === 0)) {
					let e = Math.max(t.clear, Math.round(X / 2));
					k.stub = o ? F(Z, T, e, X, t.radius, "right") : F(T, Z - e, X, e, t.radius, "top");
				}
				Q.push(k);
				let A = l(e, h);
				if (A !== null) {
					let e = T - X * u - t.gap, n = X * u, r = J(A), i = A < 0 ? o ? "left" : "bottom" : o ? "right" : "top";
					$.push({
						j: h,
						path: o ? F(Math.min(Z, r), e, Math.abs(r - Z), n, t.radius, i) : F(e, Math.min(Z, r), n, Math.abs(r - Z), t.radius, i)
					});
				}
			}
		}
		if (q.length) {
			let e = Q.filter((e) => e.i === i - 1);
			q = q.map((t) => {
				let n = e.find((e) => e.j === t.j);
				return {
					...t,
					y: n && n.value && n.h >= E ? n.y + n.h / 2 : NaN
				};
			}).filter((e) => Number.isFinite(e.y));
			let t = q.map((e) => e.y).sort((e, t) => e - t);
			t.some((e, n) => n && e - t[n - 1] < E + 2) && (q = []);
		}
		return {
			H: R,
			x0: B,
			x1: V,
			y0: H,
			y1: U,
			ticks: G,
			fmtTick: K,
			valueScale: J,
			bands: Y,
			bars: Q,
			ghosts: $,
			marks: d,
			cmp: !!c,
			t: X,
			zero: Z,
			cats: O,
			details: k,
			hasDetail: A,
			empty: M,
			lineStep: N,
			values: p,
			totals: m,
			seriesLabels: q,
			horizontal: o,
			stacked: s,
			percent: f,
			series: n,
			n: i,
			k: a
		};
	}
	markLabel(e) {
		let t = this.effectiveSeries[e.j], n = this.categoryName(this.viewRows[e.i]), r = e.value === null ? p(this.i18n.locale, "chartNoValue") : this.mode === "percent" ? `${g(this.i18n.locale, e.share, 1)} (${this.fmt(e.value)})` : this.fmt(e.value);
		return p(this.i18n.locale, "chartMark", {
			category: n,
			series: t?.label ?? "",
			value: r
		});
	}
	tooltipFor(e) {
		let t = this.effectiveSeries, n = this.viewRows[e.i], r = this.i18n.locale, i = t.reduce((e, t) => e + Math.max(0, z(n[t.key]) ?? 0), 0), a = t.map((a, o) => {
			let s = z(n[a.key]), c = this.mode === "percent" && s !== null ? `${g(r, i ? Math.max(0, s) / i : 0, 1)} · ${this.fmt(s)}` : this.fmt(s);
			return {
				label: a.label,
				value: c,
				color: j(a, o, t.length),
				marker: "rect",
				active: o === e.j && t.length > 1
			};
		});
		if (this.layoutCache?.cmp) {
			let i = this.compareLabel || p(r, "chartPrevious");
			t.forEach((o, s) => {
				let c = z(this.compare[this.viewStart + e.i]?.[o.key] ?? null), l = z(n[o.key]), u = l !== null && c !== null ? ` (${D(r, l, c, (e) => this.fmt(e))})` : "";
				a.push({
					label: t.length > 1 ? `${o.label} · ${i}` : i,
					value: this.fmt(c) + u,
					color: j(o, s, t.length),
					marker: "rect",
					active: !1
				});
			});
		}
		return this.mode !== "grouped" && t.length > 1 && a.push({
			label: p(r, "chartTotal"),
			value: this.fmt(i),
			color: "",
			marker: "rect",
			active: !1
		}), {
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
		let e = this.i18n.locale, t = this.effectiveSeries, n = this.mode !== "grouped" && t.length > 1, r = !!this.compare?.length && this.mode === "grouped" && !this.contiguous, i = this.compareLabel || p(e, "chartPrevious"), a = [this.xLabel || p(e, "chartCategory")];
		this.detail && a.push(this.detailLabel || p(e, "chartDetail"));
		for (let n of t) a.push(n.label, ...r ? [`${n.label} · ${i}`, `${n.label} · ${p(e, "chartChange")}`] : []);
		n && a.push(p(e, "chartTotal"));
		let o = (this.data ?? []).map((i, a) => {
			let o = t.map((e) => z(i[e.key])), s = [this.category(i)];
			return this.detail && s.push(this.detailText(i)), o.forEach((n, i) => {
				if (s.push(this.fmt(n)), r) {
					let r = z(this.compare[a]?.[t[i].key] ?? null);
					s.push(this.fmt(r), n !== null && r !== null ? D(e, n, r, (e) => this.fmt(e)) : "–");
				}
			}), n && s.push(this.fmt(o.reduce((e, t) => e + (t ?? 0), 0))), s;
		});
		return {
			caption: this.heading || p(e, "chartData"),
			columns: a,
			rows: o
		};
	}
	renderPlot() {
		let r = this.chart.width;
		if (!r || !this.chart.height && this.orientation !== "horizontal") return e`<div class="plot" part="plot"></div>`;
		let i = this.layout();
		this.layoutCache = i;
		let s = this.chart.specs, c = s.labelSize, l = s.font, u = this.i18n.locale;
		if (!i.n || !i.k) return A(u, r, this.chart.height || 120);
		let d = i.horizontal, f = this.variant === "minimal", m = i.ticks.ticks.filter((e) => !f || e === 0).map((e) => {
			let t = i.valueScale(e);
			return f ? d ? n`<line class="axis" x1=${Math.round(t) + .5} x2=${Math.round(t) + .5} y1=${i.y0} y2=${i.y1}></line>` : n`<line class="axis" x1=${i.x0} x2=${i.x1} y1=${Math.round(t) + .5} y2=${Math.round(t) + .5}></line>` : d ? n`<line class=${e === 0 ? "axis" : "grid"} x1=${Math.round(t) + .5} x2=${Math.round(t) + .5} y1=${i.y0} y2=${i.y1}></line>
          <text class="tick" x=${t} y=${i.y1 + c + 4 + s.clear} text-anchor="middle">${i.fmtTick(e)}</text>` : n`<line class=${e === 0 ? "axis" : "grid"} x1=${i.x0} x2=${i.x1} y1=${Math.round(t) + .5} y2=${Math.round(t) + .5}></line>
          <text class="tick" x=${i.x0 - 8} y=${t} dy="0.32em" text-anchor="end">${i.fmtTick(e)}</text>`;
		}), h = this.viewRows.map((e) => this.isCurrent(e)), g = h.some(Boolean), _, v = (e) => I(e, c, l), y = (e, t, r, a) => {
			let o = Math.max(Math.round(t), Math.round(i.t), s.hitMin), l = Math.round(a === "middle" ? e - o / 2 : e - o), u = Math.round(r + c * .25 + s.clear / 2);
			return n`<rect class="current-mark" x=${l} y=${u} width=${o} height=${s.indicator} rx=${s.indicator / 2}></rect>`;
		};
		if (d) {
			let e = i.x0 - 8;
			_ = i.cats.map((r, a) => {
				let o = i.bands.center(a), s = N(r, e, c, l), u = i.details[a] ? N(i.details[a], e, c, l) : "", d = i.hasDetail ? o - i.lineStep / 2 : o, f = o + i.lineStep / 2, p = h[a] ? y(e, Math.max(v(s), v(u)), (i.hasDetail ? f : d) + c * .32, "end") : t;
				return n`<text class=${h[a] ? "current" : ""} x=${e} y=${d} dy="0.32em" text-anchor="end">${s}</text>
          ${u ? n`<text class="detail" x=${e} y=${f} dy="0.32em" text-anchor="end">${u}</text>` : t}${p}`;
			});
		} else {
			let e = i.y1 + c + 4 + s.clear, r = e + i.lineStep, a = Math.max(...i.cats.map(v), ...i.details.map(v)), o = (e, t) => Math.min(Math.max(i.bands.center(t), i.x0 + e / 2), i.x1 - e / 2), u = (e) => i.cats.map((t, n) => {
				if (n % e) return null;
				let r = N(t, i.bands.width * e - 4, c, l), a = i.details[n] ? N(i.details[n], i.bands.width * e - 4, c, l) : "", s = Math.max(v(r), v(a));
				return {
					text: r,
					detail: a,
					x: o(s, n),
					w: s
				};
			}), d = (e) => e.filter((e) => e !== null).every((e, t, n) => t === 0 || e.x - e.w / 2 >= n[t - 1].x + n[t - 1].w / 2 + 4), f = Math.max(1, Math.ceil((a + 8) / Math.max(1, i.bands.width))), p = u(f);
			for (; f < i.cats.length && !d(p);) p = u(++f);
			_ = p.map((a, o) => {
				let s = h[o] ? y(a?.x ?? i.bands.center(o), Math.min(a?.w ?? 0, i.bands.width), i.hasDetail ? r : e, "middle") : t;
				return a ? n`<text class=${h[o] ? "current" : ""} x=${a.x} y=${e} text-anchor="middle">${a.text}</text>
          ${a.detail ? n`<text class="detail" x=${a.x} y=${r} text-anchor="middle">${a.detail}</text>` : t}${s}` : n`${s}`;
			});
		}
		let b = i.series, x = this.hot, S = i.ghosts.map((e) => n`<path class="ghost" style=${a({ "--_bk-chart-c": j(b[e.j], e.j, b.length) })} d=${e.path}></path>`), C = T(i.marks, {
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
		}, u), w = this.brush.span, E = w && this.selectable ? d ? n`<rect class="selection" x=${i.x0} y=${i.bands.start(w[0])} width=${i.x1 - i.x0} height=${(w[1] - w[0] + 1) * i.bands.width}></rect>` : n`<rect class="selection" x=${i.bands.start(w[0])} y=${i.y0} width=${(w[1] - w[0] + 1) * i.bands.width} height=${i.y1 - i.y0}></rect>` : t, D = i.bars.map((e) => e.path ? n`<path class="mark ${x && x.i === e.i && x.j === e.j ? "hot" : ""} ${g && !h[e.i] ? "rest" : ""}" data-slot=${M(b[e.j], e.j)}
      style=${a({ "--_bk-chart-c": j(b[e.j], e.j, b.length) })} d=${e.path}></path>` : n``), O = i.bars.map((e) => e.stub ? n`<path class="stub" d=${e.stub}></path>` : n``), k = [];
		if (this.labels && !i.percent) {
			let e = i.stacked ? i.totals.map((e, t) => {
				let n = i.bars.filter((e) => e.i === t && e.path);
				return n.length ? {
					b: d ? n.reduce((e, t) => t.x + t.w > e.x + e.w ? t : e) : n.reduce((e, t) => t.y < e.y ? t : e),
					v: e,
					neg: !1
				} : null;
			}).filter((e) => e !== null) : i.bars.filter((e) => e.value !== null).map((e) => ({
				b: e,
				v: e.value,
				neg: e.value < 0
			})), t = d ? 1e400 : i.stacked ? i.bands.width : i.t + s.gap + Math.max(0, (i.bands.width - (i.t + s.gap) * i.k) / i.k);
			for (let r of e) {
				if (!r) continue;
				let e = this.fmt(r.v), a = I(e, c, l);
				a > t || !d && r.neg && r.b.y + r.b.h + c + 2 > i.y1 || d && r.neg && r.b.x - a - 4 < i.x0 || k.push(d ? n`<text class="value-label" x=${r.neg ? r.b.x - 4 : r.b.x + r.b.w + 4} y=${r.b.y + r.b.h / 2} dy="0.32em" text-anchor=${r.neg ? "end" : "start"}>${e}</text>` : n`<text class="value-label" x=${r.b.x + r.b.w / 2} y=${r.neg ? r.b.y + r.b.h + c : r.b.y - s.clear - s.gap} text-anchor="middle">${e}</text>`);
			}
		}
		let P = i.seriesLabels.map((e) => n`<text x=${i.x1 + 8} y=${e.y} dy="0.32em">${e.text}</text>`), F = this.active, R = this.pickMode;
		if (R) {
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
			}, s = (e) => i.bars.find((t) => t.i === e && t.j === Math.min(F.j, i.k - 1)) ?? i.bars.find((t) => t.i === e), c = {
				enter: (e) => this.enter(s(e)),
				focus: (e) => {
					this.active = {
						i: e,
						j: F.j
					}, this.enter(s(e));
				}
			}, l = i.cats.map((e, t) => R === "link" && !i.empty[t] ? this.categoryHref(this.viewRows[t]) : null), f = (e) => R === "link" ? l[e] !== null : !i.empty[e], g = f(F.i) ? F.i : i.cats.findIndex((e, t) => f(t)), v = i.cats.map((r, i) => f(i) ? R === "link" ? e`<a class="cat interactive" part="category" data-i=${i} href=${this.links.href(l[i])}
            target=${o(this.target)} rel=${o(this.rel)} aria-current=${h[i] ? "page" : t} aria-label=${this.categoryLabel(i)}
            style=${a(n(i))} @click=${this.links.click} @pointerenter=${() => c.enter(i)} @focus=${() => c.focus(i)} @blur=${this.onBlur}></a>` : e`<button type="button" class="cat interactive" part="category" data-i=${i} tabindex=${i === g ? 0 : -1}
            aria-current=${h[i] ? "true" : t} aria-label=${this.categoryLabel(i)}
            style=${a(n(i))} @click=${() => this.choose(i)} @pointerenter=${() => c.enter(i)} @focus=${() => c.focus(i)} @blur=${this.onBlur}></button>` : e`<div class="cat" data-i=${i} role="img" aria-label=${this.categoryLabel(i)} aria-current=${h[i] ? R === "link" ? "page" : "true" : t}
            style=${a(n(i))} @pointerenter=${() => c.enter(i)}></div>`);
			return e`<div class="plot" part="plot" style=${a(d ? { height: `${i.H}px` } : {})}>
        <svg width=${r} height=${i.H} aria-hidden="true">
          ${L()}
          <g>${m}${_}</g>
          <g>${C.back}${S}${D}${O}${C.front}</g>
          <g>${k}${P}</g>
        </svg>
        <div class="cats" role=${R === "button" ? "toolbar" : "group"} aria-orientation=${o(R === "button" ? d ? "vertical" : "horizontal" : void 0)}
          aria-label=${this.heading || this.getAttribute("aria-label") || p(u, "chartData")}
          @keydown=${this.onCategoryKey} @pointerleave=${this.onLeave}>${v}</div>
      </div>`;
		}
		let z = i.bars.map((e) => n`<rect class="hit" data-i=${e.i} data-j=${e.j} role="img" aria-label=${this.markLabel(e)}
      tabindex=${e.i === F.i && e.j === F.j ? 0 : -1} x=${e.hx} y=${e.hy} width=${Math.max(1, e.hw)} height=${Math.max(1, e.hh)}
      @pointerenter=${() => this.enter(e)} @focus=${(t) => this.onFocus(t, e)} @blur=${this.onBlur}></rect>`), B = this.ring ? i.bars.find((e) => e.i === F.i && e.j === F.j) : void 0, V = B ? n`<rect class="ring" x=${B.x - 3} y=${B.y - 3} width=${B.w + 6}
      height=${Math.max(B.h, 1) + 6} rx=${s.radius + 2}></rect>` : t;
		return e`<div class="plot" part="plot" style=${a(d ? { height: `${i.H}px` } : {})}>
      <svg width=${r} height=${i.H} role="group" aria-label=${this.heading || p(u, "chartData")}
        @keydown=${this.onKey} @pointerleave=${this.onLeave} @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp}>
        ${L()}
        <g aria-hidden="true">${m}${_}</g>
        <g aria-hidden="true">${C.back}${E}${S}${D}${O}${C.front}</g>
        <g aria-hidden="true">${k}${P}</g>
        <g>${z}</g>
        ${V}
      </svg>
    </div>`;
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.i18n.locale, t = this.effectiveSeries, n = this.viewRows;
		if (!n.length || !t.length) return "";
		let r = (e) => this.fmt(e), i = n.map((e) => this.category(e)), a = [];
		if (this.mode !== "grouped" && t.length > 1) {
			let o = n.map((e, n) => ({
				name: i[n],
				value: t.reduce((t, n) => t + Math.max(0, z(e[n.key]) ?? 0), 0)
			}));
			a.push(O(e, this.heading || p(e, "chartTotal"), o, r));
		} else t.slice(0, 3).forEach((t) => a.push(O(e, t.label, n.map((e, n) => ({
			name: i[n],
			value: z(e[t.key])
		})), r)));
		if (this.compare?.length && this.mode === "grouped" && !this.contiguous) {
			let i = n.reduce((e, n) => e + (z(n[t[0].key]) ?? 0), 0), o = n.reduce((e, n, r) => e + (z(this.compare[this.viewStart + r]?.[t[0].key] ?? null) ?? 0), 0);
			a.push(p(e, "chartSummaryCompare", {
				previous: this.compareLabel || p(e, "chartPrevious"),
				change: D(e, i, o, r)
			}));
		}
		return a.push(C(e, S(this), r, (e) => String(e))), a.filter(Boolean).join(" ");
	}
	selectionStatus() {
		if (!this.selectable) return;
		let e = this.i18n.locale, t = this.brush.span, n = (e) => this.category(this.viewRows[e] ?? {});
		return t ? t[0] === t[1] ? p(e, "chartSelectionStart", { from: n(t[0]) }) : p(e, "chartSelectionRange", {
			from: n(t[0]),
			to: n(t[1])
		}) : this.range ? p(e, "chartZoomed", {
			from: n(0),
			to: n(this.viewRows.length - 1)
		}) : "";
	}
	render() {
		let n = this.i18n.locale, r = this.effectiveSeries, i = r.map((e, t) => ({
			label: e.label,
			color: j(e, t, r.length)
		}));
		this.compare?.length && this.mode === "grouped" && !this.contiguous && i.push({
			label: this.compareLabel || p(n, "chartPrevious"),
			color: i[0]?.color,
			pattern: "outlined"
		});
		let a = i.length >= 2 ? e`<bk-chart-legend marker="rect" .items=${i}></bk-chart-legend>` : t, o = this.range ? e`<div class="tools"><button type="button" class="toggle interactive" part="reset" @click=${() => this.reset()}>${p(n, "chartResetZoom")}</button></div>` : t;
		return P({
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
s("bk-chart-bar", V);
export { V as BkChartBar };
