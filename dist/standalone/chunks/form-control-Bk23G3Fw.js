import { a as e } from "./define-DuHOzgPA.js";
import { i as t, n } from "./i18n-1ETkcsDi.js";
// dist/internal/form-control.js
var r = /* @__PURE__ */ new WeakSet(), i = 0, a = (e) => {
	i++;
	try {
		return e();
	} finally {
		i--;
	}
};
if (typeof HTMLFormElement < "u" && !HTMLFormElement.prototype.checkValidity.bkQuiet) {
	let e = HTMLFormElement.prototype.checkValidity, t = function() {
		return a(() => e.call(this));
	};
	t.bkQuiet = !0, HTMLFormElement.prototype.checkValidity = t;
}
var o = class extends e {
	static formAssociated = !0;
	static shadowRootOptions = {
		...e.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		name: { reflect: !0 },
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
	constructor() {
		super(), this.internals = this.attachInternals(), this.name = "", this.disabled = !1, this.required = !1, this.invalid = !1, this.validationText = "", this.externalLabel = "", this.addEventListener("invalid", (e) => {
			if (e.preventDefault(), i) return;
			this.invalid = !0, this.validationText = this.internals.validationMessage;
			let t = this.internals.form ?? this;
			r.has(t) || (r.add(t), queueMicrotask(() => r.delete(t)), this.focus());
		});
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
			message: e.validationMessage
		};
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
		return a(() => this.internals.checkValidity());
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
		this.internals.setFormValue(t, this.formState(t)), this.syncValidity();
	}
	syncValidity() {
		let { flags: e, message: r } = this.computeValidity();
		this.customError && (e.customError = !0);
		let i = this.control ?? void 0;
		Object.keys(e).length ? (this.internals.setValidity(e, this.customError || r || t(n(this), "invalidValue"), i), this.invalid && (this.validationText = this.internals.validationMessage)) : (this.internals.setValidity({}), this.invalid && (this.invalid = !1, this.validationText = ""));
	}
	formResetCallback() {
		this.resetValue(), this.invalid = !1, this.validationText = "";
	}
	formDisabledCallback(e) {
		this.fieldsetDisabled = e, this.requestUpdate();
	}
	formStateRestoreCallback(e) {
		typeof e == "string" && this.restoreValue(e);
	}
};
export { o as t };
