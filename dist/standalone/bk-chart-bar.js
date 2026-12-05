import { a as e, n as t, s as n, t as r, u as i } from "./chunks/lit-D8x-qXgH.js";
import { t as a } from "./chunks/style-map-BMvn17E7.js";
import { t as o } from "./chunks/if-defined-z_20pBRr.js";
import { t as s } from "./chunks/define-CzVPD4Zi.js";
import { t as c } from "./chunks/i18n-CVGeNNBO.js";
import { t as l } from "./chunks/styles-DwSR-9a3.js";
import { n as u } from "./chunks/events-DQ4e9cPN.js";
import { t as d } from "./chunks/link-CWSMsx04.js";
import { r as f } from "./chunks/chart-tokens-D1Exf7BW.js";
import { t as p } from "./chunks/i18n-CuefFgPb.js";
import { a as m, i as h, n as g, t as _ } from "./chunks/format-DEwvmPPd.js";
import { a as v, n as y, t as b } from "./chunks/scale-BcW5wHaU.js";
import { t as x } from "./chunks/brush-Bn3lPdHN.js";
import { a as S, i as C, n as w, o as T, r as E } from "./chunks/marks-CCgRonDw.js";
import { n as D, t as O } from "./chunks/summary-BKmtZyVS.js";
import { a as k, c as A, d as j, f as M, i as N, l as P, n as F, o as I, p as L, r as R, s as z, t as B } from "./chunks/frame-BdYjkNBQ.js";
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
		return (this.href ?? "").replace(/\{([\w-]+)\}/g, (t, n) => n in e ? encodeURIComponent(this.rawKey(e[n])) : n === "x" ? encodeURIComponent(this.rawKey(e[this.x])) : t);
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
    @media (forced-colors: active) {
      .ghost { fill: none; stroke: CanvasText; } .selection { fill: Highlight; stroke: Highlight; }
      .mark.rest { fill: GrayText; }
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
		let E = t.labelSize, D = t.font, O = r.map((e) => this.category(e)), k = Math.max(0, ...O.map((e) => I(e, E, D))), A = (e) => {
			if (this.contiguous) return {
				t: Math.max(1, e - t.gap),
				groupW: Math.max(1, e - t.gap)
			};
			let n = s ? 1 : Math.max(1, a), r = u ? t.gap : 0, i = Math.max(1, Math.min(t.barMax, (e * .72 - t.gap * (n - 1) - n * r) / (n * (1 + u))));
			return {
				t: i,
				groupW: n * (i * (1 + u) + r) + (n - 1) * t.gap
			};
		}, j, M, N, P, L, R = this.labels ? E + 4 + t.clear + t.gap : 0, B, V;
		if (o) {
			let n = s ? 1 : Math.max(1, a), r = this.contiguous ? t.barMax : n * (t.barMax * (1 + u) + (u ? t.gap : 0)) + (n - 1) * t.gap, o = Math.max(r / .7, t.hitMin + 8);
			M = Math.ceil(Math.min(k, e * .35) + 8), P = 2, L = P + i * o, j = this.variant === "minimal" ? L + 2 : L + E + 10 + t.clear, B = f ? v(0, 1, 4) : v(x, C, Math.max(2, Math.round((e - M) / 90))), V = _(g, B.ticks, f ? { style: "percent" } : this.valueFormat);
			let c = I(V(B.ticks[B.ticks.length - 1]), E, D), l = this.variant === "minimal" ? 2 : c / 2 + 2;
			if (this.labels && !f) {
				let e = Math.max(0, ...p.flatMap((e, t) => s ? [m[t]] : e).map((e) => I(this.fmt(e), E, D)));
				l = Math.max(l, e + 8);
			}
			N = e - l;
		} else {
			j = this.chart.height, P = Math.max(R, E / 2 + 2), L = j - (E + 10 + t.clear), B = v(x, C, Math.max(2, Math.round((L - P) / 48))), f && (B = v(0, 1, 4)), V = _(g, B.ticks, f ? { style: "percent" } : this.valueFormat);
			let n = Math.max(...B.ticks.map((e) => I(V(e), E, D)));
			M = this.variant === "minimal" ? 0 : Math.ceil(n + 8), N = e - 4;
		}
		let H = [];
		if (!o && s && a >= 2 && a <= 4 && i > 0 && this.seriesLabels !== "none") {
			let t = Math.max(...n.map((e) => I(e.label, E, D)));
			e - M - (t + 12) >= 200 && (N = e - (t + 12), H = n.map((e, t) => ({
				j: t,
				y: 0,
				text: e.label
			})));
		}
		let U = o ? y([B.min, B.max], [M, N]) : y([B.min, B.max], [L, P]), W = o ? b(i, [P, L]) : b(i, [M, N]), { t: G, groupW: K } = A(W.width), q = U(0), J = [], Y = [];
		for (let e = 0; e < i; e++) {
			let n = W.center(e) - K / 2, r = 0, i = 0, c = s ? p[e].reduce((e, t, n) => t && t > 0 ? n : e, -1) : -1, d = s ? p[e].reduce((e, t, n) => t && t < 0 ? n : e, -1) : -1;
			for (let h = 0; h < a; h++) {
				let g = p[e][h], _ = m[e] || 1, v = g === null ? null : f ? Math.max(0, g) / _ : g, y = g !== null && m[e] ? Math.max(0, g) / m[e] : 0, b = 0, x = v ?? 0, S = !0, C = !0;
				s && v !== null && (v >= 0 ? (b = r, x = r + v, C = r === 0, r = x, S = h === c) : (b = i, x = i + v, C = i === 0, i = x, S = h === d));
				let w = G * (1 + u) + (u ? t.gap : 0), T = s ? n : n + h * (w + t.gap) + (u ? G * u + t.gap : 0), E = U(b), D = U(x);
				if (s && !C && v !== null && v !== 0) {
					let e = Math.sign(D - E);
					E += e * t.gap, Math.sign(D - E) !== e && (E = D);
				}
				let O = (v ?? 0) < 0, k;
				if (o) {
					let n = Math.min(E, D), r = Math.abs(D - E), i = S ? O ? "left" : "right" : "none", o = s ? Math.max(G, Math.min(t.hitMin, W.width)) : Math.max(G + t.gap, Math.min(t.hitMin, W.width / Math.max(1, a))), c = T + G / 2 - o / 2, [l, u] = s ? [n - t.gap / 2, Math.max(r + t.gap, 4)] : [M, N - M];
					k = {
						i: e,
						j: h,
						value: g,
						share: y,
						path: v === null ? "" : F(n, T, r, G, t.radius, i),
						x: n,
						y: T,
						w: r,
						h: G,
						hx: l,
						hy: c,
						hw: u,
						hh: o,
						ax: O ? n : n + r,
						ay: T + G / 2
					};
				} else {
					let n = Math.min(E, D), r = Math.abs(D - E), i = S ? O ? "bottom" : "top" : "none", o = s ? Math.max(G, Math.min(t.hitMin, W.width)) : Math.max(G + t.gap, Math.min(t.hitMin, W.width / Math.max(1, a))), c = T + G / 2 - o / 2, [l, u] = s ? [n - t.gap / 2, Math.max(r + t.gap, 4)] : [P, L - P];
					k = {
						i: e,
						j: h,
						value: g,
						share: y,
						path: v === null ? "" : F(T, n, G, r, t.radius, i),
						x: T,
						y: n,
						w: G,
						h: r,
						hx: c,
						hy: l,
						hw: o,
						hh: u,
						ax: T + G / 2,
						ay: O ? n + r : n
					};
				}
				J.push(k);
				let A = l(e, h);
				if (A !== null) {
					let e = T - G * u - t.gap, n = G * u, r = U(A), i = A < 0 ? o ? "left" : "bottom" : o ? "right" : "top";
					Y.push({
						j: h,
						path: o ? F(Math.min(q, r), e, Math.abs(r - q), n, t.radius, i) : F(e, Math.min(q, r), n, Math.abs(r - q), t.radius, i)
					});
				}
			}
		}
		if (H.length) {
			let e = J.filter((e) => e.i === i - 1);
			H = H.map((t) => {
				let n = e.find((e) => e.j === t.j);
				return {
					...t,
					y: n && n.value && n.h >= E ? n.y + n.h / 2 : NaN
				};
			}).filter((e) => Number.isFinite(e.y));
			let t = H.map((e) => e.y).sort((e, t) => e - t);
			t.some((e, n) => n && e - t[n - 1] < E + 2) && (H = []);
		}
		return {
			H: j,
			x0: M,
			x1: N,
			y0: P,
			y1: L,
			ticks: B,
			fmtTick: V,
			valueScale: U,
			bands: W,
			bars: J,
			ghosts: Y,
			marks: d,
			cmp: !!c,
			t: G,
			zero: q,
			cats: O,
			values: p,
			totals: m,
			seriesLabels: H,
			horizontal: o,
			stacked: s,
			percent: f,
			series: n,
			n: i,
			k: a
		};
	}
	markLabel(e) {
		let t = this.effectiveSeries[e.j], n = this.category(this.viewRows[e.i]), r = this.mode === "percent" && e.value !== null ? `${g(this.i18n.locale, e.share, 1)} (${this.fmt(e.value)})` : this.fmt(e.value);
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
			title: this.category(n),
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
		let t = this.viewRows.length, n = e.target.closest(".cat");
		if (!t || !n) return;
		let r = this.orientation === "horizontal", i = Number(n.dataset.i);
		switch (e.key) {
			case r ? "ArrowDown" : "ArrowRight":
				i = Math.min(t - 1, i + 1);
				break;
			case r ? "ArrowUp" : "ArrowLeft":
				i = Math.max(0, i - 1);
				break;
			case "Home":
				i = 0;
				break;
			case "End":
				i = t - 1;
				break;
			case "Escape":
				this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), this.active = {
			i,
			j: this.active.j
		}, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.cat[data-i="${i}"]`)?.focus();
	};
	toggleTable() {
		this.table = !this.table, this.chart.hideTooltip();
	}
	tableModel() {
		let e = this.i18n.locale, t = this.effectiveSeries, n = this.mode !== "grouped" && t.length > 1, r = !!this.compare?.length && this.mode === "grouped" && !this.contiguous, i = this.compareLabel || p(e, "chartPrevious"), a = [this.xLabel || p(e, "chartCategory")];
		for (let n of t) a.push(n.label, ...r ? [`${n.label} · ${i}`, `${n.label} · ${p(e, "chartChange")}`] : []);
		n && a.push(p(e, "chartTotal"));
		let o = (this.data ?? []).map((i, a) => {
			let o = t.map((e) => z(i[e.key])), s = [this.category(i)];
			return o.forEach((n, i) => {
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
		}), h = this.viewRows.map((e) => this.isCurrent(e)), g = h.some(Boolean), _;
		if (d) _ = i.cats.map((e, t) => n`<text class=${h[t] ? "current" : ""} x=${i.x0 - 8} y=${i.bands.center(t)} dy="0.32em" text-anchor="end">${N(e, i.x0 - 8, c, l)}</text>`);
		else {
			let e = Math.max(...i.cats.map((e) => I(e, c, l))), t = (e, t) => {
				let n = I(e, c, l) / 2;
				return Math.min(Math.max(i.bands.center(t), i.x0 + n), i.x1 - n);
			}, r = (e) => i.cats.map((n, r) => {
				if (r % e) return null;
				let a = N(n, i.bands.width * e - 4, c, l);
				return {
					text: a,
					x: t(a, r),
					w: I(a, c, l)
				};
			}), a = (e) => e.filter((e) => e !== null).every((e, t, n) => t === 0 || e.x - e.w / 2 >= n[t - 1].x + n[t - 1].w / 2 + 4), o = Math.max(1, Math.ceil((e + 8) / Math.max(1, i.bands.width))), u = r(o);
			for (; o < i.cats.length && !a(u);) u = r(++o);
			_ = u.map((e, t) => e ? n`<text class=${h[t] ? "current" : ""} x=${e.x} y=${i.y1 + c + 4 + s.clear} text-anchor="middle">${e.text}</text>` : n``);
		}
		let v = i.series, y = this.hot, b = i.ghosts.map((e) => n`<path class="ghost" style=${a({ "--_bk-chart-c": j(v[e.j], e.j, v.length) })} d=${e.path}></path>`), x = T(i.marks, {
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
		}, u), S = this.brush.span, C = S && this.selectable ? d ? n`<rect class="selection" x=${i.x0} y=${i.bands.start(S[0])} width=${i.x1 - i.x0} height=${(S[1] - S[0] + 1) * i.bands.width}></rect>` : n`<rect class="selection" x=${i.bands.start(S[0])} y=${i.y0} width=${(S[1] - S[0] + 1) * i.bands.width} height=${i.y1 - i.y0}></rect>` : t, w = i.bars.map((e) => e.path ? n`<path class="mark ${y && y.i === e.i && y.j === e.j ? "hot" : ""} ${g && !h[e.i] ? "rest" : ""}" data-slot=${M(v[e.j], e.j)}
      style=${a({ "--_bk-chart-c": j(v[e.j], e.j, v.length) })} d=${e.path}></path>` : n``), E = [];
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
				a > t || !d && r.neg && r.b.y + r.b.h + c + 2 > i.y1 || d && r.neg && r.b.x - a - 4 < i.x0 || E.push(d ? n`<text class="value-label" x=${r.neg ? r.b.x - 4 : r.b.x + r.b.w + 4} y=${r.b.y + r.b.h / 2} dy="0.32em" text-anchor=${r.neg ? "end" : "start"}>${e}</text>` : n`<text class="value-label" x=${r.b.x + r.b.w / 2} y=${r.neg ? r.b.y + r.b.h + c : r.b.y - s.clear - s.gap} text-anchor="middle">${e}</text>`);
			}
		}
		let D = i.seriesLabels.map((e) => n`<text x=${i.x1 + 8} y=${e.y} dy="0.32em">${e.text}</text>`), O = this.active, k = this.pickMode;
		if (k) {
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
			}, s = (e) => i.bars.find((t) => t.i === e && t.j === Math.min(O.j, i.k - 1)) ?? i.bars.find((t) => t.i === e), c = {
				enter: (e) => this.enter(s(e)),
				focus: (e) => {
					this.active = {
						i: e,
						j: O.j
					}, this.enter(s(e));
				}
			}, l = i.cats.map((r, i) => k === "link" ? e`<a class="cat interactive" part="category" data-i=${i} href=${this.links.href(this.categoryHref(this.viewRows[i]))}
            target=${o(this.target)} rel=${o(this.rel)} aria-current=${h[i] ? "page" : t} aria-label=${this.categoryLabel(i)}
            style=${a(n(i))} @click=${this.links.click} @pointerenter=${() => c.enter(i)} @focus=${() => c.focus(i)} @blur=${this.onBlur}></a>` : e`<button type="button" class="cat interactive" part="category" data-i=${i} tabindex=${i === O.i ? 0 : -1}
            aria-current=${h[i] ? "true" : t} aria-label=${this.categoryLabel(i)}
            style=${a(n(i))} @click=${() => this.choose(i)} @pointerenter=${() => c.enter(i)} @focus=${() => c.focus(i)} @blur=${this.onBlur}></button>`);
			return e`<div class="plot" part="plot" style=${a(d ? { height: `${i.H}px` } : {})}>
        <svg width=${r} height=${i.H} aria-hidden="true">
          ${L()}
          <g>${m}${_}</g>
          <g>${x.back}${b}${w}${x.front}</g>
          <g>${E}${D}</g>
        </svg>
        <div class="cats" role=${k === "button" ? "toolbar" : "group"} aria-orientation=${o(k === "button" ? d ? "vertical" : "horizontal" : void 0)}
          aria-label=${this.heading || this.getAttribute("aria-label") || p(u, "chartData")}
          @keydown=${this.onCategoryKey} @pointerleave=${this.onLeave}>${l}</div>
      </div>`;
		}
		let P = i.bars.map((e) => n`<rect class="hit" data-i=${e.i} data-j=${e.j} role="img" aria-label=${this.markLabel(e)}
      tabindex=${e.i === O.i && e.j === O.j ? 0 : -1} x=${e.hx} y=${e.hy} width=${Math.max(1, e.hw)} height=${Math.max(1, e.hh)}
      @pointerenter=${() => this.enter(e)} @focus=${(t) => this.onFocus(t, e)} @blur=${this.onBlur}></rect>`), F = this.ring ? i.bars.find((e) => e.i === O.i && e.j === O.j) : void 0, R = F ? n`<rect class="ring" x=${F.x - 3} y=${F.y - 3} width=${F.w + 6}
      height=${Math.max(F.h, 1) + 6} rx=${s.radius + 2}></rect>` : t;
		return e`<div class="plot" part="plot" style=${a(d ? { height: `${i.H}px` } : {})}>
      <svg width=${r} height=${i.H} role="group" aria-label=${this.heading || p(u, "chartData")}
        @keydown=${this.onKey} @pointerleave=${this.onLeave} @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp}>
        ${L()}
        <g aria-hidden="true">${m}${_}</g>
        <g aria-hidden="true">${x.back}${C}${b}${w}${x.front}</g>
        <g aria-hidden="true">${E}${D}</g>
        <g>${P}</g>
        ${R}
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
