import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import "#bk/i18n/parts/en/components/bk-input-code.js";
import "#bk/i18n/parts/de/components/bk-input-code.js";
import "#bk/i18n/parts/load/components/bk-input-code.js";
/**
 * A one-time code field: one box for each character, for the code of an e-mail, a text message or an
 * authenticator app.
 *
 * ```html
 * <bk-input-code name="otp" label="Verification code" length="6"></bk-input-code>
 * ```
 *
 * Typing a character moves to the next box. Backspace clears the box, or moves back and clears the
 * previous one when the box is empty. The arrow keys, Home and End move between the boxes. Pasting a
 * code (or an autofill of the browser) distributes it over the boxes. The default `inputmode` is
 * `numeric`: the field accepts digits only, and the phone shows the number pad. `text` or
 * `latin` accept letters and digits as well. Every box has `autocomplete="one-time-code"`, so
 * phones offer the code from a text message.
 *
 * Form-associated: submits `name=code`, resets to the `value` attribute and follows a disabled
 * `<fieldset>`. A code that is not complete is invalid (`tooShort`); with `required` an empty field
 * is invalid too. Fires `input` on each edit and `change` when the code is complete (and when a
 * complete code changes).
 *
 * i18n keys: `codeCharacter` (name of one box: "Character 2 of 6"), `invalidValue`.
 *
 * @csspart field - Wrapper of label, boxes and hint.
 * @csspart label - The label.
 * @csspart group - The row of boxes (`role="group"`).
 * @csspart box - One box (a native `<input>`).
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-code-gap - Space between the boxes (default --bk-space-2).
 * @cssprop --bk-input-code-width - Width of a box (default from `size`: --bk-control-sm|md|lg, so a box is square).
 * @cssprop --bk-input-code-font-size - Text size in the boxes (default --bk-type-lead).
 * @cssprop --bk-input-code-font-weight - Text weight in the boxes (default --bk-weight-medium).
 * @cssprop --bk-field-* - Shared field tokens: bg, fg, border, border-hover, border-focus, focus-ring, radius, border-width, height-{sm|md|lg}, label-*, hint-color, error-color.
 * @fires {Event} input - On every edit.
 * @fires {Event} change - The code becomes complete, or a complete code changes.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-code
 * @keyboard Any character - Fill the box and move to the next box.
 * @keyboard Backspace - Clear the box. In an empty box: clear the box before it and move there.
 * @keyboard Delete - Clear the box.
 * @keyboard ←, → - Move to the previous or next box; the arrows follow the writing direction.
 * @keyboard Home, End - Move to the first or last box.
 * @a11y The boxes are native inputs in a `group` that has the name of the field. Each box has its own name ("Character 2 of 6"). Only one box is in the tab order.
 */
export declare class BkInputCode extends FormControl {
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
        value: {};
        length: {
            type: NumberConstructor;
        };
        label: {};
        hint: {};
        error: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        inputmode: {};
        autofocus: {
            type: BooleanConstructor;
        };
    };
    /** The code typed so far (up to `length` characters). */
    value: string;
    /** Number of characters (default 6). */
    length: number;
    /** Visible label. Also the accessible name of the group. */
    label: string;
    /** Help text below the boxes. */
    hint: string;
    /** Error text below the boxes; it also shows the boxes in the error colour. */
    error: string;
    /** `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Virtual keyboard and accepted characters: `numeric` (default, digits only), `text` or `latin` (letters and digits). */
    inputmode: string;
    /** Focuses the first box when the field connects. */
    autofocus: boolean;
    /** Initial value, restored on form reset. The default is the `value` attribute. */
    defaultValue: string | undefined;
    private readonly i18n;
    private completeValue;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    private get cap();
    private get digitsOnly();
    /** Keeps the characters the field accepts, in order, at most `max`. */
    private clean;
    willUpdate(changed: PropertyValues): void;
    protected get control(): HTMLInputElement | null;
    protected formValue(): string;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: {
            valueMissing: boolean;
            tooShort?: undefined;
        };
        message: string;
    } | {
        flags: {
            valueMissing?: undefined;
            tooShort?: undefined;
        };
        message: string;
    } | {
        flags: {
            valueMissing?: undefined;
            tooShort: boolean;
        };
        message: string;
    };
    private box;
    focus(options?: FocusOptions): void;
    /** Focuses the box `i` and selects its character, after the next render. */
    private goTo;
    /** Writes `text` over the boxes from `at` on (never past the end of the code); returns the box to focus next. */
    private spread;
    /** Removes the character of box `i`; the ones after it move up. */
    private removeAt;
    private commit;
    /** The characters, one per box (an empty string for a box without one). */
    private get chars();
    private onInput;
    private onKeydown;
    private onPaste;
    protected updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-code": BkInputCode;
    }
}
//# sourceMappingURL=bk-input-code.d.ts.map