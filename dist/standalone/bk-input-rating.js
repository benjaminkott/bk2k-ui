import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, T as s, _, c, ct as h, d, it as o, r, t, tt as l, w as u } from "./chunks/base-BmP-RTiA.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { a, n, r as m } from "./chunks/parts-Ck7O1K0a.js";
import { i, n as f, r as p, t as v } from "./chunks/stars-DGUBUtim.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/icons-shared-CPoecUeC.js";
// dist/i18n/parts/en/components/bk-input-rating.js
c("en", "components/bk-input-rating", {
	rating: "Rating",
	ratingOf: "{value} of {max}",
	selectOption: "Select one of these options."
});
// dist/components/bk-input-rating.js
var y = class extends a {
	static properties = {
		...a.properties,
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
		super(), this.value = 0, this.max = 5, this.step = 1, this.label = "", this.hint = "", this.icon = "star", this.size = "md", this.readonly = !1, this.preview = 0, v();
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue === void 0 && this.hasAttribute("value") && (this.defaultValue = Number(this.getAttribute("value")));
	}
	static styles = [
		_,
		u,
		s,
		i,
		h`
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
		let s = Math.round(e / this.unit) * this.unit;
		return Math.min(this.cap, s);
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
			message: d(r(this), "selectOption")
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
		let s = new Intl.NumberFormat(this.i18n.locale).format(e);
		return this.i18n.t("ratingOf", {
			value: s,
			max: new Intl.NumberFormat(this.i18n.locale).format(this.cap)
		});
	}
	choose(e) {
		if (this.isDisabled || this.readonly) return;
		let s = this.sanitize(e);
		s !== this.value && (this.value = s, g(this, "input"), g(this, "change"));
	}
	onZoneClick(e) {
		this.choose(e === this.value && !this.required ? 0 : e);
	}
	onKeydown(e) {
		if (this.isDisabled || this.readonly) return;
		let s = this.matches(":dir(rtl)"), _ = this.unit, c;
		switch (e.key) {
			case "ArrowUp":
				c = this.value + _;
				break;
			case "ArrowDown":
				c = this.value - _;
				break;
			case "ArrowRight":
				c = this.value + (s ? -_ : _);
				break;
			case "ArrowLeft":
				c = this.value + (s ? _ : -_);
				break;
			case "Home":
				c = _;
				break;
			case "End":
				c = this.cap;
				break;
			case "Backspace":
			case "Delete": this.required || (c = 0);
		}
		c !== void 0 && (e.preventDefault(), this.choose(c === 0 ? 0 : Math.max(_, Math.min(this.cap, c))), this.updateComplete.then(() => this.control?.focus()));
	}
	onEnter(e, s) {
		s.pointerType !== "touch" && !this.isDisabled && !this.readonly && (this.preview = e);
	}
	render() {
		let e = this.cap, s = this.unit, _ = this.preview || this.value, c = n(this.fieldHint(this.hint), this.validationText), h = this.value > 0 ? this.value : s, d = p(this.icon), r = Array.from({ length: e }, (e, c) => {
			let r = Math.max(0, Math.min(1, Math.round((_ - c) / s) * s)), t = s === .5 ? [c + .5, c + 1] : [c + 1];
			return o`<span class="star" part="star">
        ${f(d, r)}
        ${this.readonly ? l : t.map((e, _) => o`<span class="zone ${s === .5 ? `half ${_ ? "second" : ""}` : ""}" role="radio"
          aria-checked=${this.value === e ? "true" : "false"} aria-label=${this.text(e)} aria-disabled=${this.isDisabled ? "true" : l}
          tabindex=${!this.isDisabled && e === h ? "0" : "-1"}
          @click=${() => this.onZoneClick(e)} @pointerover=${(s) => this.onEnter(e, s)}></span>`)}
      </span>`;
		}), t = this.readonly ? o`<div class="stars" part="stars" id="group" role="img" aria-label=${[this.label, this.text(this.value)].filter(Boolean).join(": ")}
          aria-describedby=${c ?? l}>${r}</div>` : o`<div class="stars ${this.preview ? "previewing" : ""}" part="stars" id="group" role="radiogroup"
          aria-labelledby=${this.label ? "label" : l} aria-label=${this.label ? l : this.forwardedName ?? this.i18n.t("rating")}
          aria-required=${this.required ? "true" : l} aria-invalid=${this.invalid ? "true" : l} aria-describedby=${c ?? l}
          @keydown=${this.onKeydown} @pointerleave=${() => {
			this.preview = 0;
		}}>${r}</div>`;
		return m({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.validationText,
			required: this.required,
			requiredText: this.requiredText,
			labelFor: "group",
			control: t
		});
	}
};
e("bk-input-rating", y);
export { y as BkInputRating };
