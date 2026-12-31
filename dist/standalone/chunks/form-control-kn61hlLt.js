import "./tokens-B-dk20vn.js";
import { t as e } from "./lit-CE6ENMV5.js";
import { i as t, o as n } from "./define-DhPnT8na.js";
import { c as r, d, r as a, t as o } from "./i18n-CZhU98gG.js";
import { n as s } from "./slots-C2tjcZWf.js";
// dist/internal/number.js
function c(e) {
	if (!Number.isFinite(e) || e <= 0) return 0;
	let [t, n] = String(e).split("e"), r = (t.split(".")[1] ?? "").length - Number(n ?? 0);
	return Math.max(0, r);
}
function l(e, t, n, r) {
	let d = Math.min(t, n), a = Math.max(t, n), o = Math.min(a, Math.max(d, e));
	if (r > 0) {
		let e = Number.isFinite(d) ? d : 0;
		(o = e + Math.round((o - e) / r) * r) > a && (o -= r), o < d && (o += r), o = Number(o.toFixed(Math.max(c(r), c(Math.abs(e)))));
	}
	return Math.min(a, Math.max(d, o));
}
function u(e, t = 2) {
	if (!(e > 0)) return { maximumFractionDigits: t };
	let n = c(e);
	return {
		minimumFractionDigits: n,
		maximumFractionDigits: n
	};
}
function i(e, t) {
	let n = new Intl.NumberFormat(t).formatToParts(-12345.6), r = n.find((e) => e.type === "decimal")?.value ?? ".", d = n.find((e) => e.type === "group")?.value ?? ",", a = e.trim().replace(/[−‒–]/g, "-").replace(/[\s  ]/g, "");
	if (!a) return NaN;
	if (!a.includes(r) && d !== r) {
		let e = a.lastIndexOf(d);
		e >= 0 && !/^\d{3}(\D|$)/.test(a.slice(e + 1)) && a.indexOf(d) === e && (a = `${a.slice(0, e)}${r}${a.slice(e + 1)}`);
	}
	a = a.split(d).join("").replace(r, ".");
	let o = a.match(/-?\d*\.?\d+(?:e[-+]?\d+)?|-?\d+\.?/i);
	return o ? Number(o[0]) : NaN;
}
// dist/i18n/parts/en/internal/form-control.js
r("en", "internal/form-control", {
	checkRequired: "Select this option to continue.",
	emailInvalid: "Enter an email address, for example name@example.com.",
	fileRequired: "Select a file.",
	invalidValue: "Enter a valid value.",
	optional: "optional",
	patternInvalid: "Enter the value in the requested format.",
	required: "required",
	selectOption: "Select one of these options.",
	stepInvalid: "Enter a valid value, for example {low} or {high}.",
	textTooLong: {
		by: "max",
		one: "Enter at most {max} character.",
		other: "Enter at most {max} characters."
	},
	textTooShort: {
		by: "min",
		one: "Enter at least {min} character.",
		other: "Enter at least {min} characters."
	},
	urlInvalid: "Enter a web address, for example https://example.com.",
	valueOverflow: "Enter {max} or less.",
	valueRequired: "Enter a value.",
	valueUnderflow: "Enter {min} or more."
});
// dist/internal/form-control.js
var f = /* @__PURE__ */ new WeakSet(), p = 0, m = (e) => {
	p++;
	try {
		return e();
	} finally {
		p--;
	}
};
if (typeof HTMLFormElement < "u" && !HTMLFormElement.prototype.checkValidity.bkQuiet) {
	let e = HTMLFormElement.prototype.checkValidity, t = function() {
		return m(() => e.call(this));
	};
	t.bkQuiet = !0, HTMLFormElement.prototype.checkValidity = t;
}
var h = class extends t {
	static formAssociated = !0;
	static shadowRootOptions = {
		...e.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		name: {
			reflect: !0,
			useDefault: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		required: {
			type: Boolean,
			reflect: !0
		},
		invalid: {
			type: Boolean,
			reflect: !0
		},
		validationText: { state: !0 },
		externalLabel: { state: !0 }
	};
	internals;
	fieldsetDisabled = !1;
	customError = "";
	_touched = !1;
	_dirty = !1;
	baseline;
	lastText;
	userEdit = !1;
	bkLocale = new o(this);
	bkHintSlot = new s(this);
	hasSlotted(e) {
		return this.bkHintSlot.has(e);
	}
	constructor() {
		super(), this.internals = this.attachInternals(), this.name = "", this.disabled = !1, this.required = !1, this.invalid = !1, this.validationText = "", this.externalLabel = "", this.addEventListener("input", this.bkTrackEdit, !0), this.addEventListener("change", this.bkTrackEdit, !0), this.addEventListener("focusout", this.bkTrackTouched), this.addEventListener("invalid", (e) => {
			if (e.preventDefault(), p) return;
			this.invalid = !0, this.validationText = this.internals.validationMessage;
			let t = this.internals.form ?? this;
			f.has(t) || (f.add(t), queueMicrotask(() => f.delete(t)), this.focus());
		});
	}
	get touched() {
		return this._touched;
	}
	get dirty() {
		return this._dirty;
	}
	bkTrackEdit = () => {
		this.userEdit = !0, setTimeout(() => {
			this.userEdit = !1;
		}, 0);
	};
	bkTrackTouched = (e) => {
		let t = e.relatedTarget;
		t && (this.contains(t) || this.shadowRoot?.contains(t)) || this._touched || (this._touched = !0, this._dirty && !this.internals.validity.valid && !this.invalid && (this.invalid = !0, this.validationText = this.internals.validationMessage), this.bkSyncStates());
	};
	bkSyncStates() {
		let e = this.internals.states;
		if (!e) return;
		let t = this.internals.validity.valid, n = (t, n) => n ? e.add(t) : e.delete(t);
		n("touched", this._touched), n("dirty", this._dirty), n("user-invalid", !t && (this._touched || this.invalid)), n("user-valid", t && (this._touched || this._dirty));
	}
	fieldHint(e) {
		return e || this.bkHintSlot.has("hint");
	}
	fieldHintText(e) {
		return this.bkHintSlot.has("hint") ? [...n(this)?.querySelectorAll(":scope > [slot='hint']") ?? []].map((e) => e.textContent ?? "").join(" ").replace(/\s+/g, " ").trim() : e ?? "";
	}
	formState(e) {
		return typeof e == "string" ? e : void 0;
	}
	computeValidity() {
		let e = this.control;
		if (!e?.validity) return {
			flags: {},
			message: ""
		};
		let t = {};
		for (let n of [
			"valueMissing",
			"typeMismatch",
			"patternMismatch",
			"tooLong",
			"tooShort",
			"rangeUnderflow",
			"rangeOverflow",
			"stepMismatch",
			"badInput"
		]) e.validity[n] && (t[n] = !0);
		return {
			flags: t,
			message: Object.keys(t).length ? this.validityText(t, e) : ""
		};
	}
	validityText(e, t) {
		let n = this.bkLocale.locale, r = (e, t) => d(n, e, t), a = t.type === "number" || t.type === "range", o = (e) => new Intl.NumberFormat(n, { maximumFractionDigits: 10 }).format(e), s = (e) => a && e !== "" && Number.isFinite(Number(e)) ? o(Number(e)) : e;
		if (e.valueMissing) return r(t.type === "checkbox" ? "checkRequired" : t.type === "radio" ? "selectOption" : t.type === "file" ? "fileRequired" : "valueRequired");
		if (e.typeMismatch) return r(t.type === "email" ? "emailInvalid" : t.type === "url" ? "urlInvalid" : "invalidValue");
		if (e.tooShort) return r("textTooShort", { min: t.minLength });
		if (e.tooLong) return r("textTooLong", { max: t.maxLength });
		if (e.patternMismatch) return r("patternInvalid");
		if (e.rangeUnderflow) return r("valueUnderflow", { min: s(t.min) });
		if (e.rangeOverflow) return r("valueOverflow", { max: s(t.max) });
		if (e.stepMismatch && a) {
			let e = Number(t.step) || 1, n = t.min !== "" && Number.isFinite(Number(t.min)) ? Number(t.min) : 0, d = Math.max(c(e), c(Math.abs(n))), a = Number((n + Math.floor((Number(t.value) - n) / e) * e).toFixed(d));
			return r("stepInvalid", {
				low: o(a),
				high: o(Number((a + e).toFixed(d)))
			});
		}
		return r("invalidValue");
	}
	get form() {
		return this.internals.form;
	}
	get labels() {
		return this.internals.labels;
	}
	get validity() {
		return this.internals.validity;
	}
	get validationMessage() {
		return this.internals.validationMessage;
	}
	get willValidate() {
		return this.internals.willValidate;
	}
	checkValidity() {
		return m(() => this.internals.checkValidity());
	}
	reportValidity() {
		return this.internals.reportValidity();
	}
	setCustomValidity(e) {
		this.customError = e, this.syncValidity();
	}
	get isDisabled() {
		return this.disabled || this.fieldsetDisabled;
	}
	get requiredText() {
		return d(a(this), "required");
	}
	get optionalText() {
		return d(a(this), "optional");
	}
	get forwardedName() {
		return this.externalLabel || this.getAttribute("aria-label") || void 0;
	}
	connectedCallback() {
		super.connectedCallback(), queueMicrotask(() => {
			let e = [...this.internals.labels ?? []].map((e) => e.textContent?.trim()).filter(Boolean).join(" ");
			e !== this.externalLabel && (this.externalLabel = e);
		});
	}
	updated(e) {
		super.updated(e);
		let t = this.formValue();
		this.internals.setFormValue(t, this.formState(t));
		let n = typeof t == "string" ? t : t === null ? "" : void 0;
		n !== void 0 && (this.userEdit ? this._dirty = n !== (this.baseline ?? "") : n !== this.lastText && (this.baseline = n, this._dirty = !1), this.lastText = n, this.userEdit && n !== void 0 && (this.userEdit = !1)), this.syncValidity();
	}
	syncValidity() {
		let { flags: e, message: t } = this.computeValidity();
		this.customError && (e.customError = !0);
		let n = this.control ?? void 0;
		Object.keys(e).length ? (this.internals.setValidity(e, this.customError || t || d(a(this), "invalidValue"), n), this.invalid && (this.validationText = this.internals.validationMessage)) : (this.internals.setValidity({}), this.invalid && (this.invalid = !1, this.validationText = "")), this.bkSyncStates();
	}
	formResetCallback() {
		this.resetValue(), this.invalid = !1, this.validationText = "", this._touched = !1, this._dirty = !1;
		let e = this.formValue();
		this.baseline = this.lastText = typeof e == "string" ? e : "", this.userEdit = !1, this.bkSyncStates();
	}
	shouldUpdate(e) {
		return e.has("disabled") && this.toggleAttribute("disabled", !!this.disabled), super.shouldUpdate(e);
	}
	formDisabledCallback(e) {
		this.fieldsetDisabled = e, this.requestUpdate();
	}
	formStateRestoreCallback(e) {
		typeof e == "string" && this.restoreValue(e);
	}
};
export { u as a, c as i, i as n, l as r, h as t };
