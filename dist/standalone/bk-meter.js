import "./chunks/tokens-Chigt90c.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import { a as e, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as p } from "./chunks/define-BakTEp2d.js";
import { t as a } from "./chunks/host-vars-DdccxEVF.js";
import { c, l, t as o } from "./chunks/i18n-D3y5_9G0.js";
import { n as s, t as r } from "./chunks/bar-BCwVcNyk.js";
import { t as d } from "./chunks/styles-X0gPQvC3.js";
import { t as f } from "./chunks/slots-BZFhndBA.js";
import { i } from "./chunks/intl-B_XMJ9rF.js";
// dist/i18n/parts/load/components/bk-meter.js
l("en", "components/bk-meter", { meter: "Meter" }), c("components/bk-meter", { de: () => import("./chunks/bk-meter-COxwq-RU.js") });
// dist/components/bk-meter.js
function m(e) {
	let n = e.min ?? 0, t = Math.max(n, e.max ?? 1), u = Math.min(t, Math.max(n, e.value)), p = Math.min(t, Math.max(n, e.low ?? n)), a = Math.min(t, Math.max(p, e.high ?? t)), c = Math.min(t, Math.max(n, e.optimum ?? (n + t) / 2));
	return c < p ? u < p ? "success" : u <= a ? "warning" : "danger" : c > a ? u > a ? "success" : u >= p ? "warning" : "danger" : u < p || u > a ? "warning" : "success";
}
var h = class extends t {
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
	slots = new f(this);
	constructor() {
		super(), this.value = 0, this.min = 0, this.max = 1, this.label = "", this.showValue = !1, this.size = "md", this.variant = "bar";
	}
	static styles = [
		d,
		r("meter"),
		u`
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
		let e = Number.isFinite(this.min) ? this.min : 0, n = Number.isFinite(this.max) ? Math.max(e, this.max) : Math.max(e, 1), t = Math.min(n, Math.max(e, Number.isFinite(this.value) ? this.value : e));
		return {
			min: e,
			max: n,
			value: t,
			fraction: n > e ? (t - e) / (n - e) : 0
		};
	}
	get currentTone() {
		if (this.tone) return this.tone;
		let { min: e, max: n, value: t } = this.range;
		return m({
			value: t,
			min: e,
			max: n,
			low: this.low,
			high: this.high,
			optimum: this.optimum
		});
	}
	willUpdate(e) {
		(e.has("value") || e.has("min") || e.has("max")) && a(this, { "--_bk-bar-p": String(this.range.fraction) });
	}
	text() {
		return this.valueText || i(this.i18n.locale, this.range.fraction);
	}
	render() {
		let { min: t, max: u, value: p } = this.range, a = this.text();
		if (this.variant === "ring") {
			let c = this.currentTone;
			return e`<span class="ring-wrap ${c}">
        <span class="ring ${c}" part="track" role="meter" aria-label=${this.label || this.getAttribute("aria-label") || this.i18n.t("meter")}
          aria-valuemin=${t} aria-valuemax=${u} aria-valuenow=${p} aria-valuetext=${a}></span>
        ${this.showValue ? e`<span class="ring-value" part="label" aria-hidden="true">${a}</span>` : n}
        <span ?hidden=${!this.slots.has()}><slot></slot></span>
      </span>`;
		}
		return s({
			role: "meter",
			label: this.label,
			fallbackName: this.getAttribute("aria-label") || this.i18n.t("meter"),
			shown: this.showValue ? a : void 0,
			tone: this.currentTone,
			min: t,
			max: u,
			now: p,
			valueText: a,
			hasExtra: this.slots.has()
		});
	}
};
p("bk-meter", h);
export { h as BkMeter, m as meterTone };
