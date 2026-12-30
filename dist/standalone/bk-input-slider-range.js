import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DfJsbqp7.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-BPU5gf4L.js";
import "./chunks/add-Bki_Hz9C.js";
import "./chunks/remove-DYF_4AwL.js";
import { a as e, n as t } from "./chunks/lit-CE6ENMV5.js";
import { t as n } from "./chunks/style-map-BYZZXTL2.js";
import { c as r, l as i, t as w } from "./chunks/i18n-CkStqZHT.js";
import { t as b } from "./chunks/define-Bsyxro1s.js";
import { t as C } from "./chunks/events-CslF_ewR.js";
import { n as m, t as v } from "./chunks/field-DvN_kc6t.js";
import { a, r as h, t as g } from "./chunks/form-control-Cv5oJjUT.js";
import { a as x, c, d, f, i as _, l, n as y, o, p, r as S, s, u } from "./chunks/slider-gjDdT8px.js";
import { t as T } from "./chunks/slots-Czs52KPS.js";
import { a as E, c as D, l as O, t as k } from "./chunks/styles-BzahBZEO.js";
import "./bk-input-number.js";
// dist/i18n/parts/load/components/bk-input-slider-range.js
i("en", "components/bk-input-slider-range", {
	rangeEnd: "Maximum",
	rangeStart: "Minimum"
}), r("components/bk-input-slider-range", { de: () => import("./chunks/bk-input-slider-range-IlPEhYgk.js") });
// dist/components/bk-input-slider-range.js
var A = class extends g {
	static properties = {
		...g.properties,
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
	i18n = new w(this);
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
		c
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
		let r = (e) => h(e, this.lo, this.hi, this.step), i = r(Math.min(n, Math.max(t, e)));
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
		return new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? a(this.step));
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
		let [n, r] = this.limits(e), i = this.fit(t, n, r), w = e === "start" ? "startValue" : "endValue";
		return i !== this[w] && (this[w] = i, C(this, "input"), !0);
	}
	onKeydown(e, t) {
		if (this.isDisabled || this.dragging) return;
		let [n, r] = this.limits(e), i = e === "start" ? this.startValue : this.endValue, w = S(t.key, i, {
			min: n,
			max: r,
			lo: this.lo,
			hi: this.hi,
			step: this.step,
			rtl: this.matches(":dir(rtl)")
		});
		w !== void 0 && (t.preventDefault(), this.setFromUser(e, w) && C(this, "change"));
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
		let n = d(t, this.lo, this.hi, this.matches(":dir(rtl)")), r = n(e.clientX), i = [this.startValue, this.endValue], w = (e) => {
			this.dragging = e, this.thumb(e)?.focus({ preventScroll: !0 });
		}, b = this.nearest(r);
		o(e, t, !1, {
			start: () => {
				w(b ?? "start"), b && this.setFromUser(b, r);
			},
			move: (e) => {
				let t = n(e);
				if (!b) {
					if (t === r) return;
					b = t < r ? "start" : "end", w(b);
				}
				this.setFromUser(b, t);
			},
			end: (e) => {
				this.dragging = "";
				let t = this.startValue !== i[0] || this.endValue !== i[1];
				e ? t && ([this.startValue, this.endValue] = i, C(this, "input")) : t && C(this, "change");
			}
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
				this.isDisabled || C(this, "change");
			}
		});
	}
	render() {
		let r = this.hi - this.lo, i = (e) => r > 0 ? (e - this.lo) / r : 0, w = this.isDisabled, b = this.format, C = s(this.marks, this.lo, this.hi, this.step, (e) => b.format(e)), a = {
			start: this.startLabel || this.i18n.t("rangeStart"),
			end: this.endLabel || this.i18n.t("rangeEnd")
		}, h = this.label || this.forwardedName || "", g = v(this.fieldHint(this.hint), this.validationText), c = (e) => {
			let t = e === "start" ? this.startValue : this.endValue, [n, r] = this.limits(e);
			return l({
				id: `thumb-${e}`,
				part: `thumb thumb-${e}`,
				pos: i(t),
				value: t,
				min: n,
				max: r,
				text: b.format(t),
				disabled: w,
				dragging: this.dragging === e,
				labelledby: this.label ? `label name-${e}` : void 0,
				label: `${h} ${a[e]}`.trim(),
				describedby: g,
				bubble: !this.showValue && !this.editable,
				onKeydown: (t) => this.onKeydown(e, t)
			});
		};
		return m({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.validationText,
			labelFor: "thumb-start",
			control: e`<div class="row ${C.length ? "marked" : ""}" part="control" style=${n({
				"--_bk-slider-from": String(i(this.startValue)),
				"--_bk-slider-to": String(i(this.endValue))
			})}>
        ${this.editable ? this.field("start", `${h} ${a.start}`.trim()) : t}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown}>
          <div class="rail"><div class="fill" part="fill"></div>${u(C, this.lo, this.hi)}</div>
          ${c("start")}${c("end")}
          ${x(C, this.lo, this.hi, [this.startValue, this.endValue])}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${this.editable ? this.field("end", `${h} ${a.end}`.trim()) : t}
        ${this.showValue && !this.editable ? f(this.valueText, this.widestText(), this.isDisabled) : t}
        <span id="name-start" hidden>${a.start}</span><span id="name-end" hidden>${a.end}</span>
      </div>`
		});
	}
};
b("bk-input-slider-range", A);
export { A as BkInputSliderRange };
