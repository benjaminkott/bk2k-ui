import { LitElement } from "lit";
import { LocalizeController, localeOf, translate } from "../i18n.js";
import { stepDecimals } from "./number.js";
import { lightDom } from "./server.js";
import { SlotController } from "./slots.js";
/** Forms (or lone controls) whose first invalid control already took focus in this task. */
const focusClaimed = new WeakSet();
/**
 * Depth of running checkValidity() calls. Like on native controls, checkValidity() only answers:
 * the `invalid` events it fires show no message and move no focus. reportValidity() and a submit
 * attempt do both. The controller wraps the form's own checkValidity() once for the same reason.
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
 * States for styling and logic (`ElementInternals.states`, read-only properties `touched` and `dirty`):
 * `:state(touched)` after the first blur, `:state(dirty)` when the user changed the value away from its
 * start value, `:state(user-invalid)` when the value is invalid and the user touched the field or tried to
 * submit, `:state(user-valid)` when it is valid and the user touched or changed it. Form reset clears them.
 * The built-in error text shows after a submit attempt, and after a blur that follows a user change. The
 * states change no ARIA.
 *
 * Subclasses render the real control in the shadow root and implement `control`, `formValue()`,
 * `resetValue()` and `restoreValue()`. Controls without a native element inside (bk-select)
 * override `computeValidity()`.
 */
export class FormControl extends LitElement {
    static formAssociated = true;
    static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
    static properties = {
        name: { reflect: true, useDefault: true },
        disabled: { type: Boolean, reflect: true },
        required: { type: Boolean, reflect: true },
        invalid: { type: Boolean, reflect: true },
        validationText: { state: true },
        externalLabel: { state: true },
    };
    internals;
    fieldsetDisabled = false;
    customError = "";
    _touched = false;
    _dirty = false;
    /** The value that counts as "not changed": the one at the last change that did not come from the user. */
    baseline;
    lastText;
    /** A user `input` or `change` event is on its way; the next update compares the value with the baseline. */
    userEdit = false;
    /** A change of the language updates the element, so the validation message follows the language. */
    bkLocale = new LocalizeController(this);
    /** Tracks the `hint` slot of fieldTemplate. */
    bkHintSlot = new SlotController(this);
    constructor() {
        super();
        this.internals = this.attachInternals();
        this.name = "";
        this.disabled = false;
        this.required = false;
        this.invalid = false;
        this.validationText = "";
        this.externalLabel = "";
        // Capture: the control updates its value (and the update runs) in listeners that come before a bubble listener on the host.
        this.addEventListener("input", this.bkTrackEdit, true);
        this.addEventListener("change", this.bkTrackEdit, true);
        this.addEventListener("focusout", this.bkTrackTouched);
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
    /** The field lost focus once or more (state `touched`). */
    get touched() { return this._touched; }
    /** The user changed the value away from its start value (state `dirty`). */
    get dirty() { return this._dirty; }
    bkTrackEdit = () => {
        this.userEdit = true;
        // The update that follows reads the flag and clears it; this covers an edit that changes nothing.
        setTimeout(() => { this.userEdit = false; }, 0);
    };
    bkTrackTouched = (e) => {
        const to = e.relatedTarget;
        if (to && (this.contains(to) || this.shadowRoot?.contains(to)))
            return;
        if (this._touched)
            return;
        this._touched = true;
        // A blur after a change shows the message: the user finished the entry and it is wrong.
        if (this._dirty && !this.internals.validity.valid && !this.invalid) {
            this.invalid = true;
            this.validationText = this.internals.validationMessage;
        }
        this.bkSyncStates();
    };
    /** Sets the custom states from touched, dirty and validity. */
    bkSyncStates() {
        const states = this.internals.states;
        if (!states)
            return;
        const valid = this.internals.validity.valid;
        const set = (name, on) => (on ? states.add(name) : states.delete(name));
        set("touched", this._touched);
        set("dirty", this._dirty);
        set("user-invalid", !valid && (this._touched || this.invalid));
        set("user-valid", valid && (this._touched || this._dirty));
    }
    /**
     * The hint for fieldTemplate and describedBy(): the `hint` text, or true while the `hint` slot has content.
     * Rich content in the `hint` slot (inline code, a link) replaces the text.
     */
    fieldHint(text) {
        return text || this.bkHintSlot.has("hint");
    }
    /** The hint as plain text, for an ARIA description that is a string: the text of the `hint` slot, else `text`. */
    fieldHintText(text) {
        if (!this.bkHintSlot.has("hint"))
            return text ?? "";
        const nodes = lightDom(this)?.querySelectorAll(":scope > [slot='hint']") ?? [];
        return [...nodes].map((n) => n.textContent ?? "").join(" ").replace(/\s+/g, " ").trim();
    }
    /** The state the browser saves for restore (back/forward cache, autofill). Default: the form value when it is a string. Controls that submit FormData return a string they can restore. */
    formState(value) {
        return typeof value === "string" ? value : undefined;
    }
    /**
     * Validity flags of the current value. Default: read the flags from the native control. The message comes from the
     * catalog in the language of the element, not from the browser (`validityText()`).
     */
    computeValidity() {
        const c = this.control;
        if (!c?.validity)
            return { flags: {}, message: "" };
        const flags = {};
        for (const key of ["valueMissing", "typeMismatch", "patternMismatch", "tooLong", "tooShort", "rangeUnderflow", "rangeOverflow", "stepMismatch", "badInput"]) {
            if (c.validity[key])
                flags[key] = true;
        }
        return { flags, message: Object.keys(flags).length ? this.validityText(flags, c) : "" };
    }
    /** The catalog text for the validity flags of the native control `c`, in the language of the element. */
    validityText(flags, c) {
        const locale = this.bkLocale.locale;
        const t = (key, params) => translate(locale, key, params);
        const numeric = c.type === "number" || c.type === "range";
        const print = (n) => new Intl.NumberFormat(locale, { maximumFractionDigits: 10 }).format(n);
        const bound = (v) => (numeric && v !== "" && Number.isFinite(Number(v)) ? print(Number(v)) : v);
        if (flags.valueMissing)
            return t(c.type === "checkbox" ? "checkRequired" : c.type === "radio" ? "selectOption" : c.type === "file" ? "fileRequired" : "valueRequired");
        if (flags.typeMismatch)
            return t(c.type === "email" ? "emailInvalid" : c.type === "url" ? "urlInvalid" : "invalidValue");
        if (flags.tooShort)
            return t("textTooShort", { min: c.minLength });
        if (flags.tooLong)
            return t("textTooLong", { max: c.maxLength });
        if (flags.patternMismatch)
            return t("patternInvalid");
        if (flags.rangeUnderflow)
            return t("valueUnderflow", { min: bound(c.min) });
        if (flags.rangeOverflow)
            return t("valueOverflow", { max: bound(c.max) });
        if (flags.stepMismatch && numeric) {
            // The two valid values next to the value, as the browser names them.
            const step = Number(c.step) || 1;
            const base = c.min !== "" && Number.isFinite(Number(c.min)) ? Number(c.min) : 0;
            const places = Math.max(stepDecimals(step), stepDecimals(Math.abs(base)));
            const low = Number((base + Math.floor((Number(c.value) - base) / step) * step).toFixed(places));
            return t("stepInvalid", { low: print(low), high: print(Number((low + step).toFixed(places))) });
        }
        return t("invalidValue");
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
        const text = typeof value === "string" ? value : value === null ? "" : undefined;
        if (text !== undefined) {
            if (this.userEdit)
                this._dirty = text !== (this.baseline ?? "");
            else if (text !== this.lastText) {
                this.baseline = text;
                this._dirty = false;
            }
            this.lastText = text;
            if (this.userEdit && text !== undefined)
                this.userEdit = false;
        }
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
        this.bkSyncStates();
    }
    formResetCallback() {
        this.resetValue();
        this.invalid = false;
        this.validationText = "";
        this._touched = false;
        this._dirty = false;
        const value = this.formValue();
        this.baseline = this.lastText = typeof value === "string" ? value : "";
        this.userEdit = false;
        this.bkSyncStates();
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