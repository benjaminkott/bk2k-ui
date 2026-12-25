import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/slots-DwXlEYGR.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n, u } from "./chunks/lit-CE6ENMV5.js";
import { c, f, l, r, t } from "./chunks/i18n-D3y5_9G0.js";
import { t as o } from "./chunks/define-bCbYtSG7.js";
import { t as a } from "./chunks/events-CslF_ewR.js";
import { n as s, t as d } from "./chunks/field-DvN_kc6t.js";
import { t as g } from "./chunks/form-control-TlC1uyI7.js";
import { c as p, l as m, t as h } from "./chunks/styles-X0gPQvC3.js";
import { i, n as _, r as v, t as y } from "./chunks/stars-Cte7JVno.js";
import "./chunks/bk-icon-ClxGs0Jf.js";
import "./chunks/star-C5cuZiJf.js";
// dist/i18n/parts/load/components/bk-input-rating.js
l("en", "components/bk-input-rating", {
	rating: "Rating",
	ratingOf: "{value} of {max}",
	selectOption: "Select one of these options."
}), c("components/bk-input-rating", { de: () => import("./chunks/bk-input-rating-CToTUGgy.js") });
// dist/components/bk-input-rating.js
var b = class extends g {
	static properties = {
		...g.properties,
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
	i18n = new t(this);
	constructor() {
		super(), this.value = 0, this.max = 5, this.step = 1, this.label = "", this.hint = "", this.icon = "star", this.size = "md", this.readonly = !1, this.preview = 0, y();
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue === void 0 && this.hasAttribute("value") && (this.defaultValue = Number(this.getAttribute("value")));
	}
	static styles = [
		h,
		p,
		m,
		i,
		u`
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
		let n = Math.round(e / this.unit) * this.unit;
		return Math.min(this.cap, n);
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
			message: f(r(this), "selectOption")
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
		let n = new Intl.NumberFormat(this.i18n.locale).format(e);
		return this.i18n.t("ratingOf", {
			value: n,
			max: new Intl.NumberFormat(this.i18n.locale).format(this.cap)
		});
	}
	choose(e) {
		if (this.isDisabled || this.readonly) return;
		let n = this.sanitize(e);
		n !== this.value && (this.value = n, a(this, "input"), a(this, "change"));
	}
	onZoneClick(e) {
		this.choose(e === this.value && !this.required ? 0 : e);
	}
	onKeydown(e) {
		if (this.isDisabled || this.readonly) return;
		let n = this.matches(":dir(rtl)"), u = this.unit, c;
		switch (e.key) {
			case "ArrowUp":
				c = this.value + u;
				break;
			case "ArrowDown":
				c = this.value - u;
				break;
			case "ArrowRight":
				c = this.value + (n ? -u : u);
				break;
			case "ArrowLeft":
				c = this.value + (n ? u : -u);
				break;
			case "Home":
				c = u;
				break;
			case "End":
				c = this.cap;
				break;
			case "Backspace":
			case "Delete": this.required || (c = 0);
		}
		c !== void 0 && (e.preventDefault(), this.choose(c === 0 ? 0 : Math.max(u, Math.min(this.cap, c))), this.updateComplete.then(() => this.control?.focus()));
	}
	onEnter(e, n) {
		n.pointerType !== "touch" && !this.isDisabled && !this.readonly && (this.preview = e);
	}
	render() {
		let u = this.cap, c = this.unit, f = this.preview || this.value, l = d(this.fieldHint(this.hint), this.validationText), r = this.value > 0 ? this.value : c, t = v(this.icon), o = Array.from({ length: u }, (u, l) => {
			let o = Math.max(0, Math.min(1, Math.round((f - l) / c) * c)), a = c === .5 ? [l + .5, l + 1] : [l + 1];
			return e`<span class="star" part="star">
        ${_(t, o)}
        ${this.readonly ? n : a.map((u, f) => e`<span class="zone ${c === .5 ? `half ${f ? "second" : ""}` : ""}" role="radio"
          aria-checked=${this.value === u ? "true" : "false"} aria-label=${this.text(u)} aria-disabled=${this.isDisabled ? "true" : n}
          tabindex=${!this.isDisabled && u === r ? "0" : "-1"}
          @click=${() => this.onZoneClick(u)} @pointerover=${(e) => this.onEnter(u, e)}></span>`)}
      </span>`;
		}), a = this.readonly ? e`<div class="stars" part="stars" id="group" role="img" aria-label=${[this.label, this.text(this.value)].filter(Boolean).join(": ")}
          aria-describedby=${l ?? n}>${o}</div>` : e`<div class="stars ${this.preview ? "previewing" : ""}" part="stars" id="group" role="radiogroup"
          aria-labelledby=${this.label ? "label" : n} aria-label=${this.label ? n : this.forwardedName ?? this.i18n.t("rating")}
          aria-required=${this.required ? "true" : n} aria-invalid=${this.invalid ? "true" : n} aria-describedby=${l ?? n}
          @keydown=${this.onKeydown} @pointerleave=${() => {
			this.preview = 0;
		}}>${o}</div>`;
		return s({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.validationText,
			required: this.required,
			requiredText: this.requiredText,
			labelFor: "group",
			control: a
		});
	}
};
o("bk-input-rating", b);
export { b as BkInputRating };
