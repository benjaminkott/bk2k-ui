import { t as e } from "./lit-D8x-qXgH.js";
import { o as t, r as n, t as r } from "./i18n-DFfGgd3d.js";
import { r as i } from "./define-6OfuRn5c.js";
import { t as a } from "./slots-BHTtBbPo.js";
// dist/internal/number.js
function o(e) {
	if (!Number.isFinite(e) || e <= 0) return 0;
	let [t, n] = String(e).split("e"), r = (t.split(".")[1] ?? "").length - Number(n ?? 0);
	return Math.max(0, r);
}
function s(e, t, n, r) {
	let i = Math.min(t, n), a = Math.max(t, n), s = Math.min(a, Math.max(i, e));
	if (r > 0) {
		let e = Number.isFinite(i) ? i : 0;
		s = e + Math.round((s - e) / r) * r, s > a && (s -= r), s < i && (s += r), s = Number(s.toFixed(Math.max(o(r), o(Math.abs(e)))));
	}
	return Math.min(a, Math.max(i, s));
}
function c(e, t = 2) {
	if (!(e > 0)) return { maximumFractionDigits: t };
	let n = o(e);
	return {
		minimumFractionDigits: n,
		maximumFractionDigits: n
	};
}
function l(e, t) {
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
// dist/internal/form-control.js
var u = /* @__PURE__ */ new WeakSet(), d = 0, f = (e) => {
	d++;
	try {
		return e();
	} finally {
		d--;
	}
};
if (typeof HTMLFormElement < "u" && !HTMLFormElement.prototype.checkValidity.bkQuiet) {
	let e = HTMLFormElement.prototype.checkValidity, t = function() {
		return f(() => e.call(this));
	};
	t.bkQuiet = !0, HTMLFormElement.prototype.checkValidity = t;
}
var p = class extends e {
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
	bkLocale = new r(this);
	bkHintSlot = new a(this);
	constructor() {
		super(), this.internals = this.attachInternals(), this.name = "", this.disabled = !1, this.required = !1, this.invalid = !1, this.validationText = "", this.externalLabel = "", this.addEventListener("input", this.bkTrackEdit, !0), this.addEventListener("change", this.bkTrackEdit, !0), this.addEventListener("focusout", this.bkTrackTouched), this.addEventListener("invalid", (e) => {
			if (e.preventDefault(), d) return;
			this.invalid = !0, this.validationText = this.internals.validationMessage;
			let t = this.internals.form ?? this;
			u.has(t) || (u.add(t), queueMicrotask(() => u.delete(t)), this.focus());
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
		return this.bkHintSlot.has("hint") ? [...i(this)?.querySelectorAll(":scope > [slot='hint']") ?? []].map((e) => e.textContent ?? "").join(" ").replace(/\s+/g, " ").trim() : e ?? "";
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
	validityText(e, n) {
		let r = this.bkLocale.locale, i = (e, n) => t(r, e, n), a = n.type === "number" || n.type === "range", s = (e) => new Intl.NumberFormat(r, { maximumFractionDigits: 10 }).format(e), c = (e) => a && e !== "" && Number.isFinite(Number(e)) ? s(Number(e)) : e;
		if (e.valueMissing) return i(n.type === "checkbox" ? "checkRequired" : n.type === "radio" ? "selectOption" : n.type === "file" ? "fileRequired" : "valueRequired");
		if (e.typeMismatch) return i(n.type === "email" ? "emailInvalid" : n.type === "url" ? "urlInvalid" : "invalidValue");
		if (e.tooShort) return i("textTooShort", { min: n.minLength });
		if (e.tooLong) return i("textTooLong", { max: n.maxLength });
		if (e.patternMismatch) return i("patternInvalid");
		if (e.rangeUnderflow) return i("valueUnderflow", { min: c(n.min) });
		if (e.rangeOverflow) return i("valueOverflow", { max: c(n.max) });
		if (e.stepMismatch && a) {
			let e = Number(n.step) || 1, t = n.min !== "" && Number.isFinite(Number(n.min)) ? Number(n.min) : 0, r = Math.max(o(e), o(Math.abs(t))), a = Number((t + Math.floor((Number(n.value) - t) / e) * e).toFixed(r));
			return i("stepInvalid", {
				low: s(a),
				high: s(Number((a + e).toFixed(r)))
			});
		}
		return i("invalidValue");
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
		return f(() => this.internals.checkValidity());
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
		return t(n(this), "required");
	}
	get optionalText() {
		return t(n(this), "optional");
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
		let { flags: e, message: r } = this.computeValidity();
		this.customError && (e.customError = !0);
		let i = this.control ?? void 0;
		Object.keys(e).length ? (this.internals.setValidity(e, this.customError || r || t(n(this), "invalidValue"), i), this.invalid && (this.validationText = this.internals.validationMessage)) : (this.internals.setValidity({}), this.invalid && (this.invalid = !1, this.validationText = "")), this.bkSyncStates();
	}
	formResetCallback() {
		this.resetValue(), this.invalid = !1, this.validationText = "", this._touched = !1, this._dirty = !1;
		let e = this.formValue();
		this.baseline = this.lastText = typeof e == "string" ? e : "", this.userEdit = !1, this.bkSyncStates();
	}
	formDisabledCallback(e) {
		this.fieldsetDisabled = e, this.requestUpdate();
	}
	formStateRestoreCallback(e) {
		typeof e == "string" && this.restoreValue(e);
	}
};
export { c as a, o as i, l as n, s as r, p as t };
