import { type PropertyValues } from "lit";
import { TextField } from "../internal/text-field.js";
import "./bk-icon.js";
/**
 * A number field: a text field for a number with − and + buttons inside the box. Follows the
 * WAI-ARIA spinbutton pattern: the field is `role="spinbutton"` with `aria-valuenow`/`min`/`max`/
 * `valuetext`; the buttons are for the pointer and stay out of the tab order.
 *
 * - **Keyboard**: ArrowUp/ArrowDown change the value by `step`, PageUp/PageDown by 10 steps,
 *   Home/End go to `min`/`max` (when set).
 * - **Typing**: the field takes the number in the locale's format ("1.234,5" in German). On commit
 *   (blur or Enter) the value is clamped to `min`/`max`, snapped to `step` and printed with
 *   `Intl.NumberFormat`; text that is no number goes back to the last value.
 * - **Value**: a string like the native number input (`""` when empty; `valueAsNumber` gives the
 *   number, NaN when empty). The form gets the plain number ("1234.5"), not the formatted text.
 *
 * Form-associated: `name`, `required`, reset, a disabled `<fieldset>` and `<label for>` work as on
 * a native input. Fires `input` on every edit and step, `change` when a value is committed.
 *
 * Units and currency: `prefix` and `suffix` show short fixed text next to the number (`€`,
 * `mm`, `kg`). The text is not part of the value; screen readers get it in the field
 * description. With a suffix the number aligns to the end, next to its unit; with only a prefix
 * it aligns to the start. `clearable` shows a clear button while the field has a value (not in
 * the tab order; Backspace and Delete empty the field from the keyboard). These are the shared
 * text field extras of `bk-input`.
 *
 * `aria-label` and `aria-description` on the host go to the inner field (id references such as
 * `aria-describedby` cannot cross the shadow root). They are read when the field renders.
 *
 * @slot start - Content in the box before the number, e.g. a `<bk-icon>`.
 * @slot end - Content in the box after the number, e.g. a `<bk-icon-button>`. For a unit use `suffix`.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The label.
 * @csspart box - The bordered box.
 * @csspart input - The native `<input>` (`role="spinbutton"`).
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart decrement - The − button.
 * @csspart increment - The + button.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-number-field-align - Alignment of the number (default center; end with a `suffix`, start with only a `prefix`).
 * @cssprop --bk-number-field-font-size - Text size (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-number-field-padding - Space between the box edge and the buttons (default --bk-space-1).
 * @cssprop --bk-number-field-button-size - Size of the − and + buttons (default: box height minus the padding, at least --bk-target-min).
 * @cssprop --bk-number-field-button-radius - Corners of the buttons (default --bk-radius-sm).
 * @cssprop --bk-number-field-button-fg - Icon colour of the buttons (default --bk-text-muted).
 * @cssprop --bk-number-field-button-hover - Button background on hover (default --bk-hover).
 * @cssprop --bk-number-field-button-pressed - Button background while pressed (default --bk-pressed).
 * @cssprop --bk-field-* - Shared field tokens (see `bk-input`): bg, fg, border, border-hover, border-focus, focus-ring, radius, border-width, height-{sm|md|lg}, placeholder, disabled-bg, label-*, hint-color, error-color, affix-color, button-* (the clear button).
 * @fires input - On every edit and every step, and when the field is cleared.
 * @fires change - When a value is committed: blur or Enter after typing, every step, clearing.
 *
 * @tag bk-number-field
 */
export declare class BkNumberField extends TextField {
    static properties: {
        name: {
            reflect: boolean;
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
        optional: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        hint: {};
        error: {};
        icon: {};
        size: {
            reflect: boolean;
        };
        prefixText: {
            attribute: string;
        };
        suffixText: {
            attribute: string;
        };
        clearable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        clearLabel: {
            attribute: string;
        };
        value: {};
        min: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
        };
        step: {};
        placeholder: {};
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        formatOptions: {
            attribute: boolean;
        };
        decreaseLabel: {
            attribute: string;
        };
        increaseLabel: {
            attribute: string;
        };
        text: {
            state: boolean;
        };
    };
    /** The value as a plain number string ("1234.5"), `""` when empty. */
    value: string;
    /** Lowest allowed value. */
    min: number | undefined;
    /** Highest allowed value. */
    max: number | undefined;
    /** Step of the buttons and arrow keys; typed values snap to it (default "1"; "any" does not snap). */
    step: string;
    placeholder: string | undefined;
    readonly: boolean;
    /** Intl.NumberFormat options for the printed number (grouping, unit, currency, percent); parsing ignores the extra text and reads a percent as a fraction ("80" → 0.8). */
    formatOptions: Intl.NumberFormatOptions | undefined;
    /** Accessible name of the − button (default i18n `decrease`). */
    decreaseLabel: string | undefined;
    /** Accessible name of the + button (default i18n `increase`). */
    increaseLabel: string | undefined;
    /** The text in the field; differs from the formatted value while the user types. */
    private text;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    private editing;
    /** The value at the last commit, so `change` only fires for a real change. */
    private committed;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResultGroup[];
    protected get control(): HTMLInputElement | null;
    private get native();
    private get stepSize();
    private get lo();
    private get hi();
    /** The value as a number; NaN when empty. Setting it sets `value`. */
    get valueAsNumber(): number;
    set valueAsNumber(n: number);
    /** The value printed for the locale (what the field shows when it is not edited). */
    get valueText(): string;
    willUpdate(changed: PropertyValues): void;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: {
            badInput: boolean;
            valueMissing?: undefined;
        };
        message: string;
    } | {
        flags: {
            badInput?: undefined;
            valueMissing: boolean;
        };
        message: string;
    } | {
        flags: {
            badInput?: undefined;
            valueMissing?: undefined;
        };
        message: string;
    };
    focus(options?: FocusOptions): void;
    blur(): void;
    /** Selects the text in the field. */
    select(): void;
    /** Raises the value by `n` steps, like the native stepUp(); fires no events. */
    stepUp(n?: number): void;
    /** Lowers the value by `n` steps, like the native stepDown(); fires no events. */
    stepDown(n?: number): void;
    /** Reads typed text as a number; with `style: "percent"` the typed number is a percent of 1. */
    private parse;
    private sanitize;
    private stepBy;
    /** Sets the value from a user action; fires `input` and `change` when it changed. */
    private userSet;
    /** Turns the typed text into the value: clamped, snapped and printed. */
    private commitText;
    private onInput;
    private onChange;
    private onKeydown;
    protected get filled(): boolean;
    protected get editable(): boolean;
    protected emptyValue(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-number-field": BkNumberField;
    }
}
//# sourceMappingURL=bk-number-field.d.ts.map