import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/grid-C88MnI00.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./chunks/sheet-CWfzZdsI.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-6Z_JN_KC.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-CxZr2V37.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/calendar-CKEqX7RM.js";
import { a, u } from "./chunks/lit-CE6ENMV5.js";
import { t } from "./chunks/define-DGRS8iyw.js";
import { o, t as i } from "./chunks/date-field-_3FMUgmj.js";
import { fromUtc as e, utc as r, validIso as s } from "./bk-calendar.js";
import { c } from "./chunks/i18n-B_REup1t.js";
// dist/i18n/parts/en/components/bk-input-date.js
c("en", "components/bk-input-date", {
	chooseDate: "Select date",
	dateInvalid: "Enter a valid date.",
	dateOverflow: "Select {date} or earlier.",
	dateUnderflow: "Select {date} or later.",
	valueRequired: "Enter a value."
});
// dist/components/bk-input-date.js
var l, n = class extends i {
	static properties = {
		...i.properties,
		value: { noAccessor: !0 }
	};
	defaultValue = "";
	_value = "";
	get value() {
		return this._value;
	}
	set value(a) {
		let u = this._value;
		this._value = s(a) ?? "", this.text = this._value ? this.format(this._value) : "", this.requestUpdate("value", u);
	}
	get valueAsDate() {
		return this._value ? r(this._value) : null;
	}
	set valueAsDate(a) {
		this.value = a && !isNaN(a.getTime()) ? e(a) : "";
	}
	connectedCallback() {
		this.defaultValue ||= s(this.getAttribute("value")) ?? "", super.connectedCallback();
	}
	static styles = [i.styles, u`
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
	parseText(a) {
		let u = this._value;
		this._value = o(a, this.loc.locale) ?? "", this.requestUpdate("value", u);
	}
	formValue() {
		return this._value || null;
	}
	resetValue() {
		this.value = this.defaultValue;
	}
	restoreValue(a) {
		this.value = a;
	}
	computeValidity() {
		if (this.text.trim() && !this._value) return {
			flags: { badInput: !0 },
			message: this.tr("dateInvalid")
		};
		l ??= Object.assign(document.createElement("input"), { type: "date" }), l.required = this.required, l.min = s(this.min) ?? "", l.max = s(this.max) ?? "", l.value = this._value;
		let a = {};
		for (let u of [
			"valueMissing",
			"rangeUnderflow",
			"rangeOverflow"
		]) l.validity[u] && (a[u] = !0);
		return {
			flags: a,
			message: a.rangeUnderflow ? this.tr("dateUnderflow", { date: this.longDate(l.min) }) : a.rangeOverflow ? this.tr("dateOverflow", { date: this.longDate(l.max) }) : a.valueMissing ? this.tr("valueRequired") : ""
		};
	}
	onCalendarSelect(a) {
		a.stopPropagation(), a.preventDefault();
		let u = a.detail.value, t = u !== this._value || this.text !== this.format(u);
		this.value = u, this.committed(t), this.close();
	}
	renderCalendar() {
		return a`<bk-calendar exportparts="heading, nav, day" .value=${this._value} .min=${this.min} .max=${this.max}
      .locale=${this.locale} .firstDay=${this.firstDay} .weekNumbers=${this.weekNumbers} @select=${this.onCalendarSelect}
      @change=${(a) => a.stopPropagation()}></bk-calendar>`;
	}
};
t("bk-input-date", n);
export { n as BkInputDate, o as parseDate };
