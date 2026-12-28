import { css, html, isServer, nothing } from "lit";
import { emit } from "./events.js";
import { requiredMarker } from "./field.js";
import { FormControl } from "./form-control.js";
import { SlotController, defaultSlot } from "./slots.js";
import { fieldStyles } from "./styles.js";
const checkboxSize = {
  sm: css`var(--bk-checkbox-size, var(--bk-checkbox-size-sm, var(--bk-icon-sm)))`,
  md: css`var(--bk-checkbox-size, var(--bk-checkbox-size-md, calc((var(--bk-icon-sm) + var(--bk-icon-md)) / 2)))`,
  lg: css`var(--bk-checkbox-size, var(--bk-checkbox-size-lg, var(--bk-icon-md)))`
};
class ToggleControl extends FormControl {
  static properties = {
    ...FormControl.properties,
    checked: { type: Boolean, reflect: true },
    value: {},
    label: {},
    description: {},
    size: { reflect: true, useDefault: true },
    labelPosition: { attribute: "label-position", reflect: true, useDefault: true },
    variant: { reflect: true }
  };
  /** Initial state, restored on form reset. Defaults to the `checked` attribute. */
  defaultChecked = false;
  /** State a group (`<bk-checkbox-group>`) passes down; null outside a group. */
  group = null;
  slots = new SlotController(this);
  constructor() {
    super();
    this.checked = false;
    this.value = "on";
    this.label = "";
    this.description = "";
    this.size = "md";
    this.labelPosition = "end";
  }
  connectedCallback() {
    super.connectedCallback();
    this.defaultChecked ||= this.hasAttribute("checked");
  }
  /**
   * Called by a group that submits for its boxes (`<bk-checkbox-group>`). In a group the box submits
   * nothing and has no validity of its own; the group's disabled and invalid state show on it.
   * Pass null to release the box.
   */
  setGroupState(o) {
    this.group = o;
    this.requestUpdate();
  }
  get isDisabled() {
    return super.isDisabled || !!this.group?.disabled;
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    const s = this.internals.states;
    this.isDisabled ? s.add("disabled") : s.delete("disabled");
    this.invalid || this.group?.invalid ? s.add("invalid") : s.delete("invalid");
    this.variant === "card" || this.variant !== "default" && this.group?.card ? s.add("card") : s.delete("card");
    this.group?.readonly ? s.add("readonly") : s.delete("readonly");
  }
  /** Label, hint, error and required marker come from the shared field styles (--bk-field-* tokens). */
  static toggleStyles = css`
    ${fieldStyles}
    /*
     * Whole pixels: the control stands at the top of a line of text (middle gives a fraction of a pixel),
     * and the line of its label is a whole number of pixels high. A track or a box on half a pixel paints
     * its knob or its mark off centre.
     */
    :host { display: inline-flex; vertical-align: top; --_bk-toggle-control-fs: var(--bk-text-md); --_bk-toggle-control-line: var(--bk-field-height-md, var(--bk-control-md)); }
    :host([size="sm"]) { --_bk-toggle-control-fs: var(--bk-type-small); --_bk-toggle-control-line: var(--bk-field-height-sm, var(--bk-control-sm)); }
    :host([size="lg"]) { --_bk-toggle-control-fs: var(--bk-type-lead); --_bk-toggle-control-line: var(--bk-field-height-lg, var(--bk-control-lg)); }
    /*
     * In a row of form controls (bk-form-row sets --_bk-form-row-toggle to 1) the label is as high as a field of
     * the size, and the middle of the control is on its middle line. --_bk-toggle-control-centre is the distance
     * from the top of the label to the middle of the control: a box is centred on the first line, which is 1lh
     * high and starts 1px below the top (the padding of .text). Outside such a row both values are 0.
     */
    :host { --_bk-toggle-control-centre: calc(1lh / 2 + 1px); }
    label {
      min-block-size: calc(var(--_bk-form-row-toggle, 0) * var(--_bk-toggle-control-line));
      padding-block-start: calc(var(--_bk-form-row-toggle, 0) * max(0px, round(down, calc(var(--_bk-toggle-control-line) / 2 - var(--_bk-toggle-control-centre)), 1px)));
    }
    label { position: relative; display: inline-flex; align-items: flex-start; gap: var(--bk-space-inline); cursor: pointer; color: var(--bk-text); font-size: var(--_bk-toggle-control-fs); line-height: var(--bk-line-height-tight); }
    /* Label first: the control goes to the end of the row; the host fills the width it gets. */
    :host([label-position="start"]) label { flex: 1; flex-direction: row-reverse; justify-content: space-between; }
    :host([disabled]) label, :host(:state(disabled)) label { cursor: not-allowed; opacity: var(--bk-disabled-opacity); }
    :host(:state(readonly)) label { cursor: default; }
    .text { display: grid; gap: var(--bk-space-0); padding-top: 1px; }
    /* No box of its own: the parts are in the row of the label. Only a card with a picture gives it one (choice-media.ts). */
    .words { display: contents; }
    /* Without a label there is no text, and no gap before it. */
    .text[hidden] { display: none; }
    /* The pointer target is at least --bk-target-min, also for a small control without a label. */
    .indicator { position: relative; }
    .indicator::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    @media (forced-colors: active) { .indicator { border: var(--bk-border-width) solid CanvasText; } }
    /*
     * The native input lies on the indicator: the browser scrolls a focused element into view, and an input
     * at another place moves the page between pointerdown and pointerup. The click then does not toggle.
     * The input is on top of the mark and the thumb: it gets the pointer, so a test tool that clicks the
     * element with the role (getByRole("checkbox")) can reach it.
     */
    input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: inherit; }
    .indicator:has(> input:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `;
  get control() {
    return this.renderRoot?.querySelector("input") ?? null;
  }
  formValue() {
    return this.checked && !this.group ? this.value : null;
  }
  computeValidity() {
    return this.group ? { flags: {}, message: "" } : super.computeValidity();
  }
  resetValue() {
    this.checked = this.defaultChecked;
  }
  restoreValue(state) {
    this.checked = state === this.value;
  }
  focus(options) {
    this.control?.focus(options);
  }
  /** Flips the checked state like a user click, firing input and change. */
  toggle() {
    if (this.isDisabled || this.group?.readonly)
      return;
    this.checked = !this.checked;
    emit(this, "input");
    emit(this, "change");
  }
  /** The native `input` leaves the shadow root: the host takes the new state first, so a listener reads it. */
  onInput(e) {
    this.checked = e.target.checked;
  }
  onChange(e) {
    this.checked = e.target.checked;
    emit(this, "change");
  }
  /** The picture of a choice card, for a control that has one. */
  renderMedia(_labelled) {
    return nothing;
  }
  inputAttrs() {
    return {};
  }
  render() {
    const error = this.validationText;
    const describedBy = error ? "error" : this.description ? "description" : void 0;
    const labelled = !!this.label || this.slots.has("");
    const input = html`<input type="checkbox" ?checked=${this.checked} .checked=${isServer ? nothing : this.checked} ?disabled=${this.isDisabled} ?required=${this.required}
        role=${this.inputAttrs().role ?? nothing} aria-labelledby=${labelled ? "label" : nothing} aria-describedby=${describedBy ?? nothing}
        aria-invalid=${this.invalid ? "true" : nothing} aria-label=${labelled ? nothing : this.forwardedName ?? nothing}
        aria-readonly=${this.group?.readonly ? "true" : nothing}
        @click=${(e) => {
      if (this.group?.readonly)
        e.preventDefault();
    }} @input=${this.onInput} @change=${this.onChange} />`;
    const text = labelled || this.required || !!error || !!this.description;
    return html`<label part="base">
      ${this.renderIndicator(input)}
      ${this.renderMedia(labelled)}
      <span class="words" ?hidden=${!text && !this.slots.has("start") && !this.slots.has("end")}>
      <slot name="start"></slot>
      <span class="text" ?hidden=${!text}><span part="label" id="label">${defaultSlot(this.slots, this.label)}${this.required ? requiredMarker(this.requiredText) : nothing}</span>${error ? html`<span class="error" part="error" id="error">${error}</span>` : this.description ? html`<span class="hint" part="description" id="description">${this.description}</span>` : nothing}</span>
      <slot name="end"></slot>
      </span>
    </label>`;
  }
}
export {
  ToggleControl,
  checkboxSize
};
//# sourceMappingURL=toggle-control.js.map
