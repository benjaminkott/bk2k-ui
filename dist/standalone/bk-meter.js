import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-CzVPD4Zi.js";
import { t as a } from "./chunks/host-vars-DTKbhBPu.js";
import { t as o } from "./chunks/i18n-CVGeNNBO.js";
import { n as s, t as c } from "./chunks/bar-CqZCcU7-.js";
import { t as l } from "./chunks/styles-DwSR-9a3.js";
import { t as u } from "./chunks/slots-BHTtBbPo.js";
import { n as d } from "./chunks/format-DEwvmPPd.js";
// dist/components/bk-meter.js
function f(e) {
	let t = e.min ?? 0, n = Math.max(t, e.max ?? 1), r = Math.min(n, Math.max(t, e.value)), i = Math.min(n, Math.max(t, e.low ?? t)), a = Math.min(n, Math.max(i, e.high ?? n)), o = Math.min(n, Math.max(t, e.optimum ?? (t + n) / 2));
	return o < i ? r < i ? "success" : r <= a ? "warning" : "danger" : o > a ? r > a ? "success" : r >= i ? "warning" : "danger" : r < i || r > a ? "warning" : "success";
}
var p = class extends n {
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
	i18n = new o(this);
	slots = new u(this);
	constructor() {
		super(), this.value = 0, this.min = 0, this.max = 1, this.label = "", this.showValue = !1, this.size = "md", this.variant = "bar";
	}
	static styles = [
		l,
		c("meter"),
		r`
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
		return f({
			value: n,
			min: e,
			max: t,
			low: this.low,
			high: this.high,
			optimum: this.optimum
		});
	}
	willUpdate(e) {
		(e.has("value") || e.has("min") || e.has("max")) && a(this, { "--_bk-bar-p": String(this.range.fraction) });
	}
	text() {
		return this.valueText || d(this.i18n.locale, this.range.fraction);
	}
	render() {
		let { min: n, max: r, value: i } = this.range, a = this.text();
		if (this.variant === "ring") {
			let o = this.currentTone;
			return e`<span class="ring-wrap ${o}">
        <span class="ring ${o}" part="track" role="meter" aria-label=${this.label || this.getAttribute("aria-label") || this.i18n.t("meter")}
          aria-valuemin=${n} aria-valuemax=${r} aria-valuenow=${i} aria-valuetext=${a}></span>
        ${this.showValue ? e`<span class="ring-value" part="label" aria-hidden="true">${a}</span>` : t}
        <span ?hidden=${!this.slots.has()}><slot></slot></span>
      </span>`;
		}
		return s({
			role: "meter",
			label: this.label,
			fallbackName: this.getAttribute("aria-label") || this.i18n.t("meter"),
			shown: this.showValue ? a : void 0,
			tone: this.currentTone,
			min: n,
			max: r,
			now: i,
			valueText: a,
			hasExtra: this.slots.has()
		});
	}
};
i("bk-meter", p);
export { p as BkMeter, f as meterTone };
