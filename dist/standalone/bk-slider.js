import { f as e, l as t, o as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/i18n-1ETkcsDi.js";
import { t as a } from "./chunks/events-DQ4e9cPN.js";
import { n as o, t as s } from "./chunks/field-i54hod5N.js";
import { t as c } from "./chunks/form-control-Bk23G3Fw.js";
import { n as l, r as u } from "./chunks/bk-number-field-BQDm7RGe.js";
import { a as d, i as f, n as p, o as m, r as h, t as g } from "./chunks/slider-DCAmCyJU.js";
import { t as _ } from "./chunks/slots-CS9tU4ID.js";
import { i as v, o as y, t as b } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-slider.js
var x = class extends c {
	static properties = {
		...c.properties,
		value: { type: Number },
		min: { type: Number },
		max: { type: Number },
		step: { type: Number },
		label: {},
		hint: {},
		size: { reflect: !0 },
		showValue: {
			type: Boolean,
			attribute: "show-value",
			reflect: !0
		},
		editable: {
			type: Boolean,
			reflect: !0
		},
		inputPosition: {
			attribute: "input-position",
			reflect: !0
		},
		formatOptions: { attribute: !1 },
		dragging: { state: !0 }
	};
	defaultValue;
	i18n = new i(this);
	slots = new _(this);
	constructor() {
		super(), this.value = NaN, this.min = 0, this.max = 100, this.step = 1, this.label = "", this.hint = "", this.size = "md", this.showValue = !1, this.editable = !1, this.inputPosition = "end", this.dragging = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue === void 0 && this.hasAttribute("value") && (this.defaultValue = Number(this.getAttribute("value")));
	}
	static styles = [
		b,
		y,
		v,
		f,
		e`
    /* One thumb: hover and press anywhere on the track light it up. */
    @media (hover: hover) {
      :host(:not([disabled])) .track:hover .knob { --_ring: var(--bk-slider-thumb-hover, var(--bk-hover)); }
    }
    :host(:not([disabled])) .track:active .knob { --_ring: var(--bk-slider-thumb-pressed, var(--bk-pressed)); }
  `
	];
	get lo() {
		return Math.min(this.min, this.max);
	}
	get hi() {
		return Math.max(this.min, this.max);
	}
	sanitize(e) {
		return Number.isFinite(e) || (e = this.lo + (this.hi - this.lo) / 2), l(e, this.min, this.max, this.step);
	}
	willUpdate(e) {
		if (super.willUpdate(e), e.has("value") || e.has("min") || e.has("max") || e.has("step")) {
			let e = this.sanitize(this.value);
			Object.is(e, this.value) || (this.value = e);
		}
	}
	get control() {
		return this.renderRoot?.querySelector(".thumb") ?? null;
	}
	computeValidity() {
		return {
			flags: {},
			message: ""
		};
	}
	formValue() {
		return String(this.value);
	}
	resetValue() {
		this.value = this.defaultValue ?? NaN;
	}
	restoreValue(e) {
		this.value = Number(e);
	}
	get valueAsNumber() {
		return this.value;
	}
	set valueAsNumber(e) {
		this.value = e;
	}
	stepUp(e = 1) {
		this.value = this.sanitize(this.value + e * (this.step || 1));
	}
	stepDown(e = 1) {
		this.value = this.sanitize(this.value - e * (this.step || 1));
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.control?.blur();
	}
	get valueText() {
		return new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? u(this.step)).format(this.value);
	}
	setFromUser(e) {
		let t = this.sanitize(e);
		return t !== this.value && (this.value = t, a(this, "input"), !0);
	}
	onKeydown(e) {
		if (this.isDisabled || this.dragging) return;
		let t = h(e.key, this.value, {
			min: this.lo,
			max: this.hi,
			lo: this.lo,
			hi: this.hi,
			step: this.step,
			rtl: this.matches(":dir(rtl)")
		});
		t !== void 0 && (e.preventDefault(), this.setFromUser(t) && a(this, "change"));
	}
	onPointerdown(e) {
		if (e.button !== 0 || this.isDisabled || this.dragging) return;
		let t = e.currentTarget;
		e.preventDefault(), this.control?.focus({ preventScroll: !0 });
		let n = m(t, this.lo, this.hi, this.matches(":dir(rtl)")), r = this.value;
		this.dragging = !0, this.setFromUser(n(e.clientX)), g(e, t, (e) => this.setFromUser(n(e)), (e) => {
			this.dragging = !1, e ? this.value !== r && (this.value = r, a(this, "input")) : this.value !== r && a(this, "change");
		});
	}
	onFieldInput(e) {
		this.isDisabled || this.setFromUser(e);
	}
	onFieldChange() {
		this.isDisabled || a(this, "change");
	}
	updated(e) {
		super.updated(e), (e.has("label") || e.has("externalLabel") || e.has("hint") || e.has("validationText")) && this.renderRoot.querySelector(".input")?.requestUpdate();
	}
	render() {
		let e = this.hi - this.lo, r = e > 0 ? (this.value - this.lo) / e : 0, i = this.valueText, a = this.isDisabled, c = this.editable ? p({
			part: "input",
			value: this.value,
			min: this.lo,
			max: this.hi,
			step: this.step,
			size: this.size,
			disabled: a,
			label: this.label || this.forwardedName,
			formatOptions: this.formatOptions,
			form: this.form,
			description: [this.hint, this.validationText].filter(Boolean).join(" "),
			onInput: (e) => this.onFieldInput(e),
			onChange: () => this.onFieldChange()
		}) : n, l = this.inputPosition === "start";
		return o({
			label: this.label,
			hint: this.hint,
			error: this.validationText,
			labelFor: "thumb",
			control: t`<div class="row" part="control" style="--_from: 0; --_to: ${r}">
        ${l ? c : n}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown}>
          <div class="rail"><div class="fill" part="fill"></div></div>
          ${d({
				id: "thumb",
				part: "thumb",
				pos: r,
				value: this.value,
				min: this.lo,
				max: this.hi,
				text: i,
				disabled: a,
				dragging: this.dragging,
				labelledby: this.label ? "label" : void 0,
				label: this.forwardedName,
				describedby: s(this.hint, this.validationText),
				onKeydown: (e) => this.onKeydown(e)
			})}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${l ? n : c}
        ${this.showValue && !this.editable ? t`<span class="value" part="value" aria-hidden="true" aria-disabled=${a ? "true" : n}>${i}</span>` : n}
      </div>`
		});
	}
};
r("bk-slider", x);
export { x as BkSlider };
