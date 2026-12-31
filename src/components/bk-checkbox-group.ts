import { css, html, type PropertyValues } from "lit";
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
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-checkbox-group.js";
import "#bk/i18n/parts/de/components/bk-checkbox-group.js";
import "#bk/i18n/parts/load/components/bk-checkbox-group.js";
// end of texts

/**
 * A group of checkboxes that is one form field: the user chooses any number of a few visible
 * options.
 *
 * The group submits one `name` with a value for each checked box (like native checkboxes that
 * share a name).
 *
 * ```html
 * <bk-checkbox-group name="topics" label="Topics" description="Choose up to three." max="3">
 *   <bk-checkbox value="design" checked>Design</bk-checkbox>
 *   <bk-checkbox value="code">Code</bk-checkbox>
 *   <bk-checkbox value="ops">Operations</bk-checkbox>
 * </bk-checkbox-group>
 * ```
 *
 * The host has role="group". `label` names it (or an outer `<label for>`, or `aria-label`). Each
 * `<bk-checkbox>` child is a normal checkbox in the Tab order (the WAI-ARIA checkbox pattern),
 * but it submits nothing itself: it ignores its own `name` and `required`. The group handles the
 * events: a click on a box fires `input` and `change` on the group. `value` is the list of
 * checked values in document order.
 *
 * `variant="card"` shows every box as a choice card (a bordered box with the check at the end, the `hint`
 * of the box as its description, and `start` and `end` slots). The cards are the same as the cards of a
 * radio group. Use it for a few important options. A single `<bk-checkbox variant="card">` can also use it on its own.
 *
 * A picture in the `media` slot of the boxes makes a choice of pictures. With `orientation="horizontal"` these cards are a grid: columns
 * of the same width, also when a row is not full. In this grid ↑ and ↓ move by a row.
 *
 * `readonly` shows the checked boxes at full strength but accepts no change (an answer that is already given).
 *
 * `select-all` adds a "Select all" box above the boxes (`select-all-label` sets its text). It is checked
 * when all enabled boxes are checked, and mixed when some are checked. A click checks all boxes or none.
 * The group fires `input` and `change` once. In a vertical group the boxes are indented below it.
 *
 * Form-associated: `name`, `required` (at least one), `min`/`max` (number of checked boxes),
 * reset, disabled fieldsets, `<label for>` and state restore work as on a native control.
 *
 * @slot - `<bk-checkbox>` elements.
 * @csspart field - Wrapper of label, group and hint.
 * @csspart label - The visible label.
 * @csspart group - The element that arranges the checkboxes.
 * @csspart select-all - The "Select all" `<bk-checkbox>` of `select-all`.
 * @csspart hint - The hint text.
 * @csspart error - The validation message.
 * @cssprop --bk-checkbox-group-gap - Space between checkboxes stacked vertically (default --bk-space-2; a grid of pictures: --bk-space-3).
 * @cssprop --bk-checkbox-group-gap-inline - Space between checkboxes side by side (default --bk-space-4; cards: --bk-space-2; a grid of pictures: --bk-space-3).
 * @cssprop --bk-checkbox-group-card-min-width - The smallest width of a column in a grid of cards with pictures (default --bk-width-xs).
 * @cssprop --bk-checkbox-group-indent - Indent of the boxes below "Select all" in a vertical group (default --bk-space-6).
 * @cssprop --bk-checkbox-* - Look of each checkbox, see `<bk-checkbox>`.
 * @cssprop --bk-field-* - Shared label/hint tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user checks or unchecks a box.
 * @fires {Event} change - When the user checks or unchecks a box.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @tag bk-checkbox-group
 * @keyboard Tab - Move to the next box. Each box is a stop in the tab order.
 * @keyboard ←, →, ↑, ↓ - In a grid of cards with pictures: move the focus to the box beside, above or below. The boxes keep their state.
 * @keyboard Space - Check or uncheck the focused box.
 * @a11y WAI-ARIA APG checkbox: the host is a `group`. Name it with `label`, an outer `<label for>` or `aria-label`. The description and the error message describe the group. The box of `select-all` is mixed when some boxes are checked.
 */
