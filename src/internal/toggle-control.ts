import { css, html, isServer, nothing, type PropertyValues, type TemplateResult } from "lit";
import { emit } from "./events.js";
import { requiredMarker } from "./field.js";
import { FormControl } from "./form-control.js";
import { SlotController, defaultSlot } from "./slots.js";
import { fieldStyles } from "./styles.js";

/**
 * Box size of a checkbox per `size`. `bk-radio` reads the same tokens, so a checkbox and a radio
 * of one size stay equal. `--bk-checkbox-size` overrides every size.
 */
export const checkboxSize = {
  sm: css`var(--bk-checkbox-size, var(--bk-checkbox-size-sm, var(--bk-icon-sm)))`,
  md: css`var(--bk-checkbox-size, var(--bk-checkbox-size-md, calc((var(--bk-icon-sm) + var(--bk-icon-md)) / 2)))`,
  lg: css`var(--bk-checkbox-size, var(--bk-checkbox-size-lg, var(--bk-icon-md)))`,
};

/**
 * Shared base for checkbox and switch: a native checkbox input in the shadow root, a label slot
 * (or `label` attribute) and an optional description, a second line under the label. Submits `value` (default "on") when checked.
 */
export abstract class ToggleControl extends FormControl {
  static properties = {
    ...FormControl.properties,
    checked: { type: Boolean, reflect: true },
    value: {},
    label: {},
    description: {},
    size: { reflect: true, useDefault: true },
    labelPosition: { attribute: "label-position", reflect: true, useDefault: true },
    variant: { reflect: true },
  };

  /** Whether the control is on. Reflects to the `checked` attribute. */
  declare checked: boolean;
  /** Submitted value when checked (default "on"). */
  declare value: string;
  /** Label text; the default slot takes rich label content instead. */
  declare label: string;
  /** A second, muted line under the label (as on `bk-radio` and `bk-menu-item`). */
  declare description: string;
  /** `sm`, `md` (default) or `lg`: size of the control and of the label text. */
  declare size: "sm" | "md" | "lg";
  /** `end` (default): the label after the control. `start`: the label first and the control at the end of the row (settings lists). */
  declare labelPosition: "start" | "end";
  /** `card` shows the control as a choice card (bordered box, `start` and `end` slots, the description under the label); unset takes the group's. */
  declare variant: "default" | "card" | undefined;

  /** Initial state, restored on form reset. Defaults to the `checked` attribute. */
  defaultChecked = false;

  /** State a group (`<bk-checkbox-group>`) passes down; null outside a group. */
  private group: { disabled: boolean; invalid: boolean; card?: boolean; readonly?: boolean } | null = null;

  protected readonly slots = new SlotController(this);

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
  setGroupState(o: { disabled: boolean; invalid: boolean; card?: boolean; readonly?: boolean } | null) {
    this.group = o;
    this.requestUpdate();
  }

  protected get isDisabled() {
    return super.isDisabled || !!this.group?.disabled;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const s = this.internals.states;
    this.isDisabled ? s.add("disabled") : s.delete("disabled");
    this.invalid || this.group?.invalid ? s.add("invalid") : s.delete("invalid");
    this.variant === "card" || (this.variant !== "default" && this.group?.card) ? s.add("card") : s.delete("card");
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

  protected get control() {
    return this.renderRoot?.querySelector("input") ?? null;
  }

  protected formValue() {
    return this.checked && !this.group ? this.value : null;
  }

  protected computeValidity() {
    return this.group ? { flags: {}, message: "" } : super.computeValidity();
  }

  protected resetValue() {
    this.checked = this.defaultChecked;
  }

  protected restoreValue(state: string) {
    this.checked = state === this.value;
  }

  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  /** Flips the checked state like a user click, firing input and change. */
  toggle() {
    if (this.isDisabled || this.group?.readonly) return;
    this.checked = !this.checked;
    emit(this, "input");
    emit(this, "change");
  }

  /** The native `input` leaves the shadow root: the host takes the new state first, so a listener reads it. */
  protected onInput(e: Event) {
    this.checked = (e.target as HTMLInputElement).checked;
  }

  protected onChange(e: Event) {
    this.checked = (e.target as HTMLInputElement).checked;
    emit(this, "change");
  }

  /** The indicator (a box, a track). It puts `input`, the native input, as its first child. */
  protected abstract renderIndicator(input: TemplateResult): TemplateResult;

  /** The picture of a choice card, for a control that has one. */
  protected renderMedia(_labelled: boolean): unknown {
    return nothing;
  }

  protected inputAttrs(): Record<string, string> {
    return {};
  }

  render() {
    const error = this.validationText;
    const describedBy = error ? "error" : this.description ? "description" : undefined;
    // The label part names the input; the description and the error describe it. Both sit in the
    // <label>, so a click on them toggles, but the name of the <label> would include them.
    const labelled = !!this.label || this.slots.has("");
    const input = html`<input type="checkbox" ?checked=${this.checked} .checked=${isServer ? nothing : this.checked} ?disabled=${this.isDisabled} ?required=${this.required}
        role=${this.inputAttrs().role ?? nothing} aria-labelledby=${labelled ? "label" : nothing} aria-describedby=${describedBy ?? nothing}
        aria-invalid=${this.invalid ? "true" : nothing} aria-label=${labelled ? nothing : (this.forwardedName ?? nothing)}
        aria-readonly=${this.group?.readonly ? "true" : nothing}
        @click=${(e: Event) => { if (this.group?.readonly) e.preventDefault(); }} @input=${this.onInput} @change=${this.onChange} />`;
    const text = labelled || this.required || !!error || !!this.description;
    return html`<label part="base">
      ${this.renderIndicator(input)}
      ${this.renderMedia(labelled)}
      <span class="words" ?hidden=${!text && !this.slots.has("start") && !this.slots.has("end")}>
      <slot name="start"></slot>
      <span class="text" ?hidden=${!text}><span part="label" id="label">${defaultSlot(this.slots, this.label)}${this.required ? requiredMarker(this.requiredText) : nothing}</span>${error
        ? html`<span class="error" part="error" id="error">${error}</span>`
        : this.description ? html`<span class="hint" part="description" id="description">${this.description}</span>` : nothing}</span>
      <slot name="end"></slot>
      </span>
    </label>`;
  }
}
