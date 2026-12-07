import { css, html } from "lit";
import { define } from "../internal/define.js";
import { DateField, monthFormat, monthOrder, parseMonth } from "../internal/date-field.js";
import { daysIn, utc, validMonth, type CalendarSelectDetail } from "./bk-calendar.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-month.js";
import "#bk/i18n/parts/de/components/bk-input-month.js";
import "#bk/i18n/parts/load/components/bk-input-month.js";
// end of texts

export { parseMonth };

/**
 * Month field with a styled month grid in its popup, in every browser. The sibling of `<bk-input-date>` for
 * `<input type="month">`: a billing period, a report month, the expiry of a card.
 *
 * ```html
 * <bk-input-month label="Report month" name="month" value="2026-11" min="2026-01"></bk-input-month>
 * ```
 *
 * - **Value**: `value`, `min` and `max` are months in the format of `<input type="month">`: `yyyy-mm`. The form
 *   submits that format.
 * - **Text**: the user can type the month in the numeric format of the locale (`11/2026` in English, `11.2026` in German,
 *   `2026/11` in Japanese). ISO `2026-11` always works.
 * - **Popup**: the calendar button (or Alt+↓) opens a `<bk-calendar selection="month">` in a modal dialog: a grid of
 *   the twelve months. The heading switches to a grid of years. A pick sets the month and closes the popup. Escape
 *   closes it and keeps the old month.
 * - **Form**: form-associated (`name`, `required`, reset, disabled fieldsets, `<label for>`). Validity reports
 *   `valueMissing`, `rangeUnderflow`, `rangeOverflow` and `badInput` (text that is not a month; `value` is then empty).
 *
 * The box has the shared text field extras of `<bk-input-text>`: `prefix`, `suffix`, `clearable`, the `icon`
 * shorthand and the `start` and `end` slots. The `--bk-input-date-*` tokens style this element too.
 *
 * Texts (i18n, in `locale` when set, else the nearest `lang`): `chooseMonth`, `monthInvalid`, `monthUnderflow`,
 * `monthOverflow`, `dateFormatMonth`, `dateFormatYear`, `valueRequired` and the keys of `<bk-calendar>`.
 *
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the calendar button.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control. It replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart input - The native text `<input>`.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart trigger - The calendar button.
 * @csspart calendar - The popup dialog (the overlay surface).
 * @csspart heading - The year button in the calendar header (exported from `<bk-calendar>`).
 * @csspart nav - The previous and next buttons (exported from `<bk-calendar>`).
 * @csspart day - Each month and year cell (exported from `<bk-calendar>`).
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-date-font-size - Text size inside the box (default from `size`).
 * @cssprop --bk-input-date-trigger-color - Calendar button icon colour (default --bk-text-muted).
 * @cssprop --bk-input-date-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-date-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-input-date-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-input-date-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-input-date-popup-padding - Popup inner padding (default --bk-space-3).
 * @cssprop --bk-input-date-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-calendar-* - The calendar tokens apply to the calendar in the popup, see `<bk-calendar>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - On every edit of the text, when a month is picked and when the field is cleared.
 * @fires {Event} change - When an edit is committed (blur, Enter), a month is picked or the field is cleared.
 * @keyboard Alt + ↓ - In the text: open the month grid.
 * @keyboard ←, → - In the month grid: the previous or next month (mirrored in right-to-left text).
 * @keyboard ↑, ↓ - In the month grid: three months before or after.
 * @keyboard Home, End - In the month grid: the start or end of the row.
 * @keyboard PageUp, PageDown - In the month grid: the previous or next year.
 * @keyboard Enter, Space - In the month grid: pick the month.
 * @keyboard Escape - Close the popup and return to the text.
 * @a11y WAI-ARIA APG date picker dialog: the calendar button opens a modal dialog with a `grid` of months. The text stays typeable; the expected format is in the description.
 * @tag bk-input-month
 */
export class BkInputMonth extends DateField {
  static properties = {
    ...DateField.properties,
    value: { noAccessor: true },
  };

  /** Minimum month, `yyyy-mm`. */
  declare min: string | undefined;
  /** Maximum month, `yyyy-mm`. */
  declare max: string | undefined;

  /** Initial value, restored on form reset. The default is the `value` attribute. */
  defaultValue = "";

  private _value = "";

  /** The month as `yyyy-mm`, or "" (also while the text is not a valid month). */
  get value() {
    return this._value;
  }

