import { css, html } from "lit";
import { define } from "../internal/define.js";
import { DateField, parseWeek } from "../internal/date-field.js";
import { addDays, fromUtc, utc, validWeek, weekStartOf, weekValue } from "./bk-calendar.js";
import "#bk/i18n/parts/en/components/bk-input-week.js";
import "#bk/i18n/parts/de/components/bk-input-week.js";
import "#bk/i18n/parts/load/components/bk-input-week.js";
class BkInputWeek extends DateField {
  static properties = {
    ...DateField.properties,
    value: { noAccessor: true }
  };
  /** Initial value, restored on form reset. The default is the `value` attribute. */
  defaultValue = "";
  _value = "";
  /** The week as `yyyy-Www` (`2026-W46`), or "" (also while the text is not a valid week). */
  get value() {
    return this._value;
  }
  set value(v) {
    const old = this._value;
    this._value = validWeek(v) ?? "";
    this.text = this._value ? this.formatWeek(this._value) : "";
    this.requestUpdate("value", old);
  }
  /** The Monday of the week as a Date at UTC midnight (like the native week input), or null. */
  get valueAsDate() {
    const monday = weekStartOf(this._value);
    return monday ? utc(monday) : null;
  }
  set valueAsDate(date) {
    this.value = date && !isNaN(date.getTime()) ? weekValue(fromUtc(date)) : "";
  }
  connectedCallback() {
    if (!this.defaultValue)
      this.defaultValue = validWeek(this.getAttribute("value")) ?? "";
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
  /** The week in the language of the field ("Week 46, 2026"). */
  formatWeek(week) {
    const num = this.loc.num;
    return this.tr("weekOfYear", { week: num.format(+week.slice(6)), year: num.format(+week.slice(0, 4)) });
  }
  get chooseText() {
    return this.tr("chooseWeek");
  }
  get placeholderText() {
    return this.tr("weekOfYear", { week: this.tr("dateFormatWeek"), year: this.tr("dateFormatYear") });
  }
  displayText() {
    return this._value ? this.formatWeek(this._value) : "";
  }
  parseText(text) {
    const old = this._value;
    this._value = parseWeek(text) ?? "";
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
      return { flags: { badInput: true }, message: this.tr("weekInvalid") };
    const v = this._value, min = validWeek(this.min), max = validWeek(this.max);
    if (!v)
      return this.required ? { flags: { valueMissing: true }, message: this.tr("valueRequired") } : { flags: {}, message: "" };
    if (min && v < min)
      return { flags: { rangeUnderflow: true }, message: this.tr("weekUnderflow", { week: this.formatWeek(min) }) };
    if (max && v > max)
      return { flags: { rangeOverflow: true }, message: this.tr("weekOverflow", { week: this.formatWeek(max) }) };
    return { flags: {}, message: "" };
  }
  /** The pick of the calendar: the field sets the value, so it takes the pick and closes. */
  onCalendarSelect(e) {
    e.stopPropagation();
    e.preventDefault();
    const week = e.detail.value;
    const changed = week !== this._value || this.text !== this.formatWeek(week);
    this.value = week;
    this.committed(changed);
    this.close();
  }
  renderCalendar() {
    const min = weekStartOf(this.min), max = weekStartOf(this.max);
    return html`<bk-calendar selection="week" exportparts="heading, nav, day" .value=${this._value} .min=${min ?? void 0} .max=${max ? addDays(max, 6) : void 0}
      .locale=${this.locale} .weekNumbers=${this.weekNumbers} @select=${this.onCalendarSelect} @change=${(e) => e.stopPropagation()}></bk-calendar>`;
  }
}
define("bk-input-week", BkInputWeek);
export {
  BkInputWeek,
  parseWeek
};
//# sourceMappingURL=bk-input-week.js.map
