import { css, html, nothing, type PropertyValues } from "lit";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { snapToStep, stepFormat } from "../internal/number.js";
import { inputTemplate, keyValue, marksConverter, marksTemplate, pressTrack, resolveMarks, SliderBubbles, sliderStyles, thumbTemplate, ticksTemplate, trackScale, valueTemplate, widestValues, type SliderMark } from "../internal/slider.js";
import { SlotController } from "../internal/slots.js";
import { base, controlIcon, fieldStyles, fieldWidth } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-input-number.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/restart-alt.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-slider.js";
import "#bk/i18n/parts/de/components/bk-input-slider.js";
// end of texts

/**
 * A slider: sets a number in a range. The user drags the thumb or uses the keyboard. For two values
 * use `<bk-input-slider-range>`.
 *
 * The element follows the WAI-ARIA slider pattern: the thumb is `role="slider"` with
 * `aria-valuenow`/`min`/`max`/`valuetext`.
 *
 * - **Keyboard**: arrows move by `step` (Left/Right follow the writing direction), PageUp/PageDown
 *   by 10% of the range, Home/End to `min`/`max`.
 * - **Pointer**: a press anywhere on the track moves the thumb there. Then the user can drag.
 *   Escape during a drag restores the value from before the drag.
 * - **Value**: a number, clamped to `min`/`max` and snapped to `step` like a native range input.
 *   Without a value it starts in the middle of the range.
 *
 * The element is form-associated. It submits `name=value`. It resets to the `value` attribute. A
 * disabled `<fieldset>` disables it. It fires `input` while the value changes and `change` when the
 * user commits it (on release, or on each key press).
 *
 * `show-value` shows the value next to the track. It formats the value with `Intl.NumberFormat` in
 * the locale of the component. Use `formatOptions` for units, percent or currency, for example
 * `{ style: "unit", unit: "degree", unitDisplay: "narrow" }` ("90°") or `{ style: "unit", unit: "percent" }` ("100 %"). The same text is
 * the `aria-valuetext`. When the text is not the value itself (a zoom level for a camera distance),
 * `valueFormatter` returns the text: `(value) => string`. It replaces `formatOptions` for the
 * printed value, the marks and `aria-valuetext`.
 *
 * `editable` adds a `bk-input-number` next to the track for exact entry (after it, or before it
 * with `input-position="start"`). Track and field stay in sync. Dragging and keys update the field.
 * A valid number typed in the field moves the thumb. The field clamps and snaps the number on
 * commit (blur or Enter). The field uses `min`, `max`, `step`, `size` and `formatOptions` from the
 * slider (so a unit of `formatOptions` shows in the field too), the label as its name and the hint as its description. The slider stays one form value.
 * It fires `input` and `change` for both ways of editing. The events of the field stay inside.
 *
 * On touch, a finger that moves along the track drags the value, and a tap sets it. A finger that moves across the track
 * scrolls the page and changes nothing.
 *
 * `orientation="vertical"` turns the slider upright: `min` is at the bottom and `max` is at the
 * top. The `start` slot is under the track and the `end` slot is above it. The writing direction
 * does not change a vertical track.
 *
 * `origin` starts the fill at a value: for a value around a centre (a correction from -100 to 100), the fill runs
 * from `origin` to the value, to either side.
 *
 * `reference` is the value that the user starts from (the value of the camera, of a preset, 0). A mark shows it on the track. While the value differs, a
 * button goes back to it with one press, and so does a double click on the thumb. With a `label` the button is at the end of the row of the label, so the track has
 * the full length. Without a `label` it is at the end of the track. It keeps its place while it does not show, so the track does not change its length. Select the slider that differs with `:state(differs)`.
 *
 * `marks` adds ticks on the track and labels under it. `marks` alone (or `marks="true"`) marks every `step`
 * and labels the values (about ten labels at most); set the property to an array
 * `[{ value: 0, label: "Low" }, { value: 100, label: "High" }]` for your own marks (a mark without a
 * label is a tick only). In HTML, pass the array as JSON in the attribute. Labels are decorative:
 * the thumb announces the value.
 *
 * @slot start - Content before the track, for example a `<bk-icon>` for the low end.
 * @slot end - Content after the track, for example a `<bk-icon>` for the high end.
 * @csspart field - Wrapper of label, control row and hint.
 * @csspart label - The label.
 * @csspart control - The row with slots, track and value.
 * @csspart track - The track.
 * @csspart fill - The filled part of the track, from `min` to the value.
 * @csspart thumb - The thumb (`role="slider"`) that receives focus.
 * @csspart bubble - The value at the knob while the user moves it (without `show-value` and `editable`). Where the page shows the value itself (a size of pictures), `bk-input-slider::part(bubble) { display: none; }` removes it.
 * @csspart value - The printed value (`show-value`).
 * @csspart tick - A tick of `marks`, on the track.
 * @csspart marks - The row of mark labels under the track.
 * @csspart mark - One mark label.
 * @csspart reference - The mark of `reference` on the track.
 * @csspart reset - The button that goes back to `reference`.
 * @csspart input - The `bk-input-number` of `editable`.
 * @csspart hint - Hint text.
 * @cssprop --bk-input-slider-height - Height of the control row (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-input-slider-track - Colour of the rail (default --bk-accent-soft with 20 % of --bk-accent-solid: a tint of the accent).
 * @cssprop --bk-input-slider-track-height - Thickness of the rail (default from `size`: --bk-space-1, --bk-space-1-5, --bk-space-2).
 * @cssprop --bk-input-slider-track-radius - Track corners (default: half the thickness × --bk-radius-scale, at most round).
 * @cssprop --bk-input-slider-fill - Colour of the filled part (default --bk-accent-fill: the accent, a gradient with the --bk-gradient knob).
 * @cssprop --bk-input-slider-thumb-size - Visible thumb size (default from `size`: --bk-icon-sm|md|lg).
 * @cssprop --bk-input-slider-thumb-bg - Thumb colour (default --bk-thumb).
 * @cssprop --bk-input-slider-thumb-border - Border colour of the knob (default --bk-line).
 * @cssprop --bk-input-slider-thumb-dot - Colour of the dot in the centre of the knob (default --bk-accent-solid).
 * @cssprop --bk-input-slider-thumb-dot-size - Size of that dot (default 45 % of the knob).
 * @cssprop --bk-input-slider-thumb-hover - Halo around the knob while the pointer is on the track (default --bk-accent-soft).
 * @cssprop --bk-input-slider-thumb-border-width - Thumb border width (default --bk-border-width).
 * @cssprop --bk-input-slider-thumb-radius - Thumb corners (default: half the thumb × --bk-radius-scale, at most round).
 * @cssprop --bk-input-slider-thumb-shadow - Thumb shadow (default --bk-shadow-control).
 * @cssprop --bk-input-slider-thumb-pressed - Halo around the knob while the user presses it (default --bk-accent-soft with 25 % of --bk-accent-solid).
 * @cssprop --bk-input-slider-thumb-grab-scale - Scale of the knob while the user presses it (default 1.15).
 * @cssprop --bk-input-slider-halo - Width of that halo (default --bk-space-1-5).
 * @cssprop --bk-input-slider-mark - Colour of the dots of `marks` (default --bk-accent-solid with 25 % of --bk-text: visible on the rail and on the fill).
 * @cssprop --bk-input-slider-mark-size - Size of a dot (default half the thickness of the groove).
 * @cssprop --bk-input-slider-bubble-bg - Background of the value bubble (default --bk-accent-solid).
 * @cssprop --bk-input-slider-bubble-fg - Text colour of the value bubble (default --bk-on-accent).
 * @cssprop --bk-input-slider-bubble-gap - Space between the knob and the value bubble (default --bk-space-2).
 * @cssprop --bk-input-slider-mark-color - Colour of the mark labels (default --bk-text-muted).
 * @cssprop --bk-input-slider-mark-active-color - Colour of the mark labels in the chosen part (default --bk-accent-text).
 * @cssprop --bk-input-slider-mark-font-size - Size of the mark labels (default --bk-text-xs).
 * @cssprop --bk-input-slider-mark-gap - Space between the thumb and the mark labels (default --bk-space-1).
 * @cssprop --bk-input-slider-reference-color - Colour of the mark of `reference` (default --bk-text-muted).
 * @cssprop --bk-input-slider-reset-color - Colour of the button that goes back to `reference` (default --bk-text-muted).
 * @cssprop --bk-input-slider-length - Length of the control column with `orientation="vertical"` (default 4 × the control height).
 * @cssprop --bk-input-slider-gap - Space between slots, track and value (default --bk-space-inline).
 * @cssprop --bk-input-slider-value-color - Colour of the printed value (default --bk-text).
 * @cssprop --bk-input-slider-value-size - Size of the printed value (default --bk-type-small).
 * @cssprop --bk-input-slider-value-min-width - Minimum width of the printed value, so the track does not jump (default 4ch).
 * @cssprop --bk-input-slider-input-width - Width of the number field of `editable` (default: two control heights plus 5ch).
 * @fires {Event} input - While the value changes (drag, keys, typing or stepping in the field of `editable`).
 * @fires {Event} change - When the user commits a change: on release of a drag, on each key press, on a commit in the field.
 *
 * @keyboard ←, → - Decrease or increase by `step`. The arrows follow the writing direction (not on a vertical track).
 * @keyboard ↓, ↑ - Decrease or increase by `step`.
 * @keyboard PageDown, PageUp - Decrease or increase by 10% of the range.
 * @keyboard Home, End - Go to `min` or `max`.
 * @keyboard Escape - During a drag: return to the value before the drag.
 * @a11y WAI-ARIA APG slider: the thumb is `role="slider"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext` (the formatted value). The hit area is at least `--bk-target-min`.
 * @a11y The button of `reference` has the name "Reset to …" with the value. After a press the focus is on the thumb.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-slider
 */
