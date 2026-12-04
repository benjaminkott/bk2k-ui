import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/define-nYcWf8OA.js";
import { t as a } from "./chunks/i18n-CHlNIJFG.js";
import { t as o, x as s } from "./chunks/styles-QDmRJ8kG.js";
import { t as c } from "./chunks/slots-CS9tU4ID.js";
import { r as l } from "./chunks/chart-tokens-CdEKiw83.js";
import { t as u } from "./chunks/i18n-Csf_c5bL.js";
import { o as d } from "./chunks/format-DEwvmPPd.js";
import "./chunks/bk-icon-BpgCfANT.js";
import "./chunks/trending-down-CFdPp8Q2.js";
import "./chunks/trending-up-CJCof9CA.js";
// dist/components/bk-stat.js
l();
var f = class extends r {
	static properties = {
		label: {},
		value: {},
		unit: {},
		valueFormat: {
			attribute: "value-format",
			type: Object
		},
		notation: { reflect: !0 },
		variant: { reflect: !0 },
		delta: { type: Number },
		deltaFormat: {
			attribute: "delta-format",
			type: Object
		},
		deltaLabel: { attribute: "delta-label" },
		inverted: {
			type: Boolean,
			reflect: !0
		},
		note: {},
		size: { reflect: !0 },
		order: { reflect: !0 },
		tone: { reflect: !0 }
	};
	i18n = new a(this);
	slots = new c(this);
	constructor() {
		super(), this.label = "", this.inverted = !1, this.size = "md", this.notation = "standard", this.variant = "default", this.order = "label-first";
	}
	static styles = [
		o,
		s,
		t`
    :host { display: block; min-width: 0; --_bk-stat-size: var(--bk-stat-value-size, var(--bk-type-h2)); }
    :host([size="sm"]) { --_bk-stat-size: var(--bk-stat-value-size, var(--bk-type-h3)); }
    :host([size="lg"]) { --_bk-stat-size: var(--bk-stat-value-size, var(--bk-chart-hero-size)); }
    /* The stat fills a host that a row makes taller than its content: the charts of one row stand on one line. */
    .root { display: flex; align-items: center; gap: var(--bk-stat-start-gap, var(--bk-space-3)); min-width: 0; block-size: 100%; }
    .start { display: flex; flex: none; }
    .stat { flex: 1; align-self: stretch; display: flex; flex-direction: column; gap: var(--bk-stat-gap, var(--bk-space-1)); min-width: 0; }
    .label { font-size: var(--bk-stat-label-size, var(--bk-type-small)); color: var(--bk-stat-label-color, var(--bk-text-muted)); line-height: var(--bk-line-height-tight); }
    .figure { display: flex; align-items: baseline; flex-wrap: wrap; gap: var(--bk-space-1); min-width: 0; }
    .value {
      font-size: var(--_bk-stat-size); font-weight: var(--bk-stat-value-weight, var(--bk-weight-semibold));
      line-height: var(--bk-leading-solid); letter-spacing: var(--bk-tracking-heading); color: var(--bk-stat-value-color, var(--bk-text));
      font-variant-numeric: proportional-nums;
    }
    :host([size="lg"]) .value { letter-spacing: var(--bk-tracking-display); }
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
    .chart { margin-block-start: auto; padding-block-start: var(--bk-space-1); min-width: 0; }
  `
	];
	formattedValue() {
		let e = this.value;
		if (e == null || e === "") return "–";
		let t = typeof e == "number" ? e : Number(e);
		if (typeof e == "string" && (e.trim() === "" || !Number.isFinite(t))) return e;
		let n = this.i18n.locale, r = this.notation === "compact" && Math.abs(t) >= 1e4, i = this.valueFormat ?? (r ? {
			notation: "compact",
			maximumFractionDigits: 1
		} : { maximumFractionDigits: 2 });
		try {
			return d(n, i).format(t);
		} catch {
			return String(t);
		}
	}
	renderDelta() {
		let t = this.delta;
		if (t == null || !Number.isFinite(t)) return n;
		let r = this.i18n.locale, i = t > 0 ? "up" : t < 0 ? "down" : "flat", a = i === "flat" ? "flat" : i === "up" === this.inverted ? "bad" : "good", o;
		try {
			o = d(r, {
				maximumFractionDigits: 1,
				...this.deltaFormat,
				signDisplay: "exceptZero"
			}).format(t);
		} catch {
			o = String(t);
		}
		let s = u(r, i === "up" ? "statUp" : i === "down" ? "statDown" : "statFlat");
		return e`<div class="delta" part="delta">
      <span class="change ${a}" part="change">${i === "flat" ? n : e`<bk-icon name=${i === "up" ? "trending-up" : "trending-down"} size="sm"></bk-icon>`}<span class="sr-only">${s} </span>${o}</span>
      ${this.deltaLabel ? e`<span class="period">${this.deltaLabel}</span>` : n}
    </div>`;
	}
	render() {
		let t = !!this.note || this.slots.has(""), r = e`<span class="label" part="label">${this.label}</span>`, i = e`<span class="figure"><span class="value" part="value">${this.formattedValue()}</span>${this.unit ? e`<span class="unit" part="unit">${this.unit}</span>` : n}</span>`, a = this.renderDelta(), o = this.order === "value-first" ? [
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
        <div class="note" part="note" ?hidden=${!t}>${this.note ?? n}<slot></slot></div>
        <div class="chart" part="chart" ?hidden=${!this.slots.has("chart")}><slot name="chart"></slot></div>
      </div>
    </div>`;
	}
};
i("bk-stat", f);
export { f as BkStat };
