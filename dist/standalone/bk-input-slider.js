import { a as e, n as t } from "./chunks/lit-CWIsG8Ds.js";
import { t as n } from "./chunks/i18n-CHlNIJFG.js";
import { t as r } from "./chunks/define-Ds9vvTxJ.js";
import { t as i } from "./chunks/events-DQ4e9cPN.js";
import { n as a, t as o } from "./chunks/field-dAlgJprB.js";
import { t as s } from "./chunks/form-control-Dd_oJi2q.js";
import { n as c, r as l } from "./chunks/bk-input-number-CsI5fVxr.js";
import { a as u, c as d, d as f, f as p, i as m, l as h, n as g, o as _, r as v, s as y, t as b, u as x } from "./chunks/slider-DhzB4MyM.js";
import { t as S } from "./chunks/slots-CS9tU4ID.js";
import { c as C, i as w, s as T, t as E } from "./chunks/styles-QDmRJ8kG.js";
// dist/components/bk-input-slider.js
var D = class extends s {
	static properties = {
		...s.properties,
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
		orientation: { reflect: !0 },
		formatOptions: { attribute: !1 },
		marks: { converter: m },
		origin: { type: Number },
		dragging: { state: !0 }
	};
	defaultValue;
	i18n = new n(this);
	slots = new S(this);
	constructor() {
		super(), this.value = NaN, this.min = 0, this.max = 100, this.step = 1, this.label = "", this.hint = "", this.size = "md", this.showValue = !1, this.editable = !1, this.inputPosition = "end", this.orientation = "horizontal", this.dragging = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue === void 0 && this.hasAttribute("value") && (this.defaultValue = Number(this.getAttribute("value")));
	}
	static styles = [
		E,
		T,
		C,
		w,
		y
	];
	get lo() {
		return Math.min(this.min, this.max);
	}
	get hi() {
		return Math.max(this.min, this.max);
	}
	sanitize(e) {
		return typeof e == "string" && e.trim() !== "" && (e = Number(e)), Number.isFinite(e) || (e = this.lo + (this.hi - this.lo) / 2), c(e, this.min, this.max, this.step);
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
		return new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? l(this.step)).format(this.value);
	}
	widestText() {
		let e = new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? l(this.step));
		return e.format(p(this.lo, this.hi, this.step, (t) => e.format(t))[0]);
	}
	setFromUser(e) {
		let t = this.sanitize(e);
		return t !== this.value && (this.value = t, i(this, "input"), !0);
	}
	onKeydown(e) {
		if (this.isDisabled || this.dragging) return;
		let t = v(e.key, this.value, {
			min: this.lo,
			max: this.hi,
			lo: this.lo,
			hi: this.hi,
			step: this.step,
			rtl: this.orientation !== "vertical" && this.matches(":dir(rtl)")
		});
		t !== void 0 && (e.preventDefault(), this.setFromUser(t) && i(this, "change"));
	}
	onPointerdown(e) {
		if (e.button !== 0 || this.isDisabled || this.dragging) return;
		let t = e.currentTarget;
		e.preventDefault(), this.control?.focus({ preventScroll: !0 });
		let n = x(t, this.lo, this.hi, this.matches(":dir(rtl)"), this.orientation === "vertical"), r = this.value;
		this.dragging = !0, this.setFromUser(n(e.clientX, e.clientY)), b(e, t, (e, t) => this.setFromUser(n(e, t)), (e) => {
			this.dragging = !1, e ? this.value !== r && (this.value = r, i(this, "input")) : this.value !== r && i(this, "change");
		});
	}
	onFieldInput(e) {
		this.isDisabled || this.setFromUser(e);
	}
	onFieldChange() {
		this.isDisabled || i(this, "change");
	}
	updated(e) {
		super.updated(e), (e.has("label") || e.has("externalLabel") || e.has("hint") || e.has("validationText")) && this.renderRoot.querySelector(".input")?.requestUpdate();
	}
	fillStyle(e, t) {
		if (this.origin === void 0 || !(t > 0)) return `--_bk-slider-from: 0; --_bk-slider-from-at: 0px; --_bk-slider-to: ${e}`;
		let n = Math.min(1, Math.max(0, (this.origin - this.lo) / t));
		return `--_bk-slider-from: ${Math.min(n, e)}; --_bk-slider-to: ${Math.max(n, e)}`;
	}
	render() {
		let n = this.hi - this.lo, r = n > 0 ? (this.value - this.lo) / n : 0, i = this.valueText, s = this.isDisabled, c = this.editable ? g({
			part: "input",
			value: this.value,
			min: this.lo,
			max: this.hi,
			step: this.step,
			size: this.size,
			disabled: s,
			label: this.label || this.forwardedName,
			formatOptions: this.formatOptions,
			form: this.form,
			description: [this.hint, this.validationText].filter(Boolean).join(" "),
			onInput: (e) => this.onFieldInput(e),
			onChange: () => this.onFieldChange()
		}) : t, p = this.inputPosition === "start", m = _(this.marks, this.lo, this.hi, this.step, (e) => new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? l(this.step)).format(e));
		return a({
			label: this.label,
			hint: this.hint,
			error: this.validationText,
			labelFor: "thumb",
			control: e`<div class="row ${m.length ? "marked" : ""}" part="control" style=${this.fillStyle(r, n)}>
        ${p ? c : t}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown}>
          <div class="rail"><div class="fill" part="fill"></div>${h(m, this.lo, this.hi)}</div>
          ${d({
				id: "thumb",
				part: "thumb",
				pos: r,
				value: this.value,
				min: this.lo,
				max: this.hi,
				text: i,
				disabled: s,
				dragging: this.dragging,
				labelledby: this.label ? "label" : void 0,
				label: this.forwardedName,
				describedby: o(this.hint, this.validationText),
				vertical: this.orientation === "vertical",
				bubble: !this.showValue && !this.editable,
				onKeydown: (e) => this.onKeydown(e)
			})}
          ${u(m, this.lo, this.hi, [this.lo, this.value])}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${p ? t : c}
        ${this.showValue && !this.editable ? f(i, this.widestText(), s) : t}
      </div>`
		});
	}
};
r("bk-input-slider", D);
export { D as BkInputSlider };
