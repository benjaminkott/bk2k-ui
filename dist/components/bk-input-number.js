import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { parseNumber, snapToStep, stepDecimals, stepFormat } from "../internal/number.js";
import { TextField } from "../internal/text-field.js";
import "./bk-icon.js";
import { submitImplicitly } from "../internal/submit.js";
import "../icons/set/add.js";
import "../icons/set/remove.js";
import "#bk/i18n/parts/en/components/bk-input-number.js";
import "#bk/i18n/parts/de/components/bk-input-number.js";
import "#bk/i18n/parts/load/components/bk-input-number.js";
class BkInputNumber extends TextField {
  static properties = {
    ...TextField.properties,
    value: {},
    min: { type: Number },
    max: { type: Number },
    step: {},
    placeholder: {},
    readonly: { type: Boolean, reflect: true },
    scrub: { type: Boolean, reflect: true },
    steppers: { reflect: true, useDefault: true },
    enterKeyHint: { attribute: "enterkeyhint" },
    formatOptions: { attribute: false },
    decreaseLabel: { attribute: "decrease-label" },
    increaseLabel: { attribute: "increase-label" },
    text: { state: true }
  };
  /** Initial value, restored on form reset. The default is the `value` attribute. */
  defaultValue = "";
  editing = false;
  /** The value at the last commit, so `change` only fires for a real change. */
  committed = "";
  /** The value after the last typed character. Another value while the user types comes from the app. */
  lastInput = "";
  constructor() {
    super();
    this.value = "";
    this.step = "1";
    this.readonly = false;
    this.scrub = false;
    this.steppers = "auto";
    this.enterKeyHint = "";
    this.text = "";
    this.addEventListener("pointerdown", this.onScrubStart);
  }
  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue)
      this.defaultValue = this.getAttribute("value") ?? "";
  }
  static styles = [TextField.styles, css`
    :host { --_bk-input-number-h: var(--bk-field-height-md, var(--bk-control-md)); --_bk-text-field-font-size: var(--bk-input-number-font-size); }
    :host([size="sm"]) { --_bk-input-number-h: var(--bk-field-height-sm, var(--bk-control-sm)); }
    :host([size="lg"]) { --_bk-input-number-h: var(--bk-field-height-lg, var(--bk-control-lg)); }
    .box, :host([size]) .box { padding-inline: var(--bk-input-number-padding, var(--_bk-control-box-inset)); gap: var(--bk-space-1); }
    :host([steppers="none"]) .box, :host([steppers="none"][size]) .box { padding-inline: var(--bk-input-number-padding, var(--bk-field-padding-md, var(--bk-space-3))); }
    :host([steppers="none"][size="sm"]) .box { padding-inline: var(--bk-input-number-padding, var(--bk-field-padding-sm, var(--bk-space-2))); }
    :host([steppers="none"][size="lg"]) .box { padding-inline: var(--bk-input-number-padding, var(--bk-field-padding-lg, var(--bk-space-4))); }
    input { font-variant-numeric: tabular-nums; text-align: var(--bk-input-number-align, center); }
    /* A unit sits next to the number: the number moves to the side of its suffix (or prefix). */
    .box.affix-start input { text-align: var(--bk-input-number-align, start); }
    .box.affix-end input { text-align: var(--bk-input-number-align, end); }
    .step {
      --_bk-interactive-hover: var(--bk-input-number-button-hover, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-input-number-button-pressed, var(--bk-pressed));
      --_bk-text-field-size: var(--bk-input-number-button-size, calc(var(--_bk-input-number-h) - 2 * var(--bk-input-number-padding, var(--_bk-control-box-inset)) - 2 * var(--_bk-control-box-bw)));
      flex: none; display: grid; place-items: center; width: var(--_bk-text-field-size); height: var(--_bk-text-field-size); padding: 0; margin: 0; border: 0;
      border-radius: var(--bk-input-number-button-radius, max(0px, calc(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--_bk-control-box-bw) - var(--bk-input-number-padding, var(--_bk-control-box-inset))))); background: transparent;
      color: var(--bk-input-number-button-fg, var(--bk-text-muted)); font: inherit;
    }
    .step bk-icon { --bk-icon-size: var(--_bk-control-icon); }
    .step { position: relative; }
    .step::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    :host([disabled]) .step, :host([readonly]) .step { pointer-events: none; }
    :host([scrub]:not([disabled]):not([readonly])) .label { cursor: ew-resize; touch-action: none; user-select: none; }
    ::slotted([slot="start"]), ::slotted([slot="end"]) { --bk-icon-size: var(--_bk-control-icon); }
    @media (forced-colors: active) { .step { color: ButtonText; } .step:disabled { color: GrayText; } }
  `];
  get control() {
    return this.renderRoot?.querySelector("input") ?? null;
  }
  get native() {
    return this.control;
  }
  get stepSize() {
    const n = Number(this.step);
    return this.step === "any" || !(n > 0) ? 0 : n;
  }
  get lo() {
    return this.min ?? -Infinity;
  }
  get hi() {
    return this.max ?? Infinity;
  }
  /** The value as a number; NaN when empty. Setting it sets `value`. */
  get valueAsNumber() {
    return this.value === "" ? Number.NaN : Number(this.value);
  }
  set valueAsNumber(n) {
    this.value = Number.isFinite(n) ? String(n) : "";
  }
  /** The value printed for the locale (what the field shows when it is not edited). */
  get valueText() {
    const n = this.valueAsNumber;
    if (Number.isNaN(n))
      return "";
    const scale = (x) => this.formatOptions?.style === "percent" ? Number((x * 100).toPrecision(12)) : x;
    const decimals = Math.max(stepDecimals(scale(this.stepSize)), stepDecimals(Math.abs(scale(n))));
    const precision = this.stepSize > 0 ? { minimumFractionDigits: stepDecimals(scale(this.stepSize)), maximumFractionDigits: decimals } : stepFormat(0, 10);
    const amount = this.formatOptions?.style === "currency" || this.formatOptions?.style === "unit" || !!this.prefixText || !!this.suffixText;
    return new Intl.NumberFormat(this.i18n.locale, { useGrouping: amount ? "auto" : "min2", ...precision, ...this.formatOptions }).format(n);
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (!this.editing && (changed.has("value") || changed.has("step") || changed.has("formatOptions")))
      this.text = this.valueText;
    if (!this.editing && changed.has("value"))
      this.committed = this.value;
  }
  formValue() {
    return this.value === "" ? null : this.value;
  }
  resetValue() {
    this.editing = false;
    this.value = this.defaultValue;
    this.text = this.valueText;
  }
  restoreValue(state) {
    this.value = state;
  }
  computeValidity() {
    const t = this.i18n.t.bind(this.i18n);
    if (this.editing && this.text.trim() && Number.isNaN(this.parse(this.text))) {
      return { flags: { badInput: true }, message: t("invalidValue") };
    }
    if (this.required && this.value === "")
      return { flags: { valueMissing: true }, message: t("valueRequired") };
    return { flags: {}, message: "" };
  }
  focus(options) {
    this.native?.focus(options);
  }
  blur() {
    this.native?.blur();
  }
  /** Selects the text in the field. */
  select() {
    this.native?.select();
  }
  /** Raises the value by `n` steps, like the native stepUp(); fires no events. */
  stepUp(n = 1) {
    this.stepBy(n);
  }
  /** Lowers the value by `n` steps, like the native stepDown(); fires no events. */
  stepDown(n = 1) {
    this.stepBy(-n);
  }
  /** Reads typed text as a number; with `style: "percent"` the typed number is a percent of 1. */
  parse(text) {
    const n = parseNumber(text, this.i18n.locale);
    return this.formatOptions?.style === "percent" ? Number((n / 100).toPrecision(12)) : n;
  }
  sanitize(n) {
    return snapToStep(n, this.lo, this.hi, this.stepSize);
  }
  stepBy(n) {
    this.editing = false;
    const step = this.stepSize || 1;
    const current = Number.isNaN(this.valueAsNumber) ? 0 : this.valueAsNumber;
    const origin = Number.isFinite(this.lo) ? this.lo : 0;
    const k = (current - origin) / step;
    const index = (n > 0 ? Math.floor(k + 1e-9) : Math.ceil(k - 1e-9)) + n;
    this.value = String(this.sanitize(origin + index * step));
  }
  /** Sets the value from a user action; fires `input` and `change` when it changed. */
  userSet(next) {
    if (this.isDisabled || this.readonly)
      return;
    const before = this.value;
    this.commitText(false);
    next();
    this.text = this.valueText;
    if (this.value !== before)
      emit(this, "input");
    if (this.value !== this.committed) {
      this.committed = this.value;
      emit(this, "change");
    }
  }
  /** Pixels of drag for one step. */
  static scrubDistance = 4;
  /** A drag that starts on the label of a `scrub` field. */
  onScrubStart = (e) => {
    const label = e.composedPath()[0];
    if (!this.scrub || e.button !== 0 || !label?.matches?.("label.label") || !this.changeable)
      return;
    let moved = 0;
    let carry = 0;
    let dragging = false;
    const start = this.committed;
    try {
      label.setPointerCapture(e.pointerId);
    } catch {
    }
    const move = (m) => {
      moved += Math.abs(m.movementX);
      if (!dragging && moved < BkInputNumber.scrubDistance)
        return;
      if (!dragging) {
        dragging = true;
        this.commitText(false);
        void label.requestPointerLock?.()?.catch?.(() => {
        });
      }
      carry += m.movementX;
      const n = Math.trunc(carry / BkInputNumber.scrubDistance);
      if (!n)
        return;
      carry -= n * BkInputNumber.scrubDistance;
      const was = this.value;
      this.stepBy(n);
      this.text = this.valueText;
      if (this.value !== was)
        emit(this, "input");
    };
    const end = () => {
      label.removeEventListener("pointermove", move);
      label.removeEventListener("pointerup", end);
      label.removeEventListener("pointercancel", end);
      if (document.pointerLockElement === label)
        document.exitPointerLock();
      if (!dragging)
        return;
      label.addEventListener("click", (c) => c.preventDefault(), { once: true, capture: true });
      this.committed = this.value;
      if (this.value !== start)
        emit(this, "change");
    };
    label.addEventListener("pointermove", move);
    label.addEventListener("pointerup", end);
    label.addEventListener("pointercancel", end);
  };
  /** Turns the typed text into the value: clamped, snapped and printed. */
  commitText(announce) {
    if (!this.editing)
      return;
    this.editing = false;
    const text = this.text.trim();
    const n = this.parse(text);
    const before = this.value;
    if (!text)
      this.value = "";
    else if (!Number.isNaN(n))
      this.value = String(this.sanitize(n));
    this.text = this.valueText;
    if (!announce)
      return;
    if (this.value !== before)
      emit(this, "input");
    if (this.value !== this.committed) {
      this.committed = this.value;
      emit(this, "change");
    }
  }
  onInput(e) {
    e.stopPropagation();
    this.editing = true;
    this.text = e.target.value;
    const before = this.value;
    const n = this.parse(this.text);
    if (!this.text.trim())
      this.value = "";
    else if (!Number.isNaN(n))
      this.value = String(Math.min(this.hi, Math.max(this.lo, n)));
    this.lastInput = this.value;
    if (this.value !== before)
      emit(this, "input");
  }
  /**
   * The browser sends no native change when the user restores the old text. The editing ends here then. A value that the
   * app set meanwhile stays, and the field shows it.
   */
  onBlur() {
    if (!this.editing)
      return;
    if (this.value === this.lastInput)
      return this.commitText(true);
    this.editing = false;
    this.text = this.valueText;
    this.committed = this.value;
  }
  onChange(e) {
    e.stopPropagation();
    this.commitText(true);
  }
  onKeydown(e) {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey)
      return;
    switch (e.key) {
      case "ArrowUp":
        this.userSet(() => this.stepBy(1));
        break;
      case "ArrowDown":
        this.userSet(() => this.stepBy(-1));
        break;
      case "PageUp":
        this.userSet(() => this.stepBy(10));
        break;
      case "PageDown":
        this.userSet(() => this.stepBy(-10));
        break;
      case "Home":
        if (this.min === void 0)
          return;
        this.userSet(() => this.value = String(this.sanitize(this.lo)));
        break;
      case "End":
        if (this.max === void 0)
          return;
        this.userSet(() => this.value = String(this.sanitize(this.hi)));
        break;
      case "Enter":
        this.commitText(true);
        if (this.internals.form)
          setTimeout(() => submitImplicitly(this.internals.form));
        return;
      default:
        return;
    }
    e.preventDefault();
  }
  get filled() {
    return this.value !== "" || !!this.text.trim();
  }
  get changeable() {
    return super.changeable && !this.readonly;
  }
  emptyValue() {
    this.editing = false;
    this.value = "";
    this.text = "";
    this.committed = "";
  }
  render() {
    const desc = this.descriptionIds();
    const ariaLabel = this.label ? void 0 : this.forwardedName;
    const n = this.valueAsNumber;
    const has = !Number.isNaN(n);
    const disabled = this.isDisabled;
    const inert = disabled || this.readonly;
    const atMin = has && this.min !== void 0 && n <= this.min;
    const atMax = has && this.max !== void 0 && n >= this.max;
    const integer = this.stepSize > 0 && Number.isInteger(this.stepSize) && (this.min ?? -1) >= 0;
    const steppers = this.steppers !== "none";
    const align = this.suffixText ? "affix-end" : this.prefixText ? "affix-start" : "";
    return this.renderField(html`<div class="${this.boxClass} ${align}" part="box">
        ${steppers ? html`<button class="step interactive" part="decrement" type="button" tabindex="-1"
          aria-label=${this.decreaseLabel || this.i18n.t("decrease")} ?disabled=${inert || atMin}
          @pointerdown=${this.keepFocus} @click=${() => this.userSet(() => this.stepBy(-1))}><bk-icon name="remove"></bk-icon></button>` : nothing}
        ${this.renderStart()}
        ${this.renderPrefix()}
        <input part="input" id="control" type="text" role="spinbutton" autocomplete="off" spellcheck="false"
          inputmode=${integer ? "numeric" : "decimal"} enterkeyhint=${ifDefined(this.enterKeyHint || void 0)} .value=${live(this.text)} placeholder=${ifDefined(this.placeholder)}
          ?disabled=${disabled} ?readonly=${this.readonly} ?required=${this.required}
          aria-valuenow=${ifDefined(has ? n : void 0)} aria-valuetext=${ifDefined(has ? this.valueText : void 0)}
          aria-valuemin=${ifDefined(this.min)} aria-valuemax=${ifDefined(this.max)}
          aria-invalid=${this.showInvalid ? "true" : "false"} aria-describedby=${ifDefined(desc)} aria-label=${ifDefined(ariaLabel)}
          aria-description=${ifDefined(this.getAttribute("aria-description") || void 0)}
          @input=${this.onInput} @change=${this.onChange} @blur=${this.onBlur} @keydown=${this.onKeydown} />
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${this.renderEnd()}
        ${steppers ? html`<button class="step interactive" part="increment" type="button" tabindex="-1"
          aria-label=${this.increaseLabel || this.i18n.t("increase")} ?disabled=${inert || atMax}
          @pointerdown=${this.keepFocus} @click=${() => this.userSet(() => this.stepBy(1))}><bk-icon name="add"></bk-icon></button>` : nothing}
      </div>`);
  }
}
define("bk-input-number", BkInputNumber);
export {
  BkInputNumber
};
//# sourceMappingURL=bk-input-number.js.map
