import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/parts-QQiPdDw7.js";
import "./chunks/guard-k6ipLRmC.js";
import { K as e, Y as t, _ as n, c as r, ct as i, it as l, ot as _, t as s, tt as c } from "./chunks/base-DaKMC_vQ.js";
import { a, t as D } from "./chunks/common-YuB8hGS8.js";
import { T } from "./chunks/look-DOEVNJBy.js";
import { t as b } from "./chunks/i18n-Ca-uj8Cl.js";
import { i as w } from "./chunks/format-BvM0MAPi.js";
import { a as S, i as h, n as g, o, r as v } from "./chunks/marks-CE6kg8-z.js";
import { d, f, i as x, m, o as C, p, r as y, t as E, u } from "./chunks/frame-DDu6LOGb.js";
import "./bk-chart-mark.js";
// dist/components/bk-chart-bridge.js
r("en", "components/bk-chart-bridge", {
	chartCategory: "Category",
	chartChange: "Change",
	chartData: "Chart data",
	chartSummaryBridge: {
		one: "{label}: from {first} to {last} in one step.",
		other: "{label}: from {first} to {last} in {count} steps. Largest step: {top} ({change}).",
		by: "count"
	},
	chartTotal: "Total",
	table: "Table"
}), T();
var O = class extends t {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: a
		},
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
	i18n = new s(this);
	chart = new E(this);
	hot = -1;
	active = 0;
	ring = !1;
	constructor() {
		super(), this.data = [], this.variant = "default", this.table = !1, this.bare = !1, this.showSummary = !1;
	}
	static styles = [
		n,
		...y,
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
		return w(this.i18n.locale, e, t ? {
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
			let l = {
				color: n.color,
				slot: n.slot
			}, _ = p(l, t), s = m(l, t);
			return t++, {
				i: r,
				label: n.label,
				total: !1,
				change: n.value,
				from: i,
				to: e,
				color: _,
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
		let n = (e) => b(this.i18n.locale, e);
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
		let i = e.split(/\s+/), l = "";
		for (; i.length && C(l ? `${l} ${i[0]}` : i[0], n, r) <= t;) l = l ? `${l} ${i.shift()}` : i.shift();
		return l ? i.length ? [l, x(i.join(" "), t, n, r)] : [l] : [x(e, t, n, r)];
	}
	renderPlot() {
		let e = this.chart.width, t = this.chart.height, n = this.i18n.locale, r = this.columns();
		if (!e || !t) return l`<div class="plot" part="plot"></div>`;
		if (!r.length) return u(n, e, t);
		let i = this.chart.specs, s = i.labelSize, a = i.font, T = S(this), w = Math.round(s * 1.3), h = Math.round(s * 1.25), v = Number.isFinite(this.min) ? this.min : 0, d = v !== 0, x = d ? C(this.fmt(v), s, a) + 3 * i.clear : 0, m = (e - x) / r.length, p = r.map((e) => this.nameLines(e.label, m - i.clear, s, a)), y = Math.max(...p.map((e) => e.length)) * w + h + 2 * i.clear, E = i.clear + (d ? s / 2 : 0), O = g(T), k = r.flatMap((e) => e.total && d ? [e.to] : [e.from, e.to]), A = Math.min(v, ...k, ...O ? [O[0]] : []), j = Math.max(v, ...k, ...O ? [O[1]] : []), M = j - A || 1, N = (e) => y + (j - e) / M * (t - y - E), P = Math.max(2, Math.min(m * .6, i.barMax * 3)), F = Math.max(3, Math.round(i.lineWidth * 1.5)), I = r.length - 1, L = r.map((e, t) => ({
			...e,
			from: e.total ? v : e.from,
			x: x + t * m + (m - P) / 2,
			w: P
		})), R = (e) => e.total && d ? N(e.to) - F / 2 : N(Math.max(e.from, e.to)), z = (e) => e.total && d ? R(e) + F : N(Math.min(e.from, e.to)), B = L.some((e) => e.i === this.active) ? this.active : 0, V = L.map((e, t) => {
			let n = e.total ? "total" : e.change >= 0 ? "up" : "down", r = R(e), l = z(e), a = e.total && t === I && t > 0, T = e.total ? this.fmt(e.to) : this.fmt(e.change, !0), b = r - i.clear, S = a ? h : s, g = p[t], o = e.x + e.w / 2;
			return _`<g style=${D({ "--_bk-chart-c": e.color || "currentColor" })}>
        <path class="mark ${n} ${this.hot === e.i ? "hot" : ""}" data-slot=${e.slot || c}
          d=${f(e.x, r, e.w, Math.max(1, l - r), Math.min(i.radius, e.w / 2, (l - r) / 2))}></path>
        <text class="value ${a ? "end" : ""}" x=${o} y=${b} text-anchor="middle" font-size=${S}>${T}</text>
        ${g.map((e, t) => _`<text class="name" x=${o} y=${b - S - i.clear / 2 - (g.length - 1 - t) * w} text-anchor="middle">${e}</text>`)}
      </g>`;
		}), H = L.slice(0, -1).map((e, t) => {
			let n = L[t + 1], r = N(e.to);
			return _`<line class="connector" x1=${e.x + e.w} x2=${n.x} y1=${r} y2=${r}></line>`;
		}), U = N(v), W = _`<line class="baseline" x1=${x ? x - i.clear : 0} x2=${e} y1=${U} y2=${U}></line>`, G = x - 2 * i.clear, K = d ? _`<path class="break" d=${`M${G},${U + 4}l4,-8M${G + 4},${U + 4}l4,-8`}></path>
      <text class="scale" x="0" y=${U} dy="0.35em">${this.fmt(v)}</text>` : c, q = o(T, {
			vertical: !0,
			x0: x,
			x1: e,
			y0: 0,
			y1: U,
			value: N,
			span: (e) => {
				let t = L.findIndex((t) => t.label === e);
				return t < 0 ? null : [x + t * m, x + (t + 1) * m];
			},
			fs: s,
			font: a,
			inset: i.clear,
			fmt: (e) => this.fmt(e),
			labelAt: L.at(-1).to >= L[0].to ? "start" : "end",
			labelMax: (L[1]?.x ?? e) - x - 2 * i.clear
		}, n), J = L.map((e) => _`<rect class="hit" data-i=${e.i} role="img" aria-label=${this.name(e)} tabindex=${e.i === B ? 0 : -1}
      x=${x + e.i * m} y="0" width=${m} height=${t}
      @pointerenter=${() => {
			this.hot = e.i, this.chart.showTooltip(this.tooltip(e, R(e))), this.chart.repaint();
		}}
      @focus=${(t) => {
			this.active = e.i, this.hot = e.i, this.ring = t.target.matches(":focus-visible"), this.chart.showTooltip(this.tooltip(e, R(e))), this.chart.repaint();
		}}
      @blur=${() => {
			this.ring = !1, this.hot = -1, this.chart.hideTooltip(), this.chart.repaint();
		}}></rect>`), Y = this.ring ? L.find((e) => e.i === this.active) : void 0, X = Y ? _`<rect class="ring" x=${Y.x - 3} y=${R(Y) - 3} width=${Y.w + 6} height=${Math.max(1, z(Y) - R(Y)) + 6} rx=${i.radius + 2}></rect>` : c;
		return l`<div class="plot" part="plot">
      <svg width=${e} height=${t} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || b(n, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".hit:focus") || (this.hot = -1, this.chart.hideTooltip(), this.chart.repaint());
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
			caption: this.heading || this.getAttribute("aria-label") || b(e, "chartData"),
			columns: [
				b(e, "chartCategory"),
				b(e, "chartChange"),
				b(e, "chartTotal")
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
		let n = this.i18n.locale, r = this.heading || this.getAttribute("aria-label") || b(n, "chartTotal"), i = t.reduce((e, t) => Math.abs(t.change) > Math.abs(e.change) ? t : e, t[0] ?? e[0]), l = b(n, "chartSummaryBridge", {
			label: r,
			first: this.fmt(e[0].to),
			last: this.fmt(e.at(-1).to),
			count: Math.max(1, t.length),
			top: i.label,
			change: this.fmt(i.change, !0)
		}), _ = h(n, S(this), (e) => this.fmt(e), (e) => String(e));
		return _ ? `${l} ${_}` : l;
	}
	render() {
		return d({
			locale: this.i18n.locale,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			legend: c,
			plot: this.renderPlot(),
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary
		});
	}
};
e("bk-chart-bridge", O);
export { O as BkChartBridge };
