import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-DByvcmBg.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import "./chunks/sheet-CE9Rpu9q.js";
import { at as e, c, lt as n, q as r } from "./chunks/base-BHYrK8c5.js";
import { a, i, t, u } from "./chunks/date-field-CvRNbaSe.js";
import { daysIn as o, utc as l, validMonth as s } from "./bk-calendar.js";
// dist/i18n/parts/en/components/bk-input-month.js
c("en", "components/bk-input-month", {
	chooseMonth: "Select month",
	dateFormatMonth: "mm",
	dateFormatYear: "yyyy",
	monthInvalid: "Enter a valid month.",
	monthOverflow: "Select {month} or earlier.",
	monthUnderflow: "Select {month} or later.",
	valueRequired: "Enter a value."
});
// dist/components/bk-input-month.js
var d = class extends t {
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
		this._value = s(e) ?? "", this.text = this._value ? this.formatMonth(this._value) : "", this.requestUpdate("value", c);
	}
	get valueAsDate() {
		return this._value ? l(`${this._value}-01`) : null;
	}
	set valueAsDate(e) {
		this.value = e && !isNaN(e.getTime()) ? `${String(e.getUTCFullYear()).padStart(4, "0")}-${String(e.getUTCMonth() + 1).padStart(2, "0")}` : "";
	}
	connectedCallback() {
		this.defaultValue ||= s(this.getAttribute("value")) ?? "", super.connectedCallback();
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
	formatMonth(e) {
		return i(this.loc.locale).format(l(`${e}-01`));
	}
	get dayMin() {
		let e = s(this.min);
		return e ? `${e}-01` : void 0;
	}
	get dayMax() {
		let e = s(this.max);
		return e ? `${e}-${o(+e.slice(0, 4), +e.slice(5))}` : void 0;
	}
	get chooseText() {
		return this.tr("chooseMonth");
	}
	get placeholderText() {
		let { order: e, separator: c } = a(this.loc.locale), n = {
			month: this.tr("dateFormatMonth"),
			year: this.tr("dateFormatYear")
		};
		return e.map((e) => n[e]).join(c);
	}
	displayText() {
		return this._value ? this.formatMonth(this._value) : "";
	}
	parseText(e) {
		let c = this._value;
		this._value = u(e, this.loc.locale) ?? "", this.requestUpdate("value", c);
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
			message: this.tr("monthInvalid")
		};
		let e = this._value, c = s(this.min), n = s(this.max), r = (e) => this.loc.monthYear.format(l(`${e}-01`));
		return e ? c && e < c ? {
			flags: { rangeUnderflow: !0 },
			message: this.tr("monthUnderflow", { month: r(c) })
		} : n && e > n ? {
			flags: { rangeOverflow: !0 },
			message: this.tr("monthOverflow", { month: r(n) })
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
		let c = e.detail.value, n = c !== this._value || this.text !== this.formatMonth(c);
		this.value = c, this.committed(n), this.close();
	}
	renderCalendar() {
		return e`<bk-calendar selection="month" exportparts="heading, nav, day" .value=${this._value} .min=${this.dayMin} .max=${this.dayMax}
      .locale=${this.locale} @select=${this.onCalendarSelect} @change=${(e) => e.stopPropagation()}></bk-calendar>`;
	}
};
r("bk-input-month", d);
export { d as BkInputMonth, u as parseMonth };
