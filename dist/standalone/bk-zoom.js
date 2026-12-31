import "./chunks/tokens-B-dk20vn.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/same-data-Cn9XjJGn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/slider-gjDdT8px.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-CxZr2V37.js";
import "./chunks/add-Bki_Hz9C.js";
import "./chunks/remove-DYF_4AwL.js";
import "./bk-input-number.js";
import "./chunks/counter-DSXV31aH.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/dictation-CEq-RQbu.js";
import "./chunks/late-Czs2vxvw.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import { a as e, n as t, t as l, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as a } from "./chunks/define-DGRS8iyw.js";
import { c, t as s } from "./chunks/i18n-B_REup1t.js";
import { t as o } from "./chunks/events-CslF_ewR.js";
import { n, r } from "./chunks/form-control-6Z_JN_KC.js";
import { C as d, t as f } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./bk-input-slider.js";
import "./chunks/bk-input-text-uAXsV6_p.js";
import "./chunks/zoom-in-DPmFJKxj.js";
import "./chunks/zoom-out-C80mafKo.js";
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
var p = class extends i {
	static shadowRootOptions = {
		...l.shadowRootOptions,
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
	i18n = new s(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.value = 1, this.min = .25, this.max = 4, this.step = .05, this.increment = .25, this.orientation = "horizontal", this.variant = "default", this.size = "md", this.disabled = !1, this.editable = !1, this.internals.role = "group";
	}
	static styles = [
		f,
		d,
		u`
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
		return this.format(e === r(this.value, this.lo, this.hi, this.step) ? this.value : e);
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
		let t = this.increment > 0 ? this.increment : .25, l = this.value / t;
		return (e > 0 ? Math.floor(l + 1e-6) + 1 : Math.ceil(l - 1e-6) - 1) * t;
	}
	press(e) {
		if (this.disabled) return;
		let t = this.value;
		e > 0 ? this.zoomIn() : this.zoomOut(), this.value !== t && (o(this, "input"), o(this, "change"));
	}
	onSlider(e, t) {
		e.stopPropagation();
		let l = this.clamp(e.target.value);
		(t !== "input" || l !== this.value) && (this.value = l, o(this, t));
	}
	get field() {
		return this.renderRoot.querySelector(".input");
	}
	commitField() {
		let e = this.field;
		if (!e || this.disabled) return;
		let t = e.value.trim(), l = n(t, this.i18n.locale);
		if (t && !Number.isFinite(l)) {
			e.setCustomValidity(this.i18n.t("zoomInvalid")), e.invalid = !0;
			return;
		}
		this.clearError(e);
		let u = this.value;
		Number.isFinite(l) && (this.value = this.clamp(this.fromFactor(l / 100))), e.value = this.format(this.value), this.value !== u && (o(this, "input"), o(this, "change"));
	}
	clearError(e) {
		e.setCustomValidity(""), e.invalid = !1;
	}
	onFieldInput(e) {
		e.stopPropagation();
		let t = e.currentTarget;
		t.invalid && this.clearError(t);
	}
	onFieldKeydown(e) {
		if (e.isComposing) return;
		let t = e.currentTarget;
		e.key === "Enter" ? (e.preventDefault(), this.commitField()) : e.key === "Escape" && (t.value !== this.valueText || t.invalid) && (e.preventDefault(), e.stopPropagation(), t.value = this.valueText, this.clearError(t));
	}
	render() {
		let l = this.i18n, u = this.value >= this.hi, i = this.value <= this.lo, a = e`<bk-button part="zoom-in" variant="ghost" size=${this.size} icon="zoom-in" label=${this.zoomInLabel || l.t("zoomIn")}
      ?disabled=${this.disabled} disabled-reason=${u && !this.disabled ? l.t("zoomAtMax") : t} @click=${() => this.press(1)}></bk-button>`, c = e`<bk-button part="zoom-out" variant="ghost" size=${this.size} icon="zoom-out" label=${this.zoomOutLabel || l.t("zoomOut")}
      ?disabled=${this.disabled} disabled-reason=${i && !this.disabled ? l.t("zoomAtMin") : t} @click=${() => this.press(-1)}></bk-button>`, s = this.orientation === "vertical", o = e`<bk-input-slider class="slider" part="slider" aria-label=${l.t("zoomLevel")} size=${this.size}
      orientation=${s ? "vertical" : "horizontal"} .min=${this.lo} .max=${this.hi} .step=${this.step} .value=${this.value}
      .valueFormatter=${(e) => this.sliderText(e)} ?disabled=${this.disabled}
      @input=${(e) => this.onSlider(e, "input")} @change=${(e) => this.onSlider(e, "change")}></bk-input-slider>`, n = e`<slot name="end"></slot>`, r = this.variant === "compact", d = this.editable ? e`<bk-input-text class="input" part="value" size=${this.size} inputmode="decimal" enterkeyhint="done" autocomplete="off"
          aria-label=${l.t("zoomLevel")} .value=${this.valueText} ?disabled=${this.disabled}
          @input=${this.onFieldInput} @change=${(e) => {
			e.stopPropagation(), this.commitField();
		}}
          @keydown=${this.onFieldKeydown}></bk-input-text>${r ? e`<span class="sr-only" role="status">${this.valueText}</span>` : t}` : t;
		if (r) return e`<div class="base" part="base">${c}${d === t ? e`<span class="value" part="value" role="status">${this.valueText}</span>` : d}${a}${n}</div>`;
		let f = d === t ? e`<span class="value" part="value" aria-hidden="true">${this.valueText}</span>` : d;
		return e`<div class="base" part="base">${s ? e`${a}${o}${c}${f}` : e`${c}${o}${a}${f}`}${n}</div>`;
	}
};
a("bk-zoom", p);
export { p as BkZoom };
