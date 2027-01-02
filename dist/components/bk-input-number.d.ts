import { type PropertyValues } from "lit";
import { TextField } from "../internal/text-field.js";
import "./bk-icon.js";
import "../icons/set/add.js";
import "../icons/set/remove.js";
import "#bk/i18n/parts/en/components/bk-input-number.js";
import "#bk/i18n/parts/de/components/bk-input-number.js";
/**
 * A number field: a text field for a number with − and + buttons inside the box.
 *
 * Follows the WAI-ARIA spinbutton pattern: the field is `role="spinbutton"` with `aria-valuenow`/`min`/`max`/
 * `valuetext`; the buttons are for the pointer and are not in the tab order.
 *
 * - **Keyboard**: ArrowUp/ArrowDown change the value by `step`, PageUp/PageDown by 10 steps,
 *   Home/End go to `min`/`max` (when set).
 * - **Typing**: the field accepts the number in the locale's format ("1.234,5" in German). On commit
 *   (blur or Enter) the field clamps the value to `min`/`max`, snaps it to `step` and prints it with
 *   `Intl.NumberFormat`; for text that is not a number, the field restores the last value.
 * - **Value**: a string like the native number input (`""` when empty; `valueAsNumber` returns the
 *   number, NaN when empty). The form receives the plain number ("1234.5"), not the formatted text.
 *
 * Form-associated: `name`, `required`, reset, a disabled `<fieldset>` and `<label for>` work as on
 * a native input. Fires `input` when an edit or a step changes the value, `change` when a value is committed.
 *
 * Units and currency: `prefix` and `suffix` show short fixed text next to the number (`€`,
 * `mm`, `kg`). The text is not part of the value; screen readers read it in the field
 * description. With a suffix the number aligns to the end, next to its unit; with only a prefix
 * it aligns to the start. `clearable` shows a clear button while the field has a value (not in
 * the tab order; Backspace and Delete empty the field from the keyboard). These are the shared
 * text field extras of `bk-input-text`.
 *
 * `scrub` lets the user change the value by dragging the label sideways, like in a design tool: every
 * few pixels to the right raise the value by one `step`, and to the left lower it by one step (the pointer locks while the user drags).
 * `input` fires on every step, `change` when the drag ends. The arrow keys and the buttons are the way
 * to change the value without a drag. A click on the label still focuses the field. It needs a `label`.
 *
 * `steppers="none"` hides the − and + buttons, for a dense panel. The field gets the padding of a text field and
 * no space for the buttons. The arrow keys, PageUp/PageDown, `scrub` and the spinbutton role stay. The default is `auto`.
 *
 * `aria-label` and `aria-description` on the host go to the inner field (id references such as
 * `aria-describedby` cannot cross the shadow root). The field reads them when it renders.
 *
 * @slot start - Content in the box before the number, for example a `<bk-icon>`.
 * @slot end - Content in the box after the number, for example a `<bk-button variant="ghost">`. For a unit use `suffix`.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The label.
 * @csspart box - The bordered box.
 * @csspart input - The native `<input>` (`role="spinbutton"`).
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart decrement - The − button (not with `steppers="none"`).
 * @csspart increment - The + button (not with `steppers="none"`).
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-number-align - Alignment of the number (default center; end with a `suffix`, start with only a `prefix`).
 * @cssprop --bk-input-number-font-size - Text size (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-number-padding - Space between the box edge and the buttons, or the text with `steppers="none"` (default --bk-field-button-inset, else --bk-space-0|1|1-5 by size).
 * @cssprop --bk-input-number-button-size - Size of the − and + buttons (default: box height minus the padding).
 * @cssprop --bk-input-number-button-radius - Corners of the buttons (default: the radius of the box minus the border and the padding, so the corners are concentric).
 * @cssprop --bk-input-number-button-fg - Icon colour of the buttons (default --bk-text-muted).
 * @cssprop --bk-input-number-button-hover - Button background on hover (default --bk-hover).
 * @cssprop --bk-input-number-button-pressed - Button background while pressed (default --bk-pressed).
 * @cssprop --bk-field-* - Shared field tokens (see `bk-input-text`): bg, fg, border, border-hover, border-focus, focus-ring, radius, border-width, height-{sm|md|lg}, placeholder, disabled-bg, label-*, hint-color, error-color, affix-color, button-* (the clear button).
 * @cssprop --bk-field-label-width - Width of the label column with `label-position="start"` (default --bk-measure-min). A long label wraps.
 * @cssprop --bk-field-label-gap - Gap between the label column and the control with `label-position="start"` (default --bk-space-3).
 * @fires {Event} input - When an edit or a step changes the value, and when the field is cleared. Typed text that results in the same value (above `max` while the value is `max`) fires no event.
 * @fires {Event} change - When a value is committed: blur or Enter after typing, every step, clearing.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-number
 * @keyboard ↑, ↓ - Increase or decrease by `step`.
 * @keyboard PageUp, PageDown - Increase or decrease by 10 steps.
 * @keyboard Home, End - Go to `min` or `max`, where set.
 * @keyboard Enter - Commit the text (fires `change`); in a form, submit it.
 * @a11y WAI-ARIA APG spinbutton: the input has `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext` (the formatted value with its unit). The stepper buttons are out of the tab order: the arrow keys do the same. `scrub` is a pointer extra.
 */
