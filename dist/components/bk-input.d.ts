import { type PropertyValues } from "lit";
import { TextField } from "../internal/text-field.js";
import "./bk-icon.js";
/**
 * Text input with optional label, hint and error. Set `multiline` for a textarea.
 *
 * Form-associated: `name`, `required`, `minlength`, `pattern` etc. take part in form submit and
 * validation like a native input. Fires native-style `input` and `change` events; read
 * `event.target.value`.
 *
 * `type` takes the text types of the native input: `text` (default), `email`, `password`,
 * `search`, `url`, `tel`. A `search` field shows a magnifier at the start; its own `icon`
 * replaces it, `icon=""` removes it. The other native types show browser UI that can not be styled, so
 * bk-input renders them as `text` and warns once per type. Use the component for the value
 * instead: `<bk-number-field>` (number), `<bk-date-picker>` (date, month, week),
 * `<bk-time-field>` (time), `<bk-date-picker>` and `<bk-time-field>` side by side
 * (datetime-local), `<bk-color-picker>` (color), `<bk-slider>` (range), `<bk-file-drop>` (file),
 * `<bk-checkbox>` (checkbox), `<bk-radio-group>` (radio).
 *
 * Extras inside the box (the shared text field extras, also on `bk-number-field`,
 * `bk-time-field`, `bk-date-picker`, `bk-date-range-picker` and `bk-color-picker`):
 * - `clearable` shows a clear button while the field has a value. The button is not in the tab
 *   order (like the native search cancel button and the steppers of `bk-number-field`): keyboard
 *   users clear with Escape in a `type="search"` field, or select all and delete. Escape in a
 *   search field clears it with or without `clearable`, like the native search field. The native
 *   cancel button of search fields never shows: it is unstyled browser UI.
 * - `prefix` and `suffix` show short fixed text (`€`, `mm`, `https://`) next to the value. The
 *   text is not part of the value; screen readers get it as part of the field description.
 *   For icons or buttons use the `start` and `end` slots. Not shown with `multiline`.
 *
 * Extras of bk-input only:
 * - `type="password"` always shows a reveal toggle (a toggle button with `aria-pressed`), as Edge
 *   does natively; Edge's own reveal button is hidden. The toggle is in the tab order, because
 *   keyboard users have no other way to show the password. There is no option for it
 *   (composable over configurable); to remove it, hide the part: `bk-input::part(reveal-button) { display: none }`.
 *   Form reset hides the password again.
 * - `counter` shows the number of characters below the box, at the end: `12 / 80` with
 *   `maxlength`, else only the count. Screen readers get the count in the description and hear
 *   "N characters left" only near the limit (at most 10 % or 5 characters left).
 * - `autogrow` (with `multiline`) lets the textarea grow with its content, from `rows` lines
 *   (default 2) up to `max-rows`, and then scroll.
 *
 * @slot start - Leading content inside the box, e.g. a `<bk-icon>`.
 * @slot end - Trailing content inside the box, e.g. a `<bk-icon-button>`.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart input - The native `<input>` or `<textarea>`.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart reveal-button - The show-password toggle of `type="password"`.
 * @csspart counter - The character counter of `counter`.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-font-size - Text size inside the box (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-mono-font - Font of the value with `mono` (default --bk-font-mono).
 * @cssprop --bk-input-textarea-min-height - Minimum textarea height (default 5lh; with `autogrow` the `rows` lines).
 * @cssprop --bk-input-affix-color - Colour of the `prefix` and `suffix` text (default --bk-field-affix-color, else --bk-text-muted).
 * @cssprop --bk-input-button-size - Size of the clear and reveal buttons (default --bk-field-button-size, else the icon plus --bk-space-1 on each side, at least --bk-target-min).
 * @cssprop --bk-input-button-fg - Icon colour of the clear and reveal buttons (default --bk-field-button-fg, else --bk-text-muted).
 * @cssprop --bk-input-button-hover-bg - Hover background of the buttons (default --bk-field-button-hover-bg, else --bk-hover).
 * @cssprop --bk-input-button-pressed-bg - Pressed background of the buttons (default --bk-field-button-pressed-bg, else --bk-pressed).
 * @cssprop --bk-input-button-radius - Corner radius of the buttons (default --bk-field-button-radius, else --bk-radius-sm).
 * @cssprop --bk-input-counter-color - Colour of the character counter (default --bk-text-muted).
 * @cssprop --bk-input-counter-limit-color - Colour of the counter at or over `maxlength` (default --bk-warning-text).
 * @cssprop --bk-field-* - Shared field tokens of every text box: bg (default --bk-surface), fg, border, border-hover (default --bk-line-hover), border-focus (default: unchanged), focus-ring (default --bk-focus-ring), radius, border-width, height-{sm|md|lg} (default --bk-control-*), padding-*, gap-inline, placeholder, disabled-bg (default --bk-layer-sunken-bg), label-*, required-color, hint-color, error-color, affix-color (default --bk-text-muted), button-{size|fg|hover-bg|pressed-bg|radius} (the clear button).
 * @fires input - On every edit.
 * @fires change - When an edit is committed (blur or Enter), and when the field is cleared.
 *
 * @tag bk-input
 */
