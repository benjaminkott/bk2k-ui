import { a as e, d as t, f as n, l as r, o as i, t as a } from "./chunks/define-DuHOzgPA.js";
import { t as o } from "./chunks/style-map-DHxavLGf.js";
import { t as s } from "./chunks/i18n-1ETkcsDi.js";
import { t as c } from "./chunks/styles-DGcyDZbc.js";
import { i as l, t as u } from "./chunks/i18n-B8J8SuG6.js";
import { a as d, i as f, s as p, t as m } from "./chunks/format-C0w17pfR.js";
import { a as h, n as g, o as _, r as v } from "./chunks/scale-DXEyo606.js";
import { a as y, c as b, d as x, f as S, i as C, l as w, o as T, r as E, s as D, t as O } from "./chunks/frame-BGa5mkXc.js";
import "./bk-chart-legend.js";
// dist/components/bk-line-chart.js
l();
function k(e) {
	return e instanceof Date ? e.getTime() : typeof e == "number" ? e : typeof e == "string" ? Date.parse(e) : NaN;
}
var A = class extends e {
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
		area: {
			type: Boolean,
			reflect: !0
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
			reflect: !0
		},
		reference: { type: Number },
		referenceLabel: { attribute: "reference-label" },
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
	chart = new O(this);
	hot = -1;
	active = 0;
	ring = !1;
	order = [];
	layoutCache = null;
	constructor() {
		super(), this.data = [], this.series = [], this.x = "date", this.area = !1, this.zero = !1, this.labels = !1, this.seriesLabels = "auto", this.table = !1, this.bare = !1;
	}
	static styles = [
		c,
		...E,
		n`
    .plot { height: var(--bk-chart-height); }
    .line { fill: none; stroke: var(--_c); stroke-width: var(--bk-chart-line-width); stroke-linejoin: round; stroke-linecap: round; }
    .area { fill: var(--_c); opacity: var(--bk-chart-area-opacity); stroke: none; }
    .dot { fill: var(--_c); stroke: var(--bk-chart-surface); stroke-width: var(--bk-chart-ring); }
    .crosshair { stroke: var(--bk-chart-axis); stroke-width: 1; shape-rendering: crispEdges; pointer-events: none; }
    .reference { stroke: var(--bk-chart-reference); stroke-width: 1; stroke-dasharray: 4 3; shape-rendering: crispEdges; }
    .reference-label { fill: var(--bk-chart-reference); paint-order: stroke; stroke: var(--bk-chart-surface); stroke-width: 3px; stroke-linejoin: round; }
    .band { fill: transparent; outline: none; }
    .band:focus-visible { stroke: none; }
    .focus { stroke: var(--bk-accent-solid); stroke-width: var(--bk-focus-width); shape-rendering: crispEdges; }
    @media (forced-colors: active) {
      .line { stroke: CanvasText; } .area { fill: CanvasText; } .dot { fill: CanvasText; stroke: Canvas; }
      .line[data-slot="2"] { stroke-dasharray: 6 3; } .line[data-slot="3"] { stroke-dasharray: 2 3; }
      .line[data-slot="4"] { stroke-dasharray: 8 3 2 3; } .line[data-slot="5"] { stroke-dasharray: 12 4; }
      .crosshair, .reference { stroke: GrayText; } .focus { stroke: Highlight; }
    }
  `
	];
	get effectiveSeries() {
		return y(this.series, this.data, this.x);
	}
	get effectiveXType() {
		if (this.xType) return this.xType;
		let e = this.data?.find((e) => e?.[this.x] !== void 0 && e?.[this.x] !== null)?.[this.x];
		return e instanceof Date ? "time" : typeof e == "string" ? /^\d{4}-\d{2}(-\d{2})?([T ][\d:.]+)?(Z|[+-][\d:]+)?$/.test(e) && !Number.isNaN(Date.parse(e)) ? "time" : "category" : typeof e == "number" ? "linear" : "category";
	}
	xValue(e, t, n) {
		return n === "category" ? t : n === "time" ? k(e[this.x]) : D(e[this.x]) ?? NaN;
	}
	subDay() {
		if (this.effectiveXType !== "time") return !1;
		let e = (this.data ?? []).map((e) => k(e[this.x])).filter(Number.isFinite).sort((e, t) => e - t);
		for (let t = 1; t < e.length; t++) if (e[t] - e[t - 1] < 864e5 && e[t] !== e[t - 1]) return !0;
		return e.some((e) => {
			let t = new Date(e);
			return t.getHours() + t.getMinutes() !== 0;
		});
	}
	xText(e) {
		let t = this.effectiveXType, n = e?.[this.x];
		return t === "time" ? f(this.i18n.locale, k(n), this.xFormat, this.subDay()) : t === "linear" ? d(this.i18n.locale, D(n)) : n == null ? "" : String(n);
	}
	fmt(e) {
		return d(this.i18n.locale, e, this.valueFormat);
	}
	willUpdate(e) {
		if (e.has("data") || e.has("x") || e.has("xType")) {
			let e = this.effectiveXType, t = this.data ?? [];
			this.order = t.map((e, t) => t).filter((n) => Number.isFinite(this.xValue(t[n], n, e))).sort((n, r) => this.xValue(t[n], n, e) - this.xValue(t[r], r, e)), this.active = Math.min(this.active, Math.max(0, this.order.length - 1)), this.hot = -1;
		}
	}
	layout() {
		let e = this.chart.width, t = this.chart.height, n = this.chart.specs, r = n.labelSize, i = n.font, a = this.i18n.locale, o = this.effectiveSeries, s = this.data ?? [], c = this.effectiveXType, l = this.order, u = l.map((e) => this.xValue(s[e], e, c)), d = o.map((e) => l.map((t) => D(s[t][e.key]))), f = Infinity, v = -Infinity;
		for (let e of d) for (let t of e) t !== null && (f = Math.min(f, t), v = Math.max(v, t));
		this.reference !== void 0 && Number.isFinite(this.reference) && (f = Math.min(f, this.reference), v = Math.max(v, this.reference)), Number.isFinite(f) || (f = 0, v = 1);
		let y = r / 2 + 2, b = t - (r + 10), x = h(f, v, Math.max(2, Math.round((b - y) / 48)), this.zero || this.area), S = m(a, x.ticks, this.valueFormat), C = Math.ceil(Math.max(...x.ticks.map((e) => T(S(e), r, i))) + 8), w = o.length, E = d.map((e) => {
			for (let t = e.length - 1; t >= 0; t--) if (e[t] !== null) return t;
			return -1;
		}), O = o.map((e, t) => {
			let n = [];
			return w >= 2 && w <= 4 && this.seriesLabels !== "none" && n.push(e.label), this.labels && E[t] >= 0 && n.push(this.fmt(d[t][E[t]])), n.join(" ");
		}), k = g([x.min, x.max], [b, y]), A = o.map((e, t) => ({
			j: t,
			y: E[t] >= 0 ? k(d[t][E[t]]) : NaN,
			text: O[t],
			i: E[t]
		})).filter((e) => e.text && Number.isFinite(e.y)), j = A.map((e) => e.y).sort((e, t) => e - t);
		j.some((e, t) => t && e - j[t - 1] < r + 2) && (A = []);
		let M = Math.max(0, ...A.map((e) => T(e.text, r, i))), N = e - Math.max(8, M ? M + 12 : 0);
		N - C < 160 && (N = e - 8, A = []);
		let P = u[0] ?? 0, F = u[u.length - 1] ?? 1, I = g(P === F ? [P - 1, F + 1] : [P, F], [C, N]), L = [], R = Math.max(2, Math.floor((N - C) / 90));
		if (c === "time") {
			let e = _(P, F, R), t = p(a, e.unit);
			L = e.ticks.map((e, n) => ({
				x: I(e),
				text: t(e, n)
			}));
		} else if (c === "linear") {
			let e = h(P, F, R, !1), t = m(a, e.ticks);
			L = e.ticks.filter((e) => e >= P && e <= F).map((e) => ({
				x: I(e),
				text: t(e)
			}));
		} else {
			let e = l.map((e) => this.xText(s[e])), t = Math.max(0, ...e.map((e) => T(e, r, i))), n = l.length > 1 ? (N - C) / (l.length - 1) : N - C, a = Math.max(1, Math.ceil((t + 12) / Math.max(1, n)));
			L = e.map((e, t) => ({
				x: I(t),
				text: e
			})).filter((e, t) => t % a === 0);
		}
		L = L.filter((t) => {
			let n = T(t.text, r, i) / 2;
			return t.x - n >= 0 && t.x + n <= e;
		});
		let z = A.map((e) => ({
			...e,
			x: I(u[e.i])
		}));
		return {
			W: e,
			H: t,
			x0: C,
			x1: N,
			y0: y,
			y1: b,
			xs: u,
			vals: d,
			ticks: x,
			fmtTick: S,
			yScale: k,
			xScale: I,
			xTicks: L,
			ends: z,
			series: o,
			type: c
		};
	}
	pointLabel(e) {
		let t = this.data[this.order[e]], n = this.effectiveSeries.map((e) => `${e.label} ${this.fmt(D(t[e.key]))}`);
		return `${this.xText(t)}: ${n.join(", ")}`;
	}
	tooltipAt(e, t) {
		let n = this.data[this.order[e]], r = this.effectiveSeries, i = r.map((e, t) => ({
			label: e.label,
			value: this.fmt(D(n[e.key])),
			color: x(e, t, r.length),
			marker: "line"
		}));
		return {
			title: this.xText(n),
			rows: i,
			x: t.xScale(t.xs[e]),
			y: t.y0,
			placement: "beside"
		};
	}
	onMove(e) {
		let t = this.layoutCache;
		if (!t || !t.xs.length) return;
		let n = e.currentTarget, r = e.clientX - n.getBoundingClientRect().left, i = v(t.xs, t.xScale.invert(r));
		i !== this.hot && (this.hot = i, this.chart.showTooltip(this.tooltipAt(i, t)));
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
		let t = this.order.length;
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
			case "Escape":
				this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), this.active = n, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.band[data-i="${n}"]`)?.focus();
	}
	tableModel() {
		let e = this.i18n.locale, t = this.effectiveSeries;
		return {
			caption: this.heading || u(e, "chartData"),
			columns: [this.xLabel || u(e, "chartCategory"), ...t.map((e) => e.label)],
			rows: this.order.map((e) => [this.xText(this.data[e]), ...t.map((t) => this.fmt(D(this.data[e][t.key])))])
		};
	}
	renderPlot() {
		if (!this.chart.width || !this.chart.height) return r`<div class="plot" part="plot"></div>`;
		let e = this.i18n.locale, n = this.chart.specs, a = n.labelSize, s = n.font;
		if (!this.order.length || !this.effectiveSeries.length) return this.layoutCache = null, b(e, this.chart.width, this.chart.height);
		let c = this.layout();
		this.layoutCache = c;
		let { xScale: l, yScale: d } = c, f = d(Math.max(c.ticks.min, Math.min(0, c.ticks.max))), p = c.ticks.ticks.map((e) => t`<line class=${e === 0 ? "axis" : "grid"} x1=${c.x0} x2=${c.x1} y1=${Math.round(d(e)) + .5} y2=${Math.round(d(e)) + .5}></line>
      <text class="tick" x=${c.x0 - 8} y=${d(e)} dy="0.32em" text-anchor="end">${c.fmtTick(e)}</text>`), m = c.xTicks.map((e) => t`<text class="tick" x=${e.x} y=${c.y1 + a + 4} text-anchor="middle">${e.text}</text>`), h = c.ticks.min === 0 ? i : t`<line class="axis" x1=${c.x0} x2=${c.x1} y1=${Math.round(c.y1) + .5} y2=${Math.round(c.y1) + .5}></line>`, g = c.series.map((e, r) => {
			let a = [], s = [];
			c.vals[r].forEach((e, t) => {
				e === null ? (s.length && a.push(s), s = []) : s.push([l(c.xs[t]), d(e)]);
			}), s.length && a.push(s);
			let u = a.filter((e) => e.length > 1).map((e) => `M${e.map(([e, t]) => `${e.toFixed(1)},${t.toFixed(1)}`).join("L")}`).join(""), p = this.area ? a.filter((e) => e.length > 1).map((e) => `M${e[0][0].toFixed(1)},${f}L${e.map(([e, t]) => `${e.toFixed(1)},${t.toFixed(1)}`).join("L")}L${e[e.length - 1][0].toFixed(1)},${f}Z`).join("") : "", m = a.filter((e) => e.length === 1).map(([[e, r]]) => t`<circle class="dot" cx=${e} cy=${r} r=${n.marker / 2}></circle>`), h = o({ "--_c": x(e, r, c.series.length) }), g = S(e, r);
			return t`<g style=${h}>${p ? t`<path class="area" d=${p}></path>` : i}<path class="line" data-slot=${g} d=${u}></path>${m}</g>`;
		}), _ = this.reference !== void 0 && Number.isFinite(this.reference) ? (() => {
			let n = Math.round(d(this.reference)) + .5, r = this.referenceLabel || u(e, "chartReference"), i = C(`${r} ${this.fmt(this.reference)}`, c.x1 - c.x0, a, s), o = T(i, a, s), f = (e, t) => Math.min(Infinity, ...c.vals.flatMap((r) => r.map((r, i) => {
				let o = l(c.xs[i]);
				return r === null || o < e || o > t ? Infinity : Math.abs(d(r) - (n - a / 2 - 4));
			}))), p = f(c.x1 - o, c.x1) >= f(c.x0, c.x0 + o);
			return t`<line class="reference" x1=${c.x0} x2=${c.x1} y1=${n} y2=${n}></line>
        <text class="reference-label" x=${p ? c.x1 : c.x0 + 4} y=${n - 4} text-anchor=${p ? "end" : "start"}>${i}</text>`;
		})() : i, v = c.ends.map((e) => t`<text x=${e.x + 8} y=${e.y} dy="0.32em">${e.text}</text>`), y = this.hot, w = y >= 0 && y < c.xs.length ? t`<line class=${this.ring ? "focus" : "crosshair"} x1=${Math.round(l(c.xs[y])) + .5} x2=${Math.round(l(c.xs[y])) + .5} y1=${c.y0} y2=${c.y1}></line>
      ${c.series.map((e, r) => c.vals[r][y] === null ? i : t`<circle class="dot" style=${o({ "--_c": x(e, r, c.series.length) })}
        cx=${l(c.xs[y])} cy=${d(c.vals[r][y])} r=${n.marker / 2 + n.ring / 2}></circle>`)}` : i, E = c.xs.length, D = c.xs.map((e, n) => {
			let r = n ? (l(c.xs[n - 1]) + l(e)) / 2 : c.x0, i = n < E - 1 ? (l(e) + l(c.xs[n + 1])) / 2 : c.x1;
			return t`<rect class="band" data-i=${n} role="img" aria-label=${this.pointLabel(n)} tabindex=${n === this.active ? 0 : -1}
        x=${r} y=${c.y0} width=${Math.max(1, i - r)} height=${c.y1 - c.y0} @focus=${(e) => this.onFocus(e, n)} @blur=${this.onBlur}></rect>`;
		});
		return r`<div class="plot" part="plot">
      <svg width=${c.W} height=${c.H} role="group" aria-label=${this.heading || u(e, "chartData")}
        @pointermove=${this.onMove} @pointerleave=${this.onLeave} @keydown=${this.onKey}>
        <g aria-hidden="true">${p}${h}${m}</g>
        <g aria-hidden="true">${g}${_}${v}${w}</g>
        <g>${D}</g>
      </svg>
    </div>`;
	}
	render() {
		let e = this.effectiveSeries, t = e.length >= 2 ? r`<bk-chart-legend marker="line" .items=${e.map((t, n) => ({
			label: t.label,
			color: x(t, n, e.length)
		}))}></bk-chart-legend>` : i;
		return w({
			locale: this.i18n.locale,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			legend: t,
			plot: this.renderPlot(),
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0
		});
	}
};
a("bk-line-chart", A);
export { A as BkLineChart };
