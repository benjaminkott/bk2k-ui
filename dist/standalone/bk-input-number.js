import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/close-Bk0WdZF6.js";
import { a as e, n as t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as d } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as l } from "./chunks/live-ISisUpQe.js";
import { t as m } from "./chunks/same-data-Cn9XjJGn.js";
import { t as o } from "./chunks/define-DGRS8iyw.js";
import { t as s } from "./chunks/events-CslF_ewR.js";
import { a, i, n, r } from "./chunks/form-control-6Z_JN_KC.js";
import { t as f } from "./chunks/text-field-CxZr2V37.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import { i as p } from "./chunks/submit-BFiXnMTZ.js";
import "./chunks/add-Bki_Hz9C.js";
import "./chunks/remove-DYF_4AwL.js";
import { c } from "./chunks/i18n-B_REup1t.js";
// dist/i18n/parts/en/components/bk-input-number.js
c("en", "components/bk-input-number", {
	decrease: "Decrease",
	increase: "Increase",
	invalidValue: "Enter a valid value.",
	remove: "Remove",
	valueRequired: "Enter a value."
});
// dist/components/bk-input-number.js
var h = class o extends f {
	static properties = {
		...f.properties,
		value: {},
		min: { type: Number },
		max: { type: Number },
		step: {},
		placeholder: {},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		scrub: {
			type: Boolean,
			reflect: !0
		},
		steppers: {
			reflect: !0,
			useDefault: !0
		},
		enterKeyHint: { attribute: "enterkeyhint" },
		formatOptions: {
			attribute: !1,
			hasChanged: m
		},
		decreaseLabel: { attribute: "decrease-label" },
		increaseLabel: { attribute: "increase-label" },
		text: { state: !0 }
	};
	defaultValue = "";
	editing = !1;
	committed = "";
	lastInput = "";
	constructor() {
		super(), this.value = "", this.step = "1", this.readonly = !1, this.scrub = !1, this.steppers = "auto", this.enterKeyHint = "", this.text = "", this.addEventListener("pointerdown", this.onScrubStart);
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "";
	}
	static styles = [f.styles, u`
    :host { --_bk-input-number-h: var(--bk-field-height-md, var(--bk-control-md)); --_bk-text-field-font-size: var(--bk-input-number-font-size); }
    :host([size="sm"]) { --_bk-input-number-h: var(--bk-field-height-sm, var(--bk-control-sm)); }
    :host([size="lg"]) { --_bk-input-number-h: var(--bk-field-height-lg, var(--bk-control-lg)); }
    .box, :host([size]) .box { padding-inline: var(--bk-input-number-padding, var(--_bk-control-box-inset)); gap: var(--bk-space-1); }
    :host([steppers="none"]) .box, :host([steppers="none"][size]) .box { padding-inline: var(--bk-input-number-padding, var(--bk-field-padding-md, var(--bk-space-3))); }
    :host([steppers="none"][size="sm"]) .box { padding-inline: var(--bk-input-number-padding, var(--bk-field-padding-sm, var(--bk-space-2))); }
    :host([steppers="none"][size="lg"]) .box { padding-inline: var(--bk-input-number-padding, var(--bk-field-padding-lg, var(--bk-space-4))); }
    input { font-variant-numeric: tabular-nums; text-align: var(--bk-input-number-align, center); }
    /* A unit sits next to the number: the number moves to the side of its suffix (or prefix). */
    .box.affix-start input { text-align: var(--bk-input-number-align, start); }
    .box.affix-end input { text-align: var(--bk-input-number-align, end); }
    .step {
      --_bk-interactive-hover: var(--bk-input-number-button-hover, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-input-number-button-pressed, var(--bk-pressed));
      --_bk-text-field-size: var(--bk-input-number-button-size, calc(var(--_bk-input-number-h) - 2 * var(--bk-input-number-padding, var(--_bk-control-box-inset)) - 2 * var(--_bk-control-box-bw)));
      flex: none; display: grid; place-items: center; width: var(--_bk-text-field-size); height: var(--_bk-text-field-size); padding: 0; margin: 0; border: 0;
      border-radius: var(--bk-input-number-button-radius, max(0px, calc(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--_bk-control-box-bw) - var(--bk-input-number-padding, var(--_bk-control-box-inset))))); background: transparent;
      color: var(--bk-input-number-button-fg, var(--bk-text-muted)); font: inherit;
    }
    .step bk-icon { --bk-icon-size: var(--_bk-control-icon); }
    .step { position: relative; }
    .step::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    :host([disabled]) .step, :host([readonly]) .step { pointer-events: none; }
    :host([scrub]:not([disabled]):not([readonly])) .label { cursor: ew-resize; touch-action: none; user-select: none; }
    ::slotted([slot="start"]), ::slotted([slot="end"]) { --bk-icon-size: var(--_bk-control-icon); }
    @media (forced-colors: active) { .step { color: ButtonText; } .step:disabled { color: GrayText; } }
  `];
	get control() {
		return this.renderRoot?.querySelector("input") ?? null;
	}
	get native() {
		return this.control;
	}
	get stepSize() {
		let e = Number(this.step);
		return this.step === "any" || !(e > 0) ? 0 : e;
	}
	get lo() {
		return this.min ?? -1e400;
	}
	get hi() {
		return this.max ?? 1e400;
	}
	get valueAsNumber() {
		return this.value === "" ? NaN : Number(this.value);
	}
	set valueAsNumber(e) {
		this.value = Number.isFinite(e) ? String(e) : "";
	}
	get valueText() {
		let e = this.valueAsNumber;
		if (Number.isNaN(e)) return "";
		let t = (e) => this.formatOptions?.style === "percent" ? Number((e * 100).toPrecision(12)) : e, u = Math.max(i(t(this.stepSize)), i(Math.abs(t(e)))), d = this.stepSize > 0 ? {
			minimumFractionDigits: i(t(this.stepSize)),
			maximumFractionDigits: u
		} : a(0, 10), l = this.formatOptions?.style === "currency" || this.formatOptions?.style === "unit" || !!this.prefixText || !!this.suffixText;
		return new Intl.NumberFormat(this.i18n.locale, {
			useGrouping: l ? "auto" : "min2",
			...d,
			...this.formatOptions
		}).format(e);
	}
	willUpdate(e) {
		super.willUpdate(e), !this.editing && (e.has("value") || e.has("step") || e.has("formatOptions")) && (this.text = this.valueText), !this.editing && e.has("value") && (this.committed = this.value);
	}
	formValue() {
		return this.value === "" ? null : this.value;
	}
	resetValue() {
		this.editing = !1, this.value = this.defaultValue, this.text = this.valueText;
	}
	restoreValue(e) {
		this.value = e;
	}
	computeValidity() {
		let e = this.i18n.t.bind(this.i18n);
		return this.editing && this.text.trim() && Number.isNaN(this.parse(this.text)) ? {
			flags: { badInput: !0 },
			message: e("invalidValue")
		} : this.required && this.value === "" ? {
			flags: { valueMissing: !0 },
			message: e("valueRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	focus(e) {
		this.native?.focus(e);
	}
	blur() {
		this.native?.blur();
	}
	select() {
		this.native?.select();
	}
	stepUp(e = 1) {
		this.stepBy(e);
	}
	stepDown(e = 1) {
		this.stepBy(-e);
	}
	parse(e) {
		let t = n(e, this.i18n.locale);
		return this.formatOptions?.style === "percent" ? Number((t / 100).toPrecision(12)) : t;
	}
	sanitize(e) {
		return r(e, this.lo, this.hi, this.stepSize);
	}
	stepBy(e) {
		this.editing = !1;
		let t = this.stepSize || 1, u = Number.isNaN(this.valueAsNumber) ? 0 : this.valueAsNumber, d = Number.isFinite(this.lo) ? this.lo : 0, l = (u - d) / t, m = (e > 0 ? Math.floor(l + 1e-9) : Math.ceil(l - 1e-9)) + e;
		this.value = String(this.sanitize(d + m * t));
	}
	userSet(e) {
		if (this.isDisabled || this.readonly) return;
		let t = this.value;
		this.commitText(!1), e(), this.text = this.valueText, this.value !== t && s(this, "input"), this.value !== this.committed && (this.committed = this.value, s(this, "change"));
	}
	static scrubDistance = 4;
	onScrubStart = (e) => {
		let t = e.composedPath()[0];
		if (!this.scrub || e.button !== 0 || !t?.matches?.("label.label") || !this.changeable) return;
		let u = 0, d = 0, l = !1, m = this.committed;
		try {
			t.setPointerCapture(e.pointerId);
		} catch {}
		let a = (e) => {
			if (u += Math.abs(e.movementX), !l && u < o.scrubDistance) return;
			l || (l = !0, this.commitText(!1), t.requestPointerLock?.()?.catch?.(() => {})), d += e.movementX;
			let m = Math.trunc(d / o.scrubDistance);
			if (!m) return;
			d -= m * o.scrubDistance;
			let a = this.value;
			this.stepBy(m), this.text = this.valueText, this.value !== a && s(this, "input");
		}, i = () => {
			t.removeEventListener("pointermove", a), t.removeEventListener("pointerup", i), t.removeEventListener("pointercancel", i), document.pointerLockElement === t && document.exitPointerLock(), l && (t.addEventListener("click", (e) => e.preventDefault(), {
				once: !0,
				capture: !0
			}), this.committed = this.value, this.value !== m && s(this, "change"));
		};
		t.addEventListener("pointermove", a), t.addEventListener("pointerup", i), t.addEventListener("pointercancel", i);
	};
	commitText(e) {
		if (!this.editing) return;
		this.editing = !1;
		let t = this.text.trim(), u = this.parse(t), d = this.value;
		t ? Number.isNaN(u) || (this.value = String(this.sanitize(u))) : this.value = "", this.text = this.valueText, e && (this.value !== d && s(this, "input"), this.value !== this.committed && (this.committed = this.value, s(this, "change")));
	}
	onInput(e) {
		e.stopPropagation(), this.editing = !0, this.text = e.target.value;
		let t = this.value, u = this.parse(this.text);
		this.text.trim() ? Number.isNaN(u) || (this.value = String(Math.min(this.hi, Math.max(this.lo, u)))) : this.value = "", this.lastInput = this.value, this.value !== t && s(this, "input");
	}
	onBlur() {
		if (this.editing) {
			if (this.value === this.lastInput) return this.commitText(!0);
			this.editing = !1, this.text = this.valueText, this.committed = this.value;
		}
	}
	onChange(e) {
		e.stopPropagation(), this.commitText(!0);
	}
	onKeydown(e) {
		if (!(e.isComposing || e.altKey || e.ctrlKey || e.metaKey)) {
			switch (e.key) {
				case "ArrowUp":
					this.userSet(() => this.stepBy(1));
					break;
				case "ArrowDown":
					this.userSet(() => this.stepBy(-1));
					break;
				case "PageUp":
					this.userSet(() => this.stepBy(10));
					break;
				case "PageDown":
					this.userSet(() => this.stepBy(-10));
					break;
				case "Home":
					if (this.min === void 0) return;
					this.userSet(() => this.value = String(this.sanitize(this.lo)));
					break;
				case "End":
					if (this.max === void 0) return;
					this.userSet(() => this.value = String(this.sanitize(this.hi)));
					break;
				case "Enter":
					this.commitText(!0), p(e, this.internals.form);
					return;
				default: return;
			}
			e.preventDefault();
		}
	}
	get filled() {
		return this.value !== "" || !!this.text.trim();
	}
	get changeable() {
		return super.changeable && !this.readonly;
	}
	emptyValue() {
		this.editing = !1, this.value = "", this.text = "", this.committed = "";
	}
	render() {
		let u = this.descriptionIds(), m = this.label ? void 0 : this.forwardedName, o = this.valueAsNumber, s = !Number.isNaN(o), a = this.isDisabled, i = a || this.readonly, n = s && this.min !== void 0 && o <= this.min, r = s && this.max !== void 0 && o >= this.max, f = this.stepSize > 0 && Number.isInteger(this.stepSize) && (this.min ?? -1) >= 0, p = this.steppers !== "none", c = this.suffixText ? "affix-end" : this.prefixText ? "affix-start" : "";
		return this.renderField(e`<div class="${this.boxClass} ${c}" part="box">
        ${p ? e`<button class="step interactive" part="decrement" type="button" tabindex="-1"
          aria-label=${this.decreaseLabel || this.i18n.t("decrease")} ?disabled=${i || n}
          @pointerdown=${this.keepFocus} @click=${() => this.userSet(() => this.stepBy(-1))}><bk-icon name="remove"></bk-icon></button>` : t}
        ${this.renderStart()}
        ${this.renderPrefix()}
        <input part="input" id="control" type="text" role="spinbutton" autocomplete="off" spellcheck="false"
          inputmode=${f ? "numeric" : "decimal"} enterkeyhint=${d(this.enterKeyHint || void 0)} .value=${l(this.text)} placeholder=${d(this.placeholder)}
          ?disabled=${a} ?readonly=${this.readonly} ?required=${this.required}
          aria-valuenow=${d(s ? o : void 0)} aria-valuetext=${d(s ? this.valueText : void 0)}
          aria-valuemin=${d(this.min)} aria-valuemax=${d(this.max)}
          aria-invalid=${this.showInvalid ? "true" : "false"} aria-describedby=${d(u)} aria-label=${d(m)}
          aria-description=${d(this.getAttribute("aria-description") || void 0)}
          @input=${this.onInput} @change=${this.onChange} @blur=${this.onBlur} @keydown=${this.onKeydown} />
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${this.renderEnd()}
        ${p ? e`<button class="step interactive" part="increment" type="button" tabindex="-1"
          aria-label=${this.increaseLabel || this.i18n.t("increase")} ?disabled=${i || r}
          @pointerdown=${this.keepFocus} @click=${() => this.userSet(() => this.stepBy(1))}><bk-icon name="add"></bk-icon></button>` : t}
      </div>`);
	}
};
o("bk-input-number", h);
export { h as BkInputNumber };