  set value(v: string) {
    const old = this._value;
    this._value = validMonth(v) ?? "";
    this.text = this._value ? this.formatMonth(this._value) : "";
    this.requestUpdate("value", old);
  }

  /** The first day of the month as a Date at UTC midnight (like the native month input), or null. */
  get valueAsDate(): Date | null {
    return this._value ? utc(`${this._value}-01`) : null;
  }

  set valueAsDate(date: Date | null) {
    this.value = date && !isNaN(date.getTime()) ? `${String(date.getUTCFullYear()).padStart(4, "0")}-${String(date.getUTCMonth() + 1).padStart(2, "0")}` : "";
  }

  connectedCallback() {
    if (!this.defaultValue) this.defaultValue = validMonth(this.getAttribute("value")) ?? "";
    super.connectedCallback();
  }

  static styles = [DateField.styles, css`
    :host {
      --_bk-text-field-font-size: var(--bk-input-date-font-size);
      --_bk-date-field-trigger-color: var(--bk-input-date-trigger-color);
    }
    [popover] {
      --_bk-popup-bg: var(--bk-input-date-popup-bg);
      --_bk-popup-border: var(--bk-input-date-popup-border);
      --_bk-popup-radius: var(--bk-input-date-popup-radius);
      --_bk-popup-shadow: var(--bk-input-date-popup-shadow);
      --_bk-date-field-padding: var(--bk-input-date-popup-padding);
      --_bk-popup-offset: var(--bk-input-date-popup-offset);
    }
  `];

  /** The month in the numeric format of the locale (`11/2026`). */
  private formatMonth(month: string) {
    return monthFormat(this.loc.locale).format(utc(`${month}-01`));
  }

  /** The first and the last day of the limits, for the calendar. */
  private get dayMin() {
    const m = validMonth(this.min);
    return m ? `${m}-01` : undefined;
  }

  private get dayMax() {
    const m = validMonth(this.max);
    return m ? `${m}-${daysIn(+m.slice(0, 4), +m.slice(5))}` : undefined;
  }

  protected get chooseText() {
    return this.tr("chooseMonth");
  }

  protected get placeholderText() {
    const { order, separator } = monthOrder(this.loc.locale);
    const letters = { month: this.tr("dateFormatMonth"), year: this.tr("dateFormatYear") };
    return order.map((p) => letters[p]).join(separator);
  }

  protected displayText() {
    return this._value ? this.formatMonth(this._value) : "";
  }

  protected parseText(text: string) {
    const old = this._value;
    this._value = parseMonth(text, this.loc.locale) ?? "";
    this.requestUpdate("value", old);
  }

  protected formValue() {
    return this._value || null;
  }

  protected resetValue() {
    this.value = this.defaultValue;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected computeValidity(): { flags: ValidityStateFlags; message: string } {
    if (this.text.trim() && !this._value) return { flags: { badInput: true }, message: this.tr("monthInvalid") };
    const v = this._value, min = validMonth(this.min), max = validMonth(this.max);
    const long = (m: string) => this.loc.monthYear.format(utc(`${m}-01`));
    if (!v) return this.required ? { flags: { valueMissing: true }, message: this.tr("valueRequired") } : { flags: {}, message: "" };
    if (min && v < min) return { flags: { rangeUnderflow: true }, message: this.tr("monthUnderflow", { month: long(min) }) };
    if (max && v > max) return { flags: { rangeOverflow: true }, message: this.tr("monthOverflow", { month: long(max) }) };
    return { flags: {}, message: "" };
  }

  /** The pick of the calendar: the field sets the value, so it takes the pick and closes. */
  private onCalendarSelect(e: CustomEvent<CalendarSelectDetail>) {
    e.stopPropagation();
    e.preventDefault();
    const month = e.detail.value;
    const changed = month !== this._value || this.text !== this.formatMonth(month);
    this.value = month;
    this.committed(changed);
    this.close();
  }

  protected renderCalendar() {
    return html`<bk-calendar selection="month" exportparts="heading, nav, day" .value=${this._value} .min=${this.dayMin} .max=${this.dayMax}
      .locale=${this.locale} @select=${this.onCalendarSelect} @change=${(e: Event) => e.stopPropagation()}></bk-calendar>`;
  }
}

define("bk-input-month", BkInputMonth);

declare global {
  interface HTMLElementTagNameMap { "bk-input-month": BkInputMonth; }
}
