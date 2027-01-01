import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, T as t, W as D, _, c, ct as j, it as E, t as v, tt as C, w, x } from "./chunks/base-BmP-RTiA.js";
import { a, t as S } from "./chunks/common-CB91Ehn2.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { a as T, l, n, r, s } from "./chunks/parts-Ck7O1K0a.js";
import { a as y, c as b, d, f, i, l as h, m, o, p, r as O, s as k, t as A, u } from "./chunks/slider-g4LrxRsw.js";
import "./bk-input-number.js";
import "./chunks/icons-shared-CPoecUeC.js";
// dist/i18n/parts/en/components/bk-input-slider.js
c("en", "components/bk-input-slider", { sliderReset: "Reset to {value}" });
// dist/components/bk-input-slider.js
var M = class extends T {
	static properties = {
		...T.properties,
		value: { type: Number },
		min: { type: Number },
		max: { type: Number },
		step: { type: Number },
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
		inputPosition: {
			attribute: "input-position",
			reflect: !0,
			useDefault: !0
		},
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		formatOptions: {
			attribute: !1,
			hasChanged: a
		},
		valueFormatter: { attribute: !1 },
		marks: { converter: y },
		origin: { type: Number },
		reference: { type: Number },
		dragging: { state: !0 }
	};
	defaultValue;
	i18n = new v(this);
	slots = new D(this);
	constructor() {
		super(), new A(this), this.value = NaN, this.min = 0, this.max = 100, this.step = 1, this.label = "", this.hint = "", this.size = "md", this.showValue = !1, this.editable = !1, this.inputPosition = "end", this.orientation = "horizontal", this.dragging = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue === void 0 && this.hasAttribute("value") && (this.defaultValue = Number(this.getAttribute("value")));
	}
	static styles = [
		_,
		w,
		t,
		x,
		h,
		j`
    .reference {
      position: absolute; top: 50%; inset-inline-start: calc(var(--_bk-slider-thumb) / 2 + var(--_bk-input-slider-ref) * (100% - var(--_bk-slider-thumb)));
      inline-size: var(--bk-indicator-width); block-size: calc(var(--_bk-slider-track-h) + 2 * var(--bk-space-1)); translate: -50% -50%; border-radius: var(--bk-radius-full);
      background: var(--bk-input-slider-reference-color, var(--bk-text-muted)); pointer-events: none;
    }
    :host(:dir(rtl)) .reference { translate: 50% -50%; }
    :host([orientation="vertical"]) .reference {
      top: auto; inset-inline-start: auto; left: 50%; bottom: calc(var(--_bk-slider-thumb) / 2 + var(--_bk-input-slider-ref) * (100% - var(--_bk-slider-thumb)));
      inline-size: calc(var(--_bk-slider-track-h) + 2 * var(--bk-space-1)); block-size: var(--bk-indicator-width); translate: -50% 50%;
    }
    .reset {
      flex: none; display: grid; place-items: center; inline-size: max(var(--bk-control-sm), var(--bk-target-min)); block-size: max(var(--bk-control-sm), var(--bk-target-min)); margin: 0; padding: 0; border: 0; border-radius: var(--bk-radius-sm);
      background: none; color: var(--bk-input-slider-reset-color, var(--bk-text-muted)); cursor: pointer; --bk-icon-size: var(--bk-icon-sm);
    }
    /* At the end of the label: it reaches over the line above and below, so a field with it lines up with one without. */
    .label-row .reset { margin-inline-start: auto; margin-block: min(0px, calc((var(--bk-line-height-body) - max(var(--bk-control-sm), var(--bk-target-min))) / 2)); }
    :host([label-position="start"]) .label-row .reset { margin-block: round(down, calc((var(--_bk-control-box-h) - max(var(--bk-control-sm), var(--bk-target-min))) / 2), 1px); }
    .reset.off { visibility: hidden; }
    @media (hover: hover) { .reset:hover { background: var(--bk-hover); color: var(--bk-text); } }
    .reset:active { background: var(--bk-pressed); color: var(--bk-text); }
    .reset:focus { outline: none; }
    .reset:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) { .reference { background: CanvasText; } }
  `
	];
	get lo() {
		return Math.min(this.min, this.max);
	}
	get hi() {
		return Math.max(this.min, this.max);
	}
	sanitize(e) {
		return typeof e == "string" && e.trim() !== "" && (e = Number(e)), Number.isFinite(e) || (e = this.lo + (this.hi - this.lo) / 2), s(e, this.min, this.max, this.step);
	}
	willUpdate(e) {
		if (super.willUpdate(e), e.has("value") || e.has("min") || e.has("max") || e.has("step")) {
			let e = this.sanitize(this.value);
			Object.is(e, this.value) || (this.value = e);
		}
		this.differs ? this.internals.states.add("differs") : this.internals.states.delete("differs");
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
		return String(this.value);
	}
	resetValue() {
		this.value = this.defaultValue ?? NaN;
	}
	restoreValue(e) {
		this.value = Number(e);
	}
	get valueAsNumber() {
		return this.value;
	}
	set valueAsNumber(e) {
		this.value = e;
	}
	stepUp(e = 1) {
		this.value = this.sanitize(this.value + e * (this.step || 1));
	}
	stepDown(e = 1) {
		this.value = this.sanitize(this.value - e * (this.step || 1));
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.control?.blur();
	}
	get valueText() {
		return this.formatter()(this.value);
	}
	formatter() {
		if (this.valueFormatter) return this.valueFormatter;
		let e = new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? l(this.step));
		return (t) => e.format(t);
	}
	widestText() {
		let e = this.formatter();
		return e(m(this.lo, this.hi, this.step, e)[0]);
	}
	setFromUser(e) {
		let t = this.sanitize(e);
		return t !== this.value && (this.value = t, g(this, "input"), !0);
	}
	onKeydown(e) {
		if (this.isDisabled || this.dragging) return;
		let t = i(e.key, this.value, {
			min: this.lo,
			max: this.hi,
			lo: this.lo,
			hi: this.hi,
			step: this.step,
			rtl: this.orientation !== "vertical" && this.matches(":dir(rtl)")
		});
		t !== void 0 && (e.preventDefault(), this.setFromUser(t) && g(this, "change"));
	}
	get home() {
		return this.reference === void 0 || !Number.isFinite(this.reference) ? void 0 : this.sanitize(this.reference);
	}
	get differs() {
		return this.home !== void 0 && this.home !== this.value;
	}
	goHome() {
		this.isDisabled || this.home === void 0 || (this.setFromUser(this.home) && g(this, "change"), this.control?.focus({
			preventScroll: !0,
			focusVisible: !1
		}));
	}
	onPointerdown(e) {
		if (e.button !== 0 || this.isDisabled || this.dragging) return;
		let t = e.currentTarget;
		e.preventDefault();
		let D = this.orientation === "vertical", _ = f(t, this.lo, this.hi, this.matches(":dir(rtl)"), D), c = this.value, j = (e, t) => this.setFromUser(_(e, t));
		k(e, t, D, {
			start: (e, t) => {
				this.control?.focus({ preventScroll: !0 }), this.dragging = !0, j(e, t);
			},
			move: j,
			end: (e) => {
				this.dragging = !1, e ? this.value !== c && (this.value = c, g(this, "input")) : this.value !== c && g(this, "change");
			}
		});
	}
	onDblclick(e) {
		let t = this.control?.getBoundingClientRect();
		t && e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom && this.goHome();
	}
	onFieldInput(e) {
		this.isDisabled || this.setFromUser(e);
	}
	onFieldChange() {
		this.isDisabled || g(this, "change");
	}
	updated(e) {
		super.updated(e), (e.has("label") || e.has("externalLabel") || e.has("hint") || e.has("validationText")) && this.renderRoot.querySelector(".input")?.requestUpdate();
	}
	fillStyle(e, t) {
		if (this.origin === void 0 || !(t > 0)) return {
			"--_bk-slider-from": "0",
			"--_bk-slider-from-at": "0px",
			"--_bk-slider-to": String(e)
		};
		let D = Math.min(1, Math.max(0, (this.origin - this.lo) / t));
		return {
			"--_bk-slider-from": String(Math.min(D, e)),
			"--_bk-slider-to": String(Math.max(D, e))
		};
	}
	render() {
		let e = this.hi - this.lo, t = e > 0 ? (this.value - this.lo) / e : 0, D = this.valueText, _ = this.isDisabled, c = this.home, j = this.editable ? O({
			part: "input",
			value: this.value,
			min: this.lo,
			max: this.hi,
			step: this.step,
			size: this.size,
			disabled: _,
			label: this.label || this.forwardedName,
			formatOptions: this.formatOptions,
			form: this.form,
			description: [this.fieldHintText(this.hint), this.validationText].filter(Boolean).join(" "),
			onInput: (e) => this.onFieldInput(e),
			onChange: () => this.onFieldChange()
		}) : C, v = this.inputPosition === "start", w = c === void 0 ? C : E`<button class="reset ${this.differs && !_ ? "" : "off"}" part="reset" type="button"
      aria-label=${this.i18n.t("sliderReset", { value: this.formatter()(c) })} @click=${this.goHome}><bk-icon name="restart-alt"></bk-icon></button>`, x = b(this.marks, this.lo, this.hi, this.step, this.formatter());
		return r({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.validationText,
			labelFor: "thumb",
			labelAction: w,
			control: E`<div class="row ${x.length ? "marked" : ""}" part="control" style=${S(this.fillStyle(t, e))}>
        ${v ? j : C}
        <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
        <div class="track" part="track" @pointerdown=${this.onPointerdown} @dblclick=${this.onDblclick}>
          <div class="rail"><div class="fill" part="fill"></div>${d(x, this.lo, this.hi)}</div>
          ${c === void 0 || !(e > 0) ? C : E`<span class="reference" part="reference" style=${S({ "--_bk-input-slider-ref": String((c - this.lo) / e) })}></span>`}
          ${u({
				id: "thumb",
				part: "thumb",
				pos: t,
				value: this.value,
				min: this.lo,
				max: this.hi,
				text: D,
				disabled: _,
				dragging: this.dragging,
				labelledby: this.label ? "label" : void 0,
				label: this.forwardedName,
				describedby: n(this.fieldHint(this.hint), this.validationText),
				vertical: this.orientation === "vertical",
				bubble: !this.showValue && !this.editable,
				onKeydown: (e) => this.onKeydown(e)
			})}
          ${o(x, this.lo, this.hi, [this.lo, this.value])}
        </div>
        <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
        ${v ? C : j}
        ${this.showValue && !this.editable ? p(D, this.widestText(), _) : C}
        ${this.label ? C : w}
      </div>`
		});
	}
};
e("bk-input-slider", M);
export { M as BkInputSlider };