export declare class BkInput extends TextField {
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
        type: {
            reflect: boolean;
        };
        placeholder: {};
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        multiline: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        mono: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        rows: {
            type: NumberConstructor;
        };
        autocomplete: {};
        inputmode: {};
        minlength: {
            type: NumberConstructor;
        };
        maxlength: {
            type: NumberConstructor;
        };
        pattern: {};
        autofocus: {
            type: BooleanConstructor;
        };
        revealLabel: {
            attribute: string;
        };
        counter: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        autogrow: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        maxRows: {
            type: NumberConstructor;
            attribute: string;
        };
        revealed: {
            state: boolean;
        };
    };
    value: string;
    /** Text type of the native input: `text` (default), `email`, `password`, `search`, `url`, `tel`. Other types render as `text` (see the class description). */
    type: string;
    /** A search field shows a magnifier unless it has its own `icon`; `icon=""` shows none. */
    protected get leadIcon(): string | undefined;
    placeholder: string | undefined;
    readonly: boolean;
    /** Renders a `<textarea>`. */
    multiline: boolean;
    /** Shows the value in the monospace font, with tabular numbers: code, keys, IDs, hashes. */
    mono: boolean;
    rows: number | undefined;
    autocomplete: AutoFill | undefined;
    inputmode: string | undefined;
    minlength: number | undefined;
    maxlength: number | undefined;
    pattern: string | undefined;
    autofocus: boolean;
    /** Accessible name of the show-password toggle (default: i18n `showPassword`). */
    revealLabel: string | undefined;
    /** Shows the character count below the box (`12 / 80` with `maxlength`). */
    counter: boolean;
    /** With `multiline`: the textarea grows with its content up to `max-rows`. */
    autogrow: boolean;
    /** With `autogrow`: the most lines before the textarea scrolls. */
    maxRows: number | undefined;
    /** The password shows as plain text. */
    private revealed;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResultGroup[];
    protected get control(): HTMLInputElement | HTMLTextAreaElement | null;
    protected formValue(): string;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected get filled(): boolean;
    protected get editable(): boolean;
    protected get showAffixes(): boolean;
    protected emptyValue(): void;
    /** The native type: a text type, else `text`. */
    private get nativeType();
    protected willUpdate(changed: PropertyValues): void;
    private get native();
    /** Focuses the native control. */
    focus(options?: FocusOptions): void;
    blur(): void;
    /** Selects all text. */
    select(): void;
    get selectionStart(): number | null;
    get selectionEnd(): number | null;
    setSelectionRange(start: number, end: number, direction?: "forward" | "backward" | "none"): void;
    setRangeText(text: string, start?: number, end?: number, mode?: SelectionMode): void;
    private onInput;
    /** Browsers without `field-sizing` (Firefox): set the textarea height from its content. */
    private growFallback;
    private static fieldSizing;
    protected firstUpdated(): void;
    /** Switches the password between hidden and plain text and keeps caret and selection. */
    private toggleReveal;
    /** Enter submits the form, like a native single-line input (implicit submission). Escape clears a search field. */
    private onKeydown;
    private onChange;
    /** The counter: visible text, its description and the announcement near the limit. */
    private counterParts;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input": BkInput;
    }
}
//# sourceMappingURL=bk-input.d.ts.map