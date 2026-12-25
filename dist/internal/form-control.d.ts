import { LitElement, type PropertyValues } from "lit";
import "#bk/i18n/parts/en/internal/form-control.js";
import "#bk/i18n/parts/de/internal/form-control.js";
import "#bk/i18n/parts/load/internal/form-control.js";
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
export declare abstract class FormControl extends LitElement {
    static formAssociated: boolean;
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        name: {
            reflect: boolean;
            useDefault: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        required: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        invalid: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        validationText: {
            state: boolean;
        };
        externalLabel: {
            state: boolean;
        };
    };
    /** Field name submitted with the form. */
    name: string;
    /** Disables the control. A disabled ancestor `<fieldset>` disables it too. */
    disabled: boolean;
    /** Requires a value before the form can submit. */
    required: boolean;
    /** Set when the control failed validation (after a submit attempt or reportValidity()); cleared once valid. */
    invalid: boolean;
    /** Validation message shown under the field while `invalid`: a text of the catalog in the language of the element. */
    protected validationText: string;
    /** Text of `<label for=id>` elements outside, forwarded as the inner control's accessible name. */
    protected externalLabel: string;
    protected readonly internals: ElementInternals;
    private fieldsetDisabled;
    private customError;
    private _touched;
    private _dirty;
    /** The value that counts as "not changed": the one at the last change that did not come from the user. */
    private baseline;
    private lastText;
    /** A user `input` or `change` event is on its way; the next update compares the value with the baseline. */
    private userEdit;
    /** A change of the language updates the element, so the validation message follows the language. */
    private bkLocale;
    /** Tracks the `hint` slot of fieldTemplate. */
    private bkHintSlot;
    /** True if the slot has content that is not hidden. The field renders again when this changes. */
    protected hasSlotted(name: string): boolean;
    constructor();
    /** The field lost focus once or more (state `touched`). */
    get touched(): boolean;
    /** The user changed the value away from its start value (state `dirty`). */
    get dirty(): boolean;
    private bkTrackEdit;
    private bkTrackTouched;
    /** Sets the custom states from touched, dirty and validity. */
    private bkSyncStates;
    /**
     * The hint for fieldTemplate and describedBy(): the `hint` text, or true while the `hint` slot has content.
     * Rich content in the `hint` slot (inline code, a link) replaces the text.
     */
    protected fieldHint(text: string | undefined): string | boolean;
    /** The hint as plain text, for an ARIA description that is a string: the text of the `hint` slot, else `text`. */
    protected fieldHintText(text: string | undefined): string;
    /** The native control in the shadow root that takes focus and anchors the validation bubble. */
    protected abstract get control(): HTMLElement | null;
    /** The value submitted with the form; null submits nothing. */
    protected abstract formValue(): string | File | FormData | null;
    /** Restores the initial value on form reset. */
    protected abstract resetValue(): void;
    /** Restores a value the browser saved (back/forward cache, autofill). */
    protected abstract restoreValue(state: string): void;
    /** The state the browser saves for restore (back/forward cache, autofill). Default: the form value when it is a string. Controls that submit FormData return a string they can restore. */
    protected formState(value: string | File | FormData | null): string | undefined;
    /**
     * Validity flags of the current value. Default: read the flags from the native control. The message comes from the
     * catalog in the language of the element, not from the browser (`validityText()`).
     */
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** The catalog text for the validity flags of the native control `c`, in the language of the element. */
    protected validityText(flags: ValidityStateFlags, c: HTMLInputElement): string;
    /** The `<form>` this control belongs to, if any. */
    get form(): HTMLFormElement | null;
    /** `<label>` elements associated with this control. */
    get labels(): NodeList;
    get validity(): ValidityState;
    get validationMessage(): string;
    get willValidate(): boolean;
    checkValidity(): boolean;
    reportValidity(): boolean;
    /** Sets a custom error like setCustomValidity on a native input; empty string clears it. */
    setCustomValidity(message: string): void;
    protected get isDisabled(): boolean;
    /** Announced text of the required marker (i18n `required`) in the nearest `lang`. */
    protected get requiredText(): string;
    /** Text of the optional marker (i18n `optional`) in the nearest `lang`. */
    protected get optionalText(): string;
    /** Accessible name for the inner control: an outer `<label for>`, else the host's aria-label. */
    protected get forwardedName(): string | undefined;
    connectedCallback(): void;
    protected updated(changed: PropertyValues): void;
    protected syncValidity(): void;
    formResetCallback(): void;
    /**
     * Reflects `disabled` before the render, not after it as Lit does. The browser calls `formDisabledCallback` while the
     * attribute changes. After the render, its `requestUpdate()` has no effect (an update runs), and the inner control
     * keeps the old state.
     */
    protected shouldUpdate(changed: PropertyValues): boolean;
    formDisabledCallback(disabled: boolean): void;
    formStateRestoreCallback(state: string | File | FormData | null): void;
}
//# sourceMappingURL=form-control.d.ts.map