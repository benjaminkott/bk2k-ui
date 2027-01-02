import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { E as e, T as u, _, at as l, c, d, lt as o, nt as s, q as h, r, t } from "./chunks/base-BHYrK8c5.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { a, n, r as m } from "./chunks/parts-wdcVs4U-.js";
import { i, n as f, r as p, t as v } from "./chunks/stars-BQCquihw.js";
import "./chunks/common-DByvcmBg.js";
import "./chunks/icons-shared-D12Y9uf9.js";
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
		e,
		i,
		o`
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
		let u = Math.round(e / this.unit) * this.unit;
		return Math.min(this.cap, u);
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
		let u = new Intl.NumberFormat(this.i18n.locale).format(e);
		return this.i18n.t("ratingOf", {
			value: u,
			max: new Intl.NumberFormat(this.i18n.locale).format(this.cap)
		});
	}
	choose(e) {
		if (this.isDisabled || this.readonly) return;
		let u = this.sanitize(e);
		u !== this.value && (this.value = u, g(this, "input"), g(this, "change"));
	}
	onZoneClick(e) {
		this.choose(e === this.value && !this.required ? 0 : e);
	}
	onKeydown(e) {
		if (this.isDisabled || this.readonly) return;
		let u = this.matches(":dir(rtl)"), _ = this.unit, l;
		switch (e.key) {
			case "ArrowUp":
				l = this.value + _;
				break;
			case "ArrowDown":
				l = this.value - _;
				break;
			case "ArrowRight":
				l = this.value + (u ? -_ : _);
				break;
			case "ArrowLeft":
				l = this.value + (u ? _ : -_);
				break;
			case "Home":
				l = _;
				break;
			case "End":
				l = this.cap;
				break;
			case "Backspace":
			case "Delete": this.required || (l = 0);
		}
		l !== void 0 && (e.preventDefault(), this.choose(l === 0 ? 0 : Math.max(_, Math.min(this.cap, l))), this.updateComplete.then(() => this.control?.focus()));
	}
	onEnter(e, u) {
		u.pointerType !== "touch" && !this.isDisabled && !this.readonly && (this.preview = e);
	}
	render() {
		let e = this.cap, u = this.unit, _ = this.preview || this.value, c = n(this.fieldHint(this.hint), this.validationText), d = this.value > 0 ? this.value : u, o = p(this.icon), h = Array.from({ length: e }, (e, c) => {
			let h = Math.max(0, Math.min(1, Math.round((_ - c) / u) * u)), r = u === .5 ? [c + .5, c + 1] : [c + 1];
			return l`<span class="star" part="star">
        ${f(o, h)}
        ${this.readonly ? s : r.map((e, _) => l`<span class="zone ${u === .5 ? `half ${_ ? "second" : ""}` : ""}" role="radio"
          aria-checked=${this.value === e ? "true" : "false"} aria-label=${this.text(e)} aria-disabled=${this.isDisabled ? "true" : s}
          tabindex=${!this.isDisabled && e === d ? "0" : "-1"}
          @click=${() => this.onZoneClick(e)} @pointerover=${(u) => this.onEnter(e, u)}></span>`)}
      </span>`;
		}), r = this.readonly ? l`<div class="stars" part="stars" id="group" role="img" aria-label=${[this.label, this.text(this.value)].filter(Boolean).join(": ")}
          aria-describedby=${c ?? s}>${h}</div>` : l`<div class="stars ${this.preview ? "previewing" : ""}" part="stars" id="group" role="radiogroup"
          aria-labelledby=${this.label ? "label" : s} aria-label=${this.label ? s : this.forwardedName ?? this.i18n.t("rating")}
          aria-required=${this.required ? "true" : s} aria-invalid=${this.invalid ? "true" : s} aria-describedby=${c ?? s}
          @keydown=${this.onKeydown} @pointerleave=${() => {
			this.preview = 0;
		}}>${h}</div>`;
		return m({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.validationText,
			required: this.required,
			requiredText: this.requiredText,
			labelFor: "group",
			control: r
		});
	}
};
h("bk-input-rating", y);
export { y as BkInputRating };
