import { css, html } from "lit";
import { define } from "../internal/define.js";
import { DateField, parseDate } from "../internal/date-field.js";
import { fromUtc, utc, validIso } from "./bk-calendar.js";
import "#bk/i18n/parts/en/components/bk-input-date.js";
import "#bk/i18n/parts/de/components/bk-input-date.js";
import "#bk/i18n/parts/load/components/bk-input-date.js";
let probe;
class BkInputDate extends DateField {
  static properties = {
    ...DateField.properties,
    value: { noAccessor: true }
  };
  /** Initial value, restored on form reset. The default is the `value` attribute. */
  defaultValue = "";
  _value = "";
  /** The date as ISO `yyyy-mm-dd`, or "" (also while the text is not a valid date). */
  get value() {
    return this._value;
  }
  set value(v) {
    const old = this._value;
    this._value = validIso(v) ?? "";
    this.text = this._value ? this.format(this._value) : "";
    this.requestUpdate("value", old);
  }
  /** The value as a Date at UTC midnight (like the native date input), or null. */
  get valueAsDate() {
    return this._value ? utc(this._value) : null;
  }
  set valueAsDate(date) {
    this.value = date && !isNaN(date.getTime()) ? fromUtc(date) : "";
  }
  connectedCallback() {
    if (!this.defaultValue)
      this.defaultValue = validIso(this.getAttribute("value")) ?? "";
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
  get chooseText() {
    return this.tr("chooseDate");
  }
  displayText() {
    return this._value ? this.format(this._value) : "";
  }
  parseText(text) {
    const old = this._value;
    this._value = parseDate(text, this.loc.locale) ?? "";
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
      return { flags: { badInput: true }, message: this.tr("dateInvalid") };
    probe ??= Object.assign(document.createElement("input"), { type: "date" });
    probe.required = this.required;
    probe.min = validIso(this.min) ?? "";
    probe.max = validIso(this.max) ?? "";
    probe.value = this._value;
    const flags = {};
    for (const key of ["valueMissing", "rangeUnderflow", "rangeOverflow"])
      if (probe.validity[key])
        flags[key] = true;
    const message = flags.rangeUnderflow ? this.tr("dateUnderflow", { date: this.longDate(probe.min) }) : flags.rangeOverflow ? this.tr("dateOverflow", { date: this.longDate(probe.max) }) : flags.valueMissing ? this.tr("valueRequired") : "";
    return { flags, message };
  }
  /** The pick of the calendar: the picker sets the value, so it takes the pick and closes. */
  onCalendarSelect(e) {
    e.stopPropagation();
    e.preventDefault();
    const iso = e.detail.value;
    const changed = iso !== this._value || this.text !== this.format(iso);
    this.value = iso;
    this.committed(changed);
    this.close();
  }
  renderCalendar() {
    return html`<bk-calendar exportparts="heading, nav, day" .value=${this._value} .min=${this.min} .max=${this.max}
      .locale=${this.locale} .firstDay=${this.firstDay} .weekNumbers=${this.weekNumbers} @select=${this.onCalendarSelect}
      @change=${(e) => e.stopPropagation()}></bk-calendar>`;
  }
}
define("bk-input-date", BkInputDate);
export {
  BkInputDate,
  parseDate
};
//# sourceMappingURL=bk-input-date.js.map
