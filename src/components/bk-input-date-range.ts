import { css, html } from "lit";
import { define } from "../internal/define.js";
import { DateField, parseDateRange } from "../internal/date-field.js";
import { utc, validIso, type BkCalendar } from "./bk-calendar.js";

export { parseDateRange };

/** Borrowed native date input for the browser's own `valueMissing` message. */
let probe: HTMLInputElement | undefined;

/**
 * Field for a date range (a start and an end date) with a two-month range calendar in its popup.
 *
 * The sibling of `<bk-input-date>`, like `<bk-input-slider-range>` is the sibling of `<bk-input-slider>`: the
 * same field, popup and keyboard, but two values. The box shows the range formatted with
 * `Intl.DateTimeFormat.formatRange` in the locale (`01.–07.11.2026`, `11/1/2026 – 11/7/2026`) and
 * stays typeable: two dates with a dash between them, the shortened form above, or one date for a
 * one-day range. The calendar button (or Alt+↓) opens a non-modal dialog with a
 * `<bk-calendar range>` (APG "Date Picker Dialog"): the first pick sets the start, the second the
 * end, with a preview of the range on hover and on keyboard focus; then the popup closes. Escape
 * closes it and keeps the old range.
 *
 * - **Presets**: put buttons with `data-start`/`data-end` (ISO) in the `presets` slot; they show
 *   beside the months, take part in the popup's Tab order and pick their range.
 * - **Calendar**: `first-day` and `week-numbers` pass through to the calendar, as on `bk-input-date`.
 * - **Form**: submits two entries under `name` (`name=start&name=end`, ISO `yyyy-mm-dd`), like
 *   `<bk-input-slider-range>`. `required` needs both dates. Validity: `valueMissing`, `badInput` (text
 *   that is not a range), `rangeUnderflow` (start before `min`), `rangeOverflow` (end after `max`).
 *   Resets to the `start-value`/`end-value` attributes; follows a disabled `<fieldset>`.
 *
 * Texts (i18n, in `locale` when set, else the nearest `lang`): `chooseDateRange`,
 * `dateRangeInvalid`, `dateUnderflow`, `dateOverflow`, the date format letters and the keys of
 * `<bk-calendar>`. The `--bk-input-date-*` tokens style this element too.
 *
 * The box has the shared text field extras of `<bk-input-text>`: `prefix` and `suffix` (short fixed
 * text, read as part of the description), `clearable` (a clear button while the field has text;
 * not in the tab order, it empties the value and fires `input` and `change`), the `icon`
 * shorthand and the `start` and `end` slots.
 *
 * @slot start - Leading content inside the box, e.g. a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the calendar button.
 * @slot presets - Preset buttons beside the calendar (`data-start`, `data-end`).
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart input - The native text `<input>`.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart trigger - The calendar button.
 * @csspart calendar - The popup dialog (the overlay surface).
 * @csspart heading - The month headings (exported from `<bk-calendar>`).
 * @csspart nav - The previous/next buttons (exported from `<bk-calendar>`).
 * @csspart day - Each day cell (exported from `<bk-calendar>`).
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-date-font-size - Text size inside the box (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-date-trigger-color - Calendar button icon colour (default --bk-text-muted).
 * @cssprop --bk-input-date-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-date-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-input-date-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-input-date-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-input-date-popup-padding - Popup inner padding (default --bk-space-3).
 * @cssprop --bk-input-date-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-calendar-* - The calendar tokens apply to the calendar in the popup, see `<bk-calendar>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires input - On every edit of the text, when a range is picked and when the field is cleared.
 * @fires change - When an edit is committed (blur, Enter), a range is picked or the field is cleared.
 *
 * @slot label-end - Content after the label in its row, e.g. a `<bk-popover-help>`.
 * @tag bk-input-date-range
 */
export class BkInputDateRange extends DateField {
  static properties = {
    ...DateField.properties,
    startValue: { attribute: "start-value", noAccessor: true },
    endValue: { attribute: "end-value", noAccessor: true },
    months: { type: Number },
    isDateDisabled: { attribute: false },
  };

  /** Number of months in the calendar (default 2; they wrap below each other where there is no room). */
  declare months: number;
  /** Returns true for days that cannot be picked in the calendar (ISO `yyyy-mm-dd` in). */
  declare isDateDisabled: ((iso: string) => boolean) | undefined;

  /** Initial start, restored on form reset. Defaults to the `start-value` attribute. */
  defaultStartValue = "";
  /** Initial end, restored on form reset. Defaults to the `end-value` attribute. */
  defaultEndValue = "";

  private _start = "";
  private _end = "";

  constructor() {
    super();
    this.months = 2;
  }

  /** The first day as ISO `yyyy-mm-dd`, or "" (also while the text is not a valid range). */
  get startValue() {
    return this._start;
  }

