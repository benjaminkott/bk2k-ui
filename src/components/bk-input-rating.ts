import { css, html, nothing, type PropertyValues } from "lit";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController, translate, localeOf } from "../i18n.js";
import { getIcon, registerIcons } from "../icons/registry.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { base, fieldStyles, fieldWidth } from "../internal/styles.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/star.js";
// end of icons

// A solid star with round points; the registry star is an outline. Apps can register their own `star-filled`.
const SOLID_STAR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M12 3.4 14.75 9.32 21.2 10.1 16.43 14.53 17.69 20.9 12 17.73 6.31 20.9 7.57 14.53 2.8 10.1 9.25 9.32Z"/></svg>`;

/**
 * A rating: picks a number of stars, or shows one (`readonly`).
 *
 * ```html
 * <bk-input-rating name="stars" label="Your rating" max="5" step="0.5"></bk-input-rating>
 * ```
 *
 * Radio-group semantics (WAI-ARIA APG): one radio for each value, named "3 of 5"; the arrow keys
 * move and select (Left/Right follow the writing direction), Home and End go to the first and last
 * value, Backspace and Delete clear a rating that is not `required`. Hovering previews the value
 * under the pointer. A click on the current value clears it unless the field is `required`.
 *
 * `step="0.5"` allows half stars. `readonly` is a display: the stars show the value (also with
 * halves), and assistive tech reads it as an image named "3.5 of 5". The icon comes from the icon
 * registry. The component draws `<icon>-filled` when it is registered (the library registers
 * `star-filled`), else `icon` (default `star`). An empty star and a filled star have the same shape
 * and differ in colour, so a half star shows one shape in two colours.
 *
 * Form-associated: submits `name=value` (a number, nothing while empty), resets to the `value`
 * attribute and follows a disabled `<fieldset>`. Fires `input` and `change` on each change by the user.
 *
 * i18n keys: `ratingOf` (name of one value), `selectOption` (message of `required`).
 *
 * @csspart field - Wrapper of label, stars and hint.
 * @csspart label - The label.
 * @csspart stars - The row of stars (`role="radiogroup"`).
 * @csspart star - One star cell.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-rating-size - Size of a star (default from `size`: 1.25, 1.5 and 2.25 × --bk-icon-md/lg).
 * @cssprop --bk-input-rating-gap - Space between stars (default --bk-space-1).
 * @cssprop --bk-input-rating-empty - Colour of an empty star (default --bk-line-mid).
 * @cssprop --bk-input-rating-fill - Colour of the filled part (default --bk-warning-solid).
 * @cssprop --bk-input-rating-hover - Colour of the preview under the pointer (default --bk-input-rating-fill).
 * @cssprop --bk-input-rating-readonly-fill - Colour of the filled part with `readonly` (default --bk-input-rating-fill).
 * @fires {Event} input - The user changed the value.
 * @fires {Event} change - The user changed the value.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @tag bk-input-rating
 * @keyboard Tab - Enter the stars at the chosen value, and leave them.
 * @keyboard ←, →, ↑, ↓ - Lower or raise the rating by one step. ← and → follow the writing direction.
 * @keyboard Home, End - Set the lowest or the highest rating.
 * @keyboard Backspace, Delete - Clear the rating (not when the field is `required`).
 * @a11y The stars are a `radiogroup` with one `radio` for each value, named in words ("3 of 5"). A `readonly` rating is an image with the value as its name.
 */
export class BkInputRating extends FormControl {
  static properties = {
    ...FormControl.properties,
    value: { type: Number },
    max: { type: Number },
    step: { type: Number },
    label: {},
    hint: {},
    icon: {},
    size: { reflect: true, useDefault: true },
    readonly: { type: Boolean, reflect: true },
    preview: { state: true },
  };

  /** The current rating: 0 (none) up to `max`, snapped to `step`. */
  declare value: number;
  /** Number of stars (default 5). */
  declare max: number;
  /** Granularity: `1` (default) or `0.5` for half stars. */
  declare step: number;
  /** Visible label. Also the accessible name of the group. */
  declare label: string;
  /** Help text below the stars. */
  declare hint: string;
  /** Registry icon of the empty star (default `star`). */
  declare icon: string;
  /** `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Shows the value; the user cannot change it. */
  declare readonly: boolean;
  /** The value under the pointer, while it hovers (0 = none). */
  private declare preview: number;

  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue: number | undefined;

