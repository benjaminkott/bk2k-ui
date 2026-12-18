import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/intl-B_XMJ9rF.js";
import { a as e, n as t, s as n, t as r, u as i } from "./chunks/lit-DhzMfPbw.js";
import { t as a } from "./chunks/style-map-B97Ikipr.js";
import { t as o } from "./chunks/define-CYsaBO-m.js";
import { c as s, l as c, t as l } from "./chunks/i18n-BrtEqEf8.js";
import { t as u } from "./chunks/styles-QZza-cKi.js";
import { r as d } from "./chunks/chart-tokens-YxpjTc_x.js";
import { t as f } from "./chunks/i18n-BzMHtA89.js";
import { i as p } from "./chunks/format-DjKywGc7.js";
import { a as m, i as h, n as g, o as _, r as v } from "./chunks/marks-5k9zUY2q.js";
import { d as y, f as b, i as x, m as S, o as C, p as w, r as T, t as E, u as D } from "./chunks/frame-Bk7vVr0y.js";
import "./bk-chart-mark.js";
// dist/components/bk-chart-bridge.js
c("en", "components/bk-chart-bridge", {
	chartCategory: "Category",
	chartChange: "Change",
	chartData: "Chart data",
	chartSummaryBridge: {
		one: "{label}: from {first} to {last} in one step.",
		other: "{label}: from {first} to {last} in {count} steps. Largest step: {top} ({change}).",
		by: "count"
	},
	chartTotal: "Total"
}), s("components/bk-chart-bridge", { de: () => import("./chunks/bk-chart-bridge-D80pESsR.js") }), d();
var O = class extends r {
	static properties = {
		data: { attribute: !1 },
		variant: {
			reflect: !0,
			useDefault: !0
		},
		heading: {},
		level: { type: Number },
		description: {},
		endLabel: { attribute: "end-label" },
		min: { type: Number },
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
		summary: {},
		showSummary: {
			attribute: "show-summary",
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new l(this);
	chart = new E(this);
	hot = -1;
	active = 0;
	ring = !1;
	constructor() {
		super(), this.data = [], this.variant = "default", this.table = !1, this.bare = !1, this.showSummary = !1;
	}
	static styles = [
		u,
		...T,
		i`
    .plot { height: var(--bk-chart-height); }
    .mark { fill: var(--_bk-chart-c); }
    .mark.total { fill: var(--bk-chart-bridge-total, var(--bk-text-muted)); }
    :host([variant="change"]) .mark.up { fill: var(--bk-chart-bridge-up, var(--bk-success-solid)); }
    :host([variant="change"]) .mark.down { fill: var(--bk-chart-bridge-down, var(--bk-danger-solid)); }
    .mark.hot { opacity: 0.85; }
    .connector { stroke: var(--bk-chart-bridge-connector, var(--bk-chart-axis)); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
    .baseline { stroke: var(--bk-chart-axis); stroke-width: 1; }
    .break { stroke: var(--bk-chart-bridge-connector, var(--bk-chart-axis)); stroke-width: 1.5; fill: none; }
    .value { fill: var(--bk-chart-value, var(--bk-text)); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; }
    .value.end { font-weight: var(--bk-weight-bold, 700); }
    .name { fill: var(--bk-chart-label, var(--bk-text-muted)); }
    .scale { fill: var(--bk-chart-label, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    @media (forced-colors: active) { .mark, .mark.total { fill: CanvasText; } .connector, .baseline, .break { stroke: CanvasText; } }
  `,
		v
	];
	fmt(e, t = !1) {
		return p(this.i18n.locale, e, t ? {
			...this.valueFormat,
			signDisplay: "exceptZero"
		} : this.valueFormat);
	}
	columns() {
		let e = 0, t = 0, n = (this.data ?? []).filter((e) => e && (e.kind === "total" || Number.isFinite(e.value))).map((n, r) => {
			if (n.kind === "total") return {
				i: r,
				label: n.label,
				total: !0,
				change: 0,
				from: 0,
				to: e,
				color: "",
				slot: 0
			};
			let i = e;
			if (e += n.value, r === 0) return {
				i: r,
				label: n.label,
				total: !0,
				change: n.value,
				from: i,
				to: e,
				color: "",
				slot: 0
			};
			let a = {
				color: n.color,
				slot: n.slot
			}, o = w(a, t), s = S(a, t);
			return t++, {
				i: r,
				label: n.label,
				total: !1,
				change: n.value,
				from: i,
				to: e,
				color: o,
				slot: s
			};
		});
		return this.endLabel && n.length && n.push({
			i: n.length,
			label: this.endLabel,
			total: !0,
			change: 0,
			from: 0,
			to: e,
			color: "",
			slot: 0
		}), n;
	}
	willUpdate(e) {
		e.has("data") && (this.active = Math.min(this.active, Math.max(0, this.columns().length - 1)));
	}
	name(e) {
		return e.total ? `${e.label}: ${this.fmt(e.to)}` : `${e.label}: ${this.fmt(e.change, !0)}, ${this.fmt(e.to)}`;
	}
	tooltip(e, t) {
		let n = (e) => f(this.i18n.locale, e);
		return {
			title: e.label,
			rows: e.total ? [{
				label: n("chartTotal"),
				value: this.fmt(e.to)
			}] : [{
				label: n("chartChange"),
				value: this.fmt(e.change, !0),
				color: e.color,
				marker: "rect"
			}, {
				label: n("chartTotal"),
				value: this.fmt(e.to)
			}],
			x: e.x + e.w / 2,
			y: t
		};
	}
	async onKey(e) {
		let t = this.columns().length;
		if (!t) return;
		let n = getComputedStyle(this).direction === "rtl" ? 1 : -1, r = this.active;
		switch (e.key) {
			case "ArrowLeft":
				r = Math.min(t - 1, Math.max(0, r + n));
				break;
			case "ArrowRight":
				r = Math.min(t - 1, Math.max(0, r - n));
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
		e.preventDefault(), this.active = r, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.hit[data-i="${r}"]`)?.focus();
	}
	nameLines(e, t, n, r) {
		if (C(e, n, r) <= t) return [e];
		let i = e.split(/\s+/), a = "";
		for (; i.length && C(a ? `${a} ${i[0]}` : i[0], n, r) <= t;) a = a ? `${a} ${i.shift()}` : i.shift();
		return a ? i.length ? [a, x(i.join(" "), t, n, r)] : [a] : [x(e, t, n, r)];
	}
	renderPlot() {
		let r = this.chart.width, i = this.chart.height, o = this.i18n.locale, s = this.columns();
		if (!r || !i) return e`<div class="plot" part="plot"></div>`;
		if (!s.length) return D(o, r, i);
		let c = this.chart.specs, l = c.labelSize, u = c.font, d = m(this), p = Math.round(l * 1.3), h = Math.round(l * 1.25), v = Number.isFinite(this.min) ? this.min : 0, y = v !== 0, x = y ? C(this.fmt(v), l, u) + 3 * c.clear : 0, S = (r - x) / s.length, w = s.map((e) => this.nameLines(e.label, S - c.clear, l, u)), T = Math.max(...w.map((e) => e.length)) * p + h + 2 * c.clear, E = c.clear + (y ? l / 2 : 0), O = g(d), k = s.flatMap((e) => e.total && y ? [e.to] : [e.from, e.to]), A = Math.min(v, ...k, ...O ? [O[0]] : []), j = Math.max(v, ...k, ...O ? [O[1]] : []), M = j - A || 1, N = (e) => T + (j - e) / M * (i - T - E), P = Math.max(2, Math.min(S * .6, c.barMax * 3)), F = Math.max(3, Math.round(c.lineWidth * 1.5)), I = s.length - 1, L = s.map((e, t) => ({
			...e,
			from: e.total ? v : e.from,
			x: x + t * S + (S - P) / 2,
			w: P
		})), R = (e) => e.total && y ? N(e.to) - F / 2 : N(Math.max(e.from, e.to)), z = (e) => e.total && y ? R(e) + F : N(Math.min(e.from, e.to)), B = L.some((e) => e.i === this.active) ? this.active : 0, V = L.map((e, r) => {
			let i = e.total ? "total" : e.change >= 0 ? "up" : "down", o = R(e), s = z(e), u = e.total && r === I && r > 0, d = e.total ? this.fmt(e.to) : this.fmt(e.change, !0), f = o - c.clear, m = u ? h : l, g = w[r], _ = e.x + e.w / 2;
			return n`<g style=${a({ "--_bk-chart-c": e.color || "currentColor" })}>
        <path class="mark ${i} ${this.hot === e.i ? "hot" : ""}" data-slot=${e.slot || t}
          d=${b(e.x, o, e.w, Math.max(1, s - o), Math.min(c.radius, e.w / 2, (s - o) / 2))}></path>
        <text class="value ${u ? "end" : ""}" x=${_} y=${f} text-anchor="middle" font-size=${m}>${d}</text>
        ${g.map((e, t) => n`<text class="name" x=${_} y=${f - m - c.clear / 2 - (g.length - 1 - t) * p} text-anchor="middle">${e}</text>`)}
      </g>`;
		}), H = L.slice(0, -1).map((e, t) => {
			let r = L[t + 1], i = N(e.to);
			return n`<line class="connector" x1=${e.x + e.w} x2=${r.x} y1=${i} y2=${i}></line>`;
		}), U = N(v), W = n`<line class="baseline" x1=${x ? x - c.clear : 0} x2=${r} y1=${U} y2=${U}></line>`, G = x - 2 * c.clear, K = y ? n`<path class="break" d=${`M${G},${U + 4}l4,-8M${G + 4},${U + 4}l4,-8`}></path>
      <text class="scale" x="0" y=${U} dy="0.35em">${this.fmt(v)}</text>` : t, q = _(d, {
			vertical: !0,
			x0: x,
			x1: r,
			y0: 0,
			y1: U,
			value: N,
			span: (e) => {
				let t = L.findIndex((t) => t.label === e);
				return t < 0 ? null : [x + t * S, x + (t + 1) * S];
			},
			fs: l,
			font: u,
			inset: c.clear,
			fmt: (e) => this.fmt(e),
			labelAt: L.at(-1).to >= L[0].to ? "start" : "end",
			labelMax: (L[1]?.x ?? r) - x - 2 * c.clear
		}, o), J = L.map((e) => n`<rect class="hit" data-i=${e.i} role="img" aria-label=${this.name(e)} tabindex=${e.i === B ? 0 : -1}
      x=${x + e.i * S} y="0" width=${S} height=${i}
      @pointerenter=${() => {
			this.hot = e.i, this.chart.showTooltip(this.tooltip(e, R(e))), this.requestUpdate();
		}}
      @focus=${(t) => {
			this.active = e.i, this.hot = e.i, this.ring = t.target.matches(":focus-visible"), this.chart.showTooltip(this.tooltip(e, R(e))), this.requestUpdate();
		}}
      @blur=${() => {
			this.ring = !1, this.hot = -1, this.chart.hideTooltip(), this.requestUpdate();
		}}></rect>`), Y = this.ring ? L.find((e) => e.i === this.active) : void 0, X = Y ? n`<rect class="ring" x=${Y.x - 3} y=${R(Y) - 3} width=${Y.w + 6} height=${Math.max(1, z(Y) - R(Y)) + 6} rx=${c.radius + 2}></rect>` : t;
		return e`<div class="plot" part="plot">
      <svg width=${r} height=${i} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || f(o, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".hit:focus") || (this.hot = -1, this.chart.hideTooltip(), this.requestUpdate());
		}}>
        <g aria-hidden="true">${q.back}${W}${K}${H}${V}${q.front}</g>
        <g>${J}</g>
        ${X}
      </svg>
    </div>`;
	}
	tableModel() {
		let e = this.i18n.locale;
		return {
			caption: this.heading || this.getAttribute("aria-label") || f(e, "chartData"),
			columns: [
				f(e, "chartCategory"),
				f(e, "chartChange"),
				f(e, "chartTotal")
			],
			rows: this.columns().map((e) => [
				e.label,
				e.total ? "–" : this.fmt(e.change, !0),
				this.fmt(e.to)
			])
		};
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.columns(), t = e.filter((e) => !e.total);
		if (!e.length) return "";
		let n = this.i18n.locale, r = this.heading || this.getAttribute("aria-label") || f(n, "chartTotal"), i = t.reduce((e, t) => Math.abs(t.change) > Math.abs(e.change) ? t : e, t[0] ?? e[0]), a = f(n, "chartSummaryBridge", {
			label: r,
			first: this.fmt(e[0].to),
			last: this.fmt(e.at(-1).to),
			count: Math.max(1, t.length),
			top: i.label,
			change: this.fmt(i.change, !0)
		}), o = h(n, m(this), (e) => this.fmt(e), (e) => String(e));
		return o ? `${a} ${o}` : a;
	}
	render() {
		return y({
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
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.summaryText(),
			showSummary: this.showSummary
		});
	}
};
o("bk-chart-bridge", O);
export { O as BkChartBridge };
