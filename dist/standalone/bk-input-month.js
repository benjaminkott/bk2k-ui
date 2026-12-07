import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-BWELZlCh.js";
import "./chunks/live-CgLyfc6z.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-KrBbC9yh.js";
import "./chunks/styles-DasXxGNe.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-CzXq7ZGL.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/grid-BV0_DQ5v.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/sheet-BFSt2x3d.js";
import "./chunks/field-DkBkSgJI.js";
import "./chunks/form-control-DtPU7Za1.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/text-field-v6H5Wkqp.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/calendar-Bbk8blkz.js";
import { a as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { t as n } from "./chunks/define-BvAAyfAu.js";
import { a as r, i, t as a, u as o } from "./chunks/date-field-C3SAhmVo.js";
import { daysIn as s, utc as c, validMonth as l } from "./bk-calendar.js";
import { c as u, l as d } from "./chunks/i18n-BcvrIcOe.js";
// dist/i18n/parts/load/components/bk-input-month.js
d("en", "components/bk-input-month", {
	chooseMonth: "Select month",
	dateFormatMonth: "mm",
	dateFormatYear: "yyyy",
	monthInvalid: "Enter a valid month.",
	monthOverflow: "Select {month} or earlier.",
	monthUnderflow: "Select {month} or later.",
	valueRequired: "Enter a value."
}), u("components/bk-input-month", { de: () => import("./chunks/bk-input-month-CLc9JBnG.js") });
// dist/components/bk-input-month.js
var f = class extends a {
	static properties = {
		...a.properties,
		value: { noAccessor: !0 }
	};
	defaultValue = "";
	_value = "";
	get value() {
		return this._value;
	}
	set value(e) {
		let t = this._value;
		this._value = l(e) ?? "", this.text = this._value ? this.formatMonth(this._value) : "", this.requestUpdate("value", t);
	}
	get valueAsDate() {
		return this._value ? c(`${this._value}-01`) : null;
	}
	set valueAsDate(e) {
		this.value = e && !isNaN(e.getTime()) ? `${String(e.getUTCFullYear()).padStart(4, "0")}-${String(e.getUTCMonth() + 1).padStart(2, "0")}` : "";
	}
	connectedCallback() {
		this.defaultValue ||= l(this.getAttribute("value")) ?? "", super.connectedCallback();
	}
	static styles = [a.styles, t`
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
		return i(this.loc.locale).format(c(`${e}-01`));
	}
	get dayMin() {
		let e = l(this.min);
		return e ? `${e}-01` : void 0;
	}
	get dayMax() {
		let e = l(this.max);
		return e ? `${e}-${s(+e.slice(0, 4), +e.slice(5))}` : void 0;
	}
	get chooseText() {
		return this.tr("chooseMonth");
	}
	get placeholderText() {
		let { order: e, separator: t } = r(this.loc.locale), n = {
			month: this.tr("dateFormatMonth"),
			year: this.tr("dateFormatYear")
		};
		return e.map((e) => n[e]).join(t);
	}
	displayText() {
		return this._value ? this.formatMonth(this._value) : "";
	}
	parseText(e) {
		let t = this._value;
		this._value = o(e, this.loc.locale) ?? "", this.requestUpdate("value", t);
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
		let e = this._value, t = l(this.min), n = l(this.max), r = (e) => this.loc.monthYear.format(c(`${e}-01`));
		return e ? t && e < t ? {
			flags: { rangeUnderflow: !0 },
			message: this.tr("monthUnderflow", { month: r(t) })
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
		let t = e.detail.value, n = t !== this._value || this.text !== this.formatMonth(t);
		this.value = t, this.committed(n), this.close();
	}
	renderCalendar() {
		return e`<bk-calendar selection="month" exportparts="heading, nav, day" .value=${this._value} .min=${this.dayMin} .max=${this.dayMax}
      .locale=${this.locale} @select=${this.onCalendarSelect} @change=${(e) => e.stopPropagation()}></bk-calendar>`;
	}
};
n("bk-input-month", f);
export { f as BkInputMonth, o as parseMonth };
