import { css, html, nothing } from "lit";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { snapToStep, stepFormat } from "../internal/number.js";
import { inputTemplate, keyValue, marksConverter, marksTemplate, pressTrack, resolveMarks, SliderBubbles, sliderStyles, thumbTemplate, ticksTemplate, trackScale, valueTemplate, widestValues } from "../internal/slider.js";
import { SlotController } from "../internal/slots.js";
import { base, controlIcon, fieldStyles, fieldWidth } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-input-number.js";
import "../icons/set/restart-alt.js";
import "#bk/i18n/parts/en/components/bk-input-slider.js";
import "#bk/i18n/parts/de/components/bk-input-slider.js";
class BkInputSlider extends FormControl {
  static properties = {
    ...FormControl.properties,
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    label: {},
    hint: {},
    size: { reflect: true, useDefault: true },
    showValue: { type: Boolean, attribute: "show-value", reflect: true },
    editable: { type: Boolean, reflect: true },
    inputPosition: { attribute: "input-position", reflect: true, useDefault: true },
    orientation: { reflect: true, useDefault: true },
    formatOptions: { attribute: false, hasChanged: dataChanged },
    valueFormatter: { attribute: false },
    marks: { converter: marksConverter },
    origin: { type: Number },
    reference: { type: Number },
    dragging: { state: true }
  };
  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue;
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  constructor() {
    super();
    new SliderBubbles(this);
    this.value = Number.NaN;
    this.min = 0;
    this.max = 100;
    this.step = 1;
    this.label = "";
    this.hint = "";
    this.size = "md";
    this.showValue = false;
    this.editable = false;
    this.inputPosition = "end";
    this.orientation = "horizontal";
    this.dragging = false;
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.defaultValue === void 0 && this.hasAttribute("value"))
      this.defaultValue = Number(this.getAttribute("value"));
  }
  static styles = [base, fieldStyles, fieldWidth, controlIcon, sliderStyles, css`
    .reference {
      position: absolute; top: 50%; inset-inline-start: calc(var(--_bk-slider-thumb) / 2 + var(--_bk-input-slider-ref) * (100% - var(--_bk-slider-thumb)));
      inline-size: var(--bk-indicator-width); block-size: calc(var(--_bk-slider-track-h) + 2 * var(--bk-space-1)); translate: -50% -50%; border-radius: var(--bk-radius-full);
      background: var(--bk-input-slider-reference-color, var(--bk-text-muted)); pointer-events: none;
    }
    :host(:dir(rtl)) .reference { translate: 50% -50%; }
    :host([orientation="vertical"]) .reference {
      top: auto; inset-inline-start: auto; left: 50%; bottom: calc(var(--_bk-slider-thumb) / 2 + var(--_bk-input-slider-ref) * (100% - var(--_bk-slider-thumb)));
      inline-size: calc(var(--_bk-slider-track-h) + 2 * var(--bk-space-1)); block-size: var(--bk-indicator-width); translate: -50% 50%;
    }
    .reset {
      flex: none; display: grid; place-items: center; inline-size: max(var(--bk-control-sm), var(--bk-target-min)); block-size: max(var(--bk-control-sm), var(--bk-target-min)); margin: 0; padding: 0; border: 0; border-radius: var(--bk-radius-sm);
      background: none; color: var(--bk-input-slider-reset-color, var(--bk-text-muted)); cursor: pointer; --bk-icon-size: var(--bk-icon-sm);
    }
    /* At the end of the label: it reaches over the line above and below, so a field with it lines up with one without. */
    .label-row .reset { margin-inline-start: auto; margin-block: min(0px, calc((var(--bk-line-height-body) - max(var(--bk-control-sm), var(--bk-target-min))) / 2)); }
    :host([label-position="start"]) .label-row .reset { margin-block: round(down, calc((var(--_bk-control-box-h) - max(var(--bk-control-sm), var(--bk-target-min))) / 2), 1px); }
    .reset.off { visibility: hidden; }
    @media (hover: hover) { .reset:hover { background: var(--bk-hover); color: var(--bk-text); } }
    .reset:active { background: var(--bk-pressed); color: var(--bk-text); }
    .reset:focus { outline: none; }
    .reset:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) { .reference { background: CanvasText; } }
  `];
  get lo() {
    return Math.min(this.min, this.max);
  }
  get hi() {
    return Math.max(this.min, this.max);
  }
  sanitize(v) {
    if (typeof v === "string" && v.trim() !== "")
      v = Number(v);
    if (!Number.isFinite(v))
      v = this.lo + (this.hi - this.lo) / 2;
    return snapToStep(v, this.min, this.max, this.step);
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("value") || changed.has("min") || changed.has("max") || changed.has("step")) {
      const v = this.sanitize(this.value);
      if (!Object.is(v, this.value))
        this.value = v;
    }
    if (this.differs)
      this.internals.states.add("differs");
    else
      this.internals.states.delete("differs");
  }
  get control() {
    return this.renderRoot?.querySelector(".thumb") ?? null;
  }
  computeValidity() {
    return { flags: {}, message: "" };
  }
  formValue() {
    return String(this.value);
  }
  resetValue() {
    this.value = this.defaultValue ?? Number.NaN;
  }
  restoreValue(state) {
    this.value = Number(state);
  }
  /** The value as a number (same as `value`, like the native range input). */
  get valueAsNumber() {
    return this.value;
  }
  set valueAsNumber(v) {
    this.value = v;
  }
  /** Moves the value up by `n` steps, like the native stepUp(); fires no events. */
  stepUp(n = 1) {
    this.value = this.sanitize(this.value + n * (this.step || 1));
  }
  /** Moves the value down by `n` steps, like the native stepDown(); fires no events. */
  stepDown(n = 1) {
    this.value = this.sanitize(this.value - n * (this.step || 1));
  }
  focus(options) {
    this.control?.focus(options);
  }
  blur() {
    this.control?.blur();
  }
  /** The value formatted for the locale: the printed value and `aria-valuetext`. */
  get valueText() {
    return this.formatter()(this.value);
  }
  /** The text of a value: `valueFormatter`, else `Intl.NumberFormat` with `formatOptions` or the precision of `step`. */
  formatter() {
    if (this.valueFormatter)
      return this.valueFormatter;
    const f = new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? stepFormat(this.step));
    return (v) => f.format(v);
  }
  /** The longest text that the printed value can show: it sets the width of the value. */
  widestText() {
    const f = this.formatter();
    return f(widestValues(this.lo, this.hi, this.step, f)[0]);
  }
  /** Sets a new value from user input; fires `input` when it changed. */
  setFromUser(v) {
    const next = this.sanitize(v);
    if (next === this.value)
      return false;
    this.value = next;
    emit(this, "input");
    return true;
  }
  onKeydown(e) {
    if (this.isDisabled || this.dragging)
      return;
    const next = keyValue(e.key, this.value, { min: this.lo, max: this.hi, lo: this.lo, hi: this.hi, step: this.step, rtl: this.orientation !== "vertical" && this.matches(":dir(rtl)") });
    if (next === void 0)
      return;
    e.preventDefault();
    if (this.setFromUser(next))
      emit(this, "change");
  }
  /** The value of `reference` in the range and on a step. */
  get home() {
    return this.reference === void 0 || !Number.isFinite(this.reference) ? void 0 : this.sanitize(this.reference);
  }
  get differs() {
    return this.home !== void 0 && this.home !== this.value;
  }
  /** Goes back to `reference`: the button, and a double click on the thumb. */
  goHome() {
    if (this.isDisabled || this.home === void 0)
      return;
    if (this.setFromUser(this.home))
      emit(this, "change");
    this.control?.focus({ preventScroll: true, focusVisible: false });
  }
  onPointerdown(e) {
    if (e.button !== 0 || this.isDisabled || this.dragging)
      return;
    const track = e.currentTarget;
    e.preventDefault();
    const vertical = this.orientation === "vertical";
    const valueAt = trackScale(track, this.lo, this.hi, this.matches(":dir(rtl)"), vertical);
    const before = this.value;
    const move = (x, y) => this.setFromUser(valueAt(x, y));
    pressTrack(e, track, vertical, {
      start: (x, y) => {
        this.control?.focus({ preventScroll: true });
        this.dragging = true;
        move(x, y);
      },
      move,
      end: (cancelled) => {
        this.dragging = false;
        if (cancelled) {
          if (this.value !== before) {
            this.value = before;
            emit(this, "input");
          }
        } else if (this.value !== before)
          emit(this, "change");
      }
    });
  }
  onDblclick(e) {
    const thumb = this.control?.getBoundingClientRect();
    if (thumb && e.clientX >= thumb.left && e.clientX <= thumb.right && e.clientY >= thumb.top && e.clientY <= thumb.bottom)
      this.goHome();
  }
  /** A valid number typed or stepped in the field of `editable`. */
  onFieldInput(n) {
    if (!this.isDisabled)
      this.setFromUser(n);
  }
  /** A commit in the field of `editable` (blur, Enter, a step). */
  onFieldChange() {
    if (!this.isDisabled)
      emit(this, "change");
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("label") || changed.has("externalLabel") || changed.has("hint") || changed.has("validationText"))
      this.renderRoot.querySelector(".input")?.requestUpdate();
  }
  /** The filled part of the track: from the start, or between `origin` and the value. */
  fillStyle(pos, span) {
    if (this.origin === void 0 || !(span > 0))
      return { "--_bk-slider-from": "0", "--_bk-slider-from-at": "0px", "--_bk-slider-to": String(pos) };
    const o = Math.min(1, Math.max(0, (this.origin - this.lo) / span));
    return { "--_bk-slider-from": String(Math.min(o, pos)), "--_bk-slider-to": String(Math.max(o, pos)) };
  }
  render() {
    const span = this.hi - this.lo;
    const pos = span > 0 ? (this.value - this.lo) / span : 0;
    const text = this.valueText;
    const disabled = this.isDisabled, home = this.home;
    const field = this.editable ? inputTemplate({
      part: "input",
      value: this.value,
      min: this.lo,
      max: this.hi,
      step: this.step,
      size: this.size,
      disabled,
      label: this.label || this.forwardedName,
      formatOptions: this.formatOptions,
      form: this.form,
      description: [this.fieldHintText(this.hint), this.validationText].filter(Boolean).join(" "),
      onInput: (n) => this.onFieldInput(n),
      onChange: () => this.onFieldChange()
    }) : nothing;
    const before = this.inputPosition === "start";
    const back = home === void 0 ? nothing : html`<button class="reset ${this.differs && !disabled ? "" : "off"}" part="reset" type="button"
      aria-label=${this.i18n.t("sliderReset", { value: this.formatter()(home) })} @click=${this.goHome}><bk-icon name="restart-alt"></bk-icon></button>`;
    const marks = resolveMarks(this.marks, this.lo, this.hi, this.step, this.formatter());
    return fieldTemplate({
      label: this.label,
      hint: this.fieldHint(this.hint),
      error: this.validationText,
      labelFor: "thumb",
      labelAction: back,
      control: html`<div class="row ${marks.length ? "marked" : ""}" part="control" style=${styleMap(this.fillStyle(pos, span))}>
        ${before ? field : nothing}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown} @dblclick=${this.onDblclick}>
          <div class="rail"><div class="fill" part="fill"></div>${ticksTemplate(marks, this.lo, this.hi)}</div>
          ${home === void 0 || !(span > 0) ? nothing : html`<span class="reference" part="reference" style=${styleMap({ "--_bk-input-slider-ref": String((home - this.lo) / span) })}></span>`}
          ${thumbTemplate({
        id: "thumb",
        part: "thumb",
        pos,
        value: this.value,
        min: this.lo,
        max: this.hi,
        text,
        disabled,
        dragging: this.dragging,
        labelledby: this.label ? "label" : void 0,
        label: this.forwardedName,
        describedby: describedBy(this.fieldHint(this.hint), this.validationText),
        vertical: this.orientation === "vertical",
        bubble: !this.showValue && !this.editable,
        onKeydown: (e) => this.onKeydown(e)
      })}
          ${marksTemplate(marks, this.lo, this.hi, [this.lo, this.value])}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${before ? nothing : field}
        ${this.showValue && !this.editable ? valueTemplate(text, this.widestText(), disabled) : nothing}
        ${this.label ? nothing : back}
      </div>`
    });
  }
}
define("bk-input-slider", BkInputSlider);
export {
  BkInputSlider
};
//# sourceMappingURL=bk-input-slider.js.map
