import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/directive-helpers-BWELZlCh.js";
import "./chunks/live-CgLyfc6z.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-DJmsIw8J.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/text-field-DMWRd9wb.js";
import "./chunks/add-CUFUzxGc.js";
import "./chunks/remove-3A4Fpn3J.js";
import { a as e, n as t } from "./chunks/lit-D8x-qXgH.js";
import { t as n } from "./chunks/style-map-BMvn17E7.js";
import { c as r, l as i, t as a } from "./chunks/i18n-C25ICsGB.js";
import { t as o } from "./chunks/define-CWjK4kmD.js";
import { t as s } from "./chunks/events-CslF_ewR.js";
import { n as c, t as l } from "./chunks/field-DkBkSgJI.js";
import { a as u, r as d, t as f } from "./chunks/form-control-CKJwcKA3.js";
import { a as p, c as m, d as h, f as g, i as _, l as v, n as y, o as b, r as x, s as S, t as C, u as w } from "./chunks/slider-jp3d-Ld-.js";
import { t as T } from "./chunks/slots-DN_l7IzC.js";
import { a as E, c as D, l as O, t as k } from "./chunks/styles-R5Ao6OjN.js";
import "./bk-input-number.js";
// dist/i18n/parts/load/components/bk-input-slider-range.js
i("en", "components/bk-input-slider-range", {
	rangeEnd: "Maximum",
	rangeStart: "Minimum"
}), r("components/bk-input-slider-range", { de: () => import("./chunks/bk-input-slider-range-BEd37lGu.js") });
// dist/components/bk-input-slider-range.js
var A = class extends f {
	static properties = {
		...f.properties,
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
		marks: { converter: _ },
		startLabel: { attribute: "start-label" },
		endLabel: { attribute: "end-label" },
		dragging: { state: !0 }
	};
	defaultStartValue;
	defaultEndValue;
	i18n = new a(this);
	slots = new T(this);
	constructor() {
		super(), this.startValue = NaN, this.endValue = NaN, this.min = 0, this.max = 100, this.step = 1, this.minGap = 0, this.label = "", this.hint = "", this.size = "md", this.showValue = !1, this.editable = !1, this.dragging = "";
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultStartValue === void 0 && this.hasAttribute("start-value") && (this.defaultStartValue = Number(this.getAttribute("start-value"))), this.defaultEndValue === void 0 && this.hasAttribute("end-value") && (this.defaultEndValue = Number(this.getAttribute("end-value")));
	}
	static styles = [
		k,
		D,
		O,
		E,
		S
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
		let r = (e) => d(e, this.lo, this.hi, this.step), i = r(Math.min(n, Math.max(t, e)));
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
		return new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? u(this.step));
	}
	widestText() {
		let e = this.format, [t, n] = g(this.lo, this.hi, this.step, (t) => e.format(t));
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
		let [n, r] = this.limits(e), i = this.fit(t, n, r), a = e === "start" ? "startValue" : "endValue";
		return i !== this[a] && (this[a] = i, s(this, "input"), !0);
	}
	onKeydown(e, t) {
		if (this.isDisabled || this.dragging) return;
		let [n, r] = this.limits(e), i = e === "start" ? this.startValue : this.endValue, a = x(t.key, i, {
			min: n,
			max: r,
			lo: this.lo,
			hi: this.hi,
			step: this.step,
			rtl: this.matches(":dir(rtl)")
		});
		a !== void 0 && (t.preventDefault(), this.setFromUser(e, a) && s(this, "change"));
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
		let n = w(t, this.lo, this.hi, this.matches(":dir(rtl)")), r = n(e.clientX), i = [this.startValue, this.endValue], a = (e) => {
			this.dragging = e, this.thumb(e)?.focus({ preventScroll: !0 });
		}, o = this.nearest(r);
		a(o ?? "start"), o && this.setFromUser(o, r), C(e, t, (e) => {
			let t = n(e);
			if (!o) {
				if (t === r) return;
				o = t < r ? "start" : "end", a(o);
			}
			this.setFromUser(o, t);
		}, (e) => {
			this.dragging = "";
			let t = this.startValue !== i[0] || this.endValue !== i[1];
			e ? t && ([this.startValue, this.endValue] = i, s(this, "input")) : t && s(this, "change");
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
		return y({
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
				this.isDisabled || s(this, "change");
			}
		});
	}
	render() {
		let r = this.hi - this.lo, i = (e) => r > 0 ? (e - this.lo) / r : 0, a = this.isDisabled, o = this.format, s = b(this.marks, this.lo, this.hi, this.step, (e) => o.format(e)), u = {
			start: this.startLabel || this.i18n.t("rangeStart"),
			end: this.endLabel || this.i18n.t("rangeEnd")
		}, d = this.label || this.forwardedName || "", f = l(this.fieldHint(this.hint), this.validationText), g = (e) => {
			let t = e === "start" ? this.startValue : this.endValue, [n, r] = this.limits(e);
			return m({
				id: `thumb-${e}`,
				part: `thumb thumb-${e}`,
				pos: i(t),
				value: t,
				min: n,
				max: r,
				text: o.format(t),
				disabled: a,
				dragging: this.dragging === e,
				labelledby: this.label ? `label name-${e}` : void 0,
				label: `${d} ${u[e]}`.trim(),
				describedby: f,
				bubble: !this.showValue && !this.editable,
				onKeydown: (t) => this.onKeydown(e, t)
			});
		};
		return c({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.validationText,
			labelFor: "thumb-start",
			control: e`<div class="row ${s.length ? "marked" : ""}" part="control" style=${n({
				"--_bk-slider-from": String(i(this.startValue)),
				"--_bk-slider-to": String(i(this.endValue))
			})}>
        ${this.editable ? this.field("start", `${d} ${u.start}`.trim()) : t}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown}>
          <div class="rail"><div class="fill" part="fill"></div>${v(s, this.lo, this.hi)}</div>
          ${g("start")}${g("end")}
          ${p(s, this.lo, this.hi, [this.startValue, this.endValue])}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${this.editable ? this.field("end", `${d} ${u.end}`.trim()) : t}
        ${this.showValue && !this.editable ? h(this.valueText, this.widestText(), this.isDisabled) : t}
        <span id="name-start" hidden>${u.start}</span><span id="name-end" hidden>${u.end}</span>
      </div>`
		});
	}
};
o("bk-input-slider-range", A);
export { A as BkInputSliderRange };