export declare class BkInputNumber extends TextField {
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
            useDefault: boolean;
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
        labelPosition: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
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
        scrub: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        steppers: {
            reflect: boolean;
            useDefault: boolean;
        };
        enterKeyHint: {
            attribute: string;
        };
        formatOptions: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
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
    /** Hint text that shows while the field is empty. */
    placeholder: string | undefined;
    /** The user cannot change the value, but can still focus and select it. */
    readonly: boolean;
    /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint` (`enter`, `done`, `go`, `next`, `previous`, `search`, `send`). */
    enterKeyHint: string;
    /** `auto` shows the − and + buttons (default); `none` hides them. The keys and `scrub` still work. */
    steppers: "auto" | "none";
    /** A drag on the label changes the value (see the class description). */
    scrub: boolean;
    /**
     * Intl.NumberFormat options for the printed number (grouping, unit, currency, percent); parsing ignores the extra text
     * and reads a percent as a fraction ("80" → 0.8). An amount groups its thousands ("4.500 €"): a currency or a unit, or a
     * field with `prefix` or `suffix`. A plain number groups from five digits on ("12.345"), not below ("2026"); `useGrouping` changes that.
     * The field shows as many decimals as `step` has ("140,0" with `step="0.1"`). `{ minimumFractionDigits: 0 }` shows only
     * the decimals that the value needs ("140", "230,1").
     */
    formatOptions: Intl.NumberFormatOptions | undefined;
    /** Accessible name of the − button (default i18n `decrease`). */
    decreaseLabel: string | undefined;
    /** Accessible name of the + button (default i18n `increase`). */
    increaseLabel: string | undefined;
    /** The text in the field; differs from the formatted value while the user types. */
    private text;
    /** Initial value, restored on form reset. The default is the `value` attribute. */
    defaultValue: string;
    private editing;
    /** The value at the last commit, so `change` only fires for a real change. */
    private committed;
    /** The value after the last typed character. Another value while the user types comes from the app. */
    private lastInput;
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
    /** Pixels of drag for one step. */
    private static scrubDistance;
    /** A drag that starts on the label of a `scrub` field. */
    private onScrubStart;
    /** Turns the typed text into the value: clamped, snapped and printed. */
    private commitText;
    private onInput;
    /**
     * The browser sends no native change when the user restores the old text. The editing ends here then. A value that the
     * app set meanwhile stays, and the field shows it.
     */
    private onBlur;
    private onChange;
    private onKeydown;
    protected get filled(): boolean;
    protected get changeable(): boolean;
    protected emptyValue(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-number": BkInputNumber;
    }
}
//# sourceMappingURL=bk-input-number.d.ts.map