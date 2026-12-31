import { html, nothing, type PropertyValues } from "lit";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { snapToStep, stepFormat } from "../internal/number.js";
import { inputTemplate, keyValue, marksConverter, marksTemplate, pressTrack, resolveMarks, sliderStyles, thumbTemplate, ticksTemplate, trackScale, valueTemplate, widestValues, type SliderMark } from "../internal/slider.js";
import { SlotController } from "../internal/slots.js";
import { base, controlIcon, fieldStyles, fieldWidth } from "../internal/styles.js";
import "./bk-input-number.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-slider-range.js";
import "#bk/i18n/parts/de/components/bk-input-slider-range.js";
import "#bk/i18n/parts/load/components/bk-input-slider-range.js";
// end of texts

type Thumb = "start" | "end";

/**
 * A range slider: sets a range (a lowest and a highest value) with two thumbs on one track.
 *
 * The element follows the WAI-ARIA multi-thumb slider pattern: each thumb is `role="slider"` with its own
 * value and name ("Minimum"/"Maximum" after the label, i18n `rangeStart`/`rangeEnd`), and its
 * `aria-valuemin`/`aria-valuemax` use the value of the other thumb as the limit.
 *
 * - **Thumbs never cross**: the start stays at least `min-gap` below the end.
 * - **Keyboard** on each thumb: arrows move by `step` (Left/Right follow the writing direction),
 *   PageUp/PageDown by 10% of the range, Home/End to the limits of the thumb.
 * - **Pointer**: a press anywhere on the track moves the nearest thumb there. Then the user can
 *   drag. When both thumbs are equally near, the first move selects the thumb in the direction of
 *   the move. Escape during a drag restores the range from before the drag.
 * - **Values**: numbers, clamped to `min`/`max` and snapped to `step`. Without values the range
 *   covers the full track.
 *
 * The element is form-associated. It submits two entries under `name` (`name=start&name=end`). It
 * resets to the `start-value`/`end-value` attributes. A disabled `<fieldset>` disables it. It fires
 * `input` while a value changes and `change` when the user commits it (on release, on each key
 * press, on a commit in a number field).
 *
 * `show-value` shows the range after the track ("20–80"). It formats the range with
 * `Intl.NumberFormat.formatRange` in the locale of the component. Use `formatOptions` for units,
 * percent or currency. `editable` adds a `bk-input-number` for the start before the track and one
 * for the end after it. They sync like the field of `bk-input-slider editable`. The hint describes
 * both fields.
 *
 * `marks` works as on `bk-input-slider`: ticks on the track and labels under it (`true` for every `step`, or an
 * array of `{ value, label? }`).
 *
 * The `--bk-input-slider-*` tokens of `bk-input-slider` style this element too.
 *
 * @slot start - Content before the track, for example a `<bk-icon>` for the low end.
 * @slot end - Content after the track, for example a `<bk-icon>` for the high end.
 * @csspart field - Wrapper of label, control row and hint.
 * @csspart label - The label.
 * @csspart control - The row with fields, slots, track and value.
 * @csspart track - The track.
 * @csspart fill - The filled part of the track, between the thumbs.
 * @csspart thumb - Both thumbs (`role="slider"`); also `thumb-start` and `thumb-end`.
 * @csspart bubble - The value at a knob while the user moves it (without `show-value` and `editable`).
 * @csspart value - The printed range (`show-value`).
 * @csspart tick - A tick of `marks`, on the track.
 * @csspart marks - The row of mark labels under the track.
 * @csspart mark - One mark label.
 * @csspart input - Both number fields of `editable`; also `input-start` and `input-end`.
 * @csspart hint - Hint text.
 * @cssprop --bk-input-slider-height - Height of the control row (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-input-slider-track - Colour of the rail (default --bk-accent-soft with 20 % of --bk-accent-solid: a tint of the accent).
 * @cssprop --bk-input-slider-track-height - Thickness of the rail (default from `size`: --bk-space-1, --bk-space-1-5, --bk-space-2).
 * @cssprop --bk-input-slider-track-radius - Track corners (default: half the thickness × --bk-radius-scale, at most round).
 * @cssprop --bk-input-slider-fill - Colour of the filled part (default --bk-accent-fill: the accent, a gradient with the --bk-gradient knob).
 * @cssprop --bk-input-slider-thumb-size - Visible thumb size (default from `size`: --bk-icon-sm|md|lg).
 * @cssprop --bk-input-slider-thumb-bg - Thumb colour (default --bk-thumb).
 * @cssprop --bk-input-slider-thumb-border - Border colour of a knob (default --bk-line).
 * @cssprop --bk-input-slider-thumb-dot - Colour of the dot in the centre of a knob (default --bk-accent-solid).
 * @cssprop --bk-input-slider-thumb-dot-size - Size of that dot (default 45 % of a knob).
 * @cssprop --bk-input-slider-thumb-hover - Halo around a knob while the pointer is on the track (default --bk-accent-soft).
 * @cssprop --bk-input-slider-thumb-border-width - Thumb border width (default --bk-border-width).
 * @cssprop --bk-input-slider-thumb-radius - Thumb corners (default: half the thumb × --bk-radius-scale, at most round).
 * @cssprop --bk-input-slider-thumb-shadow - Thumb shadow (default --bk-shadow-control).
 * @cssprop --bk-input-slider-thumb-pressed - Halo around a knob while the user presses it (default --bk-accent-soft with 25 % of --bk-accent-solid).
 * @cssprop --bk-input-slider-thumb-grab-scale - Scale of a knob while the user presses it (default 1.15).
 * @cssprop --bk-input-slider-bubble-bg - Background of the value bubble and its point (default --bk-accent-solid).
 * @cssprop --bk-input-slider-bubble-fg - Text colour of the value bubble (default --bk-on-accent).
 * @cssprop --bk-input-slider-bubble-gap - Space between a knob and the value bubble (default --bk-space-2).
 * @cssprop --bk-input-slider-mark - Colour of the dots of `marks` (default --bk-accent-solid with 25 % of --bk-text: visible on the rail and on the fill).
 * @cssprop --bk-input-slider-mark-size - Size of a dot (default half the thickness of the groove).
 * @cssprop --bk-input-slider-mark-color - Colour of the mark labels (default --bk-text-muted).
 * @cssprop --bk-input-slider-mark-active-color - Colour of the mark labels in the chosen part (default --bk-accent-text).
 * @cssprop --bk-input-slider-mark-font-size - Size of the mark labels (default --bk-text-xs).
 * @cssprop --bk-input-slider-mark-gap - Space between the thumb and the mark labels (default --bk-space-1).
 * @cssprop --bk-input-slider-halo - Width of that halo (default --bk-space-1-5).
 * @cssprop --bk-input-slider-gap - Space between fields, slots, track and value (default --bk-space-inline).
 * @cssprop --bk-input-slider-value-color - Colour of the printed range (default --bk-text).
 * @cssprop --bk-input-slider-value-size - Size of the printed range (default --bk-type-small).
 * @cssprop --bk-input-slider-value-min-width - Minimum width of the printed range, so the track does not jump (default 4ch).
 * @cssprop --bk-input-slider-input-width - Width of each number field of `editable` (default: two control heights plus 5ch).
 * @fires {Event} input - While a value changes (drag, keys, typing or stepping in a field).
 * @fires {Event} change - When the user commits a change: on release of a drag, on each key press, on a commit in a field.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-slider-range
 * @keyboard Tab - Move from the start thumb to the end thumb.
 * @keyboard ←, → - Decrease or increase the focused thumb by `step`. The arrows follow the writing direction.
 * @keyboard ↓, ↑ - Decrease or increase the focused thumb by `step`.
 * @keyboard PageDown, PageUp - Decrease or increase by 10% of the range.
 * @keyboard Home, End - Go to the lowest or highest value that the other thumb allows.
 * @keyboard Escape - During a drag: return to the values before the drag.
 * @a11y WAI-ARIA APG multi-thumb slider: each thumb is `role="slider"` with its own name, `aria-valuenow`, `aria-valuetext` and the bounds that the other thumb sets. The hit area is at least `--bk-target-min`.
 */
