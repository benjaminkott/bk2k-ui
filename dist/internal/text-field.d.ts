import { nothing, type CSSResultGroup, type TemplateResult } from "lit";
import { LocalizeController } from "../i18n.js";
import { FormControl } from "./form-control.js";
import "../components/bk-icon.js";
import "../icons/set/close.js";
import "#bk/i18n/parts/en/internal/text-field.js";
import "#bk/i18n/parts/de/internal/text-field.js";
import "#bk/i18n/parts/load/internal/text-field.js";
/**
 * Styles of the extras inside a text box (see TextField): the native text control, the leading
 * icon, the `prefix`/`suffix` text and the small buttons (class="action", for example the clear button).
 * Text size: `--_bk-text-field-fs`, from `size` (--bk-type-small, --bk-type-body, --bk-type-lead); a component
 * puts its own font-size token on top with the hook `--_bk-text-field-font-size` on the host.
 * Shared tokens: --bk-field-icon-size, --bk-field-affix-color, --bk-field-button-size|fg|hover-bg|pressed-bg|radius.
 */
export declare const textFieldStyles: import("lit").CSSResult;
/**
 * Base class of the fields that show a text box: `bk-input-text`, `bk-input-number`, `bk-input-time`,
 * `bk-input-date`, `bk-input-date-range`, `bk-input-color`, and through ChoiceField
 * `bk-select` and `bk-combobox`. It adds to FormControl what every
 * text box has, so the fields look and behave the same:
 *
 * - `label`, `hint` (attribute or slot), `error` around the box (fieldTemplate) and `size` (`sm`, `md`, `lg`).
 * - `label-position`: `top` (default) or `start`, the label before the box on one row (fieldStyles).
 * - The box (controlBox): hover, focus, invalid and disabled states, the size steps.
 * - The `start` slot with the `icon` shorthand, and the `end` slot. Slots have `display: contents`,
 *   so an empty slot takes no space in the box.
 * - `prefix` and `suffix`: short fixed text next to the value (`€`, `mm`, `https://`). The text
 *   is not part of the value. It is aria-hidden; the control gets it in its description. A click
 *   on it focuses the field.
 * - `clearable` with `clear-label`: a clear button while the field has a value. It is not in the
 *   tab order and keeps the focus in the field; it fires `input` and `change`.
 *
 * A subclass renders its box with the helpers (`renderStart`, `renderPrefix`, `renderSuffix`,
 * `renderClear`, `renderEnd`) inside `renderField()`, points the control's aria-describedby at
 * `descriptionIds()` and implements `filled` and `emptyValue()` for the clear button.
 * Styles: `TextField.styles` (base, fieldStyles, fieldWidth, controlBox, controlIcon, interactive,
 * textFieldStyles).
 */
export declare abstract class TextField extends FormControl {
    /** @internal The shared label / box / message template can participate in a field grid. */
    static readonly fieldLayout = true;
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
    };
    static styles: CSSResultGroup;
    /** Visible label of the field. Also its accessible name. */
    label: string;
    /** Help text below the box. */
    hint: string;
    /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
    optional: boolean;
    /** Error text below the box; also marks the field invalid. */
    error: string;
    /** Leading icon name (shorthand for a `<bk-icon>` in the start slot). */
    icon: string | undefined;
    /** The leading icon to show: `icon` by default; a field can give itself one (a search field its magnifier). */
    protected get leadIcon(): string | undefined;
    /** Height: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Fixed text before the value, for example `€` or `https://` (attribute `prefix`). Not part of the value. */
    prefixText: string | undefined;
    /** Fixed text after the value, for example `mm` or `.com` (attribute `suffix`). Not part of the value. */
    suffixText: string | undefined;
    /** Shows a clear button while the field has a value. */
    clearable: boolean;
    /** Accessible name of the clear button (default: i18n `clear`). */
    clearLabel: string | undefined;
    /**
     * `top` (default): the label above the box. `start`: the label before the box on one row, centred on the box;
     * hint and error stay below the box. The label column is `--bk-field-label-width` wide.
     */
    labelPosition: "top" | "start";
    protected readonly i18n: LocalizeController;
    constructor();
    /** True while the field has something the clear button can remove (a value or typed text). */
    protected abstract get filled(): boolean;
    /**
     * Empties the value and the text in the box. Fires no events. Returns false when the value
     * stays the same (only typed text went away): then `clear()` fires no `input` and `change`.
     */
    protected abstract emptyValue(): void | false;
    /** The user can change the value. Fields with `readonly` add it. */
    protected get changeable(): boolean;
    /** The text under the box: the `error`, else the validation message. */
    protected get errorText(): string;
    /** The field shows the invalid state. */
    protected get showInvalid(): boolean;
    /** Class of the box: `box`, plus `has-error` while invalid. */
    protected get boxClass(): "box" | "box has-error";
    /** Shows prefix and suffix. bk-input-text turns them off for `multiline`. */
    protected get showAffixes(): boolean;
    /** The aria-describedby ids of the control: prefix, suffix, hint or error, then `extra`. */
    protected descriptionIds(...extra: (string | undefined)[]): string | undefined;
    /** Empties the field like a user edit: the focus goes to (or stays in) the field, `input` and `change` fire. */
    protected clear(): void;
    /** Keeps the focus where it is: the buttons in the box are for the pointer. */
    protected keepFocus(e: PointerEvent): void;
    /** A click on the prefix or suffix puts the caret into the field. */
    private onAffixPointerdown;
    private onClear;
    /** Content comes before the value in the box: an icon, the `start` slot or a prefix. */
    protected get hasLead(): boolean;
    protected renderStart(): TemplateResult<1>;
    protected renderEnd(): TemplateResult<1>;
    protected renderPrefix(): typeof nothing | TemplateResult<1>;
    protected renderSuffix(): typeof nothing | TemplateResult<1>;
    /** The field has a clear button: `clearable` by default; a field can give itself one (a search combobox). */
    protected get hasClear(): boolean;
    /** The clear button is in the tab order. Off by default: a key of the field empties it too. */
    protected get clearTabbable(): boolean;
    protected renderClear(): typeof nothing | TemplateResult<1>;
    /** Label, box, hint and error. `labelFor` is the id of the element the `<label>` points at. */
    protected renderField(box: TemplateResult, o?: {
        labelFor?: string;
        footEnd?: TemplateResult;
    }): TemplateResult<1>;
}
//# sourceMappingURL=text-field.d.ts.map