  private readonly i18n = new LocalizeController(this);

  constructor() {
    super();
    this.value = 0;
    this.max = 5;
    this.step = 1;
    this.label = "";
    this.hint = "";
    this.icon = "star";
    this.size = "md";
    this.readonly = false;
    this.preview = 0;
    if (!getIcon("star-filled")) registerIcons({ "star-filled": SOLID_STAR });
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.defaultValue === undefined && this.hasAttribute("value")) this.defaultValue = Number(this.getAttribute("value"));
  }

  static styles = [base, fieldStyles, fieldWidth, css`
    :host { display: block; --_bk-input-rating-size: var(--bk-input-rating-size, calc(1.25 * var(--bk-icon-md))); }
    :host([size="sm"]) { --_bk-input-rating-size: var(--bk-input-rating-size, var(--bk-icon-md)); }
    :host([size="lg"]) { --_bk-input-rating-size: var(--bk-input-rating-size, calc(1.5 * var(--bk-icon-lg))); }
    .stars { display: inline-flex; gap: var(--bk-input-rating-gap, var(--bk-space-1)); align-self: start; justify-self: start; }
    .star {
      position: relative; display: grid; place-items: center; flex: none;
      inline-size: max(var(--_bk-input-rating-size), var(--bk-target-min)); block-size: max(var(--_bk-input-rating-size), var(--bk-target-min));
      border-radius: var(--bk-radius-sm); --bk-icon-size: var(--_bk-input-rating-size);
    }
    .layer { grid-area: 1 / 1; display: grid; }
    .empty { color: var(--bk-input-rating-empty, var(--bk-line-mid)); }
    .filled {
      color: var(--bk-input-rating-fill, var(--bk-warning-solid));
      clip-path: inset(0 calc((1 - var(--_bk-input-rating-fill)) * 100%) 0 0);
    }
    :host(:dir(rtl)) .filled { clip-path: inset(0 0 0 calc((1 - var(--_bk-input-rating-fill)) * 100%)); }
    :host([readonly]) .filled { color: var(--bk-input-rating-readonly-fill, var(--bk-input-rating-fill, var(--bk-warning-solid))); }
    .stars.previewing .filled { color: var(--bk-input-rating-hover, var(--bk-input-rating-fill, var(--bk-warning-solid))); }
    .zone { position: absolute; inset-block: 0; inline-size: 100%; inset-inline-start: 0; cursor: pointer; outline: none; }
    .zone.half { inline-size: 50%; }
    .zone.half.second { inset-inline-start: 50%; }
    .star:has(.zone:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host([disabled]) .stars, :host(:state(disabled)) .stars { opacity: var(--bk-disabled-opacity); }
    :host([disabled]) .zone, :host(:state(disabled)) .zone { cursor: not-allowed; }
    :host([invalid]) .empty { color: var(--bk-danger-solid); }
    @media (hover: hover) { .stars.previewing .star:has(.zone:hover) .layer { scale: 1.12; } }
    .star:has(.zone:active) .layer { scale: 0.92; }
    @media (prefers-reduced-motion: no-preference) {
      .filled { transition: color var(--bk-duration-fast); }
      .layer { transition: scale var(--bk-duration-fast) var(--bk-ease); }
    }
    @media (forced-colors: active) { .empty { color: GrayText; } .filled { color: Highlight; } }
  `];

  private get cap() { return Math.max(1, Math.floor(this.max) || 5); }
  private get unit() { return this.step > 0 && this.step < 1 ? 0.5 : 1; }

  private sanitize(v: number) {
    if (!Number.isFinite(v) || v <= 0) return 0;
    const snapped = Math.round(v / this.unit) * this.unit;
    return Math.min(this.cap, snapped);
  }

  willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("value") || changed.has("max") || changed.has("step")) {
      const v = this.sanitize(this.value);
      if (!Object.is(v, this.value)) this.value = v;
    }
  }

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>('.zone[tabindex="0"], .stars') ?? null;
  }

  protected formValue() { return this.value > 0 ? String(this.value) : null; }
  protected resetValue() { this.value = this.defaultValue ?? 0; }
  protected restoreValue(state: string) { this.value = Number(state); }

  protected computeValidity() {
    return this.required && this.value <= 0
      ? { flags: { valueMissing: true }, message: translate(localeOf(this), "selectOption") }
      : { flags: {}, message: "" };
  }

  /** The value as a number (same as `value`). */
  get valueAsNumber() { return this.value; }
  set valueAsNumber(v: number) { this.value = v; }

  focus(options?: FocusOptions) { this.control?.focus(options); }
  blur() { ((this.renderRoot as ShadowRoot)?.activeElement as HTMLElement | null)?.blur(); }

  private text(v: number) {
    const n = new Intl.NumberFormat(this.i18n.locale).format(v);
    return this.i18n.t("ratingOf", { value: n, max: new Intl.NumberFormat(this.i18n.locale).format(this.cap) });
  }

  private choose(v: number) {
    if (this.isDisabled || this.readonly) return;
    const next = this.sanitize(v);
    if (next === this.value) return;
    this.value = next;
    emit(this, "input");
    emit(this, "change");
  }

  private onZoneClick(v: number) {
    this.choose(v === this.value && !this.required ? 0 : v);
  }

  private onKeydown(e: KeyboardEvent) {
    if (this.isDisabled || this.readonly) return;
    const rtl = this.matches(":dir(rtl)");
    const u = this.unit;
    let next: number | undefined;
    switch (e.key) {
      case "ArrowUp": next = this.value + u; break;
      case "ArrowDown": next = this.value - u; break;
      case "ArrowRight": next = this.value + (rtl ? -u : u); break;
      case "ArrowLeft": next = this.value + (rtl ? u : -u); break;
      case "Home": next = u; break;
      case "End": next = this.cap; break;
      case "Backspace": case "Delete": if (!this.required) next = 0; break;
    }
    if (next === undefined) return;
    e.preventDefault();
    this.choose(next === 0 ? 0 : Math.max(u, Math.min(this.cap, next)));
    this.updateComplete.then(() => (this.control as HTMLElement | null)?.focus());
  }

  private onEnter(v: number, e: PointerEvent) {
    if (e.pointerType !== "touch" && !this.isDisabled && !this.readonly) this.preview = v;
  }

  render() {
    const cap = this.cap;
    const u = this.unit;
    const shown = this.preview || this.value;
    const describe = describedBy(this.hint, this.validationText);
    const tabbable = this.value > 0 ? this.value : u;
    const shape = getIcon(`${this.icon}-filled`) ? `${this.icon}-filled` : this.icon;
    const stars = Array.from({ length: cap }, (_, k) => {
      const fill = Math.max(0, Math.min(1, Math.round((shown - k) / u) * u));
      const values = u === 0.5 ? [k + 0.5, k + 1] : [k + 1];
      return html`<span class="star" part="star" style=${styleMap({ "--_bk-input-rating-fill": String(fill) })}>
        <span class="layer empty"><bk-icon name=${shape}></bk-icon></span>
        <span class="layer filled"><bk-icon name=${shape}></bk-icon></span>
        ${this.readonly ? nothing : values.map((v, h) => html`<span class="zone ${u === 0.5 ? `half ${h ? "second" : ""}` : ""}" role="radio"
          aria-checked=${this.value === v ? "true" : "false"} aria-label=${this.text(v)} aria-disabled=${this.isDisabled ? "true" : nothing}
          tabindex=${!this.isDisabled && v === tabbable ? "0" : "-1"}
          @click=${() => this.onZoneClick(v)} @pointerover=${(e: PointerEvent) => this.onEnter(v, e)}></span>`)}
      </span>`;
    });
    const group = this.readonly
      ? html`<div class="stars" part="stars" id="group" role="img" aria-label=${[this.label, this.text(this.value)].filter(Boolean).join(": ")}
          aria-describedby=${describe ?? nothing}>${stars}</div>`
      : html`<div class="stars ${this.preview ? "previewing" : ""}" part="stars" id="group" role="radiogroup"
          aria-labelledby=${this.label ? "label" : nothing} aria-label=${this.label ? nothing : this.forwardedName ?? this.i18n.t("rating")}
          aria-required=${this.required ? "true" : nothing} aria-invalid=${this.invalid ? "true" : nothing} aria-describedby=${describe ?? nothing}
          @keydown=${this.onKeydown} @pointerleave=${() => { this.preview = 0; }}>${stars}</div>`;
    return fieldTemplate({
      label: this.label, hint: this.hint, error: this.validationText, required: this.required, requiredText: this.requiredText,
      labelFor: "group", control: group,
    });
  }
}

define("bk-input-rating", BkInputRating);

declare global {
  interface HTMLElementTagNameMap { "bk-input-rating": BkInputRating; }
}
