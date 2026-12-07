import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/slots-KrBbC9yh.js";
import "./chunks/toggle-control-BOGCkgY-.js";
import { a as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { a as n, i as r, t as i } from "./chunks/define-BvAAyfAu.js";
import { c as a, f as o, l as s, r as c } from "./chunks/i18n-BcvrIcOe.js";
import { t as l } from "./chunks/events-CslF_ewR.js";
import { n as u } from "./chunks/field-DkBkSgJI.js";
import { t as d } from "./chunks/form-control-DtPU7Za1.js";
import { s as f, t as p } from "./chunks/styles-DasXxGNe.js";
import { BkRadio as m } from "./bk-radio.js";
// dist/i18n/parts/load/components/bk-radio-group.js
s("en", "components/bk-radio-group", { selectOption: "Select one of these options." }), a("components/bk-radio-group", { de: () => import("./chunks/bk-radio-group-Cuc6HOY1.js") });
// dist/components/bk-radio-group.js
var h = class extends d {
	static properties = {
		...d.properties,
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
		}
	};
	defaultValue = "";
	radios = [];
	observer = n(() => this.requestUpdate());
	constructor() {
		super(), this.optional = !1, this.value = "", this.label = "", this.hint = "", this.error = "", this.orientation = "vertical", this.size = "md", this.variant = "default", this.readonly = !1, this.addEventListener("click", this.onClick), this.addEventListener("keydown", this.onKeydown);
	}
	connectedCallback() {
		if (super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? this.value, !this.defaultValue) {
			let e = [...r(this)?.children ?? []].find((e) => e.localName === "bk-radio" && e.hasAttribute("checked"));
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
		p,
		f,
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
    :host([orientation="horizontal"][variant="card"]) ::slotted(bk-radio) { min-width: 0; }
    :host([size="sm"]) .label { font-size: var(--bk-field-label-size, var(--bk-type-small)); }
  `
	];
	get control() {
		return this.renderRoot?.querySelector(".group") ?? null;
	}
	formValue() {
		return this.value || null;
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
			message: o(c(this), "selectOption")
		} : {
			flags: {},
			message: ""
		};
	}
	get selected() {
		return this.value ? this.radios.find((e) => e.value === this.value) : void 0;
	}
	focus(e) {
		let t = this.selected;
		(t && !t.disabled ? t : this.radios.find((e) => !e.disabled))?.focus(e);
	}
	willUpdate(e) {
		super.willUpdate(e), this.radios = [...r(this)?.children ?? []].filter((e) => e instanceof m);
		let t = this.internals;
		t.role = "radiogroup", t.ariaLabel = this.label || null, t.ariaDescription = this.error || this.validationText || this.fieldHintText(this.hint) || null, t.ariaRequired = this.required ? "true" : null, t.ariaInvalid = this.invalid || this.error ? "true" : null, t.ariaDisabled = this.isDisabled ? "true" : null, t.ariaReadOnly = this.readonly ? "true" : null, t.ariaOrientation = this.orientation === "horizontal" ? "horizontal" : null;
	}
	updated(e) {
		super.updated(e);
		for (let e of this.renderRoot.querySelectorAll(".label, .hint, .error")) e.setAttribute("aria-hidden", "true");
		let t = this.isDisabled, n = this.selected, r = n && !n.disabled ? n : this.radios.find((e) => !e.disabled), i = this.invalid || !!this.error;
		for (let e of this.radios) e.checked = e === n, e.tabIndex = !t && e === r ? 0 : -1, e.setGroupState({
			card: (e.variant || this.variant) === "card",
			invalid: i,
			groupDisabled: t,
			size: this.size,
			readonly: this.readonly
		});
	}
	radioFrom(e) {
		let t = e.target?.closest?.("bk-radio");
		return t instanceof m && t.parentElement === this ? t : null;
	}
	pick(e) {
		this.isDisabled || this.readonly || e.disabled || e.value === this.value || (this.value = e.value, l(this, "input"), l(this, "change"));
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
		if (e.key === " ") {
			e.preventDefault(), this.pick(t);
			return;
		}
		let n = this.matches(":dir(rtl)"), r = e.key === "ArrowDown" || e.key === (n ? "ArrowLeft" : "ArrowRight") ? 1 : e.key === "ArrowUp" || e.key === (n ? "ArrowRight" : "ArrowLeft") ? -1 : 0;
		if (!r) return;
		e.preventDefault();
		let i = this.radios.filter((e) => !e.disabled);
		if (!i.length) return;
		let a = i[(i.indexOf(t) + r + i.length) % i.length];
		for (let e of this.radios) e.tabIndex = e === a ? 0 : -1;
		a.focus(), this.pick(a);
	};
	render() {
		let t = this.error || this.validationText;
		return e`<div @click=${(e) => e.target.matches?.("label") && this.focus()}>${u({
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
i("bk-radio-group", h);
export { h as BkRadioGroup };
