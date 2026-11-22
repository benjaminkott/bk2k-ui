import { a as e, d as t, f as n, l as r, o as i, t as a } from "./chunks/define-DuHOzgPA.js";
import { t as o } from "./chunks/style-map-DHxavLGf.js";
import { t as s } from "./chunks/i18n-1ETkcsDi.js";
import { t as c } from "./chunks/styles-DGcyDZbc.js";
import { i as l, t as u } from "./chunks/i18n-B8J8SuG6.js";
import { a as d, i as f, n as p, t as m } from "./chunks/format-C0w17pfR.js";
import { a as h, n as g, t as _ } from "./chunks/scale-DXEyo606.js";
import { a as v, c as y, d as b, f as x, i as S, l as C, n as w, o as T, p as E, r as D, s as O, t as k } from "./chunks/frame-BGa5mkXc.js";
import "./bk-chart-legend.js";
// dist/components/bk-bar-chart.js
l();
var A = class extends e {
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
	chart = new k(this);
	hot = null;
	active = {
		i: 0,
		j: 0
	};
	ring = !1;
	constructor() {
		super(), this.data = [], this.series = [], this.x = "label", this.orientation = "vertical", this.mode = "grouped", this.labels = !1, this.seriesLabels = "auto", this.contiguous = !1, this.table = !1, this.bare = !1, this.variant = "default";
	}
	static styles = [
		c,
		...D,
		n`
    .plot { height: var(--bk-chart-height); }
    :host([orientation="horizontal"]) .plot { height: auto; }
  `
	];
	get effectiveSeries() {
		return v(this.series, this.data, this.x);
	}
	category(e) {
		let t = e?.[this.x];
		return t instanceof Date ? f(this.i18n.locale, t.getTime()) : t == null ? "" : String(t);
	}
	fmt(e) {
		return d(this.i18n.locale, e, this.valueFormat);
	}
	willUpdate(e) {
		if (e.has("data") || e.has("series") || e.has("mode")) {
			let e = this.data?.length ?? 0, t = this.effectiveSeries.length;
			this.active = {
				i: Math.min(this.active.i, Math.max(0, e - 1)),
				j: Math.min(this.active.j, Math.max(0, t - 1))
			};
		}
	}
	layout() {
		let { width: e } = this.chart, t = this.chart.specs, n = this.effectiveSeries, r = this.data ?? [], i = r.length, a = n.length, o = this.orientation === "horizontal", s = this.mode !== "grouped", c = this.mode === "percent", l = r.map((e) => n.map((t) => O(e[t.key]))), u = l.map((e) => e.reduce((e, t) => e + (t && t > 0 ? t : 0), 0)), d = l.map((e) => e.reduce((e, t) => e + (t && t < 0 ? t : 0), 0)), f = this.i18n.locale, p = 0, v = 0;
		if (c) v = 1;
		else if (s) p = Math.min(0, ...d), v = Math.max(0, ...u);
		else for (let e of l) for (let t of e) t !== null && (p = Math.min(p, t), v = Math.max(v, t));
		let y = t.labelSize, b = t.font, x = r.map((e) => this.category(e)), S = Math.max(0, ...x.map((e) => T(e, y, b))), C = (e) => {
			if (this.contiguous) return {
				t: Math.max(1, e - t.gap),
				groupW: Math.max(1, e - t.gap)
			};
			let n = s ? 1 : Math.max(1, a), r = Math.max(1, Math.min(t.barMax, (e * .72 - t.gap * (n - 1)) / n));
			return {
				t: r,
				groupW: n * r + (n - 1) * t.gap
			};
		}, E, D, k, A, j, M = this.labels ? y + 6 : 0, N, P;
		if (o) {
			let n = s ? 1 : Math.max(1, a), r = this.contiguous ? t.barMax : n * t.barMax + (n - 1) * t.gap, o = Math.max(r / .7, t.hitMin + 8);
			D = Math.ceil(Math.min(S, e * .35) + 8), A = 2, j = A + i * o, E = this.variant === "minimal" ? j + 2 : j + y + 10, N = c ? h(0, 1, 4) : h(p, v, Math.max(2, Math.round((e - D) / 90))), P = m(f, N.ticks, c ? { style: "percent" } : this.valueFormat);
			let d = T(P(N.ticks[N.ticks.length - 1]), y, b), g = this.variant === "minimal" ? 2 : d / 2 + 2;
			if (this.labels && !c) {
				let e = Math.max(0, ...l.flatMap((e, t) => s ? [u[t]] : e).map((e) => T(this.fmt(e), y, b)));
				g = Math.max(g, e + 8);
			}
			k = e - g;
		} else {
			E = this.chart.height, A = Math.max(M, y / 2 + 2), j = E - (y + 10), N = h(p, v, Math.max(2, Math.round((j - A) / 48))), c && (N = h(0, 1, 4)), P = m(f, N.ticks, c ? { style: "percent" } : this.valueFormat);
			let t = Math.max(...N.ticks.map((e) => T(P(e), y, b)));
			D = this.variant === "minimal" ? 0 : Math.ceil(t + 8), k = e - 4;
		}
		let F = [];
		if (!o && s && a >= 2 && a <= 4 && i > 0 && this.seriesLabels !== "none") {
			let t = Math.max(...n.map((e) => T(e.label, y, b)));
			e - D - (t + 12) >= 200 && (k = e - (t + 12), F = n.map((e, t) => ({
				j: t,
				y: 0,
				text: e.label
			})));
		}
		let I = o ? g([N.min, N.max], [D, k]) : g([N.min, N.max], [j, A]), L = o ? _(i, [A, j]) : _(i, [D, k]), { t: R, groupW: z } = C(L.width), B = I(0), V = [];
		for (let e = 0; e < i; e++) {
			let n = L.center(e) - z / 2, r = 0, i = 0, d = s ? l[e].reduce((e, t, n) => t && t > 0 ? n : e, -1) : -1, f = s ? l[e].reduce((e, t, n) => t && t < 0 ? n : e, -1) : -1;
			for (let p = 0; p < a; p++) {
				let m = l[e][p], h = u[e] || 1, g = m === null ? null : c ? Math.max(0, m) / h : m, _ = m !== null && u[e] ? Math.max(0, m) / u[e] : 0, v = 0, y = g ?? 0, b = !0, x = !0;
				s && g !== null && (g >= 0 ? (v = r, y = r + g, x = r === 0, r = y, b = p === d) : (v = i, y = i + g, x = i === 0, i = y, b = p === f));
				let S = s ? n : n + p * (R + t.gap), C = I(v), T = I(y);
				if (s && !x && g !== null && g !== 0) {
					let e = Math.sign(T - C);
					C += e * t.gap, Math.sign(T - C) !== e && (C = T);
				}
				let E = (g ?? 0) < 0, O;
				if (o) {
					let n = Math.min(C, T), r = Math.abs(T - C), i = b ? E ? "left" : "right" : "none", o = s ? Math.max(R, Math.min(t.hitMin, L.width)) : Math.max(R + t.gap, Math.min(t.hitMin, L.width / Math.max(1, a))), c = S + R / 2 - o / 2, [l, u] = s ? [n - t.gap / 2, Math.max(r + t.gap, 4)] : [D, k - D];
					O = {
						i: e,
						j: p,
						value: m,
						share: _,
						path: g === null ? "" : w(n, S, r, R, t.radius, i),
						x: n,
						y: S,
						w: r,
						h: R,
						hx: l,
						hy: c,
						hw: u,
						hh: o,
						ax: E ? n : n + r,
						ay: S + R / 2
					};
				} else {
					let n = Math.min(C, T), r = Math.abs(T - C), i = b ? E ? "bottom" : "top" : "none", o = s ? Math.max(R, Math.min(t.hitMin, L.width)) : Math.max(R + t.gap, Math.min(t.hitMin, L.width / Math.max(1, a))), c = S + R / 2 - o / 2, [l, u] = s ? [n - t.gap / 2, Math.max(r + t.gap, 4)] : [A, j - A];
					O = {
						i: e,
						j: p,
						value: m,
						share: _,
						path: g === null ? "" : w(S, n, R, r, t.radius, i),
						x: S,
						y: n,
						w: R,
						h: r,
						hx: c,
						hy: l,
						hw: o,
						hh: u,
						ax: S + R / 2,
						ay: E ? n + r : n
					};
				}
				V.push(O);
			}
		}
		if (F.length) {
			let e = V.filter((e) => e.i === i - 1);
			F = F.map((t) => {
				let n = e.find((e) => e.j === t.j);
				return {
					...t,
					y: n && n.value && n.h >= y ? n.y + n.h / 2 : NaN
				};
			}).filter((e) => Number.isFinite(e.y));
			let t = F.map((e) => e.y).sort((e, t) => e - t);
			t.some((e, n) => n && e - t[n - 1] < y + 2) && (F = []);
		}
		return {
			H: E,
			x0: D,
			x1: k,
			y0: A,
			y1: j,
			ticks: N,
			fmtTick: P,
			valueScale: I,
			bands: L,
			bars: V,
			t: R,
			zero: B,
			cats: x,
			values: l,
			totals: u,
			seriesLabels: F,
			horizontal: o,
			stacked: s,
			percent: c,
			series: n,
			n: i,
			k: a
		};
	}
	markLabel(e) {
		let t = this.effectiveSeries[e.j], n = this.category(this.data[e.i]), r = this.mode === "percent" && e.value !== null ? `${p(this.i18n.locale, e.share, 1)} (${this.fmt(e.value)})` : this.fmt(e.value);
		return u(this.i18n.locale, "chartMark", {
			category: n,
			series: t?.label ?? "",
			value: r
		});
	}
	tooltipFor(e) {
		let t = this.effectiveSeries, n = this.data[e.i], r = this.i18n.locale, i = t.reduce((e, t) => e + Math.max(0, O(n[t.key]) ?? 0), 0), a = t.map((a, o) => {
			let s = O(n[a.key]), c = this.mode === "percent" && s !== null ? `${p(r, i ? Math.max(0, s) / i : 0, 1)} · ${this.fmt(s)}` : this.fmt(s);
			return {
				label: a.label,
				value: c,
				color: b(a, o, t.length),
				marker: "rect",
				active: o === e.j && t.length > 1
			};
		});
		return this.mode !== "grouped" && t.length > 1 && a.push({
			label: u(r, "chartTotal"),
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
	async onKey(e) {
		let t = this.data.length, n = this.effectiveSeries.length;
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
			case "Escape":
				this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), this.active = {
			i: r,
			j: i
		}, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.hit[data-i="${r}"][data-j="${i}"]`)?.focus();
	}
	toggleTable() {
		this.table = !this.table, this.chart.hideTooltip();
	}
	tableModel() {
		let e = this.i18n.locale, t = this.effectiveSeries, n = this.mode !== "grouped" && t.length > 1, r = [this.xLabel || u(e, "chartCategory"), ...t.map((e) => e.label)];
		n && r.push(u(e, "chartTotal"));
		let i = (this.data ?? []).map((e) => {
			let r = t.map((t) => O(e[t.key])), i = [this.category(e), ...r.map((e) => this.fmt(e))];
			return n && i.push(this.fmt(r.reduce((e, t) => e + (t ?? 0), 0))), i;
		});
		return {
			caption: this.heading || u(e, "chartData"),
			columns: r,
			rows: i
		};
	}
	renderPlot() {
		let e = this.chart.width;
		if (!e || !this.chart.height && this.orientation !== "horizontal") return r`<div class="plot" part="plot"></div>`;
		let n = this.layout(), a = this.chart.specs, s = a.labelSize, c = a.font, l = this.i18n.locale;
		if (!n.n || !n.k) return y(l, e, this.chart.height || 120);
		let d = n.horizontal, f = this.variant === "minimal", p = n.ticks.ticks.filter((e) => !f || e === 0).map((e) => {
			let r = n.valueScale(e);
			return f ? d ? t`<line class="axis" x1=${Math.round(r) + .5} x2=${Math.round(r) + .5} y1=${n.y0} y2=${n.y1}></line>` : t`<line class="axis" x1=${n.x0} x2=${n.x1} y1=${Math.round(r) + .5} y2=${Math.round(r) + .5}></line>` : d ? t`<line class=${e === 0 ? "axis" : "grid"} x1=${Math.round(r) + .5} x2=${Math.round(r) + .5} y1=${n.y0} y2=${n.y1}></line>
          <text class="tick" x=${r} y=${n.y1 + s + 4} text-anchor="middle">${n.fmtTick(e)}</text>` : t`<line class=${e === 0 ? "axis" : "grid"} x1=${n.x0} x2=${n.x1} y1=${Math.round(r) + .5} y2=${Math.round(r) + .5}></line>
          <text class="tick" x=${n.x0 - 8} y=${r} dy="0.32em" text-anchor="end">${n.fmtTick(e)}</text>`;
		}), m;
		if (d) m = n.cats.map((e, r) => t`<text x=${n.x0 - 8} y=${n.bands.center(r)} dy="0.32em" text-anchor="end">${S(e, n.x0 - 8, s, c)}</text>`);
		else {
			let e = Math.max(...n.cats.map((e) => T(e, s, c))), r = (e, t) => {
				let r = T(e, s, c) / 2;
				return Math.min(Math.max(n.bands.center(t), n.x0 + r), n.x1 - r);
			}, i = (e) => n.cats.map((t, i) => {
				if (i % e) return null;
				let a = S(t, n.bands.width * e - 4, s, c);
				return {
					text: a,
					x: r(a, i),
					w: T(a, s, c)
				};
			}), a = (e) => e.filter((e) => e !== null).every((e, t, n) => t === 0 || e.x - e.w / 2 >= n[t - 1].x + n[t - 1].w / 2 + 4), o = Math.max(1, Math.ceil((e + 8) / Math.max(1, n.bands.width))), l = i(o);
			for (; o < n.cats.length && !a(l);) l = i(++o);
			m = l.map((e) => e ? t`<text x=${e.x} y=${n.y1 + s + 4} text-anchor="middle">${e.text}</text>` : t``);
		}
		let h = n.series, g = this.hot, _ = n.bars.map((e) => e.path ? t`<path class="mark ${g && g.i === e.i && g.j === e.j ? "hot" : ""}" data-slot=${x(h[e.j], e.j)}
      style=${o({ "--_c": b(h[e.j], e.j, h.length) })} d=${e.path}></path>` : t``), v = [];
		if (this.labels && !n.percent) {
			let e = n.stacked ? n.totals.map((e, t) => {
				let r = n.bars.filter((e) => e.i === t && e.path);
				return r.length ? {
					b: d ? r.reduce((e, t) => t.x + t.w > e.x + e.w ? t : e) : r.reduce((e, t) => t.y < e.y ? t : e),
					v: e,
					neg: !1
				} : null;
			}).filter((e) => e !== null) : n.bars.filter((e) => e.value !== null).map((e) => ({
				b: e,
				v: e.value,
				neg: e.value < 0
			})), r = d ? Infinity : n.stacked ? n.bands.width : n.t + a.gap + Math.max(0, (n.bands.width - (n.t + a.gap) * n.k) / n.k);
			for (let i of e) {
				if (!i) continue;
				let e = this.fmt(i.v), a = T(e, s, c);
				a > r || !d && i.neg && i.b.y + i.b.h + s + 2 > n.y1 || d && i.neg && i.b.x - a - 4 < n.x0 || v.push(d ? t`<text class="value-label" x=${i.neg ? i.b.x - 4 : i.b.x + i.b.w + 4} y=${i.b.y + i.b.h / 2} dy="0.32em" text-anchor=${i.neg ? "end" : "start"}>${e}</text>` : t`<text class="value-label" x=${i.b.x + i.b.w / 2} y=${i.neg ? i.b.y + i.b.h + s : i.b.y - 4} text-anchor="middle">${e}</text>`);
			}
		}
		let C = n.seriesLabels.map((e) => t`<text x=${n.x1 + 8} y=${e.y} dy="0.32em">${e.text}</text>`), w = this.active, D = n.bars.map((e) => t`<rect class="hit" data-i=${e.i} data-j=${e.j} role="img" aria-label=${this.markLabel(e)}
      tabindex=${e.i === w.i && e.j === w.j ? 0 : -1} x=${e.hx} y=${e.hy} width=${Math.max(1, e.hw)} height=${Math.max(1, e.hh)}
      @pointerenter=${() => this.enter(e)} @focus=${(t) => this.onFocus(t, e)} @blur=${this.onBlur}></rect>`), O = this.ring ? n.bars.find((e) => e.i === w.i && e.j === w.j) : void 0, k = O ? t`<rect class="ring" x=${O.x - 3} y=${O.y - 3} width=${O.w + 6}
      height=${Math.max(O.h, 1) + 6} rx=${a.radius + 2}></rect>` : i;
		return r`<div class="plot" part="plot" style=${o(d ? { height: `${n.H}px` } : {})}>
      <svg width=${e} height=${n.H} role="group" aria-label=${this.heading || u(l, "chartData")}
        @keydown=${this.onKey} @pointerleave=${this.onLeave}>
        ${E()}
        <g aria-hidden="true">${p}${m}</g>
        <g aria-hidden="true">${_}</g>
        <g aria-hidden="true">${v}${C}</g>
        <g>${D}</g>
        ${k}
      </svg>
    </div>`;
	}
	render() {
		let e = this.effectiveSeries, t = e.length >= 2 ? r`<bk-chart-legend marker="rect" .items=${e.map((t, n) => ({
			label: t.label,
			color: b(t, n, e.length)
		}))}></bk-chart-legend>` : i;
		return C({
			locale: this.i18n.locale,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => this.toggleTable(),
			legend: t,
			plot: this.renderPlot(),
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0
		});
	}
};
a("bk-bar-chart", A);
export { A as BkBarChart };
