import { type PropertyValues } from "lit";
import { TextField } from "../internal/text-field.js";
import type { BkChip } from "./bk-chip.js";
import "./bk-chip.js";
import "#bk/i18n/parts/en/components/bk-input-tags.js";
import "#bk/i18n/parts/de/components/bk-input-tags.js";
import "#bk/i18n/parts/load/components/bk-input-tags.js";
/** `detail` of the `add` event: the text that the user wants to add as a tag. */
export type InputTagsAddDetail = {
    value: string;
};
/** `detail` of the `remove` event: the value of the tag, and the slotted chip (undefined for a chip of the element). */
export type InputTagsRemoveDetail = {
    value: string;
    chip?: BkChip;
};
/**
 * A text field for a list of short values, for example the tags of a record. Each value shows as a `<bk-chip>` before
 * the text. The user types a value and adds it with Enter or a comma.
 *
 * ```html
 * <bk-input-tags label="Tags" name="tags" placeholder="Add a tag…"></bk-input-tags>
 * ```
 *
 * - **Value**: `values` is the list of values, in the order the user added them. A value that is already in the list
 *   is not added again. The compare is case-sensitive: "Design" and "design" are two values.
 * - **Keyboard**: Enter or a comma adds the typed text. Backspace in the empty text removes the last tag. When the
 *   field loses focus, the field adds the typed text. A pasted list (parts with a comma, a semicolon or a line break
 *   between them) adds one tag for each part.
 * - **Separators**: `separators` sets the characters that end a value when the user types them and that split a
 *   pasted list, for example `separators=", ;"`. A space in it stands for any white space. A pasted list also splits at
 *   line breaks and tabs.
 * - **Limit**: `max` sets the highest number of values. More values are not valid (`validity.rangeOverflow`). The field
 *   cuts off nothing and still adds a value over the limit, so the user can select which tags to remove. To refuse a value
 *   at the limit, cancel the `add` event.
 * - **Counter**: `counter` shows the number of values below the box, at the end: `3 / 10` with `max`, else only the
 *   count. It turns to the warning colour from 90 % of `max` and to the danger colour at the limit or over it. Screen
 *   readers read the count in the description of the field and hear it once at 90 % and once at the limit. A
 *   `removed` chip does not count.
 * - **Events**: before the field adds a value, it fires a cancelable `add` event (`detail.value`). Before it removes a
 *   value (Backspace or the remove button of a chip), it fires a cancelable `remove` event (`detail.value`). Cancel the
 *   event to keep the list as it is, for example for a value that is not valid. The typed text of a cancelled `add`
 *   stays in the field. After a change of `values`, the field fires `input` and `change`.
 * - **Slotted chips**: put `<bk-chip>` elements in the default slot, and the field shows them instead of its own
 *   chips. The app then controls the chips: the field adds and removes no chip itself. `add` and `remove`
 *   (`detail.chip` is the chip) tell the app what the user wants. The app adds a chip, removes it, or marks it
 *   (`removed`, `tone="success"`), for example in a diff of tags. The value is the text of each chip that is not
 *   `removed`. The field stops the `remove` event of a slotted chip and fires its own `remove` (`detail.chip` is the
 *   chip), so a listener on the field gets one shape for Backspace and for the remove button. A listener on the chip
 *   still gets the event of the chip. The `restore` event of a `removed` chip bubbles to the app unchanged: its target
 *   is the chip. Give the chips `removable` and the `size` of the field. Without slotted chips, the field shows
 *   `values` again.
 * - **Forms**: form-associated like a native control: `name`, `values` (one entry for each value), `required` (an empty
 *   list is not valid), reset (to the values at the first connection), disabled fieldsets, `<label for>`.
 * - **Box**: the shared text box of `<bk-input-text>`: `label`, `hint`, `error`, `size`, the `icon` attribute and the
 *   `start` slot, `prefix` and `suffix` (the prefix comes before the tags), the `end` slot and `clearable`. The clear
 *   button empties the typed text and the values of the field (not slotted chips).
 *
 * i18n keys: `valueRequired`, `valuesAtMost`, `characterCount`, `valueCountLabel`, `valuesLeft`, `clear`; the chips use `removeItem` and `restoreItem`. `clear-label` overrides the name of
 * the clear button.
 *
 * @tag bk-input-tags
 * @keyboard Enter, Comma - Add the typed text as a tag. Enter in an empty field submits the form. `separators` sets other keys than the comma.
 * @keyboard Backspace - In an empty field, remove the last tag (not a `removed` chip).
 * @a11y A native text `<input>` with its `<label>`. The description of the input lists the values and has the count of `counter`. The remove button of each chip is a native button in the tab order, named "Remove {item}" ("Restore {item}" on a `removed` chip). The clear button is not in the tab order.
 * @fires {Event} restore - The `restore` event of a slotted `removed` chip, unchanged (the chip is the target).
 * @slot - `<bk-chip>` elements that the app controls (see "Slotted chips").
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart input - The text `<input>`.
 * @csspart tag - Each value of the field (a `<bk-chip>`). Slotted chips are not parts.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart counter - The counter of `counter`.
 * @csspart hint - Hint text under the box.
 * @csspart error - Error text.
 * @cssprop --bk-input-tags-font-size - Text size in the box (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-tags-tag-gap - Space between the tags and the text (default --bk-space-1).
 * @cssprop --bk-input-tags-tags-padding - Padding of the box with tags above, below and before the first chip (default the inset of a button in a field: --bk-field-button-inset, else --bk-space-0 / --bk-space-1 / --bk-space-1-5 by size).
 * @cssprop --bk-input-tags-input-min-width - Narrowest text field next to the tags before it wraps (default --bk-target-min).
 * @cssprop --bk-input-counter-color - Colour of the counter (default --bk-field-hint-color, else --bk-text-muted).
 * @cssprop --bk-input-counter-warning-color - Colour of the counter from 90 % of `max` (default --bk-warning-text).
 * @cssprop --bk-input-counter-limit-color - Colour of the counter at or over `max` (default --bk-danger-text).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {CustomEvent<InputTagsAddDetail>} add - The user adds a value (Enter, comma, paste, blur). Cancelable: cancel it to keep the list as it is. It bubbles and is composed.
 * @fires {CustomEvent<InputTagsRemoveDetail>} remove - The user removes a value (Backspace, or the remove button of a chip of the field). Cancelable. It bubbles and is composed. With slotted chips, `detail.chip` is the chip. The field stops the `remove` event of a slotted chip at the field and fires this event instead.
 * @fires {Event} input - When the values of the field change by the user (added, removed, cleared).
 * @fires {Event} change - When the values of the field change by the user.
 */
