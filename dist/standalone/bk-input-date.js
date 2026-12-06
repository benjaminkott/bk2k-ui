import { a as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { t as n } from "./chunks/define-BITyXiYW.js";
import { i as r, t as i } from "./chunks/date-field-C_1Bg932.js";
import { fromUtc as a, utc as o, validIso as s } from "./bk-calendar.js";
import { c, l } from "./chunks/i18n-BpRq73k0.js";
// dist/i18n/parts/load/components/bk-input-date.js
l("en", "components/bk-input-date", {
	chooseDate: "Select date",
	dateInvalid: "Enter a valid date.",
	dateOverflow: "Select {date} or earlier.",
	dateUnderflow: "Select {date} or later.",
	valueRequired: "Enter a value."
}), c("components/bk-input-date", { de: () => import("./chunks/bk-input-date-D8DE4soe.js") });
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
