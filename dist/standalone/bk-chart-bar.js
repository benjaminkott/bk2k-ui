import { g as e, h as t, l as n, p as r, t as i, u as a } from "./chunks/define-ck1XlDEh.js";
import { t as o } from "./chunks/style-map-dkkcAZAy.js";
import { t as s } from "./chunks/i18n-CW5us3ys.js";
import { t as c } from "./chunks/styles-BeN4emrq.js";
import { n as l } from "./chunks/events-DQ4e9cPN.js";
import { r as u } from "./chunks/chart-tokens-DnVDEkn3.js";
import { t as d } from "./chunks/i18n-BLqfVLu5.js";
import { a as f, i as p, n as m, t as h } from "./chunks/format-C0w17pfR.js";
import { a as g, n as _, t as v } from "./chunks/scale-DXEyo606.js";
import { a as y, i as b, n as x, o as S, r as C, t as w } from "./chunks/marks-Buol7xnO.js";
import { n as T, t as E } from "./chunks/summary-x2ES5XA5.js";
import { a as D, c as O, d as k, f as A, i as j, l as M, n as N, o as P, p as F, r as I, s as L, t as R } from "./chunks/frame-Bb9KYrnT.js";
import "./bk-chart-legend.js";
// dist/components/bk-chart-bar.js
u();
var z = class extends n {
	static properties = {
		data: { attribute: !1 },
		series: { attribute: !1 },
		x: {},
		xLabel: { attribute: "x-label" },
		orientation: { reflect: !0 },
		mode: { reflect: !0 },
		labels: {
			type: Boolean,
			reflect: !0
		},
		seriesLabels: {
			attribute: "series-labels",
			reflect: !0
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
		variant: { reflect: !0 },
		valueFormat: {
			attribute: "value-format",
			type: Object
		}
	};
	i18n = new s(this);
	chart = new R(this);
	hot = null;
	active = {
		i: 0,
		j: 0
	};
	ring = !1;
	viewStart = 0;
	viewRows = [];
	layoutCache = null;
	brush = new S((e, t) => this.applyRange(e, t));
	constructor() {
		super(), this.data = [], this.series = [], this.x = "label", this.orientation = "vertical", this.mode = "grouped", this.labels = !1, this.seriesLabels = "auto", this.contiguous = !1, this.table = !1, this.bare = !1, this.variant = "default", this.selectable = !1, this.showSummary = !1, this.range = null;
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
		let n = this.viewStart + e, r = this.viewStart + t, i = {
			from: this.data[n]?.[this.x],
			to: this.data[r]?.[this.x],
			fromIndex: n,
			toIndex: r
		};
		l(this, "select", i, !0) && (this.range = [n, r], this.chart.hideTooltip()), this.requestUpdate();
	}
	static styles = [
		c,
		...I,
		e`
    .plot { height: var(--bk-chart-height); }
    :host([orientation="horizontal"]) .plot { height: auto; }
    .ghost { fill: var(--_bk-chart-c); fill-opacity: var(--bk-chart-band-opacity); stroke: var(--_bk-chart-c); stroke-width: 1; }
    .selection { fill: var(--bk-accent-solid); fill-opacity: var(--bk-chart-band-opacity); stroke: var(--bk-accent-solid); stroke-width: 1; shape-rendering: crispEdges; pointer-events: none; }
    :host([selectable]) svg { touch-action: pan-y; }
    @media (forced-colors: active) { .ghost { fill: none; stroke: CanvasText; } .selection { fill: Highlight; stroke: Highlight; } }
  `,
		x
	];
	get effectiveSeries() {
		return D(this.series, this.data, this.x);
	}
	category(e) {
		let t = e?.[this.x];
		return t instanceof Date ? p(this.i18n.locale, t.getTime()) : t == null ? "" : String(t);
	}
	fmt(e) {
		return f(this.i18n.locale, e, this.valueFormat);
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
		let { width: e } = this.chart, t = this.chart.specs, n = this.effectiveSeries, r = this.viewRows, i = r.length, a = n.length, o = this.orientation === "horizontal", s = this.mode !== "grouped", c = this.compare?.length && !s && !this.contiguous ? this.compare : null, l = (e, t) => c ? L(c[this.viewStart + e]?.[n[t].key]) : null, u = c ? .5 : 0, d = b(this), f = this.mode === "percent", p = r.map((e) => n.map((t) => L(e[t.key]))), m = p.map((e) => e.reduce((e, t) => e + (t && t > 0 ? t : 0), 0)), y = p.map((e) => e.reduce((e, t) => e + (t && t < 0 ? t : 0), 0)), x = this.i18n.locale, S = 0, C = 0;
		if (f) C = 1;
		else if (s) S = Math.min(0, ...y), C = Math.max(0, ...m);
		else for (let e of p) for (let t of e) t !== null && (S = Math.min(S, t), C = Math.max(C, t));
		if (c && !f) for (let e = 0; e < i; e++) for (let t = 0; t < a; t++) {
			let n = l(e, t);
			n !== null && (S = Math.min(S, n), C = Math.max(C, n));
		}
		let T = f ? null : w(d);
		T && (S = Math.min(S, T[0]), C = Math.max(C, T[1]));
		let E = t.labelSize, D = t.font, O = r.map((e) => this.category(e)), k = Math.max(0, ...O.map((e) => P(e, E, D))), A = (e) => {
			if (this.contiguous) return {
				t: Math.max(1, e - t.gap),
				groupW: Math.max(1, e - t.gap)
			};
			let n = s ? 1 : Math.max(1, a), r = u ? t.gap : 0, i = Math.max(1, Math.min(t.barMax, (e * .72 - t.gap * (n - 1) - n * r) / (n * (1 + u))));
			return {
				t: i,
				groupW: n * (i * (1 + u) + r) + (n - 1) * t.gap
			};
		}, j, M, F, I, R, z = this.labels ? E + 4 + t.clear + t.gap : 0, B, V;
		if (o) {
			let n = s ? 1 : Math.max(1, a), r = this.contiguous ? t.barMax : n * (t.barMax * (1 + u) + (u ? t.gap : 0)) + (n - 1) * t.gap, o = Math.max(r / .7, t.hitMin + 8);
			M = Math.ceil(Math.min(k, e * .35) + 8), I = 2, R = I + i * o, j = this.variant === "minimal" ? R + 2 : R + E + 10 + t.clear, B = f ? g(0, 1, 4) : g(S, C, Math.max(2, Math.round((e - M) / 90))), V = h(x, B.ticks, f ? { style: "percent" } : this.valueFormat);
			let c = P(V(B.ticks[B.ticks.length - 1]), E, D), l = this.variant === "minimal" ? 2 : c / 2 + 2;
			if (this.labels && !f) {
				let e = Math.max(0, ...p.flatMap((e, t) => s ? [m[t]] : e).map((e) => P(this.fmt(e), E, D)));
				l = Math.max(l, e + 8);
			}
			F = e - l;
		} else {
			j = this.chart.height, I = Math.max(z, E / 2 + 2), R = j - (E + 10 + t.clear), B = g(S, C, Math.max(2, Math.round((R - I) / 48))), f && (B = g(0, 1, 4)), V = h(x, B.ticks, f ? { style: "percent" } : this.valueFormat);
			let n = Math.max(...B.ticks.map((e) => P(V(e), E, D)));
			M = this.variant === "minimal" ? 0 : Math.ceil(n + 8), F = e - 4;
		}
		let H = [];
		if (!o && s && a >= 2 && a <= 4 && i > 0 && this.seriesLabels !== "none") {
			let t = Math.max(...n.map((e) => P(e.label, E, D)));
			e - M - (t + 12) >= 200 && (F = e - (t + 12), H = n.map((e, t) => ({
				j: t,
				y: 0,
				text: e.label
			})));
		}
		let U = o ? _([B.min, B.max], [M, F]) : _([B.min, B.max], [R, I]), W = o ? v(i, [I, R]) : v(i, [M, F]), { t: G, groupW: K } = A(W.width), q = U(0), J = [], Y = [];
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
					let n = Math.min(E, D), r = Math.abs(D - E), i = S ? O ? "left" : "right" : "none", o = s ? Math.max(G, Math.min(t.hitMin, W.width)) : Math.max(G + t.gap, Math.min(t.hitMin, W.width / Math.max(1, a))), c = T + G / 2 - o / 2, [l, u] = s ? [n - t.gap / 2, Math.max(r + t.gap, 4)] : [M, F - M];
					k = {
						i: e,
						j: h,
						value: g,
						share: y,
						path: v === null ? "" : N(n, T, r, G, t.radius, i),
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
					let n = Math.min(E, D), r = Math.abs(D - E), i = S ? O ? "bottom" : "top" : "none", o = s ? Math.max(G, Math.min(t.hitMin, W.width)) : Math.max(G + t.gap, Math.min(t.hitMin, W.width / Math.max(1, a))), c = T + G / 2 - o / 2, [l, u] = s ? [n - t.gap / 2, Math.max(r + t.gap, 4)] : [I, R - I];
					k = {
						i: e,
						j: h,
						value: g,
						share: y,
						path: v === null ? "" : N(T, n, G, r, t.radius, i),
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
						path: o ? N(Math.min(q, r), e, Math.abs(r - q), n, t.radius, i) : N(e, Math.min(q, r), n, Math.abs(r - q), t.radius, i)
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
			x1: F,
			y0: I,
			y1: R,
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
		let t = this.effectiveSeries[e.j], n = this.category(this.viewRows[e.i]), r = this.mode === "percent" && e.value !== null ? `${m(this.i18n.locale, e.share, 1)} (${this.fmt(e.value)})` : this.fmt(e.value);
		return d(this.i18n.locale, "chartMark", {
			category: n,
			series: t?.label ?? "",
			value: r
		});
	}
	tooltipFor(e) {
		let t = this.effectiveSeries, n = this.viewRows[e.i], r = this.i18n.locale, i = t.reduce((e, t) => e + Math.max(0, L(n[t.key]) ?? 0), 0), a = t.map((a, o) => {
			let s = L(n[a.key]), c = this.mode === "percent" && s !== null ? `${m(r, i ? Math.max(0, s) / i : 0, 1)} · ${this.fmt(s)}` : this.fmt(s);
			return {
				label: a.label,
				value: c,
				color: k(a, o, t.length),
				marker: "rect",
				active: o === e.j && t.length > 1
			};
		});
		if (this.layoutCache?.cmp) {
			let i = this.compareLabel || d(r, "chartPrevious");
			t.forEach((o, s) => {
				let c = L(this.compare[this.viewStart + e.i]?.[o.key] ?? null), l = L(n[o.key]), u = l !== null && c !== null ? ` (${T(r, l, c, (e) => this.fmt(e))})` : "";
				a.push({
					label: t.length > 1 ? `${o.label} · ${i}` : i,
					value: this.fmt(c) + u,
					color: k(o, s, t.length),
					marker: "rect",
					active: !1
				});
			});
		}
		return this.mode !== "grouped" && t.length > 1 && a.push({
			label: d(r, "chartTotal"),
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
		this.renderRoot.querySelector(".hit:focus") || (this.hot = null, this.chart.hideTooltip());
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
	toggleTable() {
		this.table = !this.table, this.chart.hideTooltip();
	}
	tableModel() {
		let e = this.i18n.locale, t = this.effectiveSeries, n = this.mode !== "grouped" && t.length > 1, r = !!this.compare?.length && this.mode === "grouped" && !this.contiguous, i = this.compareLabel || d(e, "chartPrevious"), a = [this.xLabel || d(e, "chartCategory")];
		for (let n of t) a.push(n.label, ...r ? [`${n.label} · ${i}`, `${n.label} · ${d(e, "chartChange")}`] : []);
		n && a.push(d(e, "chartTotal"));
		let o = (this.data ?? []).map((i, a) => {
			let o = t.map((e) => L(i[e.key])), s = [this.category(i)];
			return o.forEach((n, i) => {
				if (s.push(this.fmt(n)), r) {
					let r = L(this.compare[a]?.[t[i].key] ?? null);
					s.push(this.fmt(r), n !== null && r !== null ? T(e, n, r, (e) => this.fmt(e)) : "–");
				}
			}), n && s.push(this.fmt(o.reduce((e, t) => e + (t ?? 0), 0))), s;
		});
		return {
			caption: this.heading || d(e, "chartData"),
			columns: a,
			rows: o
		};
	}
	renderPlot() {
		let e = this.chart.width;
		if (!e || !this.chart.height && this.orientation !== "horizontal") return r`<div class="plot" part="plot"></div>`;
		let n = this.layout();
		this.layoutCache = n;
		let i = this.chart.specs, s = i.labelSize, c = i.font, l = this.i18n.locale;
		if (!n.n || !n.k) return O(l, e, this.chart.height || 120);
		let u = n.horizontal, f = this.variant === "minimal", p = n.ticks.ticks.filter((e) => !f || e === 0).map((e) => {
			let r = n.valueScale(e);
			return f ? u ? t`<line class="axis" x1=${Math.round(r) + .5} x2=${Math.round(r) + .5} y1=${n.y0} y2=${n.y1}></line>` : t`<line class="axis" x1=${n.x0} x2=${n.x1} y1=${Math.round(r) + .5} y2=${Math.round(r) + .5}></line>` : u ? t`<line class=${e === 0 ? "axis" : "grid"} x1=${Math.round(r) + .5} x2=${Math.round(r) + .5} y1=${n.y0} y2=${n.y1}></line>
          <text class="tick" x=${r} y=${n.y1 + s + 4 + i.clear} text-anchor="middle">${n.fmtTick(e)}</text>` : t`<line class=${e === 0 ? "axis" : "grid"} x1=${n.x0} x2=${n.x1} y1=${Math.round(r) + .5} y2=${Math.round(r) + .5}></line>
          <text class="tick" x=${n.x0 - 8} y=${r} dy="0.32em" text-anchor="end">${n.fmtTick(e)}</text>`;
		}), m;
		if (u) m = n.cats.map((e, r) => t`<text x=${n.x0 - 8} y=${n.bands.center(r)} dy="0.32em" text-anchor="end">${j(e, n.x0 - 8, s, c)}</text>`);
		else {
			let e = Math.max(...n.cats.map((e) => P(e, s, c))), r = (e, t) => {
				let r = P(e, s, c) / 2;
				return Math.min(Math.max(n.bands.center(t), n.x0 + r), n.x1 - r);
			}, a = (e) => n.cats.map((t, i) => {
				if (i % e) return null;
				let a = j(t, n.bands.width * e - 4, s, c);
				return {
					text: a,
					x: r(a, i),
					w: P(a, s, c)
				};
			}), o = (e) => e.filter((e) => e !== null).every((e, t, n) => t === 0 || e.x - e.w / 2 >= n[t - 1].x + n[t - 1].w / 2 + 4), l = Math.max(1, Math.ceil((e + 8) / Math.max(1, n.bands.width))), u = a(l);
			for (; l < n.cats.length && !o(u);) u = a(++l);
			m = u.map((e) => e ? t`<text x=${e.x} y=${n.y1 + s + 4 + i.clear} text-anchor="middle">${e.text}</text>` : t``);
		}
		let h = n.series, g = this.hot, _ = n.ghosts.map((e) => t`<path class="ghost" style=${o({ "--_bk-chart-c": k(h[e.j], e.j, h.length) })} d=${e.path}></path>`), v = y(n.marks, {
			vertical: !u,
			inset: i.clear,
			x0: n.x0,
			x1: n.x1,
			y0: n.y0,
			y1: n.y1,
			fs: s,
			font: c,
			value: n.valueScale,
			fmt: (e) => this.fmt(e),
			span: (e) => {
				let t = n.cats.indexOf(String(e));
				if (t < 0 && (t = this.viewRows.findIndex((t) => t[this.x] instanceof Date ? t[this.x].toISOString().startsWith(String(e)) : String(t[this.x]) === String(e))), t < 0) return null;
				let r = n.bands.start(t);
				return [r, r + n.bands.width];
			}
		}, l), b = this.brush.span, x = b && this.selectable ? u ? t`<rect class="selection" x=${n.x0} y=${n.bands.start(b[0])} width=${n.x1 - n.x0} height=${(b[1] - b[0] + 1) * n.bands.width}></rect>` : t`<rect class="selection" x=${n.bands.start(b[0])} y=${n.y0} width=${(b[1] - b[0] + 1) * n.bands.width} height=${n.y1 - n.y0}></rect>` : a, S = n.bars.map((e) => e.path ? t`<path class="mark ${g && g.i === e.i && g.j === e.j ? "hot" : ""}" data-slot=${A(h[e.j], e.j)}
      style=${o({ "--_bk-chart-c": k(h[e.j], e.j, h.length) })} d=${e.path}></path>` : t``), C = [];
		if (this.labels && !n.percent) {
			let e = n.stacked ? n.totals.map((e, t) => {
				let r = n.bars.filter((e) => e.i === t && e.path);
				return r.length ? {
					b: u ? r.reduce((e, t) => t.x + t.w > e.x + e.w ? t : e) : r.reduce((e, t) => t.y < e.y ? t : e),
					v: e,
					neg: !1
				} : null;
			}).filter((e) => e !== null) : n.bars.filter((e) => e.value !== null).map((e) => ({
				b: e,
				v: e.value,
				neg: e.value < 0
			})), r = u ? 1e400 : n.stacked ? n.bands.width : n.t + i.gap + Math.max(0, (n.bands.width - (n.t + i.gap) * n.k) / n.k);
			for (let a of e) {
				if (!a) continue;
				let e = this.fmt(a.v), o = P(e, s, c);
				o > r || !u && a.neg && a.b.y + a.b.h + s + 2 > n.y1 || u && a.neg && a.b.x - o - 4 < n.x0 || C.push(u ? t`<text class="value-label" x=${a.neg ? a.b.x - 4 : a.b.x + a.b.w + 4} y=${a.b.y + a.b.h / 2} dy="0.32em" text-anchor=${a.neg ? "end" : "start"}>${e}</text>` : t`<text class="value-label" x=${a.b.x + a.b.w / 2} y=${a.neg ? a.b.y + a.b.h + s : a.b.y - i.clear - i.gap} text-anchor="middle">${e}</text>`);
			}
		}
		let w = n.seriesLabels.map((e) => t`<text x=${n.x1 + 8} y=${e.y} dy="0.32em">${e.text}</text>`), T = this.active, E = n.bars.map((e) => t`<rect class="hit" data-i=${e.i} data-j=${e.j} role="img" aria-label=${this.markLabel(e)}
      tabindex=${e.i === T.i && e.j === T.j ? 0 : -1} x=${e.hx} y=${e.hy} width=${Math.max(1, e.hw)} height=${Math.max(1, e.hh)}
      @pointerenter=${() => this.enter(e)} @focus=${(t) => this.onFocus(t, e)} @blur=${this.onBlur}></rect>`), D = this.ring ? n.bars.find((e) => e.i === T.i && e.j === T.j) : void 0, M = D ? t`<rect class="ring" x=${D.x - 3} y=${D.y - 3} width=${D.w + 6}
      height=${Math.max(D.h, 1) + 6} rx=${i.radius + 2}></rect>` : a;
		return r`<div class="plot" part="plot" style=${o(u ? { height: `${n.H}px` } : {})}>
      <svg width=${e} height=${n.H} role="group" aria-label=${this.heading || d(l, "chartData")}
        @keydown=${this.onKey} @pointerleave=${this.onLeave} @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp}>
        ${F()}
        <g aria-hidden="true">${p}${m}</g>
        <g aria-hidden="true">${v.back}${x}${_}${S}${v.front}</g>
        <g aria-hidden="true">${C}${w}</g>
        <g>${E}</g>
        ${M}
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
				value: t.reduce((t, n) => t + Math.max(0, L(e[n.key]) ?? 0), 0)
			}));
			a.push(E(e, this.heading || d(e, "chartTotal"), o, r));
		} else t.slice(0, 3).forEach((t) => a.push(E(e, t.label, n.map((e, n) => ({
			name: i[n],
			value: L(e[t.key])
		})), r)));
		if (this.compare?.length && this.mode === "grouped" && !this.contiguous) {
			let i = n.reduce((e, n) => e + (L(n[t[0].key]) ?? 0), 0), o = n.reduce((e, n, r) => e + (L(this.compare[this.viewStart + r]?.[t[0].key] ?? null) ?? 0), 0);
			a.push(d(e, "chartSummaryCompare", {
				previous: this.compareLabel || d(e, "chartPrevious"),
				change: T(e, i, o, r)
			}));
		}
		return a.push(C(e, b(this), r, (e) => String(e))), a.filter(Boolean).join(" ");
	}
	selectionStatus() {
		if (!this.selectable) return;
		let e = this.i18n.locale, t = this.brush.span, n = (e) => this.category(this.viewRows[e] ?? {});
		return t ? t[0] === t[1] ? d(e, "chartSelectionStart", { from: n(t[0]) }) : d(e, "chartSelectionRange", {
			from: n(t[0]),
			to: n(t[1])
		}) : this.range ? d(e, "chartZoomed", {
			from: n(0),
			to: n(this.viewRows.length - 1)
		}) : "";
	}
	render() {
		let e = this.i18n.locale, t = this.effectiveSeries, n = t.map((e, n) => ({
			label: e.label,
			color: k(e, n, t.length)
		}));
		this.compare?.length && this.mode === "grouped" && !this.contiguous && n.push({
			label: this.compareLabel || d(e, "chartPrevious"),
			color: n[0]?.color,
			pattern: "outlined"
		});
		let i = n.length >= 2 ? r`<bk-chart-legend marker="rect" .items=${n}></bk-chart-legend>` : a, o = this.range ? r`<div class="tools"><button type="button" class="toggle interactive" part="reset" @click=${() => this.reset()}>${d(e, "chartResetZoom")}</button></div>` : a;
		return M({
			locale: e,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => this.toggleTable(),
			legend: i,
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
i("bk-chart-bar", z);
export { z as BkChartBar };
