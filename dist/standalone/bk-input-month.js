import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-BVo3O-Mr.js";
import "./chunks/styles-BFPFCrrC.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DaJR7MpX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/grid-C88MnI00.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/sheet-Cq4aw3kI.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-8bjDarmA.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-CEAbjzrP.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/calendar-CKEqX7RM.js";
import { a as e, u } from "./chunks/lit-CE6ENMV5.js";
import { t } from "./chunks/define-WfZfIn-y.js";
import { a, i, t as r, u as o } from "./chunks/date-field-CSUdkKgB.js";
import { daysIn as s, utc as n, validMonth as d } from "./bk-calendar.js";
import { c, l } from "./chunks/i18n-PfFKELlG.js";
// dist/i18n/parts/load/components/bk-input-month.js
l("en", "components/bk-input-month", {
	chooseMonth: "Select month",
	dateFormatMonth: "mm",
	dateFormatYear: "yyyy",
	monthInvalid: "Enter a valid month.",
	monthOverflow: "Select {month} or earlier.",
	monthUnderflow: "Select {month} or later.",
	valueRequired: "Enter a value."
}), c("components/bk-input-month", { de: () => import("./chunks/bk-input-month-COlehson.js") });
// dist/components/bk-input-month.js
var f = class extends r {
	static properties = {
		...r.properties,
		value: { noAccessor: !0 }
	};
	defaultValue = "";
	_value = "";
	get value() {
		return this._value;
	}
	set value(e) {
		let u = this._value;
		this._value = d(e) ?? "", this.text = this._value ? this.formatMonth(this._value) : "", this.requestUpdate("value", u);
	}
	get valueAsDate() {
		return this._value ? n(`${this._value}-01`) : null;
	}
	set valueAsDate(e) {
		this.value = e && !isNaN(e.getTime()) ? `${String(e.getUTCFullYear()).padStart(4, "0")}-${String(e.getUTCMonth() + 1).padStart(2, "0")}` : "";
	}
	connectedCallback() {
		this.defaultValue ||= d(this.getAttribute("value")) ?? "", super.connectedCallback();
	}
	static styles = [r.styles, u`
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
		return i(this.loc.locale).format(n(`${e}-01`));
	}
	get dayMin() {
		let e = d(this.min);
		return e ? `${e}-01` : void 0;
	}
	get dayMax() {
		let e = d(this.max);
		return e ? `${e}-${s(+e.slice(0, 4), +e.slice(5))}` : void 0;
	}
	get chooseText() {
		return this.tr("chooseMonth");
	}
	get placeholderText() {
		let { order: e, separator: u } = a(this.loc.locale), t = {
			month: this.tr("dateFormatMonth"),
			year: this.tr("dateFormatYear")
		};
		return e.map((e) => t[e]).join(u);
	}
	displayText() {
		return this._value ? this.formatMonth(this._value) : "";
	}
	parseText(e) {
		let u = this._value;
		this._value = o(e, this.loc.locale) ?? "", this.requestUpdate("value", u);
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
		let e = this._value, u = d(this.min), t = d(this.max), a = (e) => this.loc.monthYear.format(n(`${e}-01`));
		return e ? u && e < u ? {
			flags: { rangeUnderflow: !0 },
			message: this.tr("monthUnderflow", { month: a(u) })
		} : t && e > t ? {
			flags: { rangeOverflow: !0 },
			message: this.tr("monthOverflow", { month: a(t) })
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
		let u = e.detail.value, t = u !== this._value || this.text !== this.formatMonth(u);
		this.value = u, this.committed(t), this.close();
	}
	renderCalendar() {
		return e`<bk-calendar selection="month" exportparts="heading, nav, day" .value=${this._value} .min=${this.dayMin} .max=${this.dayMax}
      .locale=${this.locale} @select=${this.onCalendarSelect} @change=${(e) => e.stopPropagation()}></bk-calendar>`;
	}
};
t("bk-input-month", f);
export { f as BkInputMonth, o as parseMonth };