export class BkInputSliderRange extends FormControl {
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
    dragging: { state: true },
  };

  /** Marks on the track: `true` for one on every `step`, or an array of `{ value, label? }`. */
  declare marks: boolean | SliderMark[] | undefined;
  /** Low end of the chosen range (default `min`). Is always at least `min-gap` below `endValue`. */
  declare startValue: number;
  /** High end of the chosen range (default `max`). Is always at least `min-gap` above `startValue`. */
  declare endValue: number;
  /** Low end of the track (default 0). */
  declare min: number;
  /** High end of the track (default 100). */
  declare max: number;
  /** Granularity of the values (default 1); 0 for continuous values. */
  declare step: number;
  /** Smallest distance between start and end (default 0: the thumbs can meet). */
  declare minGap: number;
  /** Visible label of the slider. Also its accessible name. */
  declare label: string;
  /** Help text below the slider. */
  declare hint: string;
  /** Height of the row and thumb size: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Shows the formatted range after the track. */
  declare showValue: boolean;
  /** Adds a number field for the start before the track and one for the end after it. Replaces the printed range of `show-value`. */
  declare editable: boolean;
  /** Intl.NumberFormat options for the printed range, the number fields and `aria-valuetext` (unit, percent, currency). These options replace the default, which prints the precision of `step`. */
  declare formatOptions: Intl.NumberFormatOptions | undefined;
  /** Name of the start thumb and field after the label (default i18n `rangeStart`, "Minimum"). */
  declare startLabel: string | undefined;
  /** Name of the end thumb and field after the label (default i18n `rangeEnd`, "Maximum"). */
  declare endLabel: string | undefined;
  /** The thumb a pointer drags; "" when none. */
  private declare dragging: Thumb | "";

  /** Initial start, restored on form reset. Defaults to the `start-value` attribute. */
  defaultStartValue: number | undefined;
  /** Initial end, restored on form reset. Defaults to the `end-value` attribute. */
  defaultEndValue: number | undefined;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);

  constructor() {
    super();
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
    if (this.defaultStartValue === undefined && this.hasAttribute("start-value")) this.defaultStartValue = Number(this.getAttribute("start-value"));
    if (this.defaultEndValue === undefined && this.hasAttribute("end-value")) this.defaultEndValue = Number(this.getAttribute("end-value"));
  }

  static styles = [base, fieldStyles, fieldWidth, controlIcon, sliderStyles];

  private get lo() { return Math.min(this.min, this.max); }
  private get hi() { return Math.max(this.min, this.max); }
  /** The smallest distance, at most the whole track. */
  private get gap() { return Math.min(Math.max(0, this.minGap || 0), this.hi - this.lo); }

  /** Snaps `v` to the step grid of the track inside [a, b]. */
  private fit(v: number, a: number, b: number) {
    const snap = (n: number) => snapToStep(n, this.lo, this.hi, this.step);
    let x = snap(Math.min(b, Math.max(a, v)));
    if (this.step > 0 && x < a - 1e-9) x = snap(x + this.step);
    if (this.step > 0 && x > b + 1e-9) x = snap(x - this.step);
    return Math.min(b, Math.max(a, x));
  }

  /** The limits of one thumb: the track end on one side, the other thumb ± `min-gap` on the other. */
  private limits(which: Thumb): [number, number] {
    return which === "start" ? [this.lo, this.endValue - this.gap] : [this.startValue + this.gap, this.hi];
  }

  willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (!["startValue", "endValue", "min", "max", "step", "minGap"].some((k) => changed.has(k))) return;
    const g = this.gap;
    // A number as text ("70", restored from saved state) is that number, as in the attribute.
    const num = (v: unknown) => (typeof v === "string" && v.trim() !== "" ? Number(v) : (v as number));
    let start = Number.isFinite(num(this.startValue)) ? num(this.startValue) : this.lo;
    let end = Number.isFinite(num(this.endValue)) ? num(this.endValue) : this.hi;
    // The value that the app set keeps its place; the other one gives way.
    if (changed.has("endValue") && !changed.has("startValue")) {
      end = this.fit(end, this.lo + g, this.hi);
      start = this.fit(start, this.lo, end - g);
    } else {
      start = this.fit(start, this.lo, this.hi - g);
      end = this.fit(end, start + g, this.hi);
    }
    if (!Object.is(start, this.startValue)) this.startValue = start;
    if (!Object.is(end, this.endValue)) this.endValue = end;
  }

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".thumb") ?? null;
  }

  protected computeValidity() {
    return { flags: {}, message: "" };
  }

  protected formValue() {
    if (!this.name) return null;
    const data = new FormData();
    data.append(this.name, String(this.startValue));
    data.append(this.name, String(this.endValue));
    return data;
  }

  protected formState() {
    return `${this.startValue} ${this.endValue}`;
  }

  protected resetValue() {
    this.startValue = this.defaultStartValue ?? Number.NaN;
    this.endValue = this.defaultEndValue ?? Number.NaN;
  }

  protected restoreValue(state: string) {
    const [start, end] = state.split(" ").map(Number);
    this.startValue = start;
    this.endValue = end;
  }

  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  blur() {
    (this.shadowRoot?.activeElement as HTMLElement | null)?.blur();
  }

  private get format() {
    return new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? stepFormat(this.step));
  }

  /** The range formatted for the locale ("20–80"): the printed value of `show-value`. */
  /** The longest text that the printed range can show: it sets the width of the value. */
  private widestText() {
    const f = this.format;
    const [a, b] = widestValues(this.lo, this.hi, this.step, (v) => f.format(v));
    return b === undefined || a === b ? f.format(a) : f.formatRange(Math.min(a, b), Math.max(a, b));
  }

  get valueText() {
    const f = this.format;
    return this.startValue === this.endValue ? f.format(this.startValue) : f.formatRange(this.startValue, this.endValue);
  }

  private thumb(which: Thumb) {
    return this.renderRoot.querySelector<HTMLElement>(`#thumb-${which}`);
  }

  /** Moves one thumb from user input, within its limits; fires `input` when it moved. */
  private setFromUser(which: Thumb, v: number) {
    const [a, b] = this.limits(which);
    const next = this.fit(v, a, b);
    const key = which === "start" ? "startValue" : "endValue";
    if (next === this[key]) return false;
    this[key] = next;
    emit(this, "input");
    return true;
  }

  private onKeydown(which: Thumb, e: KeyboardEvent) {
    if (this.isDisabled || this.dragging) return;
    const [min, max] = this.limits(which);
    const value = which === "start" ? this.startValue : this.endValue;
    const next = keyValue(e.key, value, { min, max, lo: this.lo, hi: this.hi, step: this.step, rtl: this.matches(":dir(rtl)") });
    if (next === undefined) return;
    e.preventDefault();
    if (this.setFromUser(which, next)) emit(this, "change");
  }

  /** The thumb nearest to `v`; undefined when both are equally near and `v` is between them. */
  private nearest(v: number): Thumb | undefined {
    const ds = Math.abs(v - this.startValue);
    const de = Math.abs(v - this.endValue);
    if (ds !== de) return ds < de ? "start" : "end";
    if (v < this.startValue) return "start";
    if (v > this.endValue) return "end";
    return undefined;
  }

  private onPointerdown(e: PointerEvent) {
    if (e.button !== 0 || this.isDisabled || this.dragging) return;
    const track = e.currentTarget as HTMLElement;
    e.preventDefault(); // no text selection
    const valueAt = trackScale(track, this.lo, this.hi, this.matches(":dir(rtl)"));
    const at = valueAt(e.clientX);
    const before = [this.startValue, this.endValue];
    const take = (thumb: Thumb) => {
      this.dragging = thumb;
      this.thumb(thumb)?.focus({ preventScroll: true });
    };
    // A tie (both thumbs equally near, the press between them): the first move picks the thumb in its direction.
    let which = this.nearest(at);
    pressTrack(e, track, false, {
      start: () => {
        take(which ?? "start");
        if (which) this.setFromUser(which, at);
      },
      move: (x) => {
        const v = valueAt(x);
        if (!which) {
          if (v === at) return;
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
        } else if (moved) emit(this, "change");
      },
    });
  }

  updated(changed: PropertyValues) {
    super.updated(changed);
    // The fields read their names and descriptions from their aria-label and aria-description attributes when they render.
    if (["label", "externalLabel", "startLabel", "endLabel", "hint", "validationText"].some((k) => changed.has(k))) {
      this.renderRoot.querySelectorAll<HTMLElement & { requestUpdate(): void }>(".input").forEach((f) => f.requestUpdate());
    }
  }

  private field(which: Thumb, name: string) {
    const [min, max] = this.limits(which);
    return inputTemplate({
      part: `input input-${which}`, value: which === "start" ? this.startValue : this.endValue, min, max,
      step: this.step, size: this.size, disabled: this.isDisabled, label: name, formatOptions: this.formatOptions, form: this.form,
      description: [this.fieldHintText(this.hint), this.validationText].filter(Boolean).join(" "),
      onInput: (n) => { if (!this.isDisabled) this.setFromUser(which, n); },
      onChange: () => { if (!this.isDisabled) emit(this, "change"); },
    });
  }

  render() {
    const span = this.hi - this.lo;
    const pos = (v: number) => (span > 0 ? (v - this.lo) / span : 0);
    const disabled = this.isDisabled;
    const f = this.format;
    const marks = resolveMarks(this.marks, this.lo, this.hi, this.step, (v) => f.format(v));
    const words = { start: this.startLabel || this.i18n.t("rangeStart"), end: this.endLabel || this.i18n.t("rangeEnd") };
    const outer = this.label || this.forwardedName || "";
    const desc = describedBy(this.fieldHint(this.hint), this.validationText);
    const thumb = (which: Thumb) => {
      const value = which === "start" ? this.startValue : this.endValue;
      const [min, max] = this.limits(which);
      return thumbTemplate({
        id: `thumb-${which}`, part: `thumb thumb-${which}`, pos: pos(value), value, min, max, text: f.format(value),
        disabled, dragging: this.dragging === which,
        labelledby: this.label ? `label name-${which}` : undefined, label: `${outer} ${words[which]}`.trim(),
        describedby: desc, bubble: !this.showValue && !this.editable, onKeydown: (e) => this.onKeydown(which, e),
      });
    };
    return fieldTemplate({
      label: this.label, hint: this.fieldHint(this.hint), error: this.validationText, labelFor: "thumb-start",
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
      </div>`,
    });
  }
}

define("bk-input-slider-range", BkInputSliderRange);

declare global {
  interface HTMLElementTagNameMap { "bk-input-slider-range": BkInputSliderRange; }
}
