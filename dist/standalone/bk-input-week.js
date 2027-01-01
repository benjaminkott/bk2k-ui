import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/parts-Ck7O1K0a.js";
import "./chunks/icons-shared-CPoecUeC.js";
import "./chunks/sheet-DXeRFVgk.js";
import { K as e, c, ct as n, it as r } from "./chunks/base-BmP-RTiA.js";
import { f, t } from "./chunks/date-field-zfNWwWYd.js";
import { addDays as o, fromUtc as s, utc as a, validWeek as l, weekStartOf as u, weekValue as d } from "./bk-calendar.js";
// dist/i18n/parts/en/components/bk-input-week.js
c("en", "components/bk-input-week", {
	chooseWeek: "Select week",
	dateFormatWeek: "ww",
	dateFormatYear: "yyyy",
	valueRequired: "Enter a value.",
	week: "Week",
	weekInvalid: "Enter a valid week.",
	weekOfYear: "Week {week}, {year}",
	weekOverflow: "Select {week} or earlier.",
	weekUnderflow: "Select {week} or later."
});
// dist/components/bk-input-week.js
var i = class extends t {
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
		this._value = l(e) ?? "", this.text = this._value ? this.formatWeek(this._value) : "", this.requestUpdate("value", c);
	}
	get valueAsDate() {
		let e = u(this._value);
		return e ? a(e) : null;
	}
	set valueAsDate(e) {
		this.value = e && !isNaN(e.getTime()) ? d(s(e)) : "";
	}
	connectedCallback() {
		this.defaultValue ||= l(this.getAttribute("value")) ?? "", super.connectedCallback();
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
	formatWeek(e) {
		let c = this.loc.num;
		return this.tr("weekOfYear", {
			week: c.format(+e.slice(6)),
			year: c.format(+e.slice(0, 4))
		});
	}
	get chooseText() {
		return this.tr("chooseWeek");
	}
	get placeholderText() {
		return this.tr("weekOfYear", {
			week: this.tr("dateFormatWeek"),
			year: this.tr("dateFormatYear")
		});
	}
	displayText() {
		return this._value ? this.formatWeek(this._value) : "";
	}
	parseText(e) {
		let c = this._value;
		this._value = f(e) ?? "", this.requestUpdate("value", c);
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
			message: this.tr("weekInvalid")
		};
		let e = this._value, c = l(this.min), n = l(this.max);
		return e ? c && e < c ? {
			flags: { rangeUnderflow: !0 },
			message: this.tr("weekUnderflow", { week: this.formatWeek(c) })
		} : n && e > n ? {
			flags: { rangeOverflow: !0 },
			message: this.tr("weekOverflow", { week: this.formatWeek(n) })
		} : {
			flags: {},
			message: ""
		} : this.required ? {
			flags: { valueMissing: !0 },
			message: this.tr("valueRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	onCalendarSelect(e) {
		e.stopPropagation(), e.preventDefault();
		let c = e.detail.value, n = c !== this._value || this.text !== this.formatWeek(c);
		this.value = c, this.committed(n), this.close();
	}
	renderCalendar() {
		let e = u(this.min), c = u(this.max);
		return r`<bk-calendar selection="week" exportparts="heading, nav, day" .value=${this._value} .min=${e ?? void 0} .max=${c ? o(c, 6) : void 0}
      .locale=${this.locale} .weekNumbers=${this.weekNumbers} @select=${this.onCalendarSelect} @change=${(e) => e.stopPropagation()}></bk-calendar>`;
	}
};
e("bk-input-week", i);
export { i as BkInputWeek, f as parseWeek };
