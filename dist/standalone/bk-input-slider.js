import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DfJsbqp7.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-BPU5gf4L.js";
import "./chunks/add-Bki_Hz9C.js";
import "./chunks/remove-DYF_4AwL.js";
import { a as e, n } from "./chunks/lit-CE6ENMV5.js";
import { t } from "./chunks/style-map-BYZZXTL2.js";
import { t as g } from "./chunks/i18n-CkStqZHT.js";
import { t as h } from "./chunks/define-Bsyxro1s.js";
import { t as m } from "./chunks/events-CslF_ewR.js";
import { n as v, t as x } from "./chunks/field-DvN_kc6t.js";
import { a, r, t as S } from "./chunks/form-control-Cv5oJjUT.js";
import { a as y, c, d, f, i, l, n as _, o, p, r as b, s, u } from "./chunks/slider-gjDdT8px.js";
import { t as C } from "./chunks/slots-Czs52KPS.js";
import { a as w, c as T, l as E, t as D } from "./chunks/styles-BzahBZEO.js";
import "./bk-input-number.js";
// dist/components/bk-input-slider.js
var O = class extends S {
	static properties = {
		...S.properties,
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
		marks: { converter: i },
		origin: { type: Number },
		dragging: { state: !0 }
	};
	defaultValue;
	i18n = new g(this);
	slots = new C(this);
	constructor() {
		super(), this.value = NaN, this.min = 0, this.max = 100, this.step = 1, this.label = "", this.hint = "", this.size = "md", this.showValue = !1, this.editable = !1, this.inputPosition = "end", this.orientation = "horizontal", this.dragging = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue === void 0 && this.hasAttribute("value") && (this.defaultValue = Number(this.getAttribute("value")));
	}
	static styles = [
		D,
		T,
		E,
		w,
		c
	];
	get lo() {
		return Math.min(this.min, this.max);
	}
	get hi() {
		return Math.max(this.min, this.max);
	}
	sanitize(e) {
		return typeof e == "string" && e.trim() !== "" && (e = Number(e)), Number.isFinite(e) || (e = this.lo + (this.hi - this.lo) / 2), r(e, this.min, this.max, this.step);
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
		let e = new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? a(this.step));
		return (n) => e.format(n);
	}
	widestText() {
		let e = this.formatter();
		return e(p(this.lo, this.hi, this.step, e)[0]);
	}
	setFromUser(e) {
		let n = this.sanitize(e);
		return n !== this.value && (this.value = n, m(this, "input"), !0);
	}
	onKeydown(e) {
		if (this.isDisabled || this.dragging) return;
		let n = b(e.key, this.value, {
			min: this.lo,
			max: this.hi,
			lo: this.lo,
			hi: this.hi,
			step: this.step,
			rtl: this.orientation !== "vertical" && this.matches(":dir(rtl)")
		});
		n !== void 0 && (e.preventDefault(), this.setFromUser(n) && m(this, "change"));
	}
	onPointerdown(e) {
		if (e.button !== 0 || this.isDisabled || this.dragging) return;
		let n = e.currentTarget;
		e.preventDefault();
		let t = this.orientation === "vertical", g = d(n, this.lo, this.hi, this.matches(":dir(rtl)"), t), h = this.value, v = (e, n) => this.setFromUser(g(e, n));
		o(e, n, t, {
			start: (e, n) => {
				this.control?.focus({ preventScroll: !0 }), this.dragging = !0, v(e, n);
			},
			move: v,
			end: (e) => {
				this.dragging = !1, e ? this.value !== h && (this.value = h, m(this, "input")) : this.value !== h && m(this, "change");
			}
		});
	}
	onFieldInput(e) {
		this.isDisabled || this.setFromUser(e);
	}
	onFieldChange() {
		this.isDisabled || m(this, "change");
	}
	updated(e) {
		super.updated(e), (e.has("label") || e.has("externalLabel") || e.has("hint") || e.has("validationText")) && this.renderRoot.querySelector(".input")?.requestUpdate();
	}
	fillStyle(e, n) {
		if (this.origin === void 0 || !(n > 0)) return {
			"--_bk-slider-from": "0",
			"--_bk-slider-from-at": "0px",
			"--_bk-slider-to": String(e)
		};
		let t = Math.min(1, Math.max(0, (this.origin - this.lo) / n));
		return {
			"--_bk-slider-from": String(Math.min(t, e)),
			"--_bk-slider-to": String(Math.max(t, e))
		};
	}
	render() {
		let g = this.hi - this.lo, h = g > 0 ? (this.value - this.lo) / g : 0, m = this.valueText, a = this.isDisabled, r = this.editable ? _({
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
			description: [this.fieldHintText(this.hint), this.validationText].filter(Boolean).join(" "),
			onInput: (e) => this.onFieldInput(e),
			onChange: () => this.onFieldChange()
		}) : n, S = this.inputPosition === "start", c = s(this.marks, this.lo, this.hi, this.step, this.formatter());
		return v({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.validationText,
			labelFor: "thumb",
			control: e`<div class="row ${c.length ? "marked" : ""}" part="control" style=${t(this.fillStyle(h, g))}>
        ${S ? r : n}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown}>
          <div class="rail"><div class="fill" part="fill"></div>${u(c, this.lo, this.hi)}</div>
          ${l({
				id: "thumb",
				part: "thumb",
				pos: h,
				value: this.value,
				min: this.lo,
				max: this.hi,
				text: m,
				disabled: a,
				dragging: this.dragging,
				labelledby: this.label ? "label" : void 0,
				label: this.forwardedName,
				describedby: x(this.fieldHint(this.hint), this.validationText),
				vertical: this.orientation === "vertical",
				bubble: !this.showValue && !this.editable,
				onKeydown: (e) => this.onKeydown(e)
			})}
          ${y(c, this.lo, this.hi, [this.lo, this.value])}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${S ? n : r}
        ${this.showValue && !this.editable ? f(m, this.widestText(), a) : n}
      </div>`
		});
	}
};
h("bk-input-slider", O);
export { O as BkInputSlider };
