import { a as e, n as t } from "./chunks/lit-D8x-qXgH.js";
import { t as n } from "./chunks/style-map-BMvn17E7.js";
import { t as r } from "./chunks/i18n-CNsBRNPu.js";
import { t as i } from "./chunks/define-CzVPD4Zi.js";
import { t as a } from "./chunks/events-DQ4e9cPN.js";
import { n as o, t as s } from "./chunks/field-DkBkSgJI.js";
import { a as c, r as l, t as u } from "./chunks/form-control-D7dqSP9M.js";
import { a as d, c as f, d as p, f as m, i as h, l as g, n as _, o as v, r as y, s as b, t as x, u as S } from "./chunks/slider-BWT8Fmwz.js";
import { t as C } from "./chunks/slots-BHTtBbPo.js";
import { c as w, i as T, s as E, t as D } from "./chunks/styles-DwSR-9a3.js";
import "./bk-input-number.js";
// dist/components/bk-input-slider-range.js
var O = class extends u {
	static properties = {
		...u.properties,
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
		size: {
			reflect: !0,
			useDefault: !0
		},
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
		marks: { converter: h },
		startLabel: { attribute: "start-label" },
		endLabel: { attribute: "end-label" },
		dragging: { state: !0 }
	};
	defaultStartValue;
	defaultEndValue;
	i18n = new r(this);
	slots = new C(this);
	constructor() {
		super(), this.startValue = NaN, this.endValue = NaN, this.min = 0, this.max = 100, this.step = 1, this.minGap = 0, this.label = "", this.hint = "", this.size = "md", this.showValue = !1, this.editable = !1, this.dragging = "";
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultStartValue === void 0 && this.hasAttribute("start-value") && (this.defaultStartValue = Number(this.getAttribute("start-value"))), this.defaultEndValue === void 0 && this.hasAttribute("end-value") && (this.defaultEndValue = Number(this.getAttribute("end-value")));
	}
	static styles = [
		D,
		E,
		w,
		T,
		b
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
		let r = (e) => l(e, this.lo, this.hi, this.step), i = r(Math.min(n, Math.max(t, e)));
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
		let t = this.gap, n = (e) => typeof e == "string" && e.trim() !== "" ? Number(e) : e, r = Number.isFinite(n(this.startValue)) ? n(this.startValue) : this.lo, i = Number.isFinite(n(this.endValue)) ? n(this.endValue) : this.hi;
		e.has("endValue") && !e.has("startValue") ? (i = this.fit(i, this.lo + t, this.hi), r = this.fit(r, this.lo, i - t)) : (r = this.fit(r, this.lo, this.hi - t), i = this.fit(i, r + t, this.hi)), Object.is(r, this.startValue) || (this.startValue = r), Object.is(i, this.endValue) || (this.endValue = i);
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
		return new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? c(this.step));
	}
	widestText() {
		let e = this.format, [t, n] = m(this.lo, this.hi, this.step, (t) => e.format(t));
		return n === void 0 || t === n ? e.format(t) : e.formatRange(Math.min(t, n), Math.max(t, n));
	}
	get valueText() {
		let e = this.format;
		return this.startValue === this.endValue ? e.format(this.startValue) : e.formatRange(this.startValue, this.endValue);
	}
	thumb(e) {
		return this.renderRoot.querySelector(`#thumb-${e}`);
	}
	setFromUser(e, t) {
		let [n, r] = this.limits(e), i = this.fit(t, n, r), o = e === "start" ? "startValue" : "endValue";
		return i !== this[o] && (this[o] = i, a(this, "input"), !0);
	}
	onKeydown(e, t) {
		if (this.isDisabled || this.dragging) return;
		let [n, r] = this.limits(e), i = e === "start" ? this.startValue : this.endValue, o = y(t.key, i, {
			min: n,
			max: r,
			lo: this.lo,
			hi: this.hi,
			step: this.step,
			rtl: this.matches(":dir(rtl)")
		});
		o !== void 0 && (t.preventDefault(), this.setFromUser(e, o) && a(this, "change"));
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
		let n = S(t, this.lo, this.hi, this.matches(":dir(rtl)")), r = n(e.clientX), i = [this.startValue, this.endValue], o = (e) => {
			this.dragging = e, this.thumb(e)?.focus({ preventScroll: !0 });
		}, s = this.nearest(r);
		o(s ?? "start"), s && this.setFromUser(s, r), x(e, t, (e) => {
			let t = n(e);
			if (!s) {
				if (t === r) return;
				s = t < r ? "start" : "end", o(s);
			}
			this.setFromUser(s, t);
		}, (e) => {
			this.dragging = "";
			let t = this.startValue !== i[0] || this.endValue !== i[1];
			e ? t && ([this.startValue, this.endValue] = i, a(this, "input")) : t && a(this, "change");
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
		return _({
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
			description: [this.fieldHintText(this.hint), this.validationText].filter(Boolean).join(" "),
			onInput: (t) => {
				this.isDisabled || this.setFromUser(e, t);
			},
			onChange: () => {
				this.isDisabled || a(this, "change");
			}
		});
	}
	render() {
		let r = this.hi - this.lo, i = (e) => r > 0 ? (e - this.lo) / r : 0, a = this.isDisabled, c = this.format, l = v(this.marks, this.lo, this.hi, this.step, (e) => c.format(e)), u = {
			start: this.startLabel || this.i18n.t("rangeStart"),
			end: this.endLabel || this.i18n.t("rangeEnd")
		}, m = this.label || this.forwardedName || "", h = s(this.fieldHint(this.hint), this.validationText), _ = (e) => {
			let t = e === "start" ? this.startValue : this.endValue, [n, r] = this.limits(e);
			return f({
				id: `thumb-${e}`,
				part: `thumb thumb-${e}`,
				pos: i(t),
				value: t,
				min: n,
				max: r,
				text: c.format(t),
				disabled: a,
				dragging: this.dragging === e,
				labelledby: this.label ? `label name-${e}` : void 0,
				label: `${m} ${u[e]}`.trim(),
				describedby: h,
				bubble: !this.showValue && !this.editable,
				onKeydown: (t) => this.onKeydown(e, t)
			});
		};
		return o({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.validationText,
			labelFor: "thumb-start",
			control: e`<div class="row ${l.length ? "marked" : ""}" part="control" style=${n({
				"--_bk-slider-from": String(i(this.startValue)),
				"--_bk-slider-to": String(i(this.endValue))
			})}>
        ${this.editable ? this.field("start", `${m} ${u.start}`.trim()) : t}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown}>
          <div class="rail"><div class="fill" part="fill"></div>${g(l, this.lo, this.hi)}</div>
          ${_("start")}${_("end")}
          ${d(l, this.lo, this.hi, [this.startValue, this.endValue])}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${this.editable ? this.field("end", `${m} ${u.end}`.trim()) : t}
        ${this.showValue && !this.editable ? p(this.valueText, this.widestText(), this.isDisabled) : t}
        <span id="name-start" hidden>${u.start}</span><span id="name-end" hidden>${u.end}</span>
      </div>`
		});
	}
};
i("bk-input-slider-range", O);
export { O as BkInputSliderRange };
