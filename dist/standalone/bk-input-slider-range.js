import { a as e, n as t } from "./chunks/lit-CWIsG8Ds.js";
import { t as n } from "./chunks/i18n-CHlNIJFG.js";
import { t as r } from "./chunks/define-nYcWf8OA.js";
import { t as i } from "./chunks/events-DQ4e9cPN.js";
import { n as a, t as o } from "./chunks/field-dAlgJprB.js";
import { t as s } from "./chunks/form-control-Dd_oJi2q.js";
import { n as c, r as l } from "./chunks/bk-input-number-Dm1wKgnT.js";
import { a as u, c as d, d as f, f as p, i as m, l as h, n as g, o as _, r as v, s as y, t as b, u as x } from "./chunks/slider-DhzB4MyM.js";
import { t as S } from "./chunks/slots-CS9tU4ID.js";
import { c as C, i as w, s as T, t as E } from "./chunks/styles-QDmRJ8kG.js";
// dist/components/bk-input-slider-range.js
var D = class extends s {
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
		marks: { converter: m },
		startLabel: { attribute: "start-label" },
		endLabel: { attribute: "end-label" },
		dragging: { state: !0 }
	};
	defaultStartValue;
	defaultEndValue;
	i18n = new n(this);
	slots = new S(this);
	constructor() {
		super(), this.startValue = NaN, this.endValue = NaN, this.min = 0, this.max = 100, this.step = 1, this.minGap = 0, this.label = "", this.hint = "", this.size = "md", this.showValue = !1, this.editable = !1, this.dragging = "";
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultStartValue === void 0 && this.hasAttribute("start-value") && (this.defaultStartValue = Number(this.getAttribute("start-value"))), this.defaultEndValue === void 0 && this.hasAttribute("end-value") && (this.defaultEndValue = Number(this.getAttribute("end-value")));
	}
	static styles = [
		E,
		T,
		C,
		w,
		y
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
		return new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? l(this.step));
	}
	widestText() {
		let e = this.format, [t, n] = p(this.lo, this.hi, this.step, (t) => e.format(t));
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
		let [n, r] = this.limits(e), a = this.fit(t, n, r), o = e === "start" ? "startValue" : "endValue";
		return a !== this[o] && (this[o] = a, i(this, "input"), !0);
	}
	onKeydown(e, t) {
		if (this.isDisabled || this.dragging) return;
		let [n, r] = this.limits(e), a = e === "start" ? this.startValue : this.endValue, o = v(t.key, a, {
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
		let n = x(t, this.lo, this.hi, this.matches(":dir(rtl)")), r = n(e.clientX), a = [this.startValue, this.endValue], o = (e) => {
			this.dragging = e, this.thumb(e)?.focus({ preventScroll: !0 });
		}, s = this.nearest(r);
		o(s ?? "start"), s && this.setFromUser(s, r), b(e, t, (e) => {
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
		return g({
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
		let n = this.hi - this.lo, r = (e) => n > 0 ? (e - this.lo) / n : 0, i = this.isDisabled, s = this.format, c = _(this.marks, this.lo, this.hi, this.step, (e) => s.format(e)), l = {
			start: this.startLabel || this.i18n.t("rangeStart"),
			end: this.endLabel || this.i18n.t("rangeEnd")
		}, p = this.label || this.forwardedName || "", m = o(this.hint, this.validationText), g = (e) => {
			let t = e === "start" ? this.startValue : this.endValue, [n, a] = this.limits(e);
			return d({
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
				label: `${p} ${l[e]}`.trim(),
				describedby: m,
				bubble: !this.showValue && !this.editable,
				onKeydown: (t) => this.onKeydown(e, t)
			});
		};
		return a({
			label: this.label,
			hint: this.hint,
			error: this.validationText,
			labelFor: "thumb-start",
			control: e`<div class="row ${c.length ? "marked" : ""}" part="control" style="--_bk-slider-from: ${r(this.startValue)}; --_bk-slider-to: ${r(this.endValue)}">
        ${this.editable ? this.field("start", `${p} ${l.start}`.trim()) : t}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown}>
          <div class="rail"><div class="fill" part="fill"></div>${h(c, this.lo, this.hi)}</div>
          ${g("start")}${g("end")}
          ${u(c, this.lo, this.hi, [this.startValue, this.endValue])}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${this.editable ? this.field("end", `${p} ${l.end}`.trim()) : t}
        ${this.showValue && !this.editable ? f(this.valueText, this.widestText(), this.isDisabled) : t}
        <span id="name-start" hidden>${l.start}</span><span id="name-end" hidden>${l.end}</span>
      </div>`
		});
	}
};
r("bk-input-slider-range", D);
export { D as BkInputSliderRange };
