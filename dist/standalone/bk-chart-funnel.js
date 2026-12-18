import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-B97Ikipr.js";
import { a as e, n as t, s as n, t as r, u as i } from "./chunks/lit-DhzMfPbw.js";
import { t as a } from "./chunks/define-CYsaBO-m.js";
import { c as o, l as s, t as c } from "./chunks/i18n-BrtEqEf8.js";
import { t as l } from "./chunks/styles-QZza-cKi.js";
import { r as u } from "./chunks/chart-tokens-YxpjTc_x.js";
import { t as d } from "./chunks/i18n-BzMHtA89.js";
import { i as f } from "./chunks/format-DjKywGc7.js";
import { i as p } from "./chunks/intl-B_XMJ9rF.js";
import { d as m, f as h, i as g, o as _, r as v, t as y, u as b } from "./chunks/frame-Bk7vVr0y.js";
// dist/components/bk-chart-funnel.js
s("en", "components/bk-chart-funnel", {
	chartData: "Chart data",
	chartFunnelFirst: "{stage}: {value}",
	chartFunnelMark: "{stage}: {value}, {step} of the previous stage, {overall} of the first stage",
	chartFunnelOverall: "Conversion from the first stage",
	chartFunnelStep: "Conversion from the previous stage",
	chartStage: "Stage",
	chartSummaryFunnel: {
		one: "{label}: one stage with {first}.",
		other: "{label}: {count} stages from {first} ({from}) to {last} ({to}). Overall conversion: {overall}. Largest drop: {drop} at {dropAt}.",
		by: "count"
	},
	chartValue: "Value"
}), o("components/bk-chart-funnel", { de: () => import("./chunks/bk-chart-funnel-BQto9zIe.js") }), u();
var x = class extends r {
	static properties = {
		data: { attribute: !1 },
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
		summary: {},
		showSummary: {
			attribute: "show-summary",
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new c(this);
	chart = new y(this);
	hot = -1;
	active = 0;
	constructor() {
		super(), this.data = [], this.table = !1, this.bare = !1, this.showSummary = !1;
	}
	static styles = [
		l,
		...v,
		i`
    /* The ring around the active mark shows keyboard focus: CSS shows it, as :focus-visible matches. */
    .ring { display: none; }
    svg:has(.hit:focus-visible) > .ring { display: inline; }
    :host { --_bk-chart-c: var(--bk-chart-funnel-color, var(--bk-chart-single)); }
    .band { fill: var(--_bk-chart-c); fill-opacity: var(--bk-chart-funnel-band-opacity, var(--bk-chart-band-opacity)); }
    .step { fill: var(--bk-chart-value); font-weight: var(--bk-weight-medium); font-variant-numeric: tabular-nums; }
    .value { fill: var(--bk-chart-value); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; }
    .overall { font-variant-numeric: tabular-nums; }
    @media (forced-colors: active) { .band { fill: Canvas; stroke: GrayText; } .step, .value { fill: CanvasText; } }
  `
	];
	get stages() {
		return (this.data ?? []).filter((e) => e && Number.isFinite(e.value));
	}
	fmt(e) {
		return f(this.i18n.locale, e, this.valueFormat);
	}
	pct(e) {
		return p(this.i18n.locale, e, 1);
	}
	willUpdate(e) {
		e.has("data") && (this.active = Math.min(this.active, Math.max(0, this.stages.length - 1)));
	}
	conversions() {
		let e = this.stages, t = e[0]?.value ?? 0;
		return e.map((n, r) => {
			let i = r ? e[r - 1].value : null;
			return {
				overall: t > 0 ? Math.max(0, n.value) / t : 0,
				step: i === null ? null : i > 0 ? Math.max(0, n.value) / i : 0
			};
		});
	}
	layout() {
		let e = this.chart.width, t = this.chart.specs, n = t.labelSize, r = t.font, i = this.stages, a = this.conversions(), o = i.map((e) => this.fmt(e.value)), s = a.map((e) => this.pct(e.overall)), c = Math.ceil(Math.max(0, ...o.map((e) => _(e, n, r, 600)))), l = Math.ceil(Math.max(0, ...s.map((e) => _(e, n, r)))), u = Math.ceil(Math.min(Math.max(0, ...i.map((e) => _(e.label, n, r))), e * .3)), d = Math.round(2 * t.clear), f = u + d, p = e - c - l - 2 * d, m = Math.max(1, Math.round(p - f)), h = Math.round(t.barMax), g = Math.round(Math.max(n + 4 * t.clear, t.hitMin - h + 2 * t.gap)), v = Math.round(Math.max(0, (t.hitMin - h) / 2)), y = Math.max(0, ...i.map((e) => e.value)), b = i.map((e, t) => {
			let n = y > 0 ? Math.max(0, e.value) / y * m : 0, r = e.value > 0 ? Math.min(Math.floor((m - 1) / 2), Math.round((m - n) / 2)) : Math.floor(m / 2);
			return {
				i: t,
				stage: e,
				x: f + r,
				y: v + t * (h + g),
				w: e.value > 0 ? m - 2 * r : 0,
				...a[t]
			};
		});
		return {
			W: e,
			H: i.length ? v * 2 + i.length * h + (i.length - 1) * g : 0,
			x0: f,
			track: m,
			t: h,
			band: g,
			rows: b,
			values: o,
			overalls: s,
			labelW: u,
			valueW: c,
			overallW: l,
			space: d
		};
	}
	markLabel(e) {
		let t = this.i18n.locale, n = this.fmt(e.stage.value);
		return e.step === null ? d(t, "chartFunnelFirst", {
			stage: e.stage.label,
			value: n
		}) : d(t, "chartFunnelMark", {
			stage: e.stage.label,
			value: n,
			step: this.pct(e.step),
			overall: this.pct(e.overall)
		});
	}
	tooltip(e, t) {
		let n = this.i18n.locale;
		return {
			title: e.stage.label,
			rows: [{
				label: d(n, "chartValue"),
				value: this.fmt(e.stage.value),
				color: "var(--bk-chart-funnel-color, var(--bk-chart-single))",
				marker: "rect"
			}, ...e.step === null ? [] : [{
				label: d(n, "chartFunnelStep"),
				value: this.pct(e.step)
			}, {
				label: d(n, "chartFunnelOverall"),
				value: this.pct(e.overall)
			}]],
			x: t.x0 + t.track / 2,
			y: e.y
		};
	}
	async onKey(e) {
		let t = this.stages.length;
		if (!t) return;
		let n = this.active;
		switch (e.key) {
			case "ArrowDown":
			case "ArrowRight":
				n = Math.min(t - 1, n + 1);
				break;
			case "ArrowUp":
			case "ArrowLeft":
				n = Math.max(0, n - 1);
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
		e.preventDefault(), this.active = n, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.hit[data-i="${n}"]`)?.focus();
	}
	renderPlot() {
		let r = this.chart.width;
		if (!r) return e`<div class="plot" part="plot"></div>`;
		let i = this.i18n.locale;
		if (!this.stages.length) return b(i, r, 120);
		let a = this.layout(), o = this.chart.specs, s = o.labelSize, c = o.font, l = a.t / 2, u = a.rows.map((e) => e.w > 0 ? n`<path class="mark ${this.hot === e.i ? "hot" : ""}" d=${h(e.x, e.y, e.w, a.t, o.radius)}></path>` : n`<line class="axis" x1=${a.x0 + a.track / 2 + .5} x2=${a.x0 + a.track / 2 + .5} y1=${e.y} y2=${e.y + a.t}></line>`), f = a.rows.slice(1).map((e, t) => {
			let r = a.rows[t], i = r.y + a.t + o.gap, s = e.y - o.gap, c = a.x0 + a.track / 2, [l, u] = r.w > 0 ? [r.x, r.x + r.w] : [c, c], [d, f] = e.w > 0 ? [e.x, e.x + e.w] : [c, c];
			return n`<path class="band" d="M${l},${i}H${u}L${f},${s}H${d}Z"></path>
        <text class="step" x=${c} y=${(i + s) / 2} dy="0.35em" text-anchor="middle">${this.pct(e.step ?? 0)}</text>`;
		}), p = a.rows.map((e) => n`
      <text x="0" y=${e.y + l} dy="0.35em">${g(e.stage.label, a.labelW, s, c)}</text>
      <text class="value" x=${r - a.overallW - a.space} y=${e.y + l} dy="0.35em" text-anchor="end">${a.values[e.i]}</text>
      <text class="overall" x=${r} y=${e.y + l} dy="0.35em" text-anchor="end">${a.overalls[e.i]}</text>`), m = Math.max(a.t, o.hitMin), _ = a.rows.map((e) => n`<rect class="hit" data-i=${e.i} role="img" aria-label=${this.markLabel(e)} tabindex=${e.i === this.active ? 0 : -1}
      x="0" y=${e.y + l - m / 2} width=${r} height=${m}
      @pointerenter=${() => {
			this.hot = e.i, this.chart.showTooltip(this.tooltip(e, a));
		}}
      @focus=${() => {
			this.active = e.i, this.hot = e.i, this.chart.showTooltip(this.tooltip(e, a));
		}}
      @blur=${() => {
			this.hot = -1, this.chart.hideTooltip();
		}}></rect>`), v = a.rows[this.active], y = v ? n`<rect class="ring" x=${(v.w > 0 ? v.x : a.x0 + a.track / 2) - 3} y=${v.y - 3} width=${Math.max(v.w, 1) + 6} height=${a.t + 6} rx=${o.radius + 2}></rect>` : t;
		return e`<div class="plot" part="plot">
      <svg width=${r} height=${a.H} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || d(i, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".hit:focus") || (this.hot = -1, this.chart.hideTooltip());
		}}>
        <g aria-hidden="true">${f}${u}${p}</g>
        <g>${_}</g>
        ${y}
      </svg>
    </div>`;
	}
	tableModel() {
		let e = this.i18n.locale, t = this.conversions();
		return {
			caption: this.heading || this.getAttribute("aria-label") || d(e, "chartData"),
			columns: [
				d(e, "chartStage"),
				d(e, "chartValue"),
				d(e, "chartFunnelStep"),
				d(e, "chartFunnelOverall")
			],
			rows: this.stages.map((e, n) => [
				e.label,
				this.fmt(e.value),
				t[n].step === null ? "–" : this.pct(t[n].step),
				this.pct(t[n].overall)
			])
		};
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.stages;
		if (!e.length) return "";
		let t = this.i18n.locale, n = this.conversions(), r = e[0], i = e[e.length - 1], a = 1;
		for (let t = 1; t < e.length; t++) (n[t].step ?? 1) < (n[a].step ?? 1) && (a = t);
		return d(t, "chartSummaryFunnel", {
			label: this.heading || this.getAttribute("aria-label") || d(t, "chartData"),
			count: e.length,
			first: this.fmt(r.value),
			from: r.label,
			last: this.fmt(i.value),
			to: i.label,
			overall: this.pct(n[e.length - 1].overall),
			drop: e.length > 1 ? this.pct(Math.max(0, 1 - (n[a].step ?? 1))) : "",
			dropAt: e[a]?.label ?? ""
		});
	}
	render() {
		return m({
			locale: this.i18n.locale,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			plot: this.renderPlot(),
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.summaryText(),
			showSummary: this.showSummary
		});
	}
};
a("bk-chart-funnel", x);
export { x as BkChartFunnel };
