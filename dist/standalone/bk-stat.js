import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-QQiPdDw7.js";
import { K as e, W as s, Y as p, _ as m, c, ct as a, it as o, t, tt as f, z as l } from "./chunks/base-DaKMC_vQ.js";
import { T as u } from "./chunks/look-DOEVNJBy.js";
import { t as d } from "./chunks/i18n-Ca-uj8Cl.js";
import { i, n, r, t as h } from "./chunks/delta-DAbYnend.js";
import "./chunks/common-YuB8hGS8.js";
import "./chunks/trending-down-Bt3o2lyC.js";
import "./chunks/trending-up-Cfp5ZGUb.js";
// dist/components/bk-stat.js
c("en", "components/bk-stat", {
	statDown: "Down",
	statFlat: "No change",
	statUp: "Up"
}), u();
var g = class extends p {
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
	i18n = new t(this);
	slots = new s(this);
	constructor() {
		super(), this.label = "", this.inverted = !1, this.size = "md", this.notation = "standard", this.variant = "default", this.order = "label-first";
	}
	static styles = [
		m,
		l,
		a`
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
		let s = typeof e == "number" ? e : Number(e);
		return typeof e == "string" && (e.trim() === "" || !Number.isFinite(s)) ? e : i(this.i18n.locale, s, this.notation === "compact", this.valueFormat);
	}
	renderDelta() {
		let e = this.delta;
		if (e == null || !Number.isFinite(e)) return f;
		let s = this.i18n.locale, p = h(e), m = n(p, this.inverted), c = this.deltaText || r(s, e, this.deltaFormat), a = d(s, p === "up" ? "statUp" : p === "down" ? "statDown" : "statFlat");
		return o`<div class="delta" part="delta">
      <span class="change ${m}" part="change">${p === "flat" ? f : o`<bk-icon name=${p === "up" ? "trending-up" : "trending-down"} size="sm"></bk-icon>`}<span class="sr-only">${a} </span>${c}</span>
      ${this.deltaLabel ? o`<span class="period">${this.deltaLabel}</span>` : f}
    </div>`;
	}
	render() {
		let e = !!this.note || this.slots.has(""), s = o`<span class="label" part="label"><slot name="label">${this.label}</slot></span>`, p = o`<span class="figure"><span class="value" part="value"><slot name="value">${this.formattedValue()}</slot></span>${this.unit ? o`<span class="unit" part="unit">${this.unit}</span>` : f}</span>`, m = this.renderDelta(), c = this.order === "value-first" ? [
			p,
			s,
			m
		] : this.order === "delta-first" ? [
			m,
			p,
			s
		] : [
			s,
			p,
			m
		];
		return o`<div class="root">
      <div class="start" part="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></div>
      <div class="stat">
        ${c}
        <div class="note" part="note" ?hidden=${!e}>${this.note ?? f}<slot></slot></div>
        <div class="chart" part="chart" ?hidden=${!this.slots.has("chart")}><slot name="chart"></slot></div>
      </div>
    </div>`;
	}
};
e("bk-stat", g);
export { g as BkStat };
