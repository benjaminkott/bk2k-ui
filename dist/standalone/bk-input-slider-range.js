import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import { E as e, G as t, S as n, T as r, _ as i, at as A, c, nt as _, q as T, t as w } from "./chunks/base-BHYrK8c5.js";
import { a, t as b } from "./chunks/common-DByvcmBg.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { a as E, l, n as h, r as x, s } from "./chunks/parts-wdcVs4U-.js";
import { a as v, c as y, d, f, i as S, l as C, m, o, p, r as D, s as O, t as k, u } from "./chunks/slider-CmPx-Wue.js";
import "./bk-input-number.js";
// dist/i18n/parts/en/components/bk-input-slider-range.js
c("en", "components/bk-input-slider-range", {
	rangeEnd: "Maximum",
	rangeStart: "Minimum"
});
// dist/components/bk-input-slider-range.js
var j = class extends E {
	static properties = {
		...E.properties,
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
		formatOptions: {
			attribute: !1,
			hasChanged: a
		},
		marks: { converter: v },
		startLabel: { attribute: "start-label" },
		endLabel: { attribute: "end-label" },
		dragging: { state: !0 }
	};
	defaultStartValue;
	defaultEndValue;
	i18n = new w(this);
	slots = new t(this);
	constructor() {
		super(), new k(this), this.startValue = NaN, this.endValue = NaN, this.min = 0, this.max = 100, this.step = 1, this.minGap = 0, this.label = "", this.hint = "", this.size = "md", this.showValue = !1, this.editable = !1, this.dragging = "";
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultStartValue === void 0 && this.hasAttribute("start-value") && (this.defaultStartValue = Number(this.getAttribute("start-value"))), this.defaultEndValue === void 0 && this.hasAttribute("end-value") && (this.defaultEndValue = Number(this.getAttribute("end-value")));
	}
	static styles = [
		i,
		r,
		e,
		n,
		C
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
		let r = (e) => s(e, this.lo, this.hi, this.step), i = r(Math.min(n, Math.max(t, e)));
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
		let [n, r] = this.limits(e), i = this.fit(t, n, r), A = e === "start" ? "startValue" : "endValue";
		return i !== this[A] && (this[A] = i, g(this, "input"), !0);
	}
	onKeydown(e, t) {
		if (this.isDisabled || this.dragging) return;
		let [n, r] = this.limits(e), i = e === "start" ? this.startValue : this.endValue, A = S(t.key, i, {
			min: n,
			max: r,
			lo: this.lo,
			hi: this.hi,
			step: this.step,
			rtl: this.matches(":dir(rtl)")
		});
		A !== void 0 && (t.preventDefault(), this.setFromUser(e, A) && g(this, "change"));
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
		let n = f(t, this.lo, this.hi, this.matches(":dir(rtl)")), r = n(e.clientX), i = [this.startValue, this.endValue], A = (e) => {
			this.dragging = e, this.thumb(e)?.focus({ preventScroll: !0 });
		}, c = this.nearest(r);
		O(e, t, !1, {
			start: () => {
				A(c ?? "start"), c && this.setFromUser(c, r);
			},
			move: (e) => {
				let t = n(e);
				if (!c) {
					if (t === r) return;
					c = t < r ? "start" : "end", A(c);
				}
				this.setFromUser(c, t);
			},
			end: (e) => {
				this.dragging = "";
				let t = this.startValue !== i[0] || this.endValue !== i[1];
				e ? t && ([this.startValue, this.endValue] = i, g(this, "input")) : t && g(this, "change");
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
		return D({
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
				this.isDisabled || g(this, "change");
			}
		});
	}
	render() {
		let e = this.hi - this.lo, t = (t) => e > 0 ? (t - this.lo) / e : 0, n = this.isDisabled, r = this.format, i = y(this.marks, this.lo, this.hi, this.step, (e) => r.format(e)), c = {
			start: this.startLabel || this.i18n.t("rangeStart"),
			end: this.endLabel || this.i18n.t("rangeEnd")
		}, T = this.label || this.forwardedName || "", w = h(this.fieldHint(this.hint), this.validationText), a = (e) => {
			let i = e === "start" ? this.startValue : this.endValue, [A, _] = this.limits(e);
			return u({
				id: `thumb-${e}`,
				part: `thumb thumb-${e}`,
				pos: t(i),
				value: i,
				min: A,
				max: _,
				text: r.format(i),
				disabled: n,
				dragging: this.dragging === e,
				labelledby: this.label ? `label name-${e}` : void 0,
				label: `${T} ${c[e]}`.trim(),
				describedby: w,
				bubble: !this.showValue && !this.editable,
				onKeydown: (t) => this.onKeydown(e, t)
			});
		};
		return x({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.validationText,
			labelFor: "thumb-start",
			control: A`<div class="row ${i.length ? "marked" : ""}" part="control" style=${b({
				"--_bk-slider-from": String(t(this.startValue)),
				"--_bk-slider-to": String(t(this.endValue))
			})}>
        ${this.editable ? this.field("start", `${T} ${c.start}`.trim()) : _}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown}>
          <div class="rail"><div class="fill" part="fill"></div>${d(i, this.lo, this.hi)}</div>
          ${a("start")}${a("end")}
          ${o(i, this.lo, this.hi, [this.startValue, this.endValue])}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${this.editable ? this.field("end", `${T} ${c.end}`.trim()) : _}
        ${this.showValue && !this.editable ? p(this.valueText, this.widestText(), this.isDisabled) : _}
        <span id="name-start" hidden>${c.start}</span><span id="name-end" hidden>${c.end}</span>
      </div>`
		});
	}
};
T("bk-input-slider-range", j);
export { j as BkInputSliderRange };
