import { TextField } from "../internal/text-field.js";
import "./bk-icon.js";
import "./bk-kbd.js";
import "#bk/i18n/parts/en/components/bk-input-shortcut.js";
import "#bk/i18n/parts/de/components/bk-input-shortcut.js";
import "#bk/i18n/parts/load/components/bk-input-shortcut.js";
/**
 * A field that records a keyboard shortcut: the user presses the keys, and the field shows them as `<bk-kbd>` does.
 *
 * ```html
 * <bk-input-shortcut name="keys" label="Shortcut" value="Ctrl+Shift+M" clearable></bk-input-shortcut>
 * ```
 *
 * The value is a key string in the notation of `<bk-kbd>` and of `registerShortcuts()`: `Ctrl`, `Alt`, `Shift` and `Meta`,
 * then one key, joined by "+". An app can set every key string, also one with `Mod`. The field records the modifiers
 * that the user holds, never `Mod`. `keysOfEvent()` in `shortcuts.js` describes how the field names a key on other
 * keyboard layouts.
 *
 * The field listens only while it has the focus. Then it takes each key press: no shortcut of `onShortcut()` runs, and
 * the key press does not leave the field. Plain Tab, Shift+Tab and Escape are the way out: the field does not record them.
 * The browser and the system keep some keys for themselves, for example Ctrl+W or Alt+F4. No page receives these keys.
 *
 * A shortcut needs Ctrl, Alt or Meta. Shift is enough for a key that types no text (Shift+F5). With `single-key`, each
 * key is a shortcut on its own (F5, M, Space). Without `single-key`, Backspace and Delete empty the field, and Enter submits the form.
 * With `single-key`, the field records these keys, and the clear button of `clearable` is in the tab order.
 *
 * i18n keys: `shortcutPlaceholder`, `shortcutRequired`, `shortcutSet`, `shortcutRemoved`, `shortcutNeedsModifier`,
 * `shortcutKeyUnusable`, `clear`.
 *
 * @slot start - Content in the box before the keys, for example a `<bk-icon>`.
 * @slot end - Content in the box after the keys.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The label.
 * @csspart box - The bordered box.
 * @csspart input - The native `<input>` that has the focus. It covers the keys and is transparent.
 * @csspart keys - The keycaps, the held modifiers or the placeholder.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart hint - Hint text.
 * @csspart error - Error text, and the message after a key press that the field cannot record.
 * @cssprop --bk-input-shortcut-font-size - Text size of the placeholder (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-kbd-* - The tokens of the keycaps, see `<bk-kbd>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user records other keys, and when the field is cleared.
 * @fires {Event} change - When the user records other keys, and when the field is cleared.
 *
 * @tag bk-input-shortcut
 * @keyboard Ctrl, Alt, Meta + any key - Record the keys.
 * @keyboard Backspace, Delete - Empty the field (with `single-key`: record the key).
 * @keyboard Enter - In a form, submit the form (with `single-key`: record the key).
 * @keyboard Tab, Shift + Tab - Leave the field.
 * @keyboard Escape - Not recorded: it closes a dialog around the field.
 * @a11y A native text `<input>` with the name of the field. Its value is the keys in words. A live region announces the recorded keys, the removal, and the reason when the field cannot record a key.
 */
export declare class BkInputShortcut extends TextField {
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
        placeholder: {};
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        singleKey: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        held: {
            state: boolean;
        };
        note: {
            state: boolean;
        };
    };
    /** The keys in the notation of `<bk-kbd>`: `Ctrl+Shift+M`. "" for no shortcut. */
    value: string;
    /** Text shown while the field is empty (default: i18n `shortcutPlaceholder`). */
    placeholder: string | undefined;
    /** Shows the keys, but the user cannot change them. */
    readonly: boolean;
    /** Also accepts one key without a modifier, for example F5 or M. */
    singleKey: boolean;
    /** The modifiers that the user holds now, before the key. */
    private held;
    /** Why the field did not record the last key press. */
    private note;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    private unsubscribe?;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResultGroup[];
    protected get control(): HTMLInputElement | null;
    protected get changeable(): boolean;
    protected get filled(): boolean;
    protected emptyValue(): void;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** The reason for a refused key press shows in the place of the error. */
    protected get errorText(): string;
    private get noteText();
    focus(options?: FocusOptions): void;
    blur(): void;
    private refuse;
    /** The key press is a shortcut: with a modifier that types no text, or any key with `single-key`. */
    private accepts;
    private onKeydown;
    private onKeyup;
    private onBlur;
    /** Text from the clipboard, a drop or a phone keyboard is not a shortcut. */
    private refuseText;
    /** The keys in words. */
    private get spoken();
    private renderKeys;
    /** With `single-key` no key empties the field, so the Tab key reaches the clear button. */
    protected get clearTabbable(): boolean;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-shortcut": BkInputShortcut;
    }
}
//# sourceMappingURL=bk-input-shortcut.d.ts.map