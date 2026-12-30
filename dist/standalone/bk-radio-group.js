import "./chunks/tokens-B-dk20vn.js";
import "./chunks/slots-Czs52KPS.js";
import "./chunks/choice-media-B1qrXxeu.js";
import "./chunks/toggle-control-DzXJu1rX.js";
import { a as e, u as t } from "./chunks/lit-CE6ENMV5.js";
import { a, i, t as d } from "./chunks/define-Bsyxro1s.js";
import { c, f, l, r } from "./chunks/i18n-CkStqZHT.js";
import { t as s } from "./chunks/events-CslF_ewR.js";
import { t as u } from "./chunks/grid-step-BLtfN_eZ.js";
import { n } from "./chunks/field-DvN_kc6t.js";
import { t as o } from "./chunks/form-control-Cv5oJjUT.js";
import { c as p, t as m } from "./chunks/styles-BzahBZEO.js";
import { BkRadio as h } from "./bk-radio.js";
// dist/i18n/parts/load/components/bk-radio-group.js
l("en", "components/bk-radio-group", { selectOption: "Select one of these options." }), c("components/bk-radio-group", { de: () => import("./chunks/bk-radio-group-B_jvBXld.js") });
// dist/components/bk-radio-group.js
var g = class extends o {
	static properties = {
		...o.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		value: {},
		label: {},
		hint: {},
		error: {},
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		activation: {
			reflect: !0,
			useDefault: !0
		},
		hideControl: {
			type: Boolean,
			attribute: "hide-control",
			reflect: !0
		}
	};
	defaultValue = "";
	radios = [];
	pictures = !1;
	observer = a(() => this.requestUpdate());
	constructor() {
		super(), this.optional = !1, this.value = "", this.label = "", this.hint = "", this.error = "", this.orientation = "vertical", this.size = "md", this.variant = "default", this.readonly = !1, this.activation = "automatic", this.hideControl = !1, this.addEventListener("click", this.onClick), this.addEventListener("keydown", this.onKeydown), this.addEventListener("focusout", this.onFocusout);
	}
	connectedCallback() {
		if (super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? this.value, !this.defaultValue) {
			let e = [...i(this)?.children ?? []].find((e) => e.localName === "bk-radio" && e.hasAttribute("checked"));
			e && (this.value = this.defaultValue = e.getAttribute("value") ?? "");
		}
		this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"value",
				"disabled",
				"variant"
			]
		}), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	static styles = [
		m,
		p,
		t`
    :host { display: block; }
    .group {
      display: flex; flex-direction: column; gap: var(--bk-radio-group-gap, var(--bk-space-1));
    }
    :host([variant="card"]) .group { gap: var(--bk-radio-group-gap, var(--bk-space-2)); }
    :host([orientation="horizontal"]) .group {
      flex-direction: row; flex-wrap: wrap; column-gap: var(--bk-radio-group-gap-inline, var(--bk-space-4));
    }
    /* Cards side by side share the row. When they wrap, they keep the columns of a grid, so many short cards (time slots) line up. */
    :host([orientation="horizontal"][variant="card"]) .group {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--bk-radio-group-card-min-width, 7rem)), 1fr));
      column-gap: var(--bk-radio-group-gap-inline, var(--bk-space-2));
    }
    /* Cards with pictures: a card of a row that is not full keeps the width of its column. */
    :host(:state(media)[orientation="horizontal"][variant="card"]) .group {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--bk-radio-group-card-min-width, var(--bk-width-xs))), 1fr));
      gap: var(--bk-radio-group-gap, var(--bk-space-3)) var(--bk-radio-group-gap-inline, var(--bk-space-3));
    }
    :host([orientation="horizontal"][variant="card"]) ::slotted(bk-radio) { min-width: 0; }
    :host([size="sm"]) .label { font-size: var(--bk-field-label-size, var(--bk-type-small)); }
  `
	];
	get control() {
		return this.renderRoot?.querySelector(".group") ?? null;
	}
	formValue() {
		return this.selected ? this.value : null;
	}
	resetValue() {
		this.value = this.defaultValue;
	}
	restoreValue(e) {
		this.value = e;
	}
	computeValidity() {
		return this.required && !this.selected ? {
			flags: { valueMissing: !0 },
			message: f(r(this), "selectOption")
		} : {
			flags: {},
			message: ""
		};
	}
	get selected() {
		return this.radios.find((e) => e.value === this.value);
	}
	focus(e) {
		let t = this.selected;
		(t && !t.disabled ? t : this.radios.find((e) => !e.disabled))?.focus(e);
	}
	willUpdate(e) {
		super.willUpdate(e), this.radios = [...i(this)?.children ?? []].filter((e) => e instanceof h);
		let t = this.internals;
		t.role = "radiogroup", this.pictures = this.radios.some((e) => !!e.querySelector(":scope > [slot=\"media\"]")), this.pictures ? t.states.add("media") : t.states.delete("media"), t.ariaLabel = this.label || null, t.ariaDescription = this.error || this.validationText || this.fieldHintText(this.hint) || null, t.ariaRequired = this.required ? "true" : null, t.ariaInvalid = this.invalid || this.error ? "true" : null, t.ariaDisabled = this.isDisabled ? "true" : null, t.ariaReadOnly = this.readonly ? "true" : null, t.ariaOrientation = this.orientation === "horizontal" ? "horizontal" : null;
	}
	updated(e) {
		super.updated(e);
		for (let e of this.renderRoot.querySelectorAll(".label, .hint, .error")) e.setAttribute("aria-hidden", "true");
		let t = this.isDisabled, a = this.selected, i = (this.focusOnly ? this.radios.find((e) => !e.disabled && e.matches(":focus")) : void 0) ?? (a && !a.disabled ? a : this.radios.find((e) => !e.disabled)), d = this.invalid || !!this.error;
		for (let e of this.radios) e.checked = e === a, e.tabIndex = !t && e === i ? 0 : -1, e.setGroupState({
			card: (e.variant || this.variant) === "card",
			invalid: d,
			groupDisabled: t,
			size: this.size,
			readonly: this.readonly,
			hideControl: this.hideControl
		});
	}
	get focusOnly() {
		return this.readonly || this.activation === "manual";
	}
	onFocusout = (e) => {
		this.focusOnly && !this.contains(e.relatedTarget) && this.requestUpdate();
	};
	radioFrom(e) {
		let t = e.target?.closest?.("bk-radio");
		return t instanceof h && t.parentElement === this ? t : null;
	}
	pick(e) {
		this.isDisabled || this.readonly || e.disabled || e.value === this.value || (this.value = e.value, s(this, "input"), s(this, "change"));
	}
	onClick = (e) => {
		if (e.target === this) {
			this.focus();
			return;
		}
		let t = this.radioFrom(e);
		!t || t.disabled || this.isDisabled || e.target.closest("a, button") && e.target !== t || (t.focus(), this.pick(t));
	};
	onKeydown = (e) => {
		let t = this.radioFrom(e);
		if (!t || e.target !== t || this.isDisabled) return;
		let a = e.key === "Enter" && this.activation === "manual" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
		if (e.key === " " || a) {
			e.preventDefault(), t.click();
			return;
		}
		let i = this.matches(":dir(rtl)"), d = e.key === "ArrowDown" || e.key === (i ? "ArrowLeft" : "ArrowRight") ? 1 : e.key === "ArrowUp" || e.key === (i ? "ArrowRight" : "ArrowLeft") ? -1 : 0;
		if (!d) return;
		e.preventDefault();
		let c = this.radios.filter((e) => !e.disabled);
		if (!c.length) return;
		let f = c.indexOf(t), l = this.pictures && this.variant === "card" && this.orientation === "horizontal" && u(c, t, e.key, i) || c[(f + d + c.length) % c.length];
		for (let e of this.radios) e.tabIndex = e === l ? 0 : -1;
		l.focus(), this.focusOnly || this.pick(l);
	};
	render() {
		let t = this.error || this.validationText;
		return e`<div @click=${(e) => e.target.matches?.("label") && this.focus()}>${n({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: t,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: e`<div class="group" part="group" id="control"><slot></slot></div>`
		})}</div>`;
	}
};
d("bk-radio-group", g);
export { g as BkRadioGroup };
