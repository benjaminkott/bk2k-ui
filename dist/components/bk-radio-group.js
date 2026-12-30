import { css, html } from "lit";
import { define } from "../internal/define.js";
import { localeOf, translate } from "../i18n.js";
import { emit } from "../internal/events.js";
import { gridStep } from "../internal/grid-step.js";
import { fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { base, fieldStyles } from "../internal/styles.js";
import { BkRadio } from "./bk-radio.js";
import { mutationObserver, lightDom } from "../internal/server.js";
import "#bk/i18n/parts/en/components/bk-radio-group.js";
import "#bk/i18n/parts/de/components/bk-radio-group.js";
import "#bk/i18n/parts/load/components/bk-radio-group.js";
class BkRadioGroup extends FormControl {
  static properties = {
    ...FormControl.properties,
    optional: { type: Boolean, reflect: true },
    value: {},
    label: {},
    hint: {},
    error: {},
    orientation: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    readonly: { type: Boolean, reflect: true },
    activation: { reflect: true, useDefault: true },
    hideControl: { type: Boolean, attribute: "hide-control", reflect: true }
  };
  /** Initial value, restored on form reset. Defaults to the `value` attribute or a checked radio. */
  defaultValue = "";
  radios = [];
  /** A radio has a picture (the state `media`). */
  pictures = false;
  observer = mutationObserver(() => this.requestUpdate());
  constructor() {
    super();
    this.optional = false;
    this.value = "";
    this.label = "";
    this.hint = "";
    this.error = "";
    this.orientation = "vertical";
    this.size = "md";
    this.variant = "default";
    this.readonly = false;
    this.activation = "automatic";
    this.hideControl = false;
    this.addEventListener("click", this.onClick);
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusout", this.onFocusout);
  }
  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue)
      this.defaultValue = this.getAttribute("value") ?? this.value;
    if (!this.defaultValue) {
      const checked = [...lightDom(this)?.children ?? []].find((el) => el.localName === "bk-radio" && el.hasAttribute("checked"));
      if (checked)
        this.value = this.defaultValue = checked.getAttribute("value") ?? "";
    }
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["value", "disabled", "variant"] });
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  static styles = [base, fieldStyles, css`
    :host { display: block; }
    .group {
      display: flex; flex-direction: column; gap: var(--bk-radio-group-gap, var(--bk-space-1));
    }
    :host([variant="card"]) .group { gap: var(--bk-radio-group-gap, var(--bk-space-2)); }
    :host([orientation="horizontal"]) .group {
      flex-direction: row; flex-wrap: wrap; column-gap: var(--bk-radio-group-gap-inline, var(--bk-space-4));
    }
    /* Cards side by side share the row. When they wrap, they keep the columns of a grid, so many short cards (time slots) line up. */
    :host([orientation="horizontal"][variant="card"]) .group {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--bk-radio-group-card-min-width, 7rem)), 1fr));
      column-gap: var(--bk-radio-group-gap-inline, var(--bk-space-2));
    }
    /* Cards with pictures: a card of a row that is not full keeps the width of its column. */
    :host(:state(media)[orientation="horizontal"][variant="card"]) .group {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--bk-radio-group-card-min-width, var(--bk-width-xs))), 1fr));
      gap: var(--bk-radio-group-gap, var(--bk-space-3)) var(--bk-radio-group-gap-inline, var(--bk-space-3));
    }
    :host([orientation="horizontal"][variant="card"]) ::slotted(bk-radio) { min-width: 0; }
    :host([size="sm"]) .label { font-size: var(--bk-field-label-size, var(--bk-type-small)); }
  `];
  get control() {
    return this.renderRoot?.querySelector(".group") ?? null;
  }
  formValue() {
    return this.selected ? this.value : null;
  }
  resetValue() {
    this.value = this.defaultValue;
  }
  restoreValue(state) {
    this.value = state;
  }
  computeValidity() {
    return this.required && !this.selected ? { flags: { valueMissing: true }, message: translate(localeOf(this), "selectOption") } : { flags: {}, message: "" };
  }
  /** The checked radio, if any. */
  get selected() {
    return this.radios.find((r) => r.value === this.value);
  }
  /** Focuses the checked radio, or the first enabled one. */
  focus(options) {
    const s = this.selected;
    (s && !s.disabled ? s : this.radios.find((r) => !r.disabled))?.focus(options);
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    this.radios = [...lightDom(this)?.children ?? []].filter((el) => el instanceof BkRadio);
    const i = this.internals;
    i.role = "radiogroup";
    this.pictures = this.radios.some((r) => !!r.querySelector(':scope > [slot="media"]'));
    this.pictures ? i.states.add("media") : i.states.delete("media");
    i.ariaLabel = this.label || null;
    i.ariaDescription = this.error || this.validationText || this.fieldHintText(this.hint) || null;
    i.ariaRequired = this.required ? "true" : null;
    i.ariaInvalid = this.invalid || this.error ? "true" : null;
    i.ariaDisabled = this.isDisabled ? "true" : null;
    i.ariaReadOnly = this.readonly ? "true" : null;
    i.ariaOrientation = this.orientation === "horizontal" ? "horizontal" : null;
  }
  updated(changed) {
    super.updated(changed);
    for (const el of this.renderRoot.querySelectorAll(".label, .hint, .error"))
      el.setAttribute("aria-hidden", "true");
    const disabled = this.isDisabled;
    const selected = this.selected;
    const focused = this.focusOnly ? this.radios.find((r) => !r.disabled && r.matches(":focus")) : void 0;
    const entry = focused ?? (selected && !selected.disabled ? selected : this.radios.find((r) => !r.disabled));
    const invalid = this.invalid || !!this.error;
    for (const r of this.radios) {
      r.checked = r === selected;
      r.tabIndex = !disabled && r === entry ? 0 : -1;
      r.setGroupState({ card: (r.variant || this.variant) === "card", invalid, groupDisabled: disabled, size: this.size, readonly: this.readonly, hideControl: this.hideControl });
    }
  }
  /** The arrow keys move the focus without a choice. */
  get focusOnly() {
    return this.readonly || this.activation === "manual";
  }
  onFocusout = (e) => {
    if (this.focusOnly && !this.contains(e.relatedTarget))
      this.requestUpdate();
  };
  radioFrom(e) {
    const r = e.target?.closest?.("bk-radio");
    return r instanceof BkRadio && r.parentElement === this ? r : null;
  }
  pick(r) {
    if (this.isDisabled || this.readonly || r.disabled || r.value === this.value)
      return;
    this.value = r.value;
    emit(this, "input");
    emit(this, "change");
  }
  onClick = (e) => {
    if (e.target === this) {
      this.focus();
      return;
    }
    const r = this.radioFrom(e);
    if (!r || r.disabled || this.isDisabled)
      return;
    if (e.target.closest("a, button") && e.target !== r)
      return;
    r.focus();
    this.pick(r);
  };
  onKeydown = (e) => {
    const r = this.radioFrom(e);
    if (!r || e.target !== r || this.isDisabled)
      return;
    const enter = e.key === "Enter" && this.activation === "manual" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
    if (e.key === " " || enter) {
      e.preventDefault();
      r.click();
      return;
    }
    const rtl = this.matches(":dir(rtl)");
    const dir = e.key === "ArrowDown" || e.key === (rtl ? "ArrowLeft" : "ArrowRight") ? 1 : e.key === "ArrowUp" || e.key === (rtl ? "ArrowRight" : "ArrowLeft") ? -1 : 0;
    if (!dir)
      return;
    e.preventDefault();
    const enabled = this.radios.filter((x) => !x.disabled);
    if (!enabled.length)
      return;
    const at = enabled.indexOf(r);
    const grid = this.pictures && this.variant === "card" && this.orientation === "horizontal";
    const target = grid && gridStep(enabled, r, e.key, rtl) || enabled[(at + dir + enabled.length) % enabled.length];
    for (const x of this.radios)
      x.tabIndex = x === target ? 0 : -1;
    target.focus();
    if (!this.focusOnly)
      this.pick(target);
  };
  render() {
    const error = this.error || this.validationText;
    return html`<div @click=${(e) => e.target.matches?.("label") && this.focus()}>${fieldTemplate({
      label: this.label,
      hint: this.fieldHint(this.hint),
      error,
      required: this.required,
      requiredText: this.requiredText,
      optional: this.optional,
      optionalText: this.optionalText,
      labelFor: "control",
      control: html`<div class="group" part="group" id="control"><slot></slot></div>`
    })}</div>`;
  }
}
define("bk-radio-group", BkRadioGroup);
export {
  BkRadioGroup
};
//# sourceMappingURL=bk-radio-group.js.map
