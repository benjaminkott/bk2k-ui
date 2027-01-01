import { css, html, nothing, type CSSResultGroup, type TemplateResult } from "lit";
import { LocalizeController } from "../i18n.js";
import { emit } from "./events.js";
import { describedBy, fieldTemplate } from "./field.js";
import { FormControl } from "./form-control.js";
import { lightDom } from "./server.js";
import { base, controlBox, controlIcon, fieldStyles, fieldWidth, interactive } from "./styles.js";
import "../components/bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/close.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/internal/text-field.js";
import "#bk/i18n/parts/de/internal/text-field.js";
// end of texts

/**
 * Styles of the extras inside a text box (see TextField): the native text control, the leading
 * icon, the `prefix`/`suffix` text and the small buttons (class="action", for example the clear button).
 * Text size: `--_bk-text-field-fs`, from `size` (--bk-type-small, --bk-type-body, --bk-type-lead); a component
 * puts its own font-size token on top with the hook `--_bk-text-field-font-size` on the host.
 * Shared tokens: --bk-field-icon-size, --bk-field-affix-color, --bk-field-button-size|fg|hover-bg|pressed-bg|radius.
 */
export const textFieldStyles = css`
  /* --_bk-text-field-font-size does not inherit from a field around this one: each field sets its own. */
  :host { display: block; --_bk-text-field-font-size: initial; --_bk-text-field-fs: var(--_bk-text-field-font-size, var(--bk-type-body)); }
  :host([size="sm"]) { --_bk-text-field-fs: var(--_bk-text-field-font-size, var(--bk-type-small)); }
  :host([size="lg"]) { --_bk-text-field-fs: var(--_bk-text-field-font-size, var(--bk-type-lead)); }
  input, textarea {
    flex: 1; min-width: 0; width: 100%; padding: 0; margin: 0; border: 0; outline: 0; background: none;
    color: inherit; font: inherit; font-size: max(var(--_bk-text-field-fs), var(--bk-field-font-min, 0px));
  }
  bk-icon.lead, ::slotted(bk-icon) { color: var(--bk-text-muted); --bk-icon-size: var(--bk-field-icon-size, var(--_bk-control-icon)); }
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
  .action bk-icon { color: inherit; --bk-icon-size: var(--bk-field-icon-size, var(--_bk-control-icon)); }
  /* Two buttons side by side are one group: the gap of the box is for the text. The
     microphone keeps the gap: a button of the app in the slot "end" stands beside it. */
  .action + .action:not(.dictate) { margin-inline-start: calc(var(--bk-space-0) - var(--bk-field-gap-inline, var(--bk-space-inline))); }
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
export abstract class TextField extends FormControl {
  /** @internal The shared label / box / message template can participate in a field grid. */
  static readonly fieldLayout = true;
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

  static styles: CSSResultGroup = [base, fieldStyles, fieldWidth, controlBox, controlIcon, interactive, textFieldStyles];

  /** Visible label of the field. Also its accessible name. */
  declare label: string;
  /** Help text below the box. */
  declare hint: string;
  /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
  declare optional: boolean;
  /** Error text below the box; also marks the field invalid. */
  declare error: string;
  /** Leading icon name (shorthand for a `<bk-icon>` in the start slot). */
  declare icon: string | undefined;

  /** The leading icon to show: `icon` by default; a field can give itself one (a search field its magnifier). */
  protected get leadIcon(): string | undefined {
    return this.icon;
  }
  /** Height: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Fixed text before the value, for example `€` or `https://` (attribute `prefix`). Not part of the value. */
  declare prefixText: string | undefined;
  /** Fixed text after the value, for example `mm` or `.com` (attribute `suffix`). Not part of the value. */
  declare suffixText: string | undefined;
  /** Shows a clear button while the field has a value. */
  declare clearable: boolean;
  /** Accessible name of the clear button (default: i18n `clear`). */
  declare clearLabel: string | undefined;
  /**
   * `top` (default): the label above the box. `start`: the label before the box on one row, centred on the box;
   * hint and error stay below the box. The label column is `--bk-field-label-width` wide.
   */
  declare labelPosition: "top" | "start";

  protected readonly i18n = new LocalizeController(this);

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

  /** True while the field has something the clear button can remove (a value or typed text). */
  protected abstract get filled(): boolean;
  /**
   * Empties the value and the text in the box. Fires no events. Returns false when the value
   * stays the same (only typed text went away): then `clear()` fires no `input` and `change`.
   */
  protected abstract emptyValue(): void | false;

  /** The user can change the value. Fields with `readonly` add it. */
  protected get changeable() {
    return !this.isDisabled;
  }

  /** The text under the box: the `error`, else the validation message. */
  protected get errorText() {
    return this.error || this.validationText;
  }

  /** The field shows the invalid state. */
  protected get showInvalid() {
    return this.invalid || !!this.error;
  }

  /** Class of the box: `box`, plus `has-error` while invalid. */
  protected get boxClass() {
    return this.showInvalid ? "box has-error" : "box";
  }

  /** Shows prefix and suffix. bk-input-text turns them off for `multiline`. */
  protected get showAffixes() {
    return true;
  }

  /** The aria-describedby ids of the control: prefix, suffix, hint or error, then `extra`. */
  protected descriptionIds(...extra: (string | undefined)[]) {
    const affix = this.showAffixes;
    return [affix && this.prefixText ? "prefix" : undefined, affix && this.suffixText ? "suffix" : undefined,
      describedBy(this.fieldHint(this.hint), this.errorText), ...extra].filter(Boolean).join(" ") || undefined;
  }

  /** Empties the field like a user edit: the focus goes to (or stays in) the field, `input` and `change` fire. */
  protected clear() {
    if (!this.filled || !this.changeable) return;
    const changed = this.emptyValue() !== false;
    this.focus();
    if (!changed) return;
    emit(this, "input");
    emit(this, "change");
  }

  /** Keeps the focus where it is: the buttons in the box are for the pointer. */
  protected keepFocus(e: PointerEvent) {
    e.preventDefault();
  }

  /** A click on the prefix or suffix puts the caret into the field. */
  private onAffixPointerdown = (e: PointerEvent) => {
    e.preventDefault();
    this.focus();
  };

  private onClear = () => this.clear();

  /** Content comes before the value in the box: an icon, the `start` slot or a prefix. */
  protected get hasLead() {
    if (this.leadIcon || (this.showAffixes && this.prefixText)) return true;
    const host = lightDom(this);
    return !!host && [...host.children].some((c) => c.slot === "start");
  }

  protected renderStart() {
    const icon = this.leadIcon;
    return html`<slot name="start">${icon ? html`<bk-icon class="lead" name=${icon}></bk-icon>` : nothing}</slot>`;
  }

  protected renderEnd() {
    return html`<slot name="end"></slot>`;
  }

  protected renderPrefix() {
    return this.showAffixes && this.prefixText
      ? html`<span class="affix" part="prefix" id="prefix" aria-hidden="true" @pointerdown=${this.onAffixPointerdown}>${this.prefixText}</span>`
      : nothing;
  }

  protected renderSuffix() {
    return this.showAffixes && this.suffixText
      ? html`<span class="affix" part="suffix" id="suffix" aria-hidden="true" @pointerdown=${this.onAffixPointerdown}>${this.suffixText}</span>`
      : nothing;
  }

  /** The field has a clear button: `clearable` by default; a field can give itself one (a search combobox). */
  protected get hasClear() {
    return this.clearable;
  }

  /** The clear button is in the tab order. Off by default: a key of the field empties it too. */
  protected get clearTabbable() {
    return false;
  }

  protected renderClear() {
    return this.hasClear && this.filled && this.changeable
      ? html`<button class="action interactive clear" part="clear-button" type="button" tabindex=${this.clearTabbable ? "0" : "-1"}
          aria-label=${this.clearLabel || this.i18n.t("clear")} @pointerdown=${this.keepFocus} @click=${this.onClear}><bk-icon name="close"></bk-icon></button>`
      : nothing;
  }

  /** Label, box, hint and error. `labelFor` is the id of the element the `<label>` points at. */
  protected renderField(box: TemplateResult, o: { labelFor?: string; footEnd?: TemplateResult } = {}) {
    return fieldTemplate({
      label: this.label, hint: this.fieldHint(this.hint), error: this.errorText, required: this.required, requiredText: this.requiredText, optional: this.optional, optionalText: this.optionalText,
      labelFor: o.labelFor ?? "control", control: box, footEnd: o.footEnd,
    });
  }
}
