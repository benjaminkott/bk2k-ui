import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/guard-k6ipLRmC.js";
import { K as e, Y as t, _ as n, c, ct as i, it as l, ot as _, t as s, tt as v } from "./chunks/base-DaKMC_vQ.js";
import { a } from "./chunks/common-YuB8hGS8.js";
import { T as b } from "./chunks/look-DOEVNJBy.js";
import { t as m } from "./chunks/i18n-Ca-uj8Cl.js";
import { i as h } from "./chunks/format-BvM0MAPi.js";
import { S as p } from "./chunks/parts-QQiPdDw7.js";
import { d, f, i as g, o, r, t as y, u } from "./chunks/frame-DDu6LOGb.js";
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
var x = class extends t {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: a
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
		n,
		...r,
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
		return e.map((n, c) => {
			let i = c ? e[c - 1].value : null;
			return {
				overall: t > 0 ? Math.max(0, n.value) / t : 0,
				step: i === null ? null : i > 0 ? Math.max(0, n.value) / i : 0
			};
		});
	}
	layout() {
		let e = this.chart.width, t = this.chart.specs, n = t.labelSize, c = t.font, i = this.stages, l = this.conversions(), _ = i.map((e) => this.fmt(e.value)), s = l.map((e) => this.pct(e.overall)), v = Math.ceil(Math.max(0, ..._.map((e) => o(e, n, c, 600)))), a = Math.ceil(Math.max(0, ...s.map((e) => o(e, n, c)))), b = Math.ceil(Math.min(Math.max(0, ...i.map((e) => o(e.label, n, c))), e * .3)), m = Math.round(2 * t.clear), h = b + m, p = e - v - a - 2 * m, d = Math.max(1, Math.round(p - h)), f = Math.round(t.barMax), g = Math.round(Math.max(n + 4 * t.clear, t.hitMin - f + 2 * t.gap)), r = Math.round(Math.max(0, (t.hitMin - f) / 2)), y = Math.max(0, ...i.map((e) => e.value)), u = i.map((e, t) => {
			let n = y > 0 ? Math.max(0, e.value) / y * d : 0, c = e.value > 0 ? Math.min(Math.floor((d - 1) / 2), Math.round((d - n) / 2)) : Math.floor(d / 2);
			return {
				i: t,
				stage: e,
				x: h + c,
				y: r + t * (f + g),
				w: e.value > 0 ? d - 2 * c : 0,
				...l[t]
			};
		});
		return {
			W: e,
			H: i.length ? r * 2 + i.length * f + (i.length - 1) * g : 0,
			x0: h,
			track: d,
			t: f,
			band: g,
			rows: u,
			values: _,
			overalls: s,
			labelW: b,
			valueW: v,
			overallW: a,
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
		let e = this.chart.width;
		if (!e) return l`<div class="plot" part="plot"></div>`;
		let t = this.i18n.locale;
		if (!this.stages.length) return u(t, e, 120);
		let n = this.chart.keep("layout", () => this.layout()), c = this.chart.specs, i = c.labelSize, s = c.font, a = n.t / 2, b = n.rows.map((e) => e.w > 0 ? _`<path class="mark ${this.hot === e.i ? "hot" : ""}" d=${f(e.x, e.y, e.w, n.t, c.radius)}></path>` : _`<line class="axis" x1=${n.x0 + n.track / 2 + .5} x2=${n.x0 + n.track / 2 + .5} y1=${e.y} y2=${e.y + n.t}></line>`), h = n.rows.slice(1).map((e, t) => {
			let i = n.rows[t], l = i.y + n.t + c.gap, s = e.y - c.gap, v = n.x0 + n.track / 2, [a, b] = i.w > 0 ? [i.x, i.x + i.w] : [v, v], [m, h] = e.w > 0 ? [e.x, e.x + e.w] : [v, v];
			return _`<path class="band" d="M${a},${l}H${b}L${h},${s}H${m}Z"></path>
        <text class="step" x=${v} y=${(l + s) / 2} dy="0.35em" text-anchor="middle">${this.pct(e.step ?? 0)}</text>`;
		}), p = n.rows.map((t) => _`
      <text x="0" y=${t.y + a} dy="0.35em">${g(t.stage.label, n.labelW, i, s)}</text>
      <text class="value" x=${e - n.overallW - n.space} y=${t.y + a} dy="0.35em" text-anchor="end">${n.values[t.i]}</text>
      <text class="overall" x=${e} y=${t.y + a} dy="0.35em" text-anchor="end">${n.overalls[t.i]}</text>`), d = Math.max(n.t, c.hitMin), o = n.rows.map((t) => _`<rect class="hit" data-i=${t.i} role="img" aria-label=${this.markLabel(t)} tabindex=${t.i === this.active ? 0 : -1}
      x="0" y=${t.y + a - d / 2} width=${e} height=${d}
      @pointerenter=${() => {
			this.hot = t.i, this.chart.showTooltip(this.tooltip(t, n));
		}}
      @focus=${() => {
			this.active = t.i, this.hot = t.i, this.chart.showTooltip(this.tooltip(t, n));
		}}
      @blur=${() => {
			this.hot = -1, this.chart.hideTooltip();
		}}></rect>`), r = n.rows[this.active], y = r ? _`<rect class="ring" x=${(r.w > 0 ? r.x : n.x0 + n.track / 2) - 3} y=${r.y - 3} width=${Math.max(r.w, 1) + 6} height=${n.t + 6} rx=${c.radius + 2}></rect>` : v;
		return l`<div class="plot" part="plot">
      <svg width=${e} height=${n.H} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || m(t, "chartData")}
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
		let t = this.i18n.locale, n = this.conversions(), c = e[0], i = e[e.length - 1], l = 1;
		for (let t = 1; t < e.length; t++) (n[t].step ?? 1) < (n[l].step ?? 1) && (l = t);
		return m(t, "chartSummaryFunnel", {
			label: this.heading || this.getAttribute("aria-label") || m(t, "chartData"),
			count: e.length,
			first: this.fmt(c.value),
			from: c.label,
			last: this.fmt(i.value),
			to: i.label,
			overall: this.pct(n[e.length - 1].overall),
			drop: e.length > 1 ? this.pct(Math.max(0, 1 - (n[l].step ?? 1))) : "",
			dropAt: e[l]?.label ?? ""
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
e("bk-chart-funnel", x);
export { x as BkChartFunnel };
