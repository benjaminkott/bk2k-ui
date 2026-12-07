import { css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { base, fieldStyles, fieldWidth } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-input-group.js";
import "#bk/i18n/parts/de/components/bk-input-group.js";
import "#bk/i18n/parts/load/components/bk-input-group.js";
const CONTROL = "bk-input-text, bk-input-number, bk-input-date, bk-input-time, bk-input-date-range, bk-input-color, bk-input-code, bk-select, bk-combobox, bk-input-time-zone";
class BkInputGroup extends FormControl {
  static properties = {
    ...FormControl.properties,
    label: {},
    hint: {},
    error: {},
    optional: { type: Boolean, reflect: true },
    value: {},
    compose: { attribute: false }
  };
  /** Initial value, restored on form reset. */
  defaultValue = "";
  i18n = new LocalizeController(this);
  /** Children that this group disabled, so enabling the group enables only those. */
  disabledByGroup = /* @__PURE__ */ new WeakSet();
  constructor() {
    super();
    this.label = "";
    this.hint = "";
    this.error = "";
    this.optional = false;
    this.value = "";
    this.addEventListener("input", this.onChild);
    this.addEventListener("change", this.onChild);
    this.addEventListener("click", this.onLabelClick);
  }
  static styles = [base, fieldStyles, fieldWidth, css`
    :host { display: block; }
    .group { display: flex; align-items: flex-start; gap: var(--bk-input-group-gap, var(--bk-space-2)); min-width: 0; }
    .group ::slotted(*) { flex: var(--bk-input-group-item-flex, 1 1 0); min-width: 0; }
  `];
  get control() {
    return this.renderRoot?.querySelector(".group") ?? null;
  }
  /** The controls in the group. */
  get controls() {
    return [...this.querySelectorAll(`:scope > :is(${CONTROL})`)];
  }
  /** Focuses the first control that can take focus. */
  focus(options) {
    this.controls.find((c) => !c.disabled)?.focus(options);
  }
  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue)
      this.defaultValue = this.getAttribute("value") ?? "";
  }
  formValue() {
    if (this.compose || this.value)
      return this.value;
    return null;
  }
  resetValue() {
    this.value = this.defaultValue;
    queueMicrotask(() => this.recompose());
  }
  restoreValue(state) {
    this.value = state;
  }
  computeValidity() {
    if (this.required && this.groupEmpty)
      return { flags: { valueMissing: true }, message: this.i18n.t("valueRequired") };
    return { flags: {}, message: "" };
  }
  get groupEmpty() {
    if (this.compose || this.value)
      return !this.value;
    return this.controls.every((c) => !(c.value ?? ""));
  }
  /** Builds the value from the controls when `compose` is set. */
  recompose() {
    if (!this.compose)
      return;
    const controls = this.controls;
    this.value = this.compose(controls.map((c) => String(c.value ?? "")), controls);
  }
  onChild = (e) => {
    if (e.target === this)
      return;
    e.stopPropagation();
    this.recompose();
    this.requestUpdate();
    emit(this, e.type);
  };
  /** The label sits in the group's shadow root and cannot point at a slotted child: a click focuses the first one. */
  onLabelClick = (e) => {
    const t = e.composedPath()[0];
    if (t?.classList?.contains("label") && t.getRootNode() === this.shadowRoot)
      this.focus();
  };
  willUpdate(changed) {
    super.willUpdate(changed);
    if (!this.hasUpdated)
      this.recompose();
  }
  updated(changed) {
    super.updated(changed);
    this.passDisabled();
  }
  /** A disabled group disables its controls; an enabled one enables only the controls that it disabled. */
  passDisabled() {
    for (const c of this.controls) {
      if (this.isDisabled && !c.disabled) {
        c.disabled = true;
        this.disabledByGroup.add(c);
      } else if (!this.isDisabled && this.disabledByGroup.has(c)) {
        c.disabled = false;
        this.disabledByGroup.delete(c);
      }
    }
  }
  get errorText() {
    return this.error || this.validationText;
  }
  render() {
    const error = this.errorText;
    return fieldTemplate({
      label: this.label,
      hint: this.fieldHint(this.hint),
      error,
      required: this.required,
      requiredText: this.requiredText,
      optional: this.optional,
      optionalText: this.optionalText,
      labelFor: "group",
      control: html`<div class="group" part="group" id="group" role="group" aria-labelledby=${ifDefined(this.label ? "label" : void 0)}
        aria-describedby=${ifDefined(describedBy(this.fieldHint(this.hint), error))}
        @slotchange=${() => this.requestUpdate()}><slot></slot></div>`
    });
  }
}
define("bk-input-group", BkInputGroup);
export {
  BkInputGroup
};
//# sourceMappingURL=bk-input-group.js.map
