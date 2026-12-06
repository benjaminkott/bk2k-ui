import { a as e, n as t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { o as r, r as i, t as a } from "./chunks/i18n-DFfGgd3d.js";
import { t as o } from "./chunks/define-BITyXiYW.js";
import { t as s } from "./chunks/events-DQ4e9cPN.js";
import { n as c, t as l } from "./chunks/field-DkBkSgJI.js";
import { t as u } from "./chunks/form-control-DGtqTpGC.js";
import { c as d, s as f, t as p } from "./chunks/styles-CaeyhYDA.js";
import { i as m, n as h, r as g, t as _ } from "./chunks/stars-BdKj_GI7.js";
import "./chunks/bk-icon-roNHOibW.js";
import "./chunks/star-BV5ZdPSf.js";
// dist/components/bk-input-rating.js
var v = class extends u {
	static properties = {
		...u.properties,
		value: { type: Number },
		max: { type: Number },
		step: { type: Number },
		label: {},
		hint: {},
		icon: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		preview: { state: !0 }
	};
	defaultValue;
	i18n = new a(this);
	constructor() {
		super(), this.value = 0, this.max = 5, this.step = 1, this.label = "", this.hint = "", this.icon = "star", this.size = "md", this.readonly = !1, this.preview = 0, _();
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue === void 0 && this.hasAttribute("value") && (this.defaultValue = Number(this.getAttribute("value")));
	}
	static styles = [
		p,
		f,
		d,
		m,
		n`
    :host {
      display: block; --_bk-input-rating-size: var(--bk-input-rating-size, calc(1.25 * var(--bk-icon-md)));
      --_bk-stars-empty: var(--bk-input-rating-empty, var(--bk-line-mid));
      --_bk-stars-filled: var(--bk-input-rating-fill, var(--bk-warning-solid));
    }
    :host([size="sm"]) { --_bk-input-rating-size: var(--bk-input-rating-size, var(--bk-icon-md)); }
    :host([size="lg"]) { --_bk-input-rating-size: var(--bk-input-rating-size, calc(1.5 * var(--bk-icon-lg))); }
    .stars { display: inline-flex; gap: var(--bk-input-rating-gap, var(--bk-space-1)); align-self: start; justify-self: start; }
    .star {
      position: relative; display: grid; place-items: center; flex: none;
      inline-size: max(var(--_bk-input-rating-size), var(--bk-target-min)); block-size: max(var(--_bk-input-rating-size), var(--bk-target-min));
      border-radius: var(--bk-radius-sm); --bk-icon-size: var(--_bk-input-rating-size);
    }
    :host([readonly]) { --_bk-stars-filled: var(--bk-input-rating-readonly-fill, var(--bk-input-rating-fill, var(--bk-warning-solid))); }
    .stars.previewing .filled { color: var(--bk-input-rating-hover, var(--bk-input-rating-fill, var(--bk-warning-solid))); }
    .zone { position: absolute; inset-block: 0; inline-size: 100%; inset-inline-start: 0; cursor: pointer; outline: none; }
    .zone.half { inline-size: 50%; }
    .zone.half.second { inset-inline-start: 50%; }
    .star:has(.zone:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host([disabled]) .stars, :host(:state(disabled)) .stars { opacity: var(--bk-disabled-opacity); }
    :host([disabled]) .zone, :host(:state(disabled)) .zone { cursor: not-allowed; }
    :host([invalid]) .empty { color: var(--bk-danger-solid); }
    @media (hover: hover) { .stars.previewing .star:has(.zone:hover) .layer { scale: 1.12; } }
    .star:has(.zone:active) .layer { scale: 0.92; }
    @media (prefers-reduced-motion: no-preference) {
      .filled { transition: color var(--bk-duration-fast); }
      .layer { transition: scale var(--bk-duration-fast) var(--bk-ease); }
    }
  `
	];
	get cap() {
		return Math.max(1, Math.floor(this.max) || 5);
	}
	get unit() {
		return this.step > 0 && this.step < 1 ? .5 : 1;
	}
	sanitize(e) {
		if (!Number.isFinite(e) || e <= 0) return 0;
		let t = Math.round(e / this.unit) * this.unit;
		return Math.min(this.cap, t);
	}
	willUpdate(e) {
		if (super.willUpdate(e), e.has("value") || e.has("max") || e.has("step")) {
			let e = this.sanitize(this.value);
			Object.is(e, this.value) || (this.value = e);
		}
	}
	get control() {
		return this.renderRoot?.querySelector(".zone[tabindex=\"0\"], .stars") ?? null;
	}
	formValue() {
		return this.value > 0 ? String(this.value) : null;
	}
	resetValue() {
		this.value = this.defaultValue ?? 0;
	}
	restoreValue(e) {
		this.value = Number(e);
	}
	computeValidity() {
		return this.required && this.value <= 0 ? {
			flags: { valueMissing: !0 },
			message: r(i(this), "selectOption")
		} : {
			flags: {},
			message: ""
		};
	}
	get valueAsNumber() {
		return this.value;
	}
	set valueAsNumber(e) {
		this.value = e;
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.renderRoot?.activeElement?.blur();
	}
	text(e) {
		let t = new Intl.NumberFormat(this.i18n.locale).format(e);
		return this.i18n.t("ratingOf", {
			value: t,
			max: new Intl.NumberFormat(this.i18n.locale).format(this.cap)
		});
	}
	choose(e) {
		if (this.isDisabled || this.readonly) return;
		let t = this.sanitize(e);
		t !== this.value && (this.value = t, s(this, "input"), s(this, "change"));
	}
	onZoneClick(e) {
		this.choose(e === this.value && !this.required ? 0 : e);
	}
	onKeydown(e) {
		if (this.isDisabled || this.readonly) return;
		let t = this.matches(":dir(rtl)"), n = this.unit, r;
		switch (e.key) {
			case "ArrowUp":
				r = this.value + n;
				break;
			case "ArrowDown":
				r = this.value - n;
				break;
			case "ArrowRight":
				r = this.value + (t ? -n : n);
				break;
			case "ArrowLeft":
				r = this.value + (t ? n : -n);
				break;
			case "Home":
				r = n;
				break;
			case "End":
				r = this.cap;
				break;
			case "Backspace":
			case "Delete": this.required || (r = 0);
		}
		r !== void 0 && (e.preventDefault(), this.choose(r === 0 ? 0 : Math.max(n, Math.min(this.cap, r))), this.updateComplete.then(() => this.control?.focus()));
	}
	onEnter(e, t) {
		t.pointerType !== "touch" && !this.isDisabled && !this.readonly && (this.preview = e);
	}
	render() {
		let n = this.cap, r = this.unit, i = this.preview || this.value, a = l(this.fieldHint(this.hint), this.validationText), o = this.value > 0 ? this.value : r, s = g(this.icon), u = Array.from({ length: n }, (n, a) => {
			let c = Math.max(0, Math.min(1, Math.round((i - a) / r) * r)), l = r === .5 ? [a + .5, a + 1] : [a + 1];
			return e`<span class="star" part="star">
        ${h(s, c)}
        ${this.readonly ? t : l.map((n, i) => e`<span class="zone ${r === .5 ? `half ${i ? "second" : ""}` : ""}" role="radio"
          aria-checked=${this.value === n ? "true" : "false"} aria-label=${this.text(n)} aria-disabled=${this.isDisabled ? "true" : t}
          tabindex=${!this.isDisabled && n === o ? "0" : "-1"}
          @click=${() => this.onZoneClick(n)} @pointerover=${(e) => this.onEnter(n, e)}></span>`)}
      </span>`;
		}), d = this.readonly ? e`<div class="stars" part="stars" id="group" role="img" aria-label=${[this.label, this.text(this.value)].filter(Boolean).join(": ")}
          aria-describedby=${a ?? t}>${u}</div>` : e`<div class="stars ${this.preview ? "previewing" : ""}" part="stars" id="group" role="radiogroup"
          aria-labelledby=${this.label ? "label" : t} aria-label=${this.label ? t : this.forwardedName ?? this.i18n.t("rating")}
          aria-required=${this.required ? "true" : t} aria-invalid=${this.invalid ? "true" : t} aria-describedby=${a ?? t}
          @keydown=${this.onKeydown} @pointerleave=${() => {
			this.preview = 0;
		}}>${u}</div>`;
		return c({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.validationText,
			required: this.required,
			requiredText: this.requiredText,
			labelFor: "group",
			control: d
		});
	}
};
o("bk-input-rating", v);
export { v as BkInputRating };
