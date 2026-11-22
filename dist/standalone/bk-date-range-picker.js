import { f as e, l as t, t as n } from "./chunks/define-DuHOzgPA.js";
import { i as r, t as i } from "./chunks/date-field-1e0PzH-a.js";
import { utc as a, validIso as o } from "./bk-calendar.js";
// dist/components/bk-date-range-picker.js
var s, c = class extends i {
	static properties = {
		...i.properties,
		startValue: {
			attribute: "start-value",
			noAccessor: !0
		},
		endValue: {
			attribute: "end-value",
			noAccessor: !0
		},
		months: { type: Number },
		isDateDisabled: { attribute: !1 }
	};
	defaultStartValue = "";
	defaultEndValue = "";
	_start = "";
	_end = "";
	constructor() {
		super(), this.months = 2;
	}
	get startValue() {
		return this._start;
	}
	set startValue(e) {
		this.setRange(o(e) ?? "", this._end);
	}
	get endValue() {
		return this._end;
	}
	set endValue(e) {
		this.setRange(this._start, o(e) ?? "");
	}
	setRange(e, t, n = !0) {
		let r = [this._start, this._end];
		this._start = e, this._end = t, n && (this.text = this.displayText()), this.requestUpdate("startValue", r[0]), this.requestUpdate("endValue", r[1]);
	}
	connectedCallback() {
		this.defaultStartValue ||= o(this.getAttribute("start-value")) ?? "", this.defaultEndValue ||= o(this.getAttribute("end-value")) ?? "", super.connectedCallback();
	}
	static styles = [i.styles, e`
    :host {
      --_font-size: var(--bk-date-picker-font-size);
      --_trigger-color: var(--bk-date-picker-trigger-color);
    }
    [popover] {
      --_popup-bg: var(--bk-date-picker-popup-bg);
      --_popup-border: var(--bk-date-picker-popup-border);
      --_popup-radius: var(--bk-date-picker-popup-radius);
      --_popup-shadow: var(--bk-date-picker-popup-shadow);
      --_padding: var(--bk-date-picker-popup-padding);
      --_popup-offset: var(--bk-date-picker-popup-offset);
    }
  `];
	get chooseText() {
		return this.tr("chooseDateRange");
	}
	get placeholderText() {
		return `${this.pattern} – ${this.pattern}`;
	}
	displayText() {
		let e = this._start, t = this._end;
		if (!e || !t) return "";
		let [n, r] = e <= t ? [e, t] : [t, e];
		return this.loc.numeric.formatRange(a(n), a(r));
	}
	parseText(e) {
		let t = r(e, this.loc.locale);
		this.setRange(t?.[0] ?? "", t?.[1] ?? "", !1);
	}
	formValue() {
		if (!this.name || !this._start) return null;
		let e = new FormData();
		return e.append(this.name, this._start), e.append(this.name, this._end), e;
	}
	formState() {
		return `${this._start}/${this._end}`;
	}
	resetValue() {
		this.setRange(this.defaultStartValue, this.defaultEndValue);
	}
	restoreValue(e) {
		let [t, n] = e.split("/");
		this.setRange(o(t) ?? "", o(n) ?? "");
	}
	computeValidity() {
		let e = this._start, t = this._end;
		if (this.text.trim() && !(e && t)) return {
			flags: { badInput: !0 },
			message: this.tr("dateRangeInvalid")
		};
		if (this.required && !(e && t)) return s ??= Object.assign(document.createElement("input"), {
			type: "date",
			required: !0
		}), {
			flags: { valueMissing: !0 },
			message: s.validationMessage
		};
		let n = o(this.min), r = o(this.max);
		return e && n && e < n ? {
			flags: { rangeUnderflow: !0 },
			message: this.tr("dateUnderflow", { date: this.longDate(n) })
		} : t && r && t > r ? {
			flags: { rangeOverflow: !0 },
			message: this.tr("dateOverflow", { date: this.longDate(r) })
		} : {
			flags: {},
			message: ""
		};
	}
	prepareCalendar(e) {
		e.startValue = this._start, e.endValue = this._end;
	}
	onCalendarChange(e) {
		e.stopPropagation();
		let t = e.target, n = t.startValue !== this._start || t.endValue !== this._end || this.text !== this.displayText();
		this.setRange(t.startValue, t.endValue), this.committed(n), this.close();
	}
	renderCalendar() {
		return t`<bk-calendar range exportparts="heading, nav, day" .months=${this.months} .startValue=${this._start}
      .endValue=${this._end} .min=${this.min} .max=${this.max} .isDateDisabled=${this.isDateDisabled} .locale=${this.locale}
      .firstDayOfWeek=${this.firstDayOfWeek} @select=${(e) => e.stopPropagation()}
      @change=${this.onCalendarChange}><slot name="presets" slot="presets"></slot></bk-calendar>`;
	}
};
n("bk-date-range-picker", c);
export { c as BkDateRangePicker, r as parseDateRange };
