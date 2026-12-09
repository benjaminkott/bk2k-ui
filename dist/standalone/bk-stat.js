import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/format-DEwvmPPd.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-CWjK4kmD.js";
import { c as a, l as o, t as s } from "./chunks/i18n-C25ICsGB.js";
import { C as c, t as l } from "./chunks/styles-R5Ao6OjN.js";
import { t as u } from "./chunks/slots-DN_l7IzC.js";
import { r as d } from "./chunks/chart-tokens-CDBNjzz_.js";
import { t as f } from "./chunks/i18n-B58oO5_u.js";
import { i as p, n as m, r as h, t as g } from "./chunks/delta-C3KtTv5o.js";
import "./chunks/bk-icon-DJmsIw8J.js";
import "./chunks/trending-down-CFdPp8Q2.js";
import "./chunks/trending-up-CJCof9CA.js";
// dist/components/bk-stat.js
o("en", "components/bk-stat", {
	statDown: "Down",
	statFlat: "No change",
	statUp: "Up"
}), a("components/bk-stat", { de: () => import("./chunks/bk-stat-BFxc99iw.js") }), d();
var _ = class extends n {
	static properties = {
		label: {},
		value: {},
		valueText: { attribute: "value-text" },
		unit: {},
		valueFormat: {
			attribute: "value-format",
			type: Object
		},
		notation: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		delta: { type: Number },
		deltaFormat: {
			attribute: "delta-format",
			type: Object
		},
		deltaText: { attribute: "delta-text" },
		deltaLabel: { attribute: "delta-label" },
		inverted: {
			type: Boolean,
			reflect: !0
		},
		note: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		order: {
			reflect: !0,
			useDefault: !0
		},
		tone: { reflect: !0 }
	};
	i18n = new s(this);
	slots = new u(this);
	constructor() {
		super(), this.label = "", this.inverted = !1, this.size = "md", this.notation = "standard", this.variant = "default", this.order = "label-first";
	}
	static styles = [
		l,
		c,
		r`
    :host { display: block; min-width: 0; --_bk-stat-size: var(--bk-stat-value-size, var(--bk-type-h2)); }
    :host([size="sm"]) { --_bk-stat-size: var(--bk-stat-value-size, var(--bk-type-h3)); }
    :host([size="lg"]) { --_bk-stat-size: var(--bk-stat-value-size, var(--bk-chart-hero-size)); }
    /* Twice the display size, at most twice the display step (8/3 of the 3xl step): a fluid display (--bk-type-fluid) does not grow the figure. */
    :host([size="xl"]) { --_bk-stat-size: var(--bk-stat-value-size, round(min(calc(2 * var(--bk-type-display)), calc(var(--bk-text-3xl) * 8 / 3)), 1px)); }
    /* The stat fills a host that a row makes taller than its content: the charts of one row stand on one line. */
    .root { display: flex; align-items: center; gap: var(--bk-stat-start-gap, var(--bk-space-3)); min-width: 0; block-size: 100%; }
    .start { display: flex; flex: none; }
    /* A centred band (\`bk-page-section align="center"\`) centres the rows: the value, the label, the change and the note. */
    .stat { flex: 1; align-self: stretch; display: flex; flex-direction: column; align-items: var(--_bk-page-section-items, stretch); gap: var(--bk-stat-gap, var(--bk-space-1)); min-width: 0; }
    .label { text-transform: var(--bk-stat-label-transform, none); letter-spacing: var(--bk-stat-label-tracking, normal); font-size: var(--bk-stat-label-size, var(--bk-type-small)); color: var(--bk-stat-label-color, var(--bk-text-muted)); line-height: var(--bk-line-height-tight); }
    .figure { display: flex; align-items: baseline; flex-wrap: wrap; gap: var(--bk-space-1); min-width: 0; }
    .value {
      font-size: var(--_bk-stat-size); font-weight: var(--bk-stat-value-weight, var(--bk-weight-semibold));
      line-height: var(--bk-leading-solid); letter-spacing: var(--bk-tracking-heading); color: var(--bk-stat-value-color, var(--bk-text));
      font-variant-numeric: proportional-nums;
    }
    :host(:is([size="lg"], [size="xl"])) .value { letter-spacing: var(--bk-tracking-display); }
    /* The highlight figure: one sentence under the value in the lead register. */
    :host([size="xl"]) .stat { gap: var(--bk-stat-gap, var(--bk-space-4)); }
    :host([size="xl"]) .label { font-size: var(--bk-stat-label-size, var(--bk-type-lead)); line-height: var(--bk-line-height-body); text-wrap: pretty; }
    :host([size="xl"]) :is(.note, .delta) { font-size: var(--bk-type-lead); line-height: var(--bk-line-height-body); }
    :host([size="xl"]) .unit { font-size: var(--bk-type-h2); }
    :host([tone="accent"]) { --bk-stat-value-color: var(--bk-accent-text); }
    :host([tone="info"]) { --bk-stat-value-color: var(--bk-info-text); }
    :host([tone="success"]) { --bk-stat-value-color: var(--bk-success-text); }
    :host([tone="warning"]) { --bk-stat-value-color: var(--bk-warning-text); }
    :host([tone="danger"]) { --bk-stat-value-color: var(--bk-danger-text); }
    :host([tone="attention"]) { --bk-stat-value-color: var(--bk-attention-text); }
    /* The line of the unit is not taller than the value: a stat with a unit is as tall as one without. */
    .unit { font-size: var(--bk-type-small); line-height: var(--bk-leading-solid); color: var(--bk-text-muted); }
    :host([size="lg"]) .unit { font-size: var(--bk-type-lead); }
    .delta { display: flex; align-items: center; flex-wrap: wrap; gap: var(--bk-space-1); font-size: var(--bk-type-small); line-height: var(--bk-line-height-tight); }
    .change { display: inline-flex; align-items: center; gap: var(--bk-space-0); font-weight: var(--bk-weight-medium); font-variant-numeric: tabular-nums; }
    .good { color: var(--bk-stat-good, var(--bk-success-text)); }
    .bad { color: var(--bk-stat-bad, var(--bk-danger-text)); }
    .flat { color: var(--bk-stat-flat, var(--bk-text-muted)); }
    :host([variant="chip"]) .change { padding: var(--bk-stat-chip-padding, 0 var(--bk-space-1-5)); border-radius: var(--bk-stat-chip-radius, var(--bk-radius-full)); font-size: var(--bk-text-xs); }
    :host([variant="chip"]) .good { background: var(--bk-stat-good-bg, var(--bk-success-soft)); }
    :host([variant="chip"]) .bad { background: var(--bk-stat-bad-bg, var(--bk-danger-soft)); }
    :host([variant="chip"]) .flat { background: var(--bk-stat-flat-bg, var(--bk-surface-3)); }
    .period { color: var(--bk-text-muted); }
    .note { font-size: var(--bk-text-xs); color: var(--bk-text-muted); }
    .chart { align-self: stretch; margin-block-start: auto; padding-block-start: var(--bk-space-1); min-width: 0; }
  `
	];
	formattedValue() {
		if (this.valueText) return this.valueText;
		let e = this.value;
		if (e == null || e === "") return "–";
		let t = typeof e == "number" ? e : Number(e);
		return typeof e == "string" && (e.trim() === "" || !Number.isFinite(t)) ? e : p(this.i18n.locale, t, this.notation === "compact", this.valueFormat);
	}
	renderDelta() {
		let n = this.delta;
		if (n == null || !Number.isFinite(n)) return t;
		let r = this.i18n.locale, i = g(n), a = m(i, this.inverted), o = this.deltaText || h(r, n, this.deltaFormat), s = f(r, i === "up" ? "statUp" : i === "down" ? "statDown" : "statFlat");
		return e`<div class="delta" part="delta">
      <span class="change ${a}" part="change">${i === "flat" ? t : e`<bk-icon name=${i === "up" ? "trending-up" : "trending-down"} size="sm"></bk-icon>`}<span class="sr-only">${s} </span>${o}</span>
      ${this.deltaLabel ? e`<span class="period">${this.deltaLabel}</span>` : t}
    </div>`;
	}
	render() {
		let n = !!this.note || this.slots.has(""), r = e`<span class="label" part="label"><slot name="label">${this.label}</slot></span>`, i = e`<span class="figure"><span class="value" part="value"><slot name="value">${this.formattedValue()}</slot></span>${this.unit ? e`<span class="unit" part="unit">${this.unit}</span>` : t}</span>`, a = this.renderDelta(), o = this.order === "value-first" ? [
			i,
			r,
			a
		] : this.order === "delta-first" ? [
			a,
			i,
			r
		] : [
			r,
			i,
			a
		];
		return e`<div class="root">
      <div class="start" part="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></div>
      <div class="stat">
        ${o}
        <div class="note" part="note" ?hidden=${!n}>${this.note ?? t}<slot></slot></div>
        <div class="chart" part="chart" ?hidden=${!this.slots.has("chart")}><slot name="chart"></slot></div>
      </div>
    </div>`;
	}
};
i("bk-stat", _);
export { _ as BkStat };
