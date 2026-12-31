import "./chunks/tokens-B-dk20vn.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/guard-Cd8hr6Ei.js";
import "./chunks/style-map-BYZZXTL2.js";
import { a as e, n as t, s as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t as a } from "./chunks/define-DhPnT8na.js";
import { t as _ } from "./chunks/same-data-Cn9XjJGn.js";
import { c, t as s } from "./chunks/i18n-CZhU98gG.js";
import { t as l } from "./chunks/styles-BzahBZEO.js";
import { r as b } from "./chunks/chart-tokens-Dj0XLP24.js";
import { t as m } from "./chunks/i18n-oKbGCBne.js";
import { i as h } from "./chunks/format-Z9fhsxPC.js";
import { i as p } from "./chunks/intl-B_XMJ9rF.js";
import { d, f, i as g, o, r as v, t as y, u } from "./chunks/frame-BKAD5AnG.js";
// dist/components/bk-chart-funnel.js
c("en", "components/bk-chart-funnel", {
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
	chartValue: "Value",
	table: "Table"
}), b();
var x = class extends i {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: _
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
	chart = new y(this, ".plot", {}, () => !0);
	hot = -1;
	active = 0;
	constructor() {
		super(), this.data = [], this.table = !1, this.bare = !1, this.showSummary = !1;
	}
	static styles = [
		l,
		...v,
		r`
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
		return h(this.i18n.locale, e, this.valueFormat);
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
		let e = this.chart.width, t = this.chart.specs, n = t.labelSize, r = t.font, i = this.stages, a = this.conversions(), _ = i.map((e) => this.fmt(e.value)), c = a.map((e) => this.pct(e.overall)), s = Math.ceil(Math.max(0, ..._.map((e) => o(e, n, r, 600)))), l = Math.ceil(Math.max(0, ...c.map((e) => o(e, n, r)))), b = Math.ceil(Math.min(Math.max(0, ...i.map((e) => o(e.label, n, r))), e * .3)), m = Math.round(2 * t.clear), h = b + m, p = e - s - l - 2 * m, d = Math.max(1, Math.round(p - h)), f = Math.round(t.barMax), g = Math.round(Math.max(n + 4 * t.clear, t.hitMin - f + 2 * t.gap)), v = Math.round(Math.max(0, (t.hitMin - f) / 2)), y = Math.max(0, ...i.map((e) => e.value)), u = i.map((e, t) => {
			let n = y > 0 ? Math.max(0, e.value) / y * d : 0, r = e.value > 0 ? Math.min(Math.floor((d - 1) / 2), Math.round((d - n) / 2)) : Math.floor(d / 2);
			return {
				i: t,
				stage: e,
				x: h + r,
				y: v + t * (f + g),
				w: e.value > 0 ? d - 2 * r : 0,
				...a[t]
			};
		});
		return {
			W: e,
			H: i.length ? v * 2 + i.length * f + (i.length - 1) * g : 0,
			x0: h,
			track: d,
			t: f,
			band: g,
			rows: u,
			values: _,
			overalls: c,
			labelW: b,
			valueW: s,
			overallW: l,
			space: m
		};
	}
	markLabel(e) {
		let t = this.i18n.locale, n = this.fmt(e.stage.value);
		return e.step === null ? m(t, "chartFunnelFirst", {
			stage: e.stage.label,
			value: n
		}) : m(t, "chartFunnelMark", {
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
				label: m(n, "chartValue"),
				value: this.fmt(e.stage.value),
				color: "var(--bk-chart-funnel-color, var(--bk-chart-single))",
				marker: "rect"
			}, ...e.step === null ? [] : [{
				label: m(n, "chartFunnelStep"),
				value: this.pct(e.step)
			}, {
				label: m(n, "chartFunnelOverall"),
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
		if (!this.stages.length) return u(i, r, 120);
		let a = this.chart.keep("layout", () => this.layout()), _ = this.chart.specs, c = _.labelSize, s = _.font, l = a.t / 2, b = a.rows.map((e) => e.w > 0 ? n`<path class="mark ${this.hot === e.i ? "hot" : ""}" d=${f(e.x, e.y, e.w, a.t, _.radius)}></path>` : n`<line class="axis" x1=${a.x0 + a.track / 2 + .5} x2=${a.x0 + a.track / 2 + .5} y1=${e.y} y2=${e.y + a.t}></line>`), h = a.rows.slice(1).map((e, t) => {
			let r = a.rows[t], i = r.y + a.t + _.gap, c = e.y - _.gap, s = a.x0 + a.track / 2, [l, b] = r.w > 0 ? [r.x, r.x + r.w] : [s, s], [m, h] = e.w > 0 ? [e.x, e.x + e.w] : [s, s];
			return n`<path class="band" d="M${l},${i}H${b}L${h},${c}H${m}Z"></path>
        <text class="step" x=${s} y=${(i + c) / 2} dy="0.35em" text-anchor="middle">${this.pct(e.step ?? 0)}</text>`;
		}), p = a.rows.map((e) => n`
      <text x="0" y=${e.y + l} dy="0.35em">${g(e.stage.label, a.labelW, c, s)}</text>
      <text class="value" x=${r - a.overallW - a.space} y=${e.y + l} dy="0.35em" text-anchor="end">${a.values[e.i]}</text>
      <text class="overall" x=${r} y=${e.y + l} dy="0.35em" text-anchor="end">${a.overalls[e.i]}</text>`), d = Math.max(a.t, _.hitMin), o = a.rows.map((e) => n`<rect class="hit" data-i=${e.i} role="img" aria-label=${this.markLabel(e)} tabindex=${e.i === this.active ? 0 : -1}
      x="0" y=${e.y + l - d / 2} width=${r} height=${d}
      @pointerenter=${() => {
			this.hot = e.i, this.chart.showTooltip(this.tooltip(e, a));
		}}
      @focus=${() => {
			this.active = e.i, this.hot = e.i, this.chart.showTooltip(this.tooltip(e, a));
		}}
      @blur=${() => {
			this.hot = -1, this.chart.hideTooltip();
		}}></rect>`), v = a.rows[this.active], y = v ? n`<rect class="ring" x=${(v.w > 0 ? v.x : a.x0 + a.track / 2) - 3} y=${v.y - 3} width=${Math.max(v.w, 1) + 6} height=${a.t + 6} rx=${_.radius + 2}></rect>` : t;
		return e`<div class="plot" part="plot">
      <svg width=${r} height=${a.H} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || m(i, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".hit:focus") || (this.hot = -1, this.chart.hideTooltip());
		}}>
        <g aria-hidden="true">${h}${b}${p}</g>
        <g>${o}</g>
        ${y}
      </svg>
    </div>`;
	}
	tableModel() {
		let e = this.i18n.locale, t = this.conversions();
		return {
			caption: this.heading || this.getAttribute("aria-label") || m(e, "chartData"),
			columns: [
				m(e, "chartStage"),
				m(e, "chartValue"),
				m(e, "chartFunnelStep"),
				m(e, "chartFunnelOverall")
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
		return m(t, "chartSummaryFunnel", {
			label: this.heading || this.getAttribute("aria-label") || m(t, "chartData"),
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
			plot: this.renderPlot(),
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary
		});
	}
};
a("bk-chart-funnel", x);
export { x as BkChartFunnel };
