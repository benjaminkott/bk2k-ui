import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/directive-helpers-BWELZlCh.js";
import "./chunks/live-CgLyfc6z.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-EHqYTWca.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/text-field-Df-XUd7s.js";
import "./chunks/add-CUFUzxGc.js";
import "./chunks/remove-3A4Fpn3J.js";
import { a as e, n as t } from "./chunks/lit-D8x-qXgH.js";
import { t as n } from "./chunks/style-map-BMvn17E7.js";
import { t as r } from "./chunks/i18n-BcvrIcOe.js";
import { t as i } from "./chunks/define-Bn9pvQ8I.js";
import { t as a } from "./chunks/events-CslF_ewR.js";
import { n as o, t as s } from "./chunks/field-DkBkSgJI.js";
import { a as c, r as l, t as u } from "./chunks/form-control-CG0GM9WT.js";
import { a as d, c as f, d as p, f as m, i as h, l as g, n as _, o as v, r as y, s as b, t as x, u as S } from "./chunks/slider-jp3d-Ld-.js";
import { t as C } from "./chunks/slots-CMcjrBqF.js";
import { c as w, i as T, s as E, t as D } from "./chunks/styles-DasXxGNe.js";
import "./bk-input-number.js";
// dist/components/bk-input-slider.js
var O = class extends u {
	static properties = {
		...u.properties,
		value: { type: Number },
		min: { type: Number },
		max: { type: Number },
		step: { type: Number },
		label: {},
		hint: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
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
			reflect: !0,
			useDefault: !0
		},
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		formatOptions: { attribute: !1 },
		valueFormatter: { attribute: !1 },
		marks: { converter: h },
		origin: { type: Number },
		dragging: { state: !0 }
	};
	defaultValue;
	i18n = new r(this);
	slots = new C(this);
	constructor() {
		super(), this.value = NaN, this.min = 0, this.max = 100, this.step = 1, this.label = "", this.hint = "", this.size = "md", this.showValue = !1, this.editable = !1, this.inputPosition = "end", this.orientation = "horizontal", this.dragging = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue === void 0 && this.hasAttribute("value") && (this.defaultValue = Number(this.getAttribute("value")));
	}
	static styles = [
		D,
		E,
		w,
		T,
		b
	];
	get lo() {
		return Math.min(this.min, this.max);
	}
	get hi() {
		return Math.max(this.min, this.max);
	}
	sanitize(e) {
		return typeof e == "string" && e.trim() !== "" && (e = Number(e)), Number.isFinite(e) || (e = this.lo + (this.hi - this.lo) / 2), l(e, this.min, this.max, this.step);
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
		return this.formatter()(this.value);
	}
	formatter() {
		if (this.valueFormatter) return this.valueFormatter;
		let e = new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? c(this.step));
		return (t) => e.format(t);
	}
	widestText() {
		let e = this.formatter();
		return e(m(this.lo, this.hi, this.step, e)[0]);
	}
	setFromUser(e) {
		let t = this.sanitize(e);
		return t !== this.value && (this.value = t, a(this, "input"), !0);
	}
	onKeydown(e) {
		if (this.isDisabled || this.dragging) return;
		let t = y(e.key, this.value, {
			min: this.lo,
			max: this.hi,
			lo: this.lo,
			hi: this.hi,
			step: this.step,
			rtl: this.orientation !== "vertical" && this.matches(":dir(rtl)")
		});
		t !== void 0 && (e.preventDefault(), this.setFromUser(t) && a(this, "change"));
	}
	onPointerdown(e) {
		if (e.button !== 0 || this.isDisabled || this.dragging) return;
		let t = e.currentTarget;
		e.preventDefault(), this.control?.focus({ preventScroll: !0 });
		let n = S(t, this.lo, this.hi, this.matches(":dir(rtl)"), this.orientation === "vertical"), r = this.value;
		this.dragging = !0, this.setFromUser(n(e.clientX, e.clientY)), x(e, t, (e, t) => this.setFromUser(n(e, t)), (e) => {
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
	fillStyle(e, t) {
		if (this.origin === void 0 || !(t > 0)) return {
			"--_bk-slider-from": "0",
			"--_bk-slider-from-at": "0px",
			"--_bk-slider-to": String(e)
		};
		let n = Math.min(1, Math.max(0, (this.origin - this.lo) / t));
		return {
			"--_bk-slider-from": String(Math.min(n, e)),
			"--_bk-slider-to": String(Math.max(n, e))
		};
	}
	render() {
		let r = this.hi - this.lo, i = r > 0 ? (this.value - this.lo) / r : 0, a = this.valueText, c = this.isDisabled, l = this.editable ? _({
			part: "input",
			value: this.value,
			min: this.lo,
			max: this.hi,
			step: this.step,
			size: this.size,
			disabled: c,
			label: this.label || this.forwardedName,
			formatOptions: this.formatOptions,
			form: this.form,
			description: [this.fieldHintText(this.hint), this.validationText].filter(Boolean).join(" "),
			onInput: (e) => this.onFieldInput(e),
			onChange: () => this.onFieldChange()
		}) : t, u = this.inputPosition === "start", m = v(this.marks, this.lo, this.hi, this.step, this.formatter());
		return o({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.validationText,
			labelFor: "thumb",
			control: e`<div class="row ${m.length ? "marked" : ""}" part="control" style=${n(this.fillStyle(i, r))}>
        ${u ? l : t}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown}>
          <div class="rail"><div class="fill" part="fill"></div>${g(m, this.lo, this.hi)}</div>
          ${f({
				id: "thumb",
				part: "thumb",
				pos: i,
				value: this.value,
				min: this.lo,
				max: this.hi,
				text: a,
				disabled: c,
				dragging: this.dragging,
				labelledby: this.label ? "label" : void 0,
				label: this.forwardedName,
				describedby: s(this.fieldHint(this.hint), this.validationText),
				vertical: this.orientation === "vertical",
				bubble: !this.showValue && !this.editable,
				onKeydown: (e) => this.onKeydown(e)
			})}
          ${d(m, this.lo, this.hi, [this.lo, this.value])}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${u ? t : l}
        ${this.showValue && !this.editable ? p(a, this.widestText(), c) : t}
      </div>`
		});
	}
};
i("bk-input-slider", O);
export { O as BkInputSlider };
