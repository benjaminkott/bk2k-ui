import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/live-Cp7PpI3U.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-BV_uGfN5.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-qATM_Mhb.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/grid-BV0_DQ5v.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/sheet-Bmfw20qP.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/form-control-rKa7kgH3.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/text-field-Bjo2tmCx.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/calendar-Bbk8blkz.js";
import { a as e, u as t } from "./chunks/lit-DhzMfPbw.js";
import { t as n } from "./chunks/define-CYsaBO-m.js";
import { o as r, t as i } from "./chunks/date-field-D7ACvnWs.js";
import { fromUtc as a, utc as o, validIso as s } from "./bk-calendar.js";
import { c, l } from "./chunks/i18n-Bkei1H2i.js";
// dist/i18n/parts/load/components/bk-input-date.js
l("en", "components/bk-input-date", {
	chooseDate: "Select date",
	dateInvalid: "Enter a valid date.",
	dateOverflow: "Select {date} or earlier.",
	dateUnderflow: "Select {date} or later.",
	valueRequired: "Enter a value."
}), c("components/bk-input-date", { de: () => import("./chunks/bk-input-date--rE54AZg.js") });
// dist/components/bk-input-date.js
var u, d = class extends i {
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
		this._value = s(e) ?? "", this.text = this._value ? this.format(this._value) : "", this.requestUpdate("value", t);
	}
	get valueAsDate() {
		return this._value ? o(this._value) : null;
	}
	set valueAsDate(e) {
		this.value = e && !isNaN(e.getTime()) ? a(e) : "";
	}
	connectedCallback() {
		this.defaultValue ||= s(this.getAttribute("value")) ?? "", super.connectedCallback();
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
	get chooseText() {
		return this.tr("chooseDate");
	}
	displayText() {
		return this._value ? this.format(this._value) : "";
	}
	parseText(e) {
		let t = this._value;
		this._value = r(e, this.loc.locale) ?? "", this.requestUpdate("value", t);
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
		u ??= Object.assign(document.createElement("input"), { type: "date" }), u.required = this.required, u.min = s(this.min) ?? "", u.max = s(this.max) ?? "", u.value = this._value;
		let e = {};
		for (let t of [
			"valueMissing",
			"rangeUnderflow",
			"rangeOverflow"
		]) u.validity[t] && (e[t] = !0);
		return {
			flags: e,
			message: e.rangeUnderflow ? this.tr("dateUnderflow", { date: this.longDate(u.min) }) : e.rangeOverflow ? this.tr("dateOverflow", { date: this.longDate(u.max) }) : e.valueMissing ? this.tr("valueRequired") : ""
		};
	}
	onCalendarSelect(e) {
		e.stopPropagation(), e.preventDefault();
		let t = e.detail.value, n = t !== this._value || this.text !== this.format(t);
		this.value = t, this.committed(n), this.close();
	}
	renderCalendar() {
		return e`<bk-calendar exportparts="heading, nav, day" .value=${this._value} .min=${this.min} .max=${this.max}
      .locale=${this.locale} .firstDay=${this.firstDay} .weekNumbers=${this.weekNumbers} @select=${this.onCalendarSelect}
      @change=${(e) => e.stopPropagation()}></bk-calendar>`;
	}
};
n("bk-input-date", d);
export { d as BkInputDate, r as parseDate };