  set startValue(v: string) {
    this.setRange(validIso(v) ?? "", this._end);
  }

  /** The last day as ISO `yyyy-mm-dd`, or "". */
  get endValue() {
    return this._end;
  }

  set endValue(v: string) {
    this.setRange(this._start, validIso(v) ?? "");
  }

  private setRange(start: string, end: string, text = true) {
    const old = [this._start, this._end];
    this._start = start;
    this._end = end;
    if (text) this.text = this.displayText();
    this.requestUpdate("startValue", old[0]);
    this.requestUpdate("endValue", old[1]);
  }

  connectedCallback() {
    if (!this.defaultStartValue) this.defaultStartValue = validIso(this.getAttribute("start-value")) ?? "";
    if (!this.defaultEndValue) this.defaultEndValue = validIso(this.getAttribute("end-value")) ?? "";
    super.connectedCallback();
  }

  static styles = [DateField.styles, css`
    :host {
      --_font-size: var(--bk-input-date-font-size);
      --_trigger-color: var(--bk-input-date-trigger-color);
    }
    [popover] {
      --_popup-bg: var(--bk-input-date-popup-bg);
      --_popup-border: var(--bk-input-date-popup-border);
      --_popup-radius: var(--bk-input-date-popup-radius);
      --_popup-shadow: var(--bk-input-date-popup-shadow);
      --_padding: var(--bk-input-date-popup-padding);
      --_popup-offset: var(--bk-input-date-popup-offset);
    }
  `];

  protected get chooseText() {
    return this.tr("chooseDateRange");
  }

  protected get placeholderText() {
    return `${this.pattern} – ${this.pattern}`;
  }

  protected displayText() {
    const s = this._start, e = this._end;
    if (!s || !e) return "";
    const [a, b] = s <= e ? [s, e] : [e, s];
    return this.loc.numeric.formatRange(utc(a), utc(b));
  }

  protected parseText(text: string) {
    const r = parseDateRange(text, this.loc.locale);
    this.setRange(r?.[0] ?? "", r?.[1] ?? "", false);
  }

  protected formValue() {
    if (!this.name || !this._start) return null;
    const data = new FormData();
    data.append(this.name, this._start);
    data.append(this.name, this._end);
    return data;
  }

  protected formState() {
    return `${this._start}/${this._end}`;
  }

  protected resetValue() {
    this.setRange(this.defaultStartValue, this.defaultEndValue);
  }

  protected restoreValue(state: string) {
    const [s, e] = state.split("/");
    this.setRange(validIso(s) ?? "", validIso(e) ?? "");
  }

  protected computeValidity(): { flags: ValidityStateFlags; message: string } {
    const s = this._start, e = this._end;
    if (this.text.trim() && !(s && e)) return { flags: { badInput: true }, message: this.tr("dateRangeInvalid") };
    if (this.required && !(s && e)) {
      probe ??= Object.assign(document.createElement("input"), { type: "date", required: true });
      return { flags: { valueMissing: true }, message: probe.validationMessage };
    }
    const min = validIso(this.min), max = validIso(this.max);
    if (s && min && s < min) return { flags: { rangeUnderflow: true }, message: this.tr("dateUnderflow", { date: this.longDate(min) }) };
    if (e && max && e > max) return { flags: { rangeOverflow: true }, message: this.tr("dateOverflow", { date: this.longDate(max) }) };
    return { flags: {}, message: "" };
  }

  protected prepareCalendar(cal: BkCalendar) {
    cal.startValue = this._start;
    cal.endValue = this._end;
  }

  /** The calendar completed a range (a second pick or a preset): take it over and close. */
  private onCalendarChange(e: Event) {
    e.stopPropagation();
    const cal = e.target as BkCalendar;
    const changed = cal.startValue !== this._start || cal.endValue !== this._end || this.text !== this.displayText();
    this.setRange(cal.startValue, cal.endValue);
    this.committed(changed);
    this.close();
  }

  protected renderCalendar() {
    return html`<bk-calendar range exportparts="heading, nav, day" .months=${this.months} .startValue=${this._start}
      .endValue=${this._end} .min=${this.min} .max=${this.max} .isDateDisabled=${this.isDateDisabled} .locale=${this.locale}
      .firstDay=${this.firstDay} .firstDayOfWeek=${this.firstDayOfWeek} .weekNumbers=${this.weekNumbers} @select=${(e: Event) => e.stopPropagation()}
      @change=${this.onCalendarChange}><slot name="presets" slot="presets"></slot></bk-calendar>`;
  }
}

define("bk-input-date-range", BkInputDateRange);

declare global {
  interface HTMLElementTagNameMap { "bk-input-date-range": BkInputDateRange; }
}
