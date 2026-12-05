import { css, html, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { fieldStyles, base, interactive } from "../internal/styles.js";
import { swatchRow, swatchRowStyles, type ColorSwatch, type SwatchItem } from "../internal/swatches.js";
import { LocalizeController } from "../i18n.js";
import { mutationObserver, lightDom } from "../internal/server.js";

/**
 * A choice of one colour from a few: a row of swatches. For any colour use `<bk-input-color>`.
 *
 * A radio group. Use it for the colour of a project, a label or a category, where the app gives the
 * colours.
 *
 * ```html
 * <bk-swatch-group name="color" label="Colour" value="#2f9e44" clearable none-label="Automatic">
 *   <option value="#e03131">Red</option>
 *   <option value="#2f9e44">Green</option>
 *   <option value="#1971c2">Blue</option>
 * </bk-swatch-group>
 * ```
 *
 * - The colours are `<option>` children (the value is a CSS colour, the text its name) or the
 *   `colors` property (CSS colours, or `{ color, label }`). A colour without a name takes
 *   its value as the name.
 * - `value` is the chosen colour as the app wrote it, `""` while none is chosen.
 * - `clearable` adds a first swatch that stands for no colour (`value` is `""`): "Automatic",
 *   "None". Name it with `none-label` (default: i18n `noColor`).
 * - Keyboard (APG radio group): one tab stop; the arrow keys move and choose, Home and End jump.
 * - Form-associated: `name`, `required`, reset, disabled fieldsets. Fires `input` and `change`.
 *
 * @csspart field - Wrapper of label, swatches, hint and error.
 * @csspart label - The visible label.
 * @csspart swatches - The group of swatches.
 * @csspart swatch - Each swatch button.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-swatch-group-size - Width and height of a swatch button (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-swatch-group-gap - Space between the swatches (default --bk-space-1).
 * @cssprop --bk-swatch-group-radius - Corner radius of a swatch button (default --bk-radius-sm; a circle with `shape="circle"`).
 * @cssprop --bk-field-* - Shared label/hint tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses a colour.
 * @fires {Event} change - When the user chooses a colour.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control takes it as its description.
 * @tag bk-swatch-group
 */
export class BkSwatchGroup extends FormControl {
  static properties = {
    ...FormControl.properties,
    optional: { type: Boolean, reflect: true },
    value: {},
    colors: { attribute: false },
    label: {},
    hint: {},
    size: { reflect: true, useDefault: true },
    shape: { reflect: true, useDefault: true },
    clearable: { type: Boolean, reflect: true },
    noneLabel: { attribute: "none-label" },
  };

  /** The chosen colour, as one of the colours is written; `""` for none. */
  declare value: string;
  /** The colours to choose from: CSS colours, or `{ color, label }`. Takes the place of the `<option>` children. */
  declare colors: ColorSwatch[];
  /** Visible label above the swatches. */
  declare label: string;
  /** Help text below the swatches. */
  declare hint: string;
  /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
  declare optional: boolean;
  /** `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";
  /** `square` (default) or `circle`. */
  declare shape: "square" | "circle";
  /** Adds a first swatch that stands for no colour. */
  declare clearable: boolean;
  /** Name of the swatch for no colour (default: i18n `noColor`). */
  declare noneLabel: string;

  /** The value a form reset goes back to (the `value` attribute). */
  defaultValue = "";

  private i18n = new LocalizeController(this);
  private items: SwatchItem[] = [];
  private observer = mutationObserver(() => this.requestUpdate());

  constructor() {
    super();
    this.optional = false;
    this.value = "";
    this.colors = [];
    this.label = "";
    this.hint = "";
    this.size = "md";
    this.shape = "square";
    this.clearable = false;
    this.noneLabel = "";
  }

  static styles = [base, interactive, fieldStyles, swatchRowStyles("--bk-swatches"), css`
    :host { display: block; --_bk-swatch-row-size: var(--bk-swatch-group-size, var(--bk-control-md)); }
    :host([size="sm"]) { --_bk-swatch-row-size: var(--bk-swatch-group-size, var(--bk-control-sm)); }
    :host([size="lg"]) { --_bk-swatch-row-size: var(--bk-swatch-group-size, var(--bk-control-lg)); }
    :host([disabled]) .swatches { opacity: var(--bk-disabled-opacity); }
    slot { display: none; }
  `];

  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue) this.defaultValue = this.getAttribute("value") ?? this.value;
    this.observer.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["value", "label"] });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>('.swatch[tabindex="0"]') ?? null;
  }

  protected formValue() {
    return this.value || null;
  }

  protected resetValue() {
    this.value = this.defaultValue;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected computeValidity() {
    return this.required && !this.value
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: this.i18n.t("colorRequired") }
      : { flags: {}, message: "" };
  }

  /** Focuses the chosen swatch, else the first one. */
  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const t = (value: string) => this.i18n.t("colorSwatch", { value });
    const given: SwatchItem[] = this.colors.length
      ? this.colors.map((c) => (typeof c === "string" ? { color: c, label: t(c) } : { color: c.color, label: c.label || t(c.color) }))
      : [...(lightDom(this)?.querySelectorAll("option") ?? [])].map((o) => ({ color: o.value, label: o.label || o.textContent?.trim() || t(o.value) }));
    const colours = given.filter((item) => item.color);
    this.items = this.clearable ? [{ color: "", label: this.noneLabel || this.i18n.t("noColor") }, ...colours] : colours;
  }

  private pick(index: number) {
    const next = this.items[index]?.color ?? "";
    if (this.isDisabled || next === this.value) return;
    this.value = next;
    emit(this, "input");
    emit(this, "change");
  }

  render() {
    const error = this.validationText;
    const checked = this.items.findIndex((item) => item.color === this.value);
    return html`${fieldTemplate({
      label: this.label, hint: this.fieldHint(this.hint), error, required: this.required, requiredText: this.requiredText,
      optional: this.optional, optionalText: this.optionalText, labelFor: "",
      control: swatchRow({
        host: this, items: this.items, checked, disabled: this.isDisabled, shape: this.shape,
        labelledby: this.label ? "label" : undefined, label: this.forwardedName || this.i18n.t("colorSwatches"),
        describedby: describedBy(this.fieldHint(this.hint), error), required: this.required, invalid: this.invalid,
        pick: (i) => this.pick(i),
      }),
    })}<slot></slot>`;
  }
}

define("bk-swatch-group", BkSwatchGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-swatch-group": BkSwatchGroup; }
}
