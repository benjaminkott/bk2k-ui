import { css, html } from "lit";
import { live } from "lit/directives/live.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController, localeOf, translate } from "../i18n.js";
import { emit } from "../internal/events.js";
import { gridStep } from "../internal/grid-step.js";
import { fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { base, fieldStyles } from "../internal/styles.js";
import { BkCheckbox } from "./bk-checkbox.js";
import { mutationObserver, lightDom } from "../internal/server.js";
import "#bk/i18n/parts/en/components/bk-checkbox-group.js";
import "#bk/i18n/parts/de/components/bk-checkbox-group.js";
class BkCheckboxGroup extends FormControl {
  static properties = {
    ...FormControl.properties,
    optional: { type: Boolean, reflect: true },
    value: { attribute: false, hasChanged: dataChanged },
    label: {},
    hint: {},
    error: {},
    min: { type: Number },
    max: { type: Number },
    orientation: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    variant: { reflect: true },
    readonly: { type: Boolean, reflect: true },
    selectAll: { type: Boolean, reflect: true, attribute: "select-all" },
    selectAllLabel: { attribute: "select-all-label" }
  };
  /** Initial value, restored on form reset. The default is the boxes that have a `checked` attribute. */
  defaultValue = [];
  boxes = [];
  /** A box has a picture (the state `media`). */
  pictures = false;
  initialized = false;
  observer = mutationObserver(() => this.requestUpdate());
  i18n = new LocalizeController(this);
  constructor() {
    super();
    this.optional = false;
    this.value = [];
    this.readonly = false;
    this.label = "";
    this.hint = "";
    this.error = "";
    this.orientation = "vertical";
    this.size = "md";
    this.selectAll = false;
    this.selectAllLabel = "";
    this.addEventListener("input", this.onBoxEvent);
    this.addEventListener("change", this.onBoxEvent);
    this.addEventListener("click", this.onClick);
    this.addEventListener("keydown", this.onKeydown);
  }
  connectedCallback() {
    super.connectedCallback();
    if (!this.initialized) {
      this.initialized = true;
      const checked = [...lightDom(this)?.children ?? []].filter((el) => el.localName === "bk-checkbox" && el.hasAttribute("checked")).map((el) => el.getAttribute("value") ?? "on");
      if (!this.value.length)
        this.value = checked;
      this.defaultValue = [...this.value];
    }
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["value", "disabled"] });
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    for (const b of this.boxes)
      b.setGroupState(null);
  }
  static styles = [base, fieldStyles, css`
    :host { display: block; }
    .group { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-checkbox-group-gap, var(--bk-space-2)); }
    :host([orientation="horizontal"]) .group {
      flex-direction: row; flex-wrap: wrap; align-items: center;
      column-gap: var(--bk-checkbox-group-gap-inline, var(--bk-space-4));
    }
    /* Cards fill the column; side by side they share the row, like the cards of a radio group. */
    :host([variant="card"]) .group { align-items: stretch; }
    :host([orientation="horizontal"][variant="card"]) .group { align-items: stretch; column-gap: var(--bk-checkbox-group-gap-inline, var(--bk-space-2)); }
    :host([orientation="horizontal"][variant="card"]) ::slotted(bk-checkbox) { flex: 1 1 0; min-width: min(100%, 7rem); }
    /* Cards with pictures: a card of a row that is not full keeps the width of its column. */
    :host(:state(media)[orientation="horizontal"][variant="card"]) .group {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--bk-checkbox-group-card-min-width, var(--bk-width-xs))), 1fr));
      gap: var(--bk-checkbox-group-gap, var(--bk-space-3)) var(--bk-checkbox-group-gap-inline, var(--bk-space-3));
    }
    :host([size="sm"]) .label { font-size: var(--bk-field-label-size, var(--bk-type-small)); }
    .all-group { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-checkbox-group-gap, var(--bk-space-2)); }
    :host(:not([orientation="horizontal"])) .all-group .group { padding-inline-start: var(--bk-checkbox-group-indent, var(--bk-space-6)); }
    :host([variant="card"]) .all-group { align-items: stretch; }
  `];
  /** All, some or none of the enabled boxes are checked (the state of "Select all"). */
  get allState() {
    const enabled = this.boxes.filter((b) => !b.disabled);
    const on = enabled.filter((b) => this.value.includes(b.value)).length;
    return enabled.length && on === enabled.length ? "all" : on ? "some" : "none";
  }
  /** The user changes "Select all": check all enabled boxes, or none. Disabled boxes keep their state. */
  onAll(e) {
    e.stopPropagation();
    if (e.type !== "change")
      return;
    const enabled = this.boxes.filter((b) => !b.disabled);
    const on = this.allState !== "all";
    this.value = this.boxes.filter((b) => enabled.includes(b) ? on : this.value.includes(b.value)).map((b) => b.value);
    emit(this, "input");
    emit(this, "change");
  }
  get control() {
    return this.renderRoot?.querySelector(".group") ?? null;
  }
  formValue() {
    if (!this.name || !this.value.length)
      return null;
    const data = new FormData();
    for (const v of this.value)
      data.append(this.name, v);
    return data;
  }
  formState() {
    return JSON.stringify(this.value);
  }
  resetValue() {
    this.value = [...this.defaultValue];
  }
  restoreValue(state) {
    try {
      const v = JSON.parse(state);
      if (Array.isArray(v))
        this.value = v.map(String);
    } catch {
    }
  }
  computeValidity() {
    const count = this.value.length;
    const locale = localeOf(this);
    const min = this.min ?? (this.required ? 1 : 0);
    if (count < min) {
      return min <= 1 ? { flags: { valueMissing: true }, message: translate(locale, "checkAtLeastOne") } : { flags: { rangeUnderflow: true }, message: translate(locale, "checkAtLeast", { min }) };
    }
    if (this.max != null && count > this.max) {
      return { flags: { rangeOverflow: true }, message: translate(locale, "checkAtMost", { max: this.max }) };
    }
    return { flags: {}, message: "" };
  }
  /** Focuses the first enabled checkbox. */
  focus(options) {
    this.boxes.find((b) => !b.disabled)?.focus(options);
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    this.boxes = [...lightDom(this)?.children ?? []].filter((el) => el instanceof BkCheckbox);
    const i = this.internals;
    i.role = "group";
    this.pictures = this.boxes.some((b) => !!b.querySelector(':scope > [slot="media"]'));
    this.pictures ? i.states.add("media") : i.states.delete("media");
    i.ariaLabel = this.label || null;
    i.ariaDescription = this.error || this.validationText || this.fieldHintText(this.hint) || null;
    i.ariaInvalid = this.invalid || this.error ? "true" : null;
    i.ariaDisabled = this.isDisabled ? "true" : null;
    i.ariaReadOnly = this.readonly ? "true" : null;
  }
  updated(changed) {
    super.updated(changed);
    for (const el of this.renderRoot.querySelectorAll(".label, .hint, .error"))
      el.setAttribute("aria-hidden", "true");
    const state = { disabled: this.isDisabled, invalid: this.invalid || !!this.error, card: this.variant === "card", readonly: this.readonly };
    for (const b of this.boxes) {
      b.checked = this.value.includes(b.value);
      if (b.size !== this.size)
        b.size = this.size;
      b.setGroupState(state);
    }
  }
  /** A box changes: the group takes its state, then fires its own events instead of the events of the box. */
  onBoxEvent = (e) => {
    const box = e.target;
    if (!(box instanceof BkCheckbox) || box.parentElement !== this)
      return;
    e.stopImmediatePropagation();
    if (e.type !== "change")
      return;
    this.value = this.boxes.filter((b) => b === box ? box.checked : this.value.includes(b.value)).map((b) => b.value);
    emit(this, "input");
    emit(this, "change");
  };
  /** The arrow keys move the focus in a grid of pictures. Each box stays a stop in the tab order. */
  onKeydown = (e) => {
    const box = e.target;
    if (!this.pictures || this.variant !== "card" || this.orientation !== "horizontal")
      return;
    if (!(box instanceof BkCheckbox) || box.parentElement !== this || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)
      return;
    const target = gridStep(this.boxes.filter((b) => !b.disabled), box, e.key, this.matches(":dir(rtl)"));
    if (!target)
      return;
    e.preventDefault();
    target.focus();
  };
  onClick = (e) => {
    const t = e.composedPath()[0];
    if (t === this || t.closest?.(".label"))
      this.focus();
  };
  render() {
    const error = this.error || this.validationText;
    return fieldTemplate({
      label: this.label,
      hint: this.fieldHint(this.hint),
      error,
      required: this.required || (this.min ?? 0) > 0,
      requiredText: this.requiredText,
      optional: this.optional,
      optionalText: this.optionalText,
      labelFor: "control",
      control: this.selectAll ? html`<div class="all-group">${this.renderAll()}<div class="group" part="group" id="control"><slot></slot></div></div>` : html`<div class="group" part="group" id="control"><slot></slot></div>`
    });
  }
  renderAll() {
    const state = this.allState;
    return html`<bk-checkbox part="select-all" size=${this.size} .checked=${live(state === "all")} .indeterminate=${live(state === "some")}
      ?disabled=${this.isDisabled || this.readonly} @input=${this.onAll} @change=${this.onAll}>${this.selectAllLabel || this.i18n.t("selectAll")}</bk-checkbox>`;
  }
}
define("bk-checkbox-group", BkCheckboxGroup);
export {
  BkCheckboxGroup
};
//# sourceMappingURL=bk-checkbox-group.js.map
