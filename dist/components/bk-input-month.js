import { css, html } from "lit";
import { define } from "../internal/define.js";
import { DateField, monthFormat, monthOrder, parseMonth } from "../internal/date-field.js";
import { daysIn, utc, validMonth } from "./bk-calendar.js";
import "#bk/i18n/parts/en/components/bk-input-month.js";
import "#bk/i18n/parts/de/components/bk-input-month.js";
import "#bk/i18n/parts/load/components/bk-input-month.js";
class BkInputMonth extends DateField {
  static properties = {
    ...DateField.properties,
    value: { noAccessor: true }
  };
  /** Initial value, restored on form reset. The default is the `value` attribute. */
  defaultValue = "";
  _value = "";
  /** The month as `yyyy-mm`, or "" (also while the text is not a valid month). */
  get value() {
    return this._value;
  }
  set value(v) {
    const old = this._value;
    this._value = validMonth(v) ?? "";
    this.text = this._value ? this.formatMonth(this._value) : "";
    this.requestUpdate("value", old);
  }
  /** The first day of the month as a Date at UTC midnight (like the native month input), or null. */
  get valueAsDate() {
    return this._value ? utc(`${this._value}-01`) : null;
  }
  set valueAsDate(date) {
    this.value = date && !isNaN(date.getTime()) ? `${String(date.getUTCFullYear()).padStart(4, "0")}-${String(date.getUTCMonth() + 1).padStart(2, "0")}` : "";
  }
  connectedCallback() {
    if (!this.defaultValue)
      this.defaultValue = validMonth(this.getAttribute("value")) ?? "";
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
  formatMonth(month) {
    return monthFormat(this.loc.locale).format(utc(`${month}-01`));
  }
  /** The first and the last day of the limits, for the calendar. */
  get dayMin() {
    const m = validMonth(this.min);
    return m ? `${m}-01` : void 0;
  }
  get dayMax() {
    const m = validMonth(this.max);
    return m ? `${m}-${daysIn(+m.slice(0, 4), +m.slice(5))}` : void 0;
  }
  get chooseText() {
    return this.tr("chooseMonth");
  }
  get placeholderText() {
    const { order, separator } = monthOrder(this.loc.locale);
    const letters = { month: this.tr("dateFormatMonth"), year: this.tr("dateFormatYear") };
    return order.map((p) => letters[p]).join(separator);
  }
  displayText() {
    return this._value ? this.formatMonth(this._value) : "";
  }
  parseText(text) {
    const old = this._value;
    this._value = parseMonth(text, this.loc.locale) ?? "";
    this.requestUpdate("value", old);
  }
  formValue() {
    return this._value || null;
  }
  resetValue() {
    this.value = this.defaultValue;
  }
  restoreValue(state) {
    this.value = state;
  }
  computeValidity() {
    if (this.text.trim() && !this._value)
      return { flags: { badInput: true }, message: this.tr("monthInvalid") };
    const v = this._value, min = validMonth(this.min), max = validMonth(this.max);
    const long = (m) => this.loc.monthYear.format(utc(`${m}-01`));
    if (!v)
      return this.required ? { flags: { valueMissing: true }, message: this.tr("valueRequired") } : { flags: {}, message: "" };
    if (min && v < min)
      return { flags: { rangeUnderflow: true }, message: this.tr("monthUnderflow", { month: long(min) }) };
    if (max && v > max)
      return { flags: { rangeOverflow: true }, message: this.tr("monthOverflow", { month: long(max) }) };
    return { flags: {}, message: "" };
  }
  /** The pick of the calendar: the field sets the value, so it takes the pick and closes. */
  onCalendarSelect(e) {
    e.stopPropagation();
    e.preventDefault();
    const month = e.detail.value;
    const changed = month !== this._value || this.text !== this.formatMonth(month);
    this.value = month;
    this.committed(changed);
    this.close();
  }
  renderCalendar() {
    return html`<bk-calendar selection="month" exportparts="heading, nav, day" .value=${this._value} .min=${this.dayMin} .max=${this.dayMax}
      .locale=${this.locale} @select=${this.onCalendarSelect} @change=${(e) => e.stopPropagation()}></bk-calendar>`;
  }
}
define("bk-input-month", BkInputMonth);
export {
  BkInputMonth,
  parseMonth
};
//# sourceMappingURL=bk-input-month.js.map
