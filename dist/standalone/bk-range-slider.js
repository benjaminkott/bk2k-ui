import { l as e, o as t, t as n } from "./chunks/define-DuHOzgPA.js";
import { t as r } from "./chunks/i18n-1ETkcsDi.js";
import { t as i } from "./chunks/events-DQ4e9cPN.js";
import { n as a, t as o } from "./chunks/field-i54hod5N.js";
import { t as s } from "./chunks/form-control-Bk23G3Fw.js";
import { n as c, r as l } from "./chunks/bk-number-field-BQDm7RGe.js";
import { a as u, i as d, n as f, o as p, r as m, t as h } from "./chunks/slider-DCAmCyJU.js";
import { t as g } from "./chunks/slots-CS9tU4ID.js";
import { i as _, o as v, t as y } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-range-slider.js
var b = class extends s {
	static properties = {
		...s.properties,
		startValue: {
			type: Number,
			attribute: "start-value"
		},
		endValue: {
			type: Number,
			attribute: "end-value"
		},
		min: { type: Number },
		max: { type: Number },
		step: { type: Number },
		minGap: {
			type: Number,
			attribute: "min-gap"
		},
		label: {},
		hint: {},
		size: { reflect: !0 },
		showValue: {
			type: Boolean,
			attribute: "show-value",
			reflect: !0
		},
		editable: {
			type: Boolean,
			reflect: !0
		},
		formatOptions: { attribute: !1 },
		startLabel: { attribute: "start-label" },
		endLabel: { attribute: "end-label" },
		dragging: { state: !0 }
	};
	defaultStartValue;
	defaultEndValue;
	i18n = new r(this);
	slots = new g(this);
	constructor() {
		super(), this.startValue = NaN, this.endValue = NaN, this.min = 0, this.max = 100, this.step = 1, this.minGap = 0, this.label = "", this.hint = "", this.size = "md", this.showValue = !1, this.editable = !1, this.dragging = "";
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultStartValue === void 0 && this.hasAttribute("start-value") && (this.defaultStartValue = Number(this.getAttribute("start-value"))), this.defaultEndValue === void 0 && this.hasAttribute("end-value") && (this.defaultEndValue = Number(this.getAttribute("end-value")));
	}
	static styles = [
		y,
		v,
		_,
		d
	];
	get lo() {
		return Math.min(this.min, this.max);
	}
	get hi() {
		return Math.max(this.min, this.max);
	}
	get gap() {
		return Math.min(Math.max(0, this.minGap || 0), this.hi - this.lo);
	}
	fit(e, t, n) {
		let r = (e) => c(e, this.lo, this.hi, this.step), i = r(Math.min(n, Math.max(t, e)));
		return this.step > 0 && i < t - 1e-9 && (i = r(i + this.step)), this.step > 0 && i > n + 1e-9 && (i = r(i - this.step)), Math.min(n, Math.max(t, i));
	}
	limits(e) {
		return e === "start" ? [this.lo, this.endValue - this.gap] : [this.startValue + this.gap, this.hi];
	}
	willUpdate(e) {
		if (super.willUpdate(e), ![
			"startValue",
			"endValue",
			"min",
			"max",
			"step",
			"minGap"
		].some((t) => e.has(t))) return;
		let t = this.gap, n = Number.isFinite(this.startValue) ? this.startValue : this.lo, r = Number.isFinite(this.endValue) ? this.endValue : this.hi;
		e.has("endValue") && !e.has("startValue") ? (r = this.fit(r, this.lo + t, this.hi), n = this.fit(n, this.lo, r - t)) : (n = this.fit(n, this.lo, this.hi - t), r = this.fit(r, n + t, this.hi)), Object.is(n, this.startValue) || (this.startValue = n), Object.is(r, this.endValue) || (this.endValue = r);
	}
	get control() {
		return this.renderRoot?.querySelector(".thumb") ?? null;
	}
	computeValidity() {
		return {
			flags: {},
			message: ""
		};
	}
	formValue() {
		if (!this.name) return null;
		let e = new FormData();
		return e.append(this.name, String(this.startValue)), e.append(this.name, String(this.endValue)), e;
	}
	formState() {
		return `${this.startValue} ${this.endValue}`;
	}
	resetValue() {
		this.startValue = this.defaultStartValue ?? NaN, this.endValue = this.defaultEndValue ?? NaN;
	}
	restoreValue(e) {
		let [t, n] = e.split(" ").map(Number);
		this.startValue = t, this.endValue = n;
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.shadowRoot?.activeElement?.blur();
	}
	get format() {
		return new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? l(this.step));
	}
	get valueText() {
		let e = this.format;
		return this.startValue === this.endValue ? e.format(this.startValue) : e.formatRange(this.startValue, this.endValue);
	}
	thumb(e) {
		return this.renderRoot.querySelector(`#thumb-${e}`);
	}
	setFromUser(e, t) {
		let [n, r] = this.limits(e), a = this.fit(t, n, r), o = e === "start" ? "startValue" : "endValue";
		return a !== this[o] && (this[o] = a, i(this, "input"), !0);
	}
	onKeydown(e, t) {
		if (this.isDisabled || this.dragging) return;
		let [n, r] = this.limits(e), a = e === "start" ? this.startValue : this.endValue, o = m(t.key, a, {
			min: n,
			max: r,
			lo: this.lo,
			hi: this.hi,
			step: this.step,
			rtl: this.matches(":dir(rtl)")
		});
		o !== void 0 && (t.preventDefault(), this.setFromUser(e, o) && i(this, "change"));
	}
	nearest(e) {
		let t = Math.abs(e - this.startValue), n = Math.abs(e - this.endValue);
		if (t !== n) return t < n ? "start" : "end";
		if (e < this.startValue) return "start";
		if (e > this.endValue) return "end";
	}
	onPointerdown(e) {
		if (e.button !== 0 || this.isDisabled || this.dragging) return;
		let t = e.currentTarget;
		e.preventDefault();
		let n = p(t, this.lo, this.hi, this.matches(":dir(rtl)")), r = n(e.clientX), a = [this.startValue, this.endValue], o = (e) => {
			this.dragging = e, this.thumb(e)?.focus({ preventScroll: !0 });
		}, s = this.nearest(r);
		o(s ?? "start"), s && this.setFromUser(s, r), h(e, t, (e) => {
			let t = n(e);
			if (!s) {
				if (t === r) return;
				s = t < r ? "start" : "end", o(s);
			}
			this.setFromUser(s, t);
		}, (e) => {
			this.dragging = "";
			let t = this.startValue !== a[0] || this.endValue !== a[1];
			e ? t && ([this.startValue, this.endValue] = a, i(this, "input")) : t && i(this, "change");
		});
	}
	updated(e) {
		super.updated(e), [
			"label",
			"externalLabel",
			"startLabel",
			"endLabel",
			"hint",
			"validationText"
		].some((t) => e.has(t)) && this.renderRoot.querySelectorAll(".input").forEach((e) => e.requestUpdate());
	}
	field(e, t) {
		let [n, r] = this.limits(e);
		return f({
			part: `input input-${e}`,
			value: e === "start" ? this.startValue : this.endValue,
			min: n,
			max: r,
			step: this.step,
			size: this.size,
			disabled: this.isDisabled,
			label: t,
			formatOptions: this.formatOptions,
			form: this.form,
			description: [this.hint, this.validationText].filter(Boolean).join(" "),
			onInput: (t) => {
				this.isDisabled || this.setFromUser(e, t);
			},
			onChange: () => {
				this.isDisabled || i(this, "change");
			}
		});
	}
	render() {
		let n = this.hi - this.lo, r = (e) => n > 0 ? (e - this.lo) / n : 0, i = this.isDisabled, s = this.format, c = {
			start: this.startLabel || this.i18n.t("rangeStart"),
			end: this.endLabel || this.i18n.t("rangeEnd")
		}, l = this.label || this.forwardedName || "", d = o(this.hint, this.validationText), f = (e) => {
			let t = e === "start" ? this.startValue : this.endValue, [n, a] = this.limits(e);
			return u({
				id: `thumb-${e}`,
				part: `thumb thumb-${e}`,
				pos: r(t),
				value: t,
				min: n,
				max: a,
				text: s.format(t),
				disabled: i,
				dragging: this.dragging === e,
				labelledby: this.label ? `label name-${e}` : void 0,
				label: `${l} ${c[e]}`.trim(),
				describedby: d,
				onKeydown: (t) => this.onKeydown(e, t)
			});
		};
		return a({
			label: this.label,
			hint: this.hint,
			error: this.validationText,
			labelFor: "thumb-start",
			control: e`<div class="row" part="control" style="--_from: ${r(this.startValue)}; --_to: ${r(this.endValue)}">
        ${this.editable ? this.field("start", `${l} ${c.start}`.trim()) : t}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown}>
          <div class="rail"><div class="fill" part="fill"></div></div>
          ${f("start")}${f("end")}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${this.editable ? this.field("end", `${l} ${c.end}`.trim()) : t}
        ${this.showValue && !this.editable ? e`<span class="value" part="value" aria-hidden="true" aria-disabled=${this.isDisabled ? "true" : t}>${this.valueText}</span>` : t}
        <span id="name-start" hidden>${c.start}</span><span id="name-end" hidden>${c.end}</span>
      </div>`
		});
	}
};
n("bk-range-slider", b);
export { b as BkRangeSlider };
