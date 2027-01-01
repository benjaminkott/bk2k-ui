import { html, nothing } from "lit";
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
import "./bk-input-number.js";
import "#bk/i18n/parts/en/components/bk-input-slider-range.js";
import "#bk/i18n/parts/de/components/bk-input-slider-range.js";
class BkInputSliderRange extends FormControl {
  static properties = {
    ...FormControl.properties,
    startValue: { type: Number, attribute: "start-value" },
    endValue: { type: Number, attribute: "end-value" },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    minGap: { type: Number, attribute: "min-gap" },
    label: {},
    hint: {},
    size: { reflect: true, useDefault: true },
    showValue: { type: Boolean, attribute: "show-value", reflect: true },
    editable: { type: Boolean, reflect: true },
    formatOptions: { attribute: false, hasChanged: dataChanged },
    marks: { converter: marksConverter },
    startLabel: { attribute: "start-label" },
    endLabel: { attribute: "end-label" },
    dragging: { state: true }
  };
  /** Initial start, restored on form reset. Defaults to the `start-value` attribute. */
  defaultStartValue;
  /** Initial end, restored on form reset. Defaults to the `end-value` attribute. */
  defaultEndValue;
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  constructor() {
    super();
    new SliderBubbles(this);
    this.startValue = Number.NaN;
    this.endValue = Number.NaN;
    this.min = 0;
    this.max = 100;
    this.step = 1;
    this.minGap = 0;
    this.label = "";
    this.hint = "";
    this.size = "md";
    this.showValue = false;
    this.editable = false;
    this.dragging = "";
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.defaultStartValue === void 0 && this.hasAttribute("start-value"))
      this.defaultStartValue = Number(this.getAttribute("start-value"));
    if (this.defaultEndValue === void 0 && this.hasAttribute("end-value"))
      this.defaultEndValue = Number(this.getAttribute("end-value"));
  }
  static styles = [base, fieldStyles, fieldWidth, controlIcon, sliderStyles];
  get lo() {
    return Math.min(this.min, this.max);
  }
  get hi() {
    return Math.max(this.min, this.max);
  }
  /** The smallest distance, at most the whole track. */
  get gap() {
    return Math.min(Math.max(0, this.minGap || 0), this.hi - this.lo);
  }
  /** Snaps `v` to the step grid of the track inside [a, b]. */
  fit(v, a, b) {
    const snap = (n) => snapToStep(n, this.lo, this.hi, this.step);
    let x = snap(Math.min(b, Math.max(a, v)));
    if (this.step > 0 && x < a - 1e-9)
      x = snap(x + this.step);
    if (this.step > 0 && x > b + 1e-9)
      x = snap(x - this.step);
    return Math.min(b, Math.max(a, x));
  }
  /** The limits of one thumb: the track end on one side, the other thumb ± `min-gap` on the other. */
  limits(which) {
    return which === "start" ? [this.lo, this.endValue - this.gap] : [this.startValue + this.gap, this.hi];
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (!["startValue", "endValue", "min", "max", "step", "minGap"].some((k) => changed.has(k)))
      return;
    const g = this.gap;
    const num = (v) => typeof v === "string" && v.trim() !== "" ? Number(v) : v;
    let start = Number.isFinite(num(this.startValue)) ? num(this.startValue) : this.lo;
    let end = Number.isFinite(num(this.endValue)) ? num(this.endValue) : this.hi;
    if (changed.has("endValue") && !changed.has("startValue")) {
      end = this.fit(end, this.lo + g, this.hi);
      start = this.fit(start, this.lo, end - g);
    } else {
      start = this.fit(start, this.lo, this.hi - g);
      end = this.fit(end, start + g, this.hi);
    }
    if (!Object.is(start, this.startValue))
      this.startValue = start;
    if (!Object.is(end, this.endValue))
      this.endValue = end;
  }
  get control() {
    return this.renderRoot?.querySelector(".thumb") ?? null;
  }
  computeValidity() {
    return { flags: {}, message: "" };
  }
  formValue() {
    if (!this.name)
      return null;
    const data = new FormData();
    data.append(this.name, String(this.startValue));
    data.append(this.name, String(this.endValue));
    return data;
  }
  formState() {
    return `${this.startValue} ${this.endValue}`;
  }
  resetValue() {
    this.startValue = this.defaultStartValue ?? Number.NaN;
    this.endValue = this.defaultEndValue ?? Number.NaN;
  }
  restoreValue(state) {
    const [start, end] = state.split(" ").map(Number);
    this.startValue = start;
    this.endValue = end;
  }
  focus(options) {
    this.control?.focus(options);
  }
  blur() {
    this.shadowRoot?.activeElement?.blur();
  }
  get format() {
    return new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? stepFormat(this.step));
  }
  /** The range formatted for the locale ("20–80"): the printed value of `show-value`. */
  /** The longest text that the printed range can show: it sets the width of the value. */
  widestText() {
    const f = this.format;
    const [a, b] = widestValues(this.lo, this.hi, this.step, (v) => f.format(v));
    return b === void 0 || a === b ? f.format(a) : f.formatRange(Math.min(a, b), Math.max(a, b));
  }
  get valueText() {
    const f = this.format;
    return this.startValue === this.endValue ? f.format(this.startValue) : f.formatRange(this.startValue, this.endValue);
  }
  thumb(which) {
    return this.renderRoot.querySelector(`#thumb-${which}`);
  }
  /** Moves one thumb from user input, within its limits; fires `input` when it moved. */
  setFromUser(which, v) {
    const [a, b] = this.limits(which);
    const next = this.fit(v, a, b);
    const key = which === "start" ? "startValue" : "endValue";
    if (next === this[key])
      return false;
    this[key] = next;
    emit(this, "input");
    return true;
  }
  onKeydown(which, e) {
    if (this.isDisabled || this.dragging)
      return;
    const [min, max] = this.limits(which);
    const value = which === "start" ? this.startValue : this.endValue;
    const next = keyValue(e.key, value, { min, max, lo: this.lo, hi: this.hi, step: this.step, rtl: this.matches(":dir(rtl)") });
    if (next === void 0)
      return;
    e.preventDefault();
    if (this.setFromUser(which, next))
      emit(this, "change");
  }
  /** The thumb nearest to `v`; undefined when both are equally near and `v` is between them. */
  nearest(v) {
    const ds = Math.abs(v - this.startValue);
    const de = Math.abs(v - this.endValue);
    if (ds !== de)
      return ds < de ? "start" : "end";
    if (v < this.startValue)
      return "start";
    if (v > this.endValue)
      return "end";
    return void 0;
  }
  onPointerdown(e) {
    if (e.button !== 0 || this.isDisabled || this.dragging)
      return;
    const track = e.currentTarget;
    e.preventDefault();
    const valueAt = trackScale(track, this.lo, this.hi, this.matches(":dir(rtl)"));
    const at = valueAt(e.clientX);
    const before = [this.startValue, this.endValue];
    const take = (thumb) => {
      this.dragging = thumb;
      this.thumb(thumb)?.focus({ preventScroll: true });
    };
    let which = this.nearest(at);
    pressTrack(e, track, false, {
      start: () => {
        take(which ?? "start");
        if (which)
          this.setFromUser(which, at);
      },
      move: (x) => {
        const v = valueAt(x);
        if (!which) {
          if (v === at)
            return;
          which = v < at ? "start" : "end";
          take(which);
        }
        this.setFromUser(which, v);
      },
      end: (cancelled) => {
        this.dragging = "";
        const moved = this.startValue !== before[0] || this.endValue !== before[1];
        if (cancelled) {
          if (moved) {
            [this.startValue, this.endValue] = before;
            emit(this, "input");
          }
        } else if (moved)
          emit(this, "change");
      }
    });
  }
  updated(changed) {
    super.updated(changed);
    if (["label", "externalLabel", "startLabel", "endLabel", "hint", "validationText"].some((k) => changed.has(k))) {
      this.renderRoot.querySelectorAll(".input").forEach((f) => f.requestUpdate());
    }
  }
  field(which, name) {
    const [min, max] = this.limits(which);
    return inputTemplate({
      part: `input input-${which}`,
      value: which === "start" ? this.startValue : this.endValue,
      min,
      max,
      step: this.step,
      size: this.size,
      disabled: this.isDisabled,
      label: name,
      formatOptions: this.formatOptions,
      form: this.form,
      description: [this.fieldHintText(this.hint), this.validationText].filter(Boolean).join(" "),
      onInput: (n) => {
        if (!this.isDisabled)
          this.setFromUser(which, n);
      },
      onChange: () => {
        if (!this.isDisabled)
          emit(this, "change");
      }
    });
  }
  render() {
    const span = this.hi - this.lo;
    const pos = (v) => span > 0 ? (v - this.lo) / span : 0;
    const disabled = this.isDisabled;
    const f = this.format;
    const marks = resolveMarks(this.marks, this.lo, this.hi, this.step, (v) => f.format(v));
    const words = { start: this.startLabel || this.i18n.t("rangeStart"), end: this.endLabel || this.i18n.t("rangeEnd") };
    const outer = this.label || this.forwardedName || "";
    const desc = describedBy(this.fieldHint(this.hint), this.validationText);
    const thumb = (which) => {
      const value = which === "start" ? this.startValue : this.endValue;
      const [min, max] = this.limits(which);
      return thumbTemplate({
        id: `thumb-${which}`,
        part: `thumb thumb-${which}`,
        pos: pos(value),
        value,
        min,
        max,
        text: f.format(value),
        disabled,
        dragging: this.dragging === which,
        labelledby: this.label ? `label name-${which}` : void 0,
        label: `${outer} ${words[which]}`.trim(),
        describedby: desc,
        bubble: !this.showValue && !this.editable,
        onKeydown: (e) => this.onKeydown(which, e)
      });
    };
    return fieldTemplate({
      label: this.label,
      hint: this.fieldHint(this.hint),
      error: this.validationText,
      labelFor: "thumb-start",
      control: html`<div class="row ${marks.length ? "marked" : ""}" part="control" style=${styleMap({ "--_bk-slider-from": String(pos(this.startValue)), "--_bk-slider-to": String(pos(this.endValue)) })}>
        ${this.editable ? this.field("start", `${outer} ${words.start}`.trim()) : nothing}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown}>
          <div class="rail"><div class="fill" part="fill"></div>${ticksTemplate(marks, this.lo, this.hi)}</div>
          ${thumb("start")}${thumb("end")}
          ${marksTemplate(marks, this.lo, this.hi, [this.startValue, this.endValue])}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${this.editable ? this.field("end", `${outer} ${words.end}`.trim()) : nothing}
        ${this.showValue && !this.editable ? valueTemplate(this.valueText, this.widestText(), this.isDisabled) : nothing}
        <span id="name-start" hidden>${words.start}</span><span id="name-end" hidden>${words.end}</span>
      </div>`
    });
  }
}
define("bk-input-slider-range", BkInputSliderRange);
export {
  BkInputSliderRange
};
//# sourceMappingURL=bk-input-slider-range.js.map
