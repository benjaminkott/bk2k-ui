import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { parseNumber, snapToStep } from "../internal/number.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-input-slider.js";
import "./bk-input-text.js";
import "../icons/set/zoom-in.js";
import "../icons/set/zoom-out.js";
import "#bk/i18n/parts/en/components/bk-zoom.js";
import "#bk/i18n/parts/de/components/bk-zoom.js";
import "#bk/i18n/parts/load/components/bk-zoom.js";
const tidy = (n) => Math.round(n * 1e6) / 1e6;
class BkZoom extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    increment: { type: Number },
    orientation: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true },
    label: {},
    zoomInLabel: { attribute: "zoom-in-label" },
    zoomOutLabel: { attribute: "zoom-out-label" },
    editable: { type: Boolean, reflect: true },
    toLevel: { attribute: false },
    fromLevel: { attribute: false }
  };
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
  constructor() {
    super();
    this.value = 1;
    this.min = 0.25;
    this.max = 4;
    this.step = 0.05;
    this.increment = 0.25;
    this.orientation = "horizontal";
    this.variant = "default";
    this.size = "md";
    this.disabled = false;
    this.editable = false;
    this.internals.role = "group";
  }
  static styles = [base, srOnly, css`
    :host {
      display: inline-block; vertical-align: middle; max-inline-size: 100%;
      --_bk-zoom-h: var(--bk-control-md);
    }
    :host([size="sm"]) { --_bk-zoom-h: var(--bk-control-sm); }
    :host([size="lg"]) { --_bk-zoom-h: var(--bk-control-lg); }
    .base { display: flex; align-items: center; gap: var(--bk-zoom-gap, var(--bk-space-1)); }
    .slider { flex: 1 1 auto; min-inline-size: 0; inline-size: var(--bk-zoom-length, calc(4 * var(--_bk-zoom-h))); }
    .value {
      /* As high as a button: in a column the level keeps the same room to the edge as the buttons. */
      flex: none; display: inline-flex; align-items: center; justify-content: center; min-block-size: var(--_bk-zoom-h);
      min-inline-size: var(--bk-zoom-value-min-width, 5ch); text-align: center; font-variant-numeric: tabular-nums;
      font-size: var(--bk-zoom-value-size, var(--bk-type-small)); color: var(--bk-zoom-value-color, var(--bk-text-muted));
    }
    :host([disabled]) .value { opacity: var(--bk-disabled-opacity); }
    .input { flex: none; --bk-field-width: var(--bk-zoom-input-width, calc(var(--_bk-zoom-h) + 4ch)); }
    .input::part(input) { text-align: center; font-variant-numeric: tabular-nums; }
    :host([orientation="vertical"]) .base { flex-direction: column; }
    :host([orientation="vertical"]) .slider { inline-size: auto; --bk-input-slider-length: var(--bk-zoom-length, calc(4 * var(--_bk-zoom-h))); }
  `];
  get lo() {
    return Math.min(this.min, this.max);
  }
  get hi() {
    return Math.max(this.min, this.max);
  }
  clamp(v) {
    return tidy(Math.min(this.hi, Math.max(this.lo, Number.isFinite(v) ? v : 1)));
  }
  willUpdate(changed) {
    if (changed.has("value") || changed.has("min") || changed.has("max")) {
      const v = this.clamp(this.value);
      if (!Object.is(v, this.value))
        this.value = v;
    }
    this.internals.ariaLabel = this.label || this.i18n.t("zoom");
    this.internals.ariaDisabled = this.disabled ? "true" : null;
  }
  /** The zoom level as text, in percent, formatted for the locale. */
  get valueText() {
    return this.format(this.value);
  }
  /** The zoom factor of a value: `toLevel`, else the value itself. */
  level(v) {
    return this.toLevel ? this.toLevel(v) : v;
  }
  /** The value of a zoom factor: `fromLevel`, else the factor itself. */
  fromFactor(level) {
    return this.fromLevel ? this.fromLevel(level) : level;
  }
  /** The level of a value as text, in percent. */
  format = (v) => new Intl.NumberFormat(this.i18n.locale, { style: "percent", maximumFractionDigits: 0 }).format(this.level(v));
  /**
   * The text of the slider. The slider snaps the value to `step`; at the position of the value it shows the level of
   * the value itself, so the slider and the field show the same level (150 %, not 149 %).
   */
  sliderText(v) {
    return this.format(v === snapToStep(this.value, this.lo, this.hi, this.step) ? this.value : v);
  }
  /** Zooms in to the next multiple of `increment`, like a press on the zoom-in button; fires no events. */
  zoomIn() {
    this.value = this.clamp(this.next(1));
  }
  /** Zooms out to the next multiple of `increment`, like a press on the zoom-out button; fires no events. */
  zoomOut() {
    this.value = this.clamp(this.next(-1));
  }
  /** Sets the zoom to 100 %; fires no events. */
  reset() {
    this.value = this.clamp(this.fromFactor(1));
  }
  /** The next multiple of `increment` in the direction `dir`. */
  next(dir) {
    const inc = this.increment > 0 ? this.increment : 0.25;
    const at = this.value / inc;
    return (dir > 0 ? Math.floor(at + 1e-6) + 1 : Math.ceil(at - 1e-6) - 1) * inc;
  }
  press(dir) {
    if (this.disabled)
      return;
    const before = this.value;
    if (dir > 0)
      this.zoomIn();
    else
      this.zoomOut();
    if (this.value === before)
      return;
    emit(this, "input");
    emit(this, "change");
  }
  /** The events of the slider stop here; the zoom element fires its own. */
  onSlider(e, type) {
    e.stopPropagation();
    const v = this.clamp(e.target.value);
    if (type === "input" && v === this.value)
      return;
    this.value = v;
    emit(this, type);
  }
  get field() {
    return this.renderRoot.querySelector(".input");
  }
  /** Sets the level typed in the field. Text without a number stays and shows the error; empty text restores the level. */
  commitField() {
    const field = this.field;
    if (!field || this.disabled)
      return;
    const text = field.value.trim();
    const n = parseNumber(text, this.i18n.locale);
    if (text && !Number.isFinite(n)) {
      field.setCustomValidity(this.i18n.t("zoomInvalid"));
      field.invalid = true;
      return;
    }
    this.clearError(field);
    const before = this.value;
    if (Number.isFinite(n))
      this.value = this.clamp(this.fromFactor(n / 100));
    field.value = this.format(this.value);
    if (this.value === before)
      return;
    emit(this, "input");
    emit(this, "change");
  }
  clearError(field) {
    field.setCustomValidity("");
    field.invalid = false;
  }
  /** Typing removes the error of the last commit, as in `bk-input-color`. */
  onFieldInput(e) {
    e.stopPropagation();
    const field = e.currentTarget;
    if (field.invalid)
      this.clearError(field);
  }
  onFieldKeydown(e) {
    if (e.isComposing)
      return;
    const field = e.currentTarget;
    if (e.key === "Enter") {
      e.preventDefault();
      this.commitField();
    } else if (e.key === "Escape" && (field.value !== this.valueText || field.invalid)) {
      e.preventDefault();
      e.stopPropagation();
      field.value = this.valueText;
      this.clearError(field);
    }
  }
  render() {
    const t = this.i18n;
    const atMax = this.value >= this.hi, atMin = this.value <= this.lo;
    const zoomIn = html`<bk-button part="zoom-in" variant="ghost" size=${this.size} icon="zoom-in" label=${this.zoomInLabel || t.t("zoomIn")}
      ?disabled=${this.disabled} disabled-reason=${atMax && !this.disabled ? t.t("zoomAtMax") : nothing} @click=${() => this.press(1)}></bk-button>`;
    const zoomOut = html`<bk-button part="zoom-out" variant="ghost" size=${this.size} icon="zoom-out" label=${this.zoomOutLabel || t.t("zoomOut")}
      ?disabled=${this.disabled} disabled-reason=${atMin && !this.disabled ? t.t("zoomAtMin") : nothing} @click=${() => this.press(-1)}></bk-button>`;
    const vertical = this.orientation === "vertical";
    const slider = html`<bk-input-slider class="slider" part="slider" aria-label=${t.t("zoomLevel")} size=${this.size}
      orientation=${vertical ? "vertical" : "horizontal"} .min=${this.lo} .max=${this.hi} .step=${this.step} .value=${this.value}
      .valueFormatter=${(v) => this.sliderText(v)} ?disabled=${this.disabled}
      @input=${(e) => this.onSlider(e, "input")} @change=${(e) => this.onSlider(e, "change")}></bk-input-slider>`;
    const end = html`<slot name="end"></slot>`;
    const compact = this.variant === "compact";
    const field = this.editable ? html`<bk-input-text class="input" part="value" size=${this.size} inputmode="decimal" enterkeyhint="done" autocomplete="off"
          aria-label=${t.t("zoomLevel")} .value=${this.valueText} ?disabled=${this.disabled}
          @input=${this.onFieldInput} @change=${(e) => {
      e.stopPropagation();
      this.commitField();
    }}
          @keydown=${this.onFieldKeydown}></bk-input-text>${compact ? html`<span class="sr-only" role="status">${this.valueText}</span>` : nothing}` : nothing;
    if (compact) {
      return html`<div class="base" part="base">${zoomOut}${field !== nothing ? field : html`<span class="value" part="value" role="status">${this.valueText}</span>`}${zoomIn}${end}</div>`;
    }
    const value = field !== nothing ? field : html`<span class="value" part="value" aria-hidden="true">${this.valueText}</span>`;
    return html`<div class="base" part="base">${vertical ? html`${zoomIn}${slider}${zoomOut}${value}` : html`${zoomOut}${slider}${zoomIn}${value}`}${end}</div>`;
  }
}
define("bk-zoom", BkZoom);
export {
  BkZoom
};
//# sourceMappingURL=bk-zoom.js.map
