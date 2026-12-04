import { a as e, l as t } from "./lit-CWIsG8Ds.js";
import { t as n } from "./if-defined-C45FBiZz.js";
import { t as r } from "./live-BoZjdFf9.js";
import { t as i } from "./define-nYcWf8OA.js";
import { t as a } from "./events-DQ4e9cPN.js";
import { t as o } from "./text-field-C_1N75tB.js";
import "./bk-icon-BpgCfANT.js";
import "./add-CUFUzxGc.js";
import "./remove-3A4Fpn3J.js";
// dist/internal/number.js
function s(e) {
	if (!Number.isFinite(e) || e <= 0) return 0;
	let [t, n] = String(e).split("e"), r = (t.split(".")[1] ?? "").length - Number(n ?? 0);
	return Math.max(0, r);
}
function c(e, t, n, r) {
	let i = Math.min(t, n), a = Math.max(t, n), o = Math.min(a, Math.max(i, e));
	if (r > 0) {
		let e = Number.isFinite(i) ? i : 0;
		o = e + Math.round((o - e) / r) * r, o > a && (o -= r), o < i && (o += r), o = Number(o.toFixed(Math.max(s(r), s(Math.abs(e)))));
	}
	return Math.min(a, Math.max(i, o));
}
function l(e, t = 2) {
	if (!(e > 0)) return { maximumFractionDigits: t };
	let n = s(e);
	return {
		minimumFractionDigits: n,
		maximumFractionDigits: n
	};
}
function u(e, t) {
	let n = new Intl.NumberFormat(t).formatToParts(-12345.6), r = n.find((e) => e.type === "decimal")?.value ?? ".", i = n.find((e) => e.type === "group")?.value ?? ",", a = e.trim().replace(/[−‒–]/g, "-").replace(/[\s  ]/g, "");
	if (!a) return NaN;
	if (!a.includes(r) && i !== r) {
		let e = a.lastIndexOf(i);
		e >= 0 && !/^\d{3}(\D|$)/.test(a.slice(e + 1)) && a.indexOf(i) === e && (a = `${a.slice(0, e)}${r}${a.slice(e + 1)}`);
	}
	a = a.split(i).join("").replace(r, ".");
	let o = a.match(/-?\d*\.?\d+(?:e[-+]?\d+)?|-?\d+\.?/i);
	return o ? Number(o[0]) : NaN;
}
// dist/components/bk-input-number.js
var d = class i extends o {
	static properties = {
		...o.properties,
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
		enterKeyHint: { attribute: "enterkeyhint" },
		formatOptions: { attribute: !1 },
		decreaseLabel: { attribute: "decrease-label" },
		increaseLabel: { attribute: "increase-label" },
		text: { state: !0 }
	};
	defaultValue = "";
	editing = !1;
	committed = "";
	constructor() {
		super(), this.value = "", this.step = "1", this.readonly = !1, this.scrub = !1, this.enterKeyHint = "", this.text = "", this.addEventListener("pointerdown", this.onScrubStart);
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "";
	}
	static styles = [o.styles, t`
    :host { --_bk-input-number-h: var(--bk-field-height-md, var(--bk-control-md)); --_bk-text-field-font-size: var(--bk-input-number-font-size); }
    :host([size="sm"]) { --_bk-input-number-h: var(--bk-field-height-sm, var(--bk-control-sm)); }
    :host([size="lg"]) { --_bk-input-number-h: var(--bk-field-height-lg, var(--bk-control-lg)); }
    .box, :host([size]) .box { padding-inline: var(--bk-input-number-padding, var(--_bk-control-box-inset)); gap: var(--bk-space-1); }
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
		let t = (e) => this.formatOptions?.style === "percent" ? Number((e * 100).toPrecision(12)) : e, n = Math.max(s(t(this.stepSize)), s(Math.abs(t(e)))), r = this.stepSize > 0 ? {
			minimumFractionDigits: s(t(this.stepSize)),
			maximumFractionDigits: n
		} : l(0, 10), i = this.formatOptions?.style === "currency" || this.formatOptions?.style === "unit" || !!this.prefixText || !!this.suffixText;
		return new Intl.NumberFormat(this.i18n.locale, {
			useGrouping: i ? "auto" : !1,
			...r,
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
		let t = u(e, this.i18n.locale);
		return this.formatOptions?.style === "percent" ? Number((t / 100).toPrecision(12)) : t;
	}
	sanitize(e) {
		return c(e, this.lo, this.hi, this.stepSize);
	}
	stepBy(e) {
		this.editing = !1;
		let t = this.stepSize || 1, n = Number.isNaN(this.valueAsNumber) ? 0 : this.valueAsNumber, r = Number.isFinite(this.lo) ? this.lo : 0, i = (n - r) / t, a = (e > 0 ? Math.floor(i + 1e-9) : Math.ceil(i - 1e-9)) + e;
		this.value = String(this.sanitize(r + a * t));
	}
	userSet(e) {
		if (this.isDisabled || this.readonly) return;
		let t = this.value;
		this.commitText(!1), e(), this.text = this.valueText, this.value !== t && a(this, "input"), this.value !== this.committed && (this.committed = this.value, a(this, "change"));
	}
	static scrubDistance = 4;
	onScrubStart = (e) => {
		let t = e.composedPath()[0];
		if (!this.scrub || e.button !== 0 || !t?.matches?.("label.label") || !this.editable) return;
		let n = 0, r = 0, o = !1, s = this.value;
		try {
			t.setPointerCapture(e.pointerId);
		} catch {}
		let c = (e) => {
			if (n += Math.abs(e.movementX), !o && n < i.scrubDistance) return;
			o || (o = !0, this.commitText(!1), t.requestPointerLock?.()?.catch?.(() => {})), r += e.movementX;
			let s = Math.trunc(r / i.scrubDistance);
			if (!s) return;
			r -= s * i.scrubDistance;
			let c = this.value;
			this.stepBy(s), this.text = this.valueText, this.value !== c && a(this, "input");
		}, l = () => {
			t.removeEventListener("pointermove", c), t.removeEventListener("pointerup", l), t.removeEventListener("pointercancel", l), document.pointerLockElement === t && document.exitPointerLock(), o && (t.addEventListener("click", (e) => e.preventDefault(), {
				once: !0,
				capture: !0
			}), this.value !== s && this.value !== this.committed && (this.committed = this.value, a(this, "change")));
		};
		t.addEventListener("pointermove", c), t.addEventListener("pointerup", l), t.addEventListener("pointercancel", l);
	};
	commitText(e) {
		if (!this.editing) return;
		this.editing = !1;
		let t = this.text.trim(), n = this.parse(t), r = this.value;
		t ? Number.isNaN(n) || (this.value = String(this.sanitize(n))) : this.value = "", this.text = this.valueText, e && (this.value !== r && a(this, "input"), this.value !== this.committed && (this.committed = this.value, a(this, "change")));
	}
	onInput(e) {
		this.editing = !0, this.text = e.target.value;
		let t = this.parse(this.text);
		this.text.trim() ? Number.isNaN(t) || (this.value = String(t)) : this.value = "";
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
					this.commitText(!0), this.internals.form && setTimeout(() => this.internals.form?.requestSubmit());
					return;
				default: return;
			}
			e.preventDefault();
		}
	}
	get filled() {
		return this.value !== "" || !!this.text.trim();
	}
	get editable() {
		return super.editable && !this.readonly;
	}
	emptyValue() {
		this.editing = !1, this.value = "", this.text = "", this.committed = "";
	}
	render() {
		let t = this.descriptionIds(), i = this.label ? void 0 : this.forwardedName, a = this.valueAsNumber, o = !Number.isNaN(a), s = this.isDisabled, c = s || this.readonly, l = o && this.min !== void 0 && a <= this.min, u = o && this.max !== void 0 && a >= this.max, d = this.stepSize > 0 && Number.isInteger(this.stepSize) && (this.min ?? -1) >= 0, f = this.suffixText ? "affix-end" : this.prefixText ? "affix-start" : "";
		return this.renderField(e`<div class="${this.boxClass} ${f}" part="box">
        <button class="step interactive" part="decrement" type="button" tabindex="-1"
          aria-label=${this.decreaseLabel || this.i18n.t("decrease")} ?disabled=${c || l}
          @pointerdown=${this.keepFocus} @click=${() => this.userSet(() => this.stepBy(-1))}><bk-icon name="remove"></bk-icon></button>
        ${this.renderStart()}
        ${this.renderPrefix()}
        <input part="input" id="control" type="text" role="spinbutton" autocomplete="off" spellcheck="false"
          inputmode=${d ? "numeric" : "decimal"} enterkeyhint=${n(this.enterKeyHint || void 0)} .value=${r(this.text)} placeholder=${n(this.placeholder)}
          ?disabled=${s} ?readonly=${this.readonly} ?required=${this.required}
          aria-valuenow=${n(o ? a : void 0)} aria-valuetext=${n(o ? this.valueText : void 0)}
          aria-valuemin=${n(this.min)} aria-valuemax=${n(this.max)}
          aria-invalid=${this.showInvalid ? "true" : "false"} aria-describedby=${n(t)} aria-label=${n(i)}
          aria-description=${n(this.getAttribute("aria-description") || void 0)}
          @input=${this.onInput} @change=${this.onChange} @keydown=${this.onKeydown} />
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${this.renderEnd()}
        <button class="step interactive" part="increment" type="button" tabindex="-1"
          aria-label=${this.increaseLabel || this.i18n.t("increase")} ?disabled=${c || u}
          @pointerdown=${this.keepFocus} @click=${() => this.userSet(() => this.stepBy(1))}><bk-icon name="add"></bk-icon></button>
      </div>`);
	}
};
i("bk-input-number", d);
export { c as n, l as r, d as t };
