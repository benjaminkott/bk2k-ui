import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/define-CPJ_o_GO.js";
import { t as a } from "./chunks/i18n-CEhOMRwM.js";
import { n as o, t as s } from "./chunks/bar-tOCPPCZc.js";
import { t as c } from "./chunks/styles-Bz8F79EW.js";
import { t as l } from "./chunks/slots-CS9tU4ID.js";
import { n as u } from "./chunks/format-DEwvmPPd.js";
// dist/components/bk-meter.js
function d(e) {
	let t = e.min ?? 0, n = Math.max(t, e.max ?? 1), r = Math.min(n, Math.max(t, e.value)), i = Math.min(n, Math.max(t, e.low ?? t)), a = Math.min(n, Math.max(i, e.high ?? n)), o = Math.min(n, Math.max(t, e.optimum ?? (t + n) / 2));
	return o < i ? r < i ? "success" : r <= a ? "warning" : "danger" : o > a ? r > a ? "success" : r >= i ? "warning" : "danger" : r < i || r > a ? "warning" : "success";
}
var f = class extends r {
	static properties = {
		value: { type: Number },
		min: { type: Number },
		max: { type: Number },
		low: { type: Number },
		high: { type: Number },
		optimum: { type: Number },
		tone: { reflect: !0 },
		label: {},
		showValue: {
			type: Boolean,
			attribute: "show-value"
		},
		valueText: { attribute: "value-text" },
		size: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new a(this);
	slots = new l(this);
	constructor() {
		super(), this.value = 0, this.min = 0, this.max = 1, this.label = "", this.showValue = !1, this.size = "md", this.variant = "bar";
	}
	static styles = [
		c,
		s("meter"),
		t`
    :host([variant="ring"]) { display: inline-flex; vertical-align: middle; }
    .ring-wrap { display: inline-flex; align-items: center; gap: var(--bk-space-1); }
    .ring {
      --_bk-meter-size: var(--bk-meter-ring-size, var(--bk-icon-sm));
      flex: none; inline-size: var(--_bk-meter-size); block-size: var(--_bk-meter-size); border-radius: var(--bk-radius-full);
      background: conic-gradient(var(--bk-meter-fill, var(--_bk-bar-fill)) calc(var(--_bk-bar-p, 0) * 360deg), var(--bk-meter-track, var(--bk-track)) 0);
      /* The hole: a mask (only its alpha counts, so any opaque colour works). */
      mask: radial-gradient(farthest-side, transparent calc(100% - var(--bk-meter-ring-width, calc(var(--_bk-meter-size) / 5))), currentColor calc(100% - var(--bk-meter-ring-width, calc(var(--_bk-meter-size) / 5)) + var(--bk-border-width)));
    }
    /* The accent fill can be a gradient; the ring needs a colour. */
    .ring.accent { --_bk-bar-fill: var(--bk-meter-accent, var(--bk-accent-solid)); }
    :host([size="sm"]) .ring { --_bk-meter-size: var(--bk-meter-ring-size, var(--bk-icon-xs)); }
    :host([size="lg"]) .ring { --_bk-meter-size: var(--bk-meter-ring-size, var(--bk-icon-md)); }
    .ring-value { font-size: var(--bk-text-sm); font-weight: var(--bk-weight-medium); font-variant-numeric: tabular-nums; color: var(--bk-meter-value-color, var(--_bk-meter-tone-text)); white-space: nowrap; }
    .ring-wrap.neutral { --_bk-meter-tone-text: var(--bk-meter-neutral-text, var(--bk-text-muted)); }
    .ring-wrap.accent { --_bk-meter-tone-text: var(--bk-meter-accent-text, var(--bk-accent-text)); }
    .ring-wrap.info { --_bk-meter-tone-text: var(--bk-meter-info-text, var(--bk-info-text)); }
    .ring-wrap.success { --_bk-meter-tone-text: var(--bk-meter-success-text, var(--bk-success-text)); }
    .ring-wrap.warning { --_bk-meter-tone-text: var(--bk-meter-warning-text, var(--bk-warning-text)); }
    .ring-wrap.danger { --_bk-meter-tone-text: var(--bk-meter-danger-text, var(--bk-danger-text)); }
    .ring-wrap.attention { --_bk-meter-tone-text: var(--bk-meter-attention-text, var(--bk-attention-text)); }
    @media (forced-colors: active) { .ring { background: conic-gradient(Highlight calc(var(--_bk-bar-p, 0) * 360deg), CanvasText 0); } }
  `
	];
	get range() {
		let e = Number.isFinite(this.min) ? this.min : 0, t = Number.isFinite(this.max) ? Math.max(e, this.max) : Math.max(e, 1), n = Math.min(t, Math.max(e, Number.isFinite(this.value) ? this.value : e));
		return {
			min: e,
			max: t,
			value: n,
			fraction: t > e ? (n - e) / (t - e) : 0
		};
	}
	get currentTone() {
		if (this.tone) return this.tone;
		let { min: e, max: t, value: n } = this.range;
		return d({
			value: n,
			min: e,
			max: t,
			low: this.low,
			high: this.high,
			optimum: this.optimum
		});
	}
	willUpdate(e) {
		(e.has("value") || e.has("min") || e.has("max")) && this.style?.setProperty("--_bk-bar-p", String(this.range.fraction));
	}
	text() {
		return this.valueText || u(this.i18n.locale, this.range.fraction);
	}
	render() {
		let { min: t, max: r, value: i } = this.range, a = this.text();
		if (this.variant === "ring") {
			let o = this.currentTone;
			return e`<span class="ring-wrap ${o}">
        <span class="ring ${o}" part="track" role="meter" aria-label=${this.label || this.getAttribute("aria-label") || this.i18n.t("meter")}
          aria-valuemin=${t} aria-valuemax=${r} aria-valuenow=${i} aria-valuetext=${a}></span>
        ${this.showValue ? e`<span class="ring-value" part="label" aria-hidden="true">${a}</span>` : n}
        <span ?hidden=${!this.slots.has()}><slot></slot></span>
      </span>`;
		}
		return o({
			role: "meter",
			label: this.label,
			fallbackName: this.getAttribute("aria-label") || this.i18n.t("meter"),
			shown: this.showValue ? a : void 0,
			tone: this.currentTone,
			min: t,
			max: r,
			now: i,
			valueText: a,
			hasExtra: this.slots.has()
		});
	}
};
i("bk-meter", f);
export { f as BkMeter, d as meterTone };
