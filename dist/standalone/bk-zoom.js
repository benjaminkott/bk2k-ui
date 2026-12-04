import { g as e, l as t, p as n, t as r, u as i } from "./chunks/define-ck1XlDEh.js";
import { t as a } from "./chunks/i18n-CW5us3ys.js";
import { t as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/styles-BeN4emrq.js";
import "./bk-button.js";
import "./bk-input-slider.js";
// dist/components/bk-zoom.js
var c = (e) => Math.round(e * 1e6) / 1e6, l = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		value: { type: Number },
		min: { type: Number },
		max: { type: Number },
		step: { type: Number },
		increment: { type: Number },
		orientation: { reflect: !0 },
		variant: { reflect: !0 },
		size: { reflect: !0 },
		disabled: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		zoomInLabel: { attribute: "zoom-in-label" },
		zoomOutLabel: { attribute: "zoom-out-label" }
	};
	i18n = new a(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.value = 1, this.min = .25, this.max = 4, this.step = .05, this.increment = .25, this.orientation = "horizontal", this.variant = "default", this.size = "md", this.disabled = !1, this.internals.role = "group";
	}
	static styles = [s, e`
    :host {
      display: inline-block; vertical-align: middle; max-inline-size: 100%;
      --_bk-zoom-h: var(--bk-control-md);
    }
    :host([size="sm"]) { --_bk-zoom-h: var(--bk-control-sm); }
    :host([size="lg"]) { --_bk-zoom-h: var(--bk-control-lg); }
    .base { display: flex; align-items: center; gap: var(--bk-zoom-gap, var(--bk-space-1)); }
    .slider { flex: 1 1 auto; min-inline-size: 0; inline-size: var(--bk-zoom-length, calc(4 * var(--_bk-zoom-h))); }
    .value {
      /* As high as a button: in a column the level keeps the same room to the edge as the buttons. */
      flex: none; display: inline-flex; align-items: center; justify-content: center; min-block-size: var(--_bk-zoom-h);
      min-inline-size: var(--bk-zoom-value-min-width, 5ch); text-align: center; font-variant-numeric: tabular-nums;
      font-size: var(--bk-zoom-value-size, var(--bk-type-small)); color: var(--bk-zoom-value-color, var(--bk-text-muted));
    }
    :host([disabled]) .value { opacity: var(--bk-disabled-opacity); }
    :host([orientation="vertical"]) .base { flex-direction: column; }
    :host([orientation="vertical"]) .slider { inline-size: auto; --bk-input-slider-length: var(--bk-zoom-length, calc(4 * var(--_bk-zoom-h))); }
  `];
	get lo() {
		return Math.min(this.min, this.max);
	}
	get hi() {
		return Math.max(this.min, this.max);
	}
	clamp(e) {
		return c(Math.min(this.hi, Math.max(this.lo, Number.isFinite(e) ? e : 1)));
	}
	willUpdate(e) {
		if (e.has("value") || e.has("min") || e.has("max")) {
			let e = this.clamp(this.value);
			Object.is(e, this.value) || (this.value = e);
		}
		this.internals.ariaLabel = this.label || this.i18n.t("zoom"), this.internals.ariaDisabled = this.disabled ? "true" : null;
	}
	get valueText() {
		return new Intl.NumberFormat(this.i18n.locale, {
			style: "percent",
			maximumFractionDigits: 0
		}).format(this.value);
	}
	zoomIn() {
		this.value = this.clamp(this.next(1));
	}
	zoomOut() {
		this.value = this.clamp(this.next(-1));
	}
	reset() {
		this.value = this.clamp(1);
	}
	next(e) {
		let t = this.increment > 0 ? this.increment : .25, n = this.value / t;
		return (e > 0 ? Math.floor(n + 1e-6) + 1 : Math.ceil(n - 1e-6) - 1) * t;
	}
	press(e) {
		if (this.disabled) return;
		let t = this.value;
		e > 0 ? this.zoomIn() : this.zoomOut(), this.value !== t && (o(this, "input"), o(this, "change"));
	}
	onSlider(e, t) {
		e.stopPropagation();
		let n = this.clamp(e.target.value);
		(t !== "input" || n !== this.value) && (this.value = n, o(this, t));
	}
	render() {
		let e = this.i18n, t = this.value >= this.hi, r = this.value <= this.lo, a = n`<bk-button part="zoom-in" variant="ghost" size=${this.size} icon="zoom-in" label=${this.zoomInLabel || e.t("zoomIn")}
      ?disabled=${this.disabled} disabled-reason=${t && !this.disabled ? e.t("zoomAtMax") : i} @click=${() => this.press(1)}></bk-button>`, o = n`<bk-button part="zoom-out" variant="ghost" size=${this.size} icon="zoom-out" label=${this.zoomOutLabel || e.t("zoomOut")}
      ?disabled=${this.disabled} disabled-reason=${r && !this.disabled ? e.t("zoomAtMin") : i} @click=${() => this.press(-1)}></bk-button>`, s = this.orientation === "vertical", c = n`<bk-input-slider class="slider" part="slider" aria-label=${e.t("zoomLevel")} size=${this.size}
      orientation=${s ? "vertical" : "horizontal"} .min=${this.lo} .max=${this.hi} .step=${this.step} .value=${this.value}
      .formatOptions=${{
			style: "percent",
			maximumFractionDigits: 0
		}} ?disabled=${this.disabled}
      @input=${(e) => this.onSlider(e, "input")} @change=${(e) => this.onSlider(e, "change")}></bk-input-slider>`, l = n`<slot name="end"></slot>`;
		if (this.variant === "compact") return n`<div class="base" part="base">${o}<span class="value" part="value" role="status">${this.valueText}</span>${a}${l}</div>`;
		let u = n`<span class="value" part="value" aria-hidden="true">${this.valueText}</span>`;
		return n`<div class="base" part="base">${s ? n`${a}${c}${o}${u}` : n`${o}${c}${a}${u}`}${l}</div>`;
	}
};
r("bk-zoom", l);
export { l as BkZoom };
