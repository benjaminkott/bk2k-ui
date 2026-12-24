import "./chunks/tokens-Chigt90c.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-BZFhndBA.js";
import "./chunks/styles-X0gPQvC3.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-oxJRSr-w.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/grid-C88MnI00.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/sheet-Cq4aw3kI.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-C7OO2BV_.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-B1SV9dM1.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/calendar-CKEqX7RM.js";
import { a as e, u } from "./chunks/lit-CE6ENMV5.js";
import { t } from "./chunks/define-BakTEp2d.js";
import { f, t as i } from "./chunks/date-field-BjHXtQmU.js";
import { addDays as a, fromUtc as o, utc as s, validWeek as d, weekStartOf as r, weekValue as n } from "./bk-calendar.js";
import { c, l } from "./chunks/i18n-D3y5_9G0.js";
// dist/i18n/parts/load/components/bk-input-week.js
l("en", "components/bk-input-week", {
	chooseWeek: "Select week",
	dateFormatWeek: "ww",
	dateFormatYear: "yyyy",
	valueRequired: "Enter a value.",
	week: "Week",
	weekInvalid: "Enter a valid week.",
	weekOfYear: "Week {week}, {year}",
	weekOverflow: "Select {week} or earlier.",
	weekUnderflow: "Select {week} or later."
}), c("components/bk-input-week", { de: () => import("./chunks/bk-input-week-BDmg_kK8.js") });
// dist/components/bk-input-week.js
var p = class extends i {
	static properties = {
		...i.properties,
		value: { noAccessor: !0 }
	};
	defaultValue = "";
	_value = "";
	get value() {
		return this._value;
	}
	set value(e) {
		let u = this._value;
		this._value = d(e) ?? "", this.text = this._value ? this.formatWeek(this._value) : "", this.requestUpdate("value", u);
	}
	get valueAsDate() {
		let e = r(this._value);
		return e ? s(e) : null;
	}
	set valueAsDate(e) {
		this.value = e && !isNaN(e.getTime()) ? n(o(e)) : "";
	}
	connectedCallback() {
		this.defaultValue ||= d(this.getAttribute("value")) ?? "", super.connectedCallback();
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
	formatWeek(e) {
		let u = this.loc.num;
		return this.tr("weekOfYear", {
			week: u.format(+e.slice(6)),
			year: u.format(+e.slice(0, 4))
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
		let u = this._value;
		this._value = f(e) ?? "", this.requestUpdate("value", u);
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
		let e = this._value, u = d(this.min), t = d(this.max);
		return e ? u && e < u ? {
			flags: { rangeUnderflow: !0 },
			message: this.tr("weekUnderflow", { week: this.formatWeek(u) })
		} : t && e > t ? {
			flags: { rangeOverflow: !0 },
			message: this.tr("weekOverflow", { week: this.formatWeek(t) })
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
		let u = e.detail.value, t = u !== this._value || this.text !== this.formatWeek(u);
		this.value = u, this.committed(t), this.close();
	}
	renderCalendar() {
		let u = r(this.min), t = r(this.max);
		return e`<bk-calendar selection="week" exportparts="heading, nav, day" .value=${this._value} .min=${u ?? void 0} .max=${t ? a(t, 6) : void 0}
      .locale=${this.locale} .weekNumbers=${this.weekNumbers} @select=${this.onCalendarSelect} @change=${(e) => e.stopPropagation()}></bk-calendar>`;
	}
};
t("bk-input-week", p);
export { p as BkInputWeek, f as parseWeek };