export declare class BkInputTags extends TextField {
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
        values: {
            attribute: boolean;
            noAccessor: boolean;
        };
        placeholder: {};
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        enterKeyHint: {
            attribute: string;
        };
        separators: {};
        max: {
            type: NumberConstructor;
        };
        counter: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        text: {
            state: boolean;
        };
    };
    static styles: import("lit").CSSResultGroup[];
    /** Text shown while the field has no tags. */
    placeholder: string | undefined;
    /** Shows the values, but the user cannot change them. */
    readonly: boolean;
    /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint`: `enter`, `done`, `go`, `next`, `previous`, `search`, `send`. */
    enterKeyHint: string;
    /**
     * The characters that end a value when the user types them, and that split a pasted list. A space stands for any
     * white space. Default: a typed comma; a pasted list splits at commas and semicolons. A pasted list also splits at
     * line breaks and tabs.
     */
    separators: string | undefined;
    /** The highest number of values. More values are not valid (`rangeOverflow`), but the field keeps them. */
    max: number | undefined;
    /** Shows the number of values below the box (`3 / 10` with `max`). */
    counter: boolean;
    /** The typed text that is not a tag yet. */
    private text;
    /** The values of the field when it has no slotted chips. */
    private own;
    /** The values at the first connection, restored on form reset. */
    defaultValues: string[];
    private connectedOnce;
    private observer;
    private split;
    private counterState;
    constructor();
    /** The slotted `<bk-chip>` elements, in their order. */
    private get chips();
    /** The app controls the chips: the default slot has `<bk-chip>` elements. */
    private get controlled();
    /** The values: the text of the slotted chips that are not `removed`, else the values of the field. */
    get values(): string[];
    set values(v: string[]);
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected get control(): HTMLInputElement | null;
    focus(options?: FocusOptions): void;
    blur(): void;
    protected get changeable(): boolean;
    protected formValue(): FormData | null;
    protected formState(): string;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    protected get filled(): boolean;
    protected emptyValue(): false | undefined;
    /** Sets the values of the field after a user action; fires `input` and `change` when they changed. */
    private commit;
    /**
     * Asks to add each of `values`: a cancelable `add` for each value that is not in the list yet. Without slotted
     * chips the field adds the values that nobody cancelled. Returns the cancelled values.
     */
    private addValues;
    /** Adds the typed text as a tag. A cancelled `add` keeps the text in the field. */
    private addTyped;
    /** Asks to remove `value`: a cancelable `remove`. Without slotted chips the field removes it. */
    private removeValue;
    /** The last tag that is not `removed`: the value and the slotted chip. */
    private get lastTag();
    private onInput;
    private onKeydown;
    /** A pasted list adds one tag for each part. The parts with a cancelled `add` stay in the field as text. */
    private onPaste;
    private onFocusOut;
    /** A click in the box puts the caret into the text. Chips, the clear button and the `end` slot content have their own action. */
    private onBoxClick;
    /** The remove button of a slotted chip: the field stops the event of the chip and fires its own `remove`. */
    private onSlottedRemove;
    private onTagRemove;
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-tags": BkInputTags;
    }
}
//# sourceMappingURL=bk-input-tags.d.ts.map