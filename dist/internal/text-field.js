import { css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { emit } from "./events.js";
import { describedBy, fieldTemplate } from "./field.js";
import { FormControl } from "./form-control.js";
import { base, controlBox, controlIcon, fieldStyles, fieldWidth, interactive } from "./styles.js";
import "../components/bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/close.js";
// end of icons
/**
 * Styles of the extras inside a text box (see TextField): the native text control, the leading
 * icon, the `prefix`/`suffix` text and the small buttons (class="action", for example the clear button).
 * Text size: `--_bk-text-field-fs`, from `size` (--bk-type-small, --bk-type-body, --bk-type-lead); a component
 * puts its own font-size token on top with the hook `--_bk-text-field-font-size` on the host.
 * Shared tokens: --bk-field-affix-color, --bk-field-button-size|fg|hover-bg|pressed-bg|radius.
 */
export const textFieldStyles = css `
  /* --_bk-text-field-font-size does not inherit from a field around this one: each field sets its own. */
  :host { display: block; --_bk-text-field-font-size: initial; --_bk-text-field-fs: var(--_bk-text-field-font-size, var(--bk-type-body)); }
  :host([size="sm"]) { --_bk-text-field-fs: var(--_bk-text-field-font-size, var(--bk-type-small)); }
  :host([size="lg"]) { --_bk-text-field-fs: var(--_bk-text-field-font-size, var(--bk-type-lead)); }
  input, textarea {
    flex: 1; min-width: 0; width: 100%; padding: 0; margin: 0; border: 0; outline: 0; background: none;
    color: inherit; font: inherit; font-size: max(var(--_bk-text-field-fs), var(--bk-field-font-min, 0px));
  }
  bk-icon.lead, ::slotted(bk-icon) { color: var(--bk-text-muted); --bk-icon-size: var(--_bk-control-icon); }
  .affix {
    flex: none; font-size: max(var(--_bk-text-field-fs), var(--bk-field-font-min, 0px)); color: var(--bk-field-affix-color, var(--bk-text-muted));
    white-space: nowrap; user-select: none; cursor: text;
  }
  .action {
    --_bk-interactive-hover: var(--bk-field-button-hover-bg, var(--bk-hover));
    --_bk-interactive-pressed: var(--bk-field-button-pressed-bg, var(--bk-pressed));
    --_bk-text-field-size: var(--bk-field-button-size, var(--_bk-control-box-button-size));
    flex: none; display: grid; place-items: center; width: var(--_bk-text-field-size); height: var(--_bk-text-field-size); padding: 0; margin: 0; border: 0;
    border-radius: var(--bk-field-button-radius, var(--_bk-control-box-button-radius)); background: transparent;
    color: var(--bk-field-button-fg, var(--bk-text-muted)); font: inherit;
  }
  .action bk-icon { color: inherit; --bk-icon-size: var(--_bk-control-icon); }
  /* The visible button keeps its size. On a coarse pointer the hit area grows up and down only: buttons sit side by side. */
  .action { position: relative; }
  .action::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
  /* Focus shows once: a focused button inside the box rings itself, the box stays calm. */
  .box:has(.action:focus) {
    border-color: var(--bk-field-border, var(--bk-line-strong)); box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
  }
  @media (forced-colors: active) { .action { color: ButtonText; } .action:disabled { color: GrayText; } }
`;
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
export class TextField extends FormControl {
    static properties = {
        ...FormControl.properties,
        optional: { type: Boolean, reflect: true },
        label: {},
        hint: {},
        error: {},
        icon: {},
        size: { reflect: true, useDefault: true },
        prefixText: { attribute: "prefix" },
        suffixText: { attribute: "suffix" },
        clearable: { type: Boolean, reflect: true },
        clearLabel: { attribute: "clear-label" },
        labelPosition: { attribute: "label-position", reflect: true, useDefault: true },
    };
    static styles = [base, fieldStyles, fieldWidth, controlBox, controlIcon, interactive, textFieldStyles];
    /** The leading icon to show: `icon` by default; a field can give itself one (a search field its magnifier). */
    get leadIcon() {
        return this.icon;
    }
    i18n = new LocalizeController(this);
    constructor() {
        super();
        this.optional = false;
        this.label = "";
        this.hint = "";
        this.error = "";
        this.size = "md";
        this.clearable = false;
        this.labelPosition = "top";
    }
    /** The user can change the value. Fields with `readonly` add it. */
    get changeable() {
        return !this.isDisabled;
    }
    /** The text under the box: the `error`, else the validation message. */
    get errorText() {
        return this.error || this.validationText;
    }
    /** The field shows the invalid state. */
    get showInvalid() {
        return this.invalid || !!this.error;
    }
    /** Class of the box: `box`, plus `has-error` while invalid. */
    get boxClass() {
        return this.showInvalid ? "box has-error" : "box";
    }
    /** Shows prefix and suffix. bk-input-text turns them off for `multiline`. */
    get showAffixes() {
        return true;
    }
    /** The aria-describedby ids of the control: prefix, suffix, hint or error, then `extra`. */
    descriptionIds(...extra) {
        const affix = this.showAffixes;
        return [affix && this.prefixText ? "prefix" : undefined, affix && this.suffixText ? "suffix" : undefined,
            describedBy(this.fieldHint(this.hint), this.errorText), ...extra].filter(Boolean).join(" ") || undefined;
    }
    /** Empties the field like a user edit: the focus goes to (or stays in) the field, `input` and `change` fire. */
    clear() {
        if (!this.filled || !this.changeable)
            return;
        const changed = this.emptyValue() !== false;
        this.focus();
        if (!changed)
            return;
        emit(this, "input");
        emit(this, "change");
    }
    /** Keeps the focus where it is: the buttons in the box are for the pointer. */
    keepFocus(e) {
        e.preventDefault();
    }
    /** A click on the prefix or suffix puts the caret into the field. */
    onAffixPointerdown = (e) => {
        e.preventDefault();
        this.focus();
    };
    onClear = () => this.clear();
    renderStart() {
        const icon = this.leadIcon;
        return html `<slot name="start">${icon ? html `<bk-icon class="lead" name=${icon}></bk-icon>` : nothing}</slot>`;
    }
    renderEnd() {
        return html `<slot name="end"></slot>`;
    }
    renderPrefix() {
        return this.showAffixes && this.prefixText
            ? html `<span class="affix" part="prefix" id="prefix" aria-hidden="true" @pointerdown=${this.onAffixPointerdown}>${this.prefixText}</span>`
            : nothing;
    }
    renderSuffix() {
        return this.showAffixes && this.suffixText
            ? html `<span class="affix" part="suffix" id="suffix" aria-hidden="true" @pointerdown=${this.onAffixPointerdown}>${this.suffixText}</span>`
            : nothing;
    }
    /** The field has a clear button: `clearable` by default; a field can give itself one (a search combobox). */
    get hasClear() {
        return this.clearable;
    }
    renderClear() {
        return this.hasClear && this.filled && this.changeable
            ? html `<button class="action interactive clear" part="clear-button" type="button" tabindex="-1"
          aria-label=${this.clearLabel || this.i18n.t("clear")} @pointerdown=${this.keepFocus} @click=${this.onClear}><bk-icon name="close"></bk-icon></button>`
            : nothing;
    }
    /** Label, box, hint and error. `labelFor` is the id of the element the `<label>` points at. */
    renderField(box, o = {}) {
        return fieldTemplate({
            label: this.label, hint: this.fieldHint(this.hint), error: this.errorText, required: this.required, requiredText: this.requiredText, optional: this.optional, optionalText: this.optionalText,
            labelFor: o.labelFor ?? "control", control: box, footEnd: o.footEnd,
        });
    }
}
//# sourceMappingURL=text-field.js.map