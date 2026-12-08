import "./chunks/tokens-D0Kf98Cj.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-BWELZlCh.js";
import "./chunks/live-CgLyfc6z.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-Bf1VY5VS.js";
import "./chunks/styles-DzVYD2W_.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-CAhzoQs_.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/grid-BV0_DQ5v.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/sheet-BFSt2x3d.js";
import "./chunks/field-DkBkSgJI.js";
import "./chunks/form-control-t-K9kLO9.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/text-field-DlSsE-L8.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/calendar-Bbk8blkz.js";
import { a as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { t as n } from "./chunks/define-CBhrubD1.js";
import { f as r, t as i } from "./chunks/date-field-5CR8S-iw.js";
import { addDays as a, fromUtc as o, utc as s, validWeek as c, weekStartOf as l, weekValue as u } from "./bk-calendar.js";
import { c as d, l as f } from "./chunks/i18n-BcvrIcOe.js";
// dist/i18n/parts/load/components/bk-input-week.js
f("en", "components/bk-input-week", {
	chooseWeek: "Select week",
	dateFormatWeek: "ww",
	dateFormatYear: "yyyy",
	valueRequired: "Enter a value.",
	week: "Week",
	weekInvalid: "Enter a valid week.",
	weekOfYear: "Week {week}, {year}",
	weekOverflow: "Select {week} or earlier.",
	weekUnderflow: "Select {week} or later."
}), d("components/bk-input-week", { de: () => import("./chunks/bk-input-week-mzd1gewS.js") });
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
		let t = this._value;
		this._value = c(e) ?? "", this.text = this._value ? this.formatWeek(this._value) : "", this.requestUpdate("value", t);
	}
	get valueAsDate() {
		let e = l(this._value);
		return e ? s(e) : null;
	}
	set valueAsDate(e) {
		this.value = e && !isNaN(e.getTime()) ? u(o(e)) : "";
	}
	connectedCallback() {
		this.defaultValue ||= c(this.getAttribute("value")) ?? "", super.connectedCallback();
	}
	static styles = [i.styles, t`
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
		let t = this.loc.num;
		return this.tr("weekOfYear", {
			week: t.format(+e.slice(6)),
			year: t.format(+e.slice(0, 4))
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
		let t = this._value;
		this._value = r(e) ?? "", this.requestUpdate("value", t);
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
		let e = this._value, t = c(this.min), n = c(this.max);
		return e ? t && e < t ? {
			flags: { rangeUnderflow: !0 },
			message: this.tr("weekUnderflow", { week: this.formatWeek(t) })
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
		let t = e.detail.value, n = t !== this._value || this.text !== this.formatWeek(t);
		this.value = t, this.committed(n), this.close();
	}
	renderCalendar() {
		let t = l(this.min), n = l(this.max);
		return e`<bk-calendar selection="week" exportparts="heading, nav, day" .value=${this._value} .min=${t ?? void 0} .max=${n ? a(n, 6) : void 0}
      .locale=${this.locale} .weekNumbers=${this.weekNumbers} @select=${this.onCalendarSelect} @change=${(e) => e.stopPropagation()}></bk-calendar>`;
	}
};
n("bk-input-week", p);
export { p as BkInputWeek, r as parseWeek };
