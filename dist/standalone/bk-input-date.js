import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-B4VP6NqQ.js";
import "./chunks/parts-BT-EPJbj.js";
import "./chunks/icons-shared-BTLH2kHh.js";
import "./chunks/sheet-BF8USMGT.js";
import { K as e, c, ct as n, it as r } from "./chunks/base-DaKMC_vQ.js";
import { o, t } from "./chunks/date-field-OWOHftPN.js";
import { fromUtc as i, utc as s, validIso as a } from "./bk-calendar.js";
// dist/i18n/parts/en/components/bk-input-date.js
c("en", "components/bk-input-date", {
	chooseDate: "Select date",
	dateInvalid: "Enter a valid date.",
	dateOverflow: "Select {date} or earlier.",
	dateUnderflow: "Select {date} or later.",
	valueRequired: "Enter a value."
});
// dist/components/bk-input-date.js
var l, u = class extends t {
	static properties = {
		...t.properties,
		value: { noAccessor: !0 }
	};
	defaultValue = "";
	_value = "";
	get value() {
		return this._value;
	}
	set value(e) {
		let c = this._value;
		this._value = a(e) ?? "", this.text = this._value ? this.format(this._value) : "", this.requestUpdate("value", c);
	}
	get valueAsDate() {
		return this._value ? s(this._value) : null;
	}
	set valueAsDate(e) {
		this.value = e && !isNaN(e.getTime()) ? i(e) : "";
	}
	connectedCallback() {
		this.defaultValue ||= a(this.getAttribute("value")) ?? "", super.connectedCallback();
	}
	static styles = [t.styles, n`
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
	parseText(e) {
		let c = this._value;
		this._value = o(e, this.loc.locale) ?? "", this.requestUpdate("value", c);
	}
	formValue() {
		return this._value || null;
	}
	resetValue() {
		this.value = this.defaultValue;
	}
	restoreValue(e) {
		this.value = e;
	}
	computeValidity() {
		if (this.text.trim() && !this._value) return {
			flags: { badInput: !0 },
			message: this.tr("dateInvalid")
		};
		l ??= Object.assign(document.createElement("input"), { type: "date" }), l.required = this.required, l.min = a(this.min) ?? "", l.max = a(this.max) ?? "", l.value = this._value;
		let e = {};
		for (let c of [
			"valueMissing",
			"rangeUnderflow",
			"rangeOverflow"
		]) l.validity[c] && (e[c] = !0);
		return {
			flags: e,
			message: e.rangeUnderflow ? this.tr("dateUnderflow", { date: this.longDate(l.min) }) : e.rangeOverflow ? this.tr("dateOverflow", { date: this.longDate(l.max) }) : e.valueMissing ? this.tr("valueRequired") : ""
		};
	}
	onCalendarSelect(e) {
		e.stopPropagation(), e.preventDefault();
		let c = e.detail.value, n = c !== this._value || this.text !== this.format(c);
		this.value = c, this.committed(n), this.close();
	}
	renderCalendar() {
		return r`<bk-calendar exportparts="heading, nav, day" .value=${this._value} .min=${this.min} .max=${this.max}
      .locale=${this.locale} .firstDay=${this.firstDay} .weekNumbers=${this.weekNumbers} @select=${this.onCalendarSelect}
      @change=${(e) => e.stopPropagation()}></bk-calendar>`;
	}
};
e("bk-input-date", u);
export { u as BkInputDate, o as parseDate };
