import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/slider-DWacHFyr.js";
import "./bk-input-number.js";
import "./chunks/counter-BU-ZT6ie.js";
import "./chunks/dictation-c57_xa4c.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import { K as e, Y as f, _ as n, c, ct as i, et as a, it as d, t, tt as r, z as l } from "./chunks/base-DaKMC_vQ.js";
import { g as u } from "./chunks/state-C5jUTwtS.js";
import { o, s } from "./chunks/parts-BT-EPJbj.js";
import "./chunks/common-B4VP6NqQ.js";
import "./bk-input-slider.js";
import "./chunks/bk-input-text-oApvycrx.js";
import "./chunks/icons-shared-BTLH2kHh.js";
// dist/i18n/parts/en/components/bk-zoom.js
c("en", "components/bk-zoom", {
	zoom: "Zoom",
	zoomAtMax: "The zoom is at its largest level.",
	zoomAtMin: "The zoom is at its smallest level.",
	zoomIn: "Zoom in",
	zoomInvalid: "Enter a valid zoom level in percent.",
	zoomLevel: "Zoom level",
	zoomOut: "Zoom out"
});
var p = class extends f {
	static shadowRootOptions = {
		...a.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		value: { type: Number },
		min: { type: Number },
		max: { type: Number },
		step: { type: Number },
		increment: { type: Number },
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		zoomInLabel: { attribute: "zoom-in-label" },
		zoomOutLabel: { attribute: "zoom-out-label" },
		editable: {
			type: Boolean,
			reflect: !0
		},
		toLevel: { attribute: !1 },
		fromLevel: { attribute: !1 }
	};
	i18n = new t(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.value = 1, this.min = .25, this.max = 4, this.step = .05, this.increment = .25, this.orientation = "horizontal", this.variant = "default", this.size = "md", this.disabled = !1, this.editable = !1, this.internals.role = "group";
	}
	static styles = [
		n,
		l,
		i`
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
    .input { flex: none; --bk-field-width: var(--bk-zoom-input-width, calc(var(--_bk-zoom-h) + 4ch)); }
    .input::part(input) { text-align: center; font-variant-numeric: tabular-nums; }
    :host([orientation="vertical"]) .base { flex-direction: column; }
    :host([orientation="vertical"]) .slider { inline-size: auto; --bk-input-slider-length: var(--bk-zoom-length, calc(4 * var(--_bk-zoom-h))); }
  `
	];
	get lo() {
		return Math.min(this.min, this.max);
	}
	get hi() {
		return Math.max(this.min, this.max);
	}
	clamp(e) {
		return ((e) => Math.round(e * 1e6) / 1e6)(Math.min(this.hi, Math.max(this.lo, Number.isFinite(e) ? e : 1)));
	}
	willUpdate(e) {
		if (e.has("value") || e.has("min") || e.has("max")) {
			let e = this.clamp(this.value);
			Object.is(e, this.value) || (this.value = e);
		}
		this.internals.ariaLabel = this.label || this.i18n.t("zoom"), this.internals.ariaDisabled = this.disabled ? "true" : null;
	}
	get valueText() {
		return this.format(this.value);
	}
	level(e) {
		return this.toLevel ? this.toLevel(e) : e;
	}
	fromFactor(e) {
		return this.fromLevel ? this.fromLevel(e) : e;
	}
	format = (e) => new Intl.NumberFormat(this.i18n.locale, {
		style: "percent",
		maximumFractionDigits: 0
	}).format(this.level(e));
	sliderText(e) {
		return this.format(e === s(this.value, this.lo, this.hi, this.step) ? this.value : e);
	}
	zoomIn() {
		this.value = this.clamp(this.next(1));
	}
	zoomOut() {
		this.value = this.clamp(this.next(-1));
	}
	reset() {
		this.value = this.clamp(this.fromFactor(1));
	}
	next(e) {
		let f = this.increment > 0 ? this.increment : .25, n = this.value / f;
		return (e > 0 ? Math.floor(n + 1e-6) + 1 : Math.ceil(n - 1e-6) - 1) * f;
	}
	press(e) {
		if (this.disabled) return;
		let f = this.value;
		e > 0 ? this.zoomIn() : this.zoomOut(), this.value !== f && (u(this, "input"), u(this, "change"));
	}
	onSlider(e, f) {
		e.stopPropagation();
		let n = this.clamp(e.target.value);
		(f !== "input" || n !== this.value) && (this.value = n, u(this, f));
	}
	get field() {
		return this.renderRoot.querySelector(".input");
	}
	commitField() {
		let e = this.field;
		if (!e || this.disabled) return;
		let f = e.value.trim(), n = o(f, this.i18n.locale);
		if (f && !Number.isFinite(n)) {
			e.setCustomValidity(this.i18n.t("zoomInvalid")), e.invalid = !0;
			return;
		}
		this.clearError(e);
		let c = this.value;
		Number.isFinite(n) && (this.value = this.clamp(this.fromFactor(n / 100))), e.value = this.format(this.value), this.value !== c && (u(this, "input"), u(this, "change"));
	}
	clearError(e) {
		e.setCustomValidity(""), e.invalid = !1;
	}
	onFieldInput(e) {
		e.stopPropagation();
		let f = e.currentTarget;
		f.invalid && this.clearError(f);
	}
	onFieldKeydown(e) {
		if (e.isComposing) return;
		let f = e.currentTarget;
		e.key === "Enter" ? (e.preventDefault(), this.commitField()) : e.key === "Escape" && (f.value !== this.valueText || f.invalid) && (e.preventDefault(), e.stopPropagation(), f.value = this.valueText, this.clearError(f));
	}
	render() {
		let e = this.i18n, f = this.value >= this.hi, n = this.value <= this.lo, c = d`<bk-button part="zoom-in" variant="ghost" size=${this.size} icon="zoom-in" label=${this.zoomInLabel || e.t("zoomIn")}
      ?disabled=${this.disabled} disabled-reason=${f && !this.disabled ? e.t("zoomAtMax") : r} @click=${() => this.press(1)}></bk-button>`, i = d`<bk-button part="zoom-out" variant="ghost" size=${this.size} icon="zoom-out" label=${this.zoomOutLabel || e.t("zoomOut")}
      ?disabled=${this.disabled} disabled-reason=${n && !this.disabled ? e.t("zoomAtMin") : r} @click=${() => this.press(-1)}></bk-button>`, a = this.orientation === "vertical", t = d`<bk-input-slider class="slider" part="slider" aria-label=${e.t("zoomLevel")} size=${this.size}
      orientation=${a ? "vertical" : "horizontal"} .min=${this.lo} .max=${this.hi} .step=${this.step} .value=${this.value}
      .valueFormatter=${(e) => this.sliderText(e)} ?disabled=${this.disabled}
      @input=${(e) => this.onSlider(e, "input")} @change=${(e) => this.onSlider(e, "change")}></bk-input-slider>`, l = d`<slot name="end"></slot>`, u = this.variant === "compact", o = this.editable ? d`<bk-input-text class="input" part="value" size=${this.size} inputmode="decimal" enterkeyhint="done" autocomplete="off"
          aria-label=${e.t("zoomLevel")} .value=${this.valueText} ?disabled=${this.disabled}
          @input=${this.onFieldInput} @change=${(e) => {
			e.stopPropagation(), this.commitField();
		}}
          @keydown=${this.onFieldKeydown}></bk-input-text>${u ? d`<span class="sr-only" role="status">${this.valueText}</span>` : r}` : r;
		if (u) return d`<div class="base" part="base">${i}${o === r ? d`<span class="value" part="value" role="status">${this.valueText}</span>` : o}${c}${l}</div>`;
		let s = o === r ? d`<span class="value" part="value" aria-hidden="true">${this.valueText}</span>` : o;
		return d`<div class="base" part="base">${a ? d`${c}${t}${i}${s}` : d`${i}${t}${c}${s}`}${l}</div>`;
	}
};
e("bk-zoom", p);
export { p as BkZoom };
