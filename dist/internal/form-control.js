import { LitElement } from "lit";
import { localeOf, translate } from "../i18n.js";
/** Forms (or lone controls) whose first invalid control already took focus in this task. */
const focusClaimed = new WeakSet();
/**
 * Depth of running checkValidity() calls. Like on native controls, checkValidity() only answers:
 * the `invalid` events it fires show no message and move no focus. reportValidity() and a submit
 * attempt do both. The form's own checkValidity() is wrapped once for the same reason.
 */
let silent = 0;
const quietly = (fn) => {
    silent++;
    try {
        return fn();
    }
    finally {
        silent--;
    }
};
if (typeof HTMLFormElement !== "undefined" && !HTMLFormElement.prototype.checkValidity.bkQuiet) {
    const check = HTMLFormElement.prototype.checkValidity;
    const quiet = function () { return quietly(() => check.call(this)); };
    quiet.bkQuiet = true;
    HTMLFormElement.prototype.checkValidity = quiet;
}
/**
 * Base class for form-associated controls (input, select, switch, checkbox).
 *
 * Goal: behave exactly like the native element, only nicer. The host takes part in the
 * surrounding `<form>` through ElementInternals: value, validity, `required`, reset, disabled
 * fieldsets, `<label for>`, state restore (back button, autofill) and the `invalid` event all
 * work as on a native control.
 *
 * One deliberate difference: validation errors show inline under the field instead of in the
 * browser's bubble, and the first invalid field of a form gets focus. As natively, this happens
 * on a submit attempt and reportValidity(); checkValidity() only answers.
 *
 * Subclasses render the real control in the shadow root and implement `control`, `formValue()`,
 * `resetValue()` and `restoreValue()`. Controls without a native element inside (bk-select)
 * override `computeValidity()`.
 */
export class FormControl extends LitElement {
    static formAssociated = true;
    static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
    static properties = {
        name: { reflect: true },
        disabled: { type: Boolean, reflect: true },
        required: { type: Boolean, reflect: true },
        invalid: { type: Boolean, reflect: true },
        validationText: { state: true },
        externalLabel: { state: true },
    };
    internals;
    fieldsetDisabled = false;
    customError = "";
    constructor() {
        super();
        this.internals = this.attachInternals();
        this.name = "";
        this.disabled = false;
        this.required = false;
        this.invalid = false;
        this.validationText = "";
        this.externalLabel = "";
        this.addEventListener("invalid", (e) => {
            // Inline message instead of the browser's bubble.
            e.preventDefault();
            if (silent)
                return;
            this.invalid = true;
            this.validationText = this.internals.validationMessage;
            // The browser only focuses the first invalid control for un-cancelled events, so we do it:
            // the first control of a form to report in this task takes focus (events arrive in tree order).
            const key = this.internals.form ?? this;
            if (focusClaimed.has(key))
                return;
            focusClaimed.add(key);
            queueMicrotask(() => focusClaimed.delete(key));
            this.focus();
        });
    }
    /** The state the browser saves for restore (back/forward cache, autofill). Default: the form value when it is a string. Controls that submit FormData return a string they can restore. */
    formState(value) {
        return typeof value === "string" ? value : undefined;
    }
    /** Validity flags of the current value. Default: read them from the native control. */
    computeValidity() {
        const c = this.control;
        if (!c?.validity)
            return { flags: {}, message: "" };
        const flags = {};
        for (const key of ["valueMissing", "typeMismatch", "patternMismatch", "tooLong", "tooShort", "rangeUnderflow", "rangeOverflow", "stepMismatch", "badInput"]) {
            if (c.validity[key])
                flags[key] = true;
        }
        return { flags, message: c.validationMessage };
    }
    /** The `<form>` this control belongs to, if any. */
    get form() { return this.internals.form; }
    /** `<label>` elements associated with this control. */
    get labels() { return this.internals.labels; }
    get validity() { return this.internals.validity; }
    get validationMessage() { return this.internals.validationMessage; }
    get willValidate() { return this.internals.willValidate; }
    checkValidity() { return quietly(() => this.internals.checkValidity()); }
    reportValidity() { return this.internals.reportValidity(); }
    /** Sets a custom error like setCustomValidity on a native input; empty string clears it. */
    setCustomValidity(message) {
        this.customError = message;
        this.syncValidity();
    }
    get isDisabled() { return this.disabled || this.fieldsetDisabled; }
    /** Announced text of the required marker (i18n `required`) in the nearest `lang`. */
    get requiredText() { return translate(localeOf(this), "required"); }
    /** Text of the optional marker (i18n `optional`) in the nearest `lang`. */
    get optionalText() { return translate(localeOf(this), "optional"); }
    /** Accessible name for the inner control: an outer `<label for>`, else the host's aria-label. */
    get forwardedName() {
        return this.externalLabel || this.getAttribute("aria-label") || undefined;
    }
    connectedCallback() {
        super.connectedCallback();
        // Labels outside the shadow root name the host, not the inner control: forward their text.
        queueMicrotask(() => {
            const text = [...(this.internals.labels ?? [])].map((l) => l.textContent?.trim()).filter(Boolean).join(" ");
            if (text !== this.externalLabel)
                this.externalLabel = text;
        });
    }
    updated(changed) {
        super.updated(changed);
        const value = this.formValue();
        this.internals.setFormValue(value, this.formState(value));
        this.syncValidity();
    }
    syncValidity() {
        const { flags, message } = this.computeValidity();
        if (this.customError)
            flags.customError = true;
        const anchor = this.control ?? undefined;
        if (Object.keys(flags).length) {
            this.internals.setValidity(flags, this.customError || message || translate(localeOf(this), "invalidValue"), anchor);
            if (this.invalid)
                this.validationText = this.internals.validationMessage;
        }
        else {
            this.internals.setValidity({});
            if (this.invalid) {
                this.invalid = false;
                this.validationText = "";
            }
        }
    }
    formResetCallback() {
        this.resetValue();
        this.invalid = false;
        this.validationText = "";
    }
    formDisabledCallback(disabled) {
        this.fieldsetDisabled = disabled;
        this.requestUpdate();
    }
    formStateRestoreCallback(state) {
        if (typeof state === "string")
            this.restoreValue(state);
    }
}
//# sourceMappingURL=form-control.js.map