export class BkCheckboxGroup extends FormControl {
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
    selectAllLabel: { attribute: "select-all-label" },
  };

  /** Values of the checked boxes, in document order. */
  declare value: string[];
  /** `card` shows every box as a choice card, like `<bk-radio-group variant="card">`. */
  declare variant: "default" | "card" | undefined;
  /** Shows the checked boxes at full strength but accepts no change: an answer that the user already gave (`aria-readonly`). */
  declare readonly: boolean;
  /** Visible label above the checkboxes. */
  declare label: string;
  /** Help text below the checkboxes. */
  declare hint: string;
  /** Marks the field as one that can stay empty: "(optional)" after the label. A `required` field does not show it. */
  declare optional: boolean;
  /** Error text below the checkboxes; also marks the group invalid. */
  declare error: string;
  /** Fewest checked boxes for a valid group. Unset: no lower limit (`required` means at least one). */
  declare min: number | undefined;
  /** Most checked boxes for a valid group. Unset: no upper limit. */
  declare max: number | undefined;
  /** `vertical` (default) stacks the checkboxes; `horizontal` puts them in a row that wraps. */
  declare orientation: "vertical" | "horizontal";
  /** `sm`, `md` (default) or `lg`: size of every checkbox and of the label. */
  declare size: "sm" | "md" | "lg";
  /** A "Select all" box above the boxes: checked, mixed or unchecked; it checks all or none. */
  declare selectAll: boolean;
  /** Text of the "Select all" box (default: i18n `selectAll`). */
  declare selectAllLabel: string;

  /** Initial value, restored on form reset. The default is the boxes that have a `checked` attribute. */
  defaultValue: string[] = [];

  private boxes: BkCheckbox[] = [];
  /** A box has a picture (the state `media`). */
  private pictures = false;
  private initialized = false;
  private observer = mutationObserver(() => this.requestUpdate());
  private i18n = new LocalizeController(this);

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
      const checked = [...(lightDom(this)?.children ?? [])].filter((el) => el.localName === "bk-checkbox" && el.hasAttribute("checked"))
        .map((el) => el.getAttribute("value") ?? "on");
      if (!this.value.length) this.value = checked;
      this.defaultValue = [...this.value];
    }
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["value", "disabled"] });
    this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    for (const b of this.boxes) b.setGroupState(null);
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
  private get allState(): "all" | "some" | "none" {
    const enabled = this.boxes.filter((b) => !b.disabled);
    const on = enabled.filter((b) => this.value.includes(b.value)).length;
    return enabled.length && on === enabled.length ? "all" : on ? "some" : "none";
  }

  /** The user changes "Select all": check all enabled boxes, or none. Disabled boxes keep their state. */
  private onAll(e: Event) {
    e.stopPropagation();
    if (e.type !== "change") return;
    const enabled = this.boxes.filter((b) => !b.disabled);
    const on = this.allState !== "all";
    this.value = this.boxes.filter((b) => (enabled.includes(b) ? on : this.value.includes(b.value))).map((b) => b.value);
    emit(this, "input");
    emit(this, "change");
  }

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".group") ?? null;
  }

  protected formValue() {
    if (!this.name || !this.value.length) return null;
    const data = new FormData();
    for (const v of this.value) data.append(this.name, v);
    return data;
  }

  protected formState() {
    return JSON.stringify(this.value);
  }

  protected resetValue() {
    this.value = [...this.defaultValue];
  }

  protected restoreValue(state: string) {
    try {
      const v = JSON.parse(state);
      if (Array.isArray(v)) this.value = v.map(String);
    } catch {
      // Not a state this group saved.
    }
  }

  protected computeValidity() {
    const count = this.value.length;
    const locale = localeOf(this);
    const min = this.min ?? (this.required ? 1 : 0);
    if (count < min) {
      return min <= 1
        ? { flags: { valueMissing: true } as ValidityStateFlags, message: translate(locale, "checkAtLeastOne") }
        : { flags: { rangeUnderflow: true } as ValidityStateFlags, message: translate(locale, "checkAtLeast", { min }) };
    }
    if (this.max != null && count > this.max) {
      return { flags: { rangeOverflow: true } as ValidityStateFlags, message: translate(locale, "checkAtMost", { max: this.max }) };
    }
    return { flags: {}, message: "" };
  }

  /** Focuses the first enabled checkbox. */
  focus(options?: FocusOptions) {
    this.boxes.find((b) => !b.disabled)?.focus(options);
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.boxes = [...(lightDom(this)?.children ?? [])].filter((el): el is BkCheckbox => el instanceof BkCheckbox);
    // The host is the group; the visible label and hint live in the shadow root, out of reach of
    // aria-labelledby: mirror their text instead (like bk-radio-group).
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

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    // Mirrored into the group's name and description above: hide the copies.
    for (const el of this.renderRoot.querySelectorAll(".label, .hint, .error")) el.setAttribute("aria-hidden", "true");
    const state = { disabled: this.isDisabled, invalid: this.invalid || !!this.error, card: this.variant === "card", readonly: this.readonly };
    for (const b of this.boxes) {
      b.checked = this.value.includes(b.value);
      if (b.size !== this.size) b.size = this.size;
      b.setGroupState(state);
    }
  }

  /** A box changes: the group takes its state, then fires its own events instead of the events of the box. */
  private onBoxEvent = (e: Event) => {
    const box = e.target;
    if (!(box instanceof BkCheckbox) || box.parentElement !== this) return;
    e.stopImmediatePropagation();
    if (e.type !== "change") return;
    this.value = this.boxes.filter((b) => (b === box ? box.checked : this.value.includes(b.value))).map((b) => b.value);
    emit(this, "input");
    emit(this, "change");
  };

  /** The arrow keys move the focus in a grid of pictures. Each box stays a stop in the tab order. */
  private onKeydown = (e: KeyboardEvent) => {
    const box = e.target;
    if (!this.pictures || this.variant !== "card" || this.orientation !== "horizontal") return;
    if (!(box instanceof BkCheckbox) || box.parentElement !== this || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const target = gridStep(this.boxes.filter((b) => !b.disabled), box, e.key, this.matches(":dir(rtl)"));
    if (!target) return;
    e.preventDefault();
    target.focus();
  };

  private onClick = (e: MouseEvent) => {
    // An outer <label for> clicks the host, the visible label the label: focus the first box.
    const t = e.composedPath()[0] as Element;
    if (t === this || t.closest?.(".label")) this.focus();
  };

  render() {
    const error = this.error || this.validationText;
    return fieldTemplate({
      label: this.label, hint: this.fieldHint(this.hint), error, required: this.required || (this.min ?? 0) > 0, requiredText: this.requiredText, optional: this.optional, optionalText: this.optionalText, labelFor: "control",
      control: this.selectAll
        ? html`<div class="all-group">${this.renderAll()}<div class="group" part="group" id="control"><slot></slot></div></div>`
        : html`<div class="group" part="group" id="control"><slot></slot></div>`,
    });
  }

  private renderAll() {
    const state = this.allState;
    return html`<bk-checkbox part="select-all" size=${this.size} .checked=${live(state === "all")} .indeterminate=${live(state === "some")}
      ?disabled=${this.isDisabled || this.readonly} @input=${this.onAll} @change=${this.onAll}>${this.selectAllLabel || this.i18n.t("selectAll")}</bk-checkbox>`;
  }
}

define("bk-checkbox-group", BkCheckboxGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-checkbox-group": BkCheckboxGroup; }
}