export class BkInputSlider extends FormControl {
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
    dragging: { state: true },
  };

  /** The current value. Clamped to `min`/`max` and snapped to `step`. */
  declare value: number;
  /** Low end of the range (default 0). */
  declare min: number;
  /** High end of the range (default 100). */
  declare max: number;
  /** Granularity of the value (default 1); 0 for a continuous value. */
  declare step: number;
  /** Visible label of the slider. Also its accessible name. */
  declare label: string;
  /** Help text below the slider. */
  declare hint: string;
  /** Height of the row and thumb size: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Shows the formatted value after the track. */
  declare showValue: boolean;
  /** Adds a number field next to the track for exact entry. It replaces the printed value of `show-value`. */
  declare editable: boolean;
  /** Side of the track where the number field of `editable` is: `start` or `end` (default). */
  declare inputPosition: "start" | "end";
  /** `horizontal` (default) or `vertical`: a vertical track runs from `min` at the bottom to `max` at the top. */
  declare orientation: "horizontal" | "vertical";
  /** Intl.NumberFormat options for the printed value, the number field and `aria-valuetext` (unit, percent, currency). These options replace the default, which prints the precision of `step`. */
  declare formatOptions: Intl.NumberFormatOptions | undefined;
  /** Turns the value into its text: the printed value, the labels of `marks` and `aria-valuetext`. It replaces `formatOptions` there. The number field of `editable` still uses `formatOptions`. */
  declare valueFormatter: ((value: number) => string) | undefined;
  /** Marks on the track: `true` for one on every `step`, or an array of `{ value, label? }`. */
  declare marks: boolean | SliderMark[] | undefined;
  /** The value where the fill starts, for a value around a centre (`0` of -100 to 100): the fill runs from it to the value. Unset: from the start of the track. */
  declare origin: number | undefined;
  /** The value that the user starts from: a mark on the track, and a button that goes back to it while the value differs. */
  declare reference: number | undefined;
  /** True while a pointer drags the thumb. */
  private declare dragging: boolean;

  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue: number | undefined;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);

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
    if (this.defaultValue === undefined && this.hasAttribute("value")) this.defaultValue = Number(this.getAttribute("value"));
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

  private get lo() { return Math.min(this.min, this.max); }
  private get hi() { return Math.max(this.min, this.max); }

  private sanitize(v: number) {
    // A number as text ("70", restored from saved state) is that number, as in the attribute.
    if (typeof v === "string" && (v as string).trim() !== "") v = Number(v);
    if (!Number.isFinite(v)) v = this.lo + (this.hi - this.lo) / 2;
    return snapToStep(v, this.min, this.max, this.step);
  }

  willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("value") || changed.has("min") || changed.has("max") || changed.has("step")) {
      const v = this.sanitize(this.value);
      if (!Object.is(v, this.value)) this.value = v;
    }
    if (this.differs) this.internals.states.add("differs");
    else this.internals.states.delete("differs");
  }

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".thumb") ?? null;
  }

  protected computeValidity() {
    return { flags: {}, message: "" };
  }

  protected formValue() {
    return String(this.value);
  }

  protected resetValue() {
    this.value = this.defaultValue ?? Number.NaN;
  }

  protected restoreValue(state: string) {
    this.value = Number(state);
  }

  /** The value as a number (same as `value`, like the native range input). */
  get valueAsNumber() { return this.value; }
  set valueAsNumber(v: number) { this.value = v; }

  /** Moves the value up by `n` steps, like the native stepUp(); fires no events. */
  stepUp(n = 1) { this.value = this.sanitize(this.value + n * (this.step || 1)); }
  /** Moves the value down by `n` steps, like the native stepDown(); fires no events. */
  stepDown(n = 1) { this.value = this.sanitize(this.value - n * (this.step || 1)); }

  focus(options?: FocusOptions) {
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
  private formatter(): (v: number) => string {
    if (this.valueFormatter) return this.valueFormatter;
    const f = new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? stepFormat(this.step));
    return (v) => f.format(v);
  }

  /** The longest text that the printed value can show: it sets the width of the value. */
  private widestText() {
    const f = this.formatter();
    return f(widestValues(this.lo, this.hi, this.step, f)[0]);
  }

  /** Sets a new value from user input; fires `input` when it changed. */
  private setFromUser(v: number) {
    const next = this.sanitize(v);
    if (next === this.value) return false;
    this.value = next;
    emit(this, "input");
    return true;
  }

  private onKeydown(e: KeyboardEvent) {
    if (this.isDisabled || this.dragging) return;
    const next = keyValue(e.key, this.value, { min: this.lo, max: this.hi, lo: this.lo, hi: this.hi, step: this.step, rtl: this.orientation !== "vertical" && this.matches(":dir(rtl)") });
    if (next === undefined) return;
    e.preventDefault();
    if (this.setFromUser(next)) emit(this, "change");
  }

  /** The value of `reference` in the range and on a step. */
  private get home() {
    return this.reference === undefined || !Number.isFinite(this.reference) ? undefined : this.sanitize(this.reference);
  }

  private get differs() {
    return this.home !== undefined && this.home !== this.value;
  }

  /** Goes back to `reference`: the button, and a double click on the thumb. */
  private goHome() {
    if (this.isDisabled || this.home === undefined) return;
    if (this.setFromUser(this.home)) emit(this, "change");
    this.control?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  }

  private onPointerdown(e: PointerEvent) {
    if (e.button !== 0 || this.isDisabled || this.dragging) return;
    const track = e.currentTarget as HTMLElement;
    e.preventDefault(); // no text selection
    const vertical = this.orientation === "vertical";
    const valueAt = trackScale(track, this.lo, this.hi, this.matches(":dir(rtl)"), vertical);
    const before = this.value;
    const move = (x: number, y: number) => this.setFromUser(valueAt(x, y));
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
        } else if (this.value !== before) emit(this, "change");
      },
    });
  }

  private onDblclick(e: MouseEvent) {
    const thumb = this.control?.getBoundingClientRect();
    if (thumb && e.clientX >= thumb.left && e.clientX <= thumb.right && e.clientY >= thumb.top && e.clientY <= thumb.bottom) this.goHome();
  }

  /** A valid number typed or stepped in the field of `editable`. */
  private onFieldInput(n: number) {
    if (!this.isDisabled) this.setFromUser(n);
  }

  /** A commit in the field of `editable` (blur, Enter, a step). */
  private onFieldChange() {
    if (!this.isDisabled) emit(this, "change");
  }

  updated(changed: PropertyValues) {
    super.updated(changed);
    // The field reads its name and description from its aria-label and aria-description attributes when it renders.
    if (changed.has("label") || changed.has("externalLabel") || changed.has("hint") || changed.has("validationText")) this.renderRoot.querySelector<HTMLElement & { requestUpdate(): void }>(".input")?.requestUpdate();
  }

  /** The filled part of the track: from the start, or between `origin` and the value. */
  private fillStyle(pos: number, span: number) {
    if (this.origin === undefined || !(span > 0)) return { "--_bk-slider-from": "0", "--_bk-slider-from-at": "0px", "--_bk-slider-to": String(pos) };
    const o = Math.min(1, Math.max(0, (this.origin - this.lo) / span));
    return { "--_bk-slider-from": String(Math.min(o, pos)), "--_bk-slider-to": String(Math.max(o, pos)) };
  }

  render() {
    const span = this.hi - this.lo;
    const pos = span > 0 ? (this.value - this.lo) / span : 0;
    const text = this.valueText;
    const disabled = this.isDisabled, home = this.home;
    const field = this.editable
      ? inputTemplate({
        part: "input", value: this.value, min: this.lo, max: this.hi, step: this.step, size: this.size, disabled,
        label: this.label || this.forwardedName, formatOptions: this.formatOptions, form: this.form,
        description: [this.fieldHintText(this.hint), this.validationText].filter(Boolean).join(" "),
        onInput: (n) => this.onFieldInput(n), onChange: () => this.onFieldChange(),
      })
      : nothing;
    const before = this.inputPosition === "start";
    const back = home === undefined ? nothing : html`<button class="reset ${this.differs && !disabled ? "" : "off"}" part="reset" type="button"
      aria-label=${this.i18n.t("sliderReset", { value: this.formatter()(home) })} @click=${this.goHome}><bk-icon name="restart-alt"></bk-icon></button>`;
    const marks = resolveMarks(this.marks, this.lo, this.hi, this.step, this.formatter());
    return fieldTemplate({
      label: this.label, hint: this.fieldHint(this.hint), error: this.validationText, labelFor: "thumb", labelAction: back,
      control: html`<div class="row ${marks.length ? "marked" : ""}" part="control" style=${styleMap(this.fillStyle(pos, span))}>
        ${before ? field : nothing}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown} @dblclick=${this.onDblclick}>
          <div class="rail"><div class="fill" part="fill"></div>${ticksTemplate(marks, this.lo, this.hi)}</div>
          ${home === undefined || !(span > 0) ? nothing : html`<span class="reference" part="reference" style=${styleMap({ "--_bk-input-slider-ref": String((home - this.lo) / span) })}></span>`}
          ${thumbTemplate({
            id: "thumb", part: "thumb", pos, value: this.value, min: this.lo, max: this.hi, text, disabled, dragging: this.dragging,
            labelledby: this.label ? "label" : undefined, label: this.forwardedName,
            describedby: describedBy(this.fieldHint(this.hint), this.validationText), vertical: this.orientation === "vertical",
            bubble: !this.showValue && !this.editable, onKeydown: (e) => this.onKeydown(e),
          })}
          ${marksTemplate(marks, this.lo, this.hi, [this.lo, this.value])}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${before ? nothing : field}
        ${this.showValue && !this.editable ? valueTemplate(text, this.widestText(), disabled) : nothing}
        ${this.label ? nothing : back}
      </div>`,
    });
  }
}

define("bk-input-slider", BkInputSlider);

declare global {
  interface HTMLElementTagNameMap { "bk-input-slider": BkInputSlider; }
}
