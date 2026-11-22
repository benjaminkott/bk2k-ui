import { f as e, l as t, t as n } from "./chunks/define-DuHOzgPA.js";
import { i as r, n as i } from "./chunks/i18n-1ETkcsDi.js";
import { t as a } from "./chunks/events-DQ4e9cPN.js";
import { n as o } from "./chunks/field-i54hod5N.js";
import { t as s } from "./chunks/form-control-Bk23G3Fw.js";
import { o as c, t as l } from "./chunks/styles-DGcyDZbc.js";
import { BkCheckbox as u } from "./bk-checkbox.js";
// dist/components/bk-checkbox-group.js
var d = class extends s {
	static properties = {
		...s.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		value: { attribute: !1 },
		label: {},
		hint: {},
		error: {},
		min: { type: Number },
		max: { type: Number },
		orientation: { reflect: !0 },
		size: { reflect: !0 },
		variant: { reflect: !0 },
		readonly: {
			type: Boolean,
			reflect: !0
		}
	};
	defaultValue = [];
	boxes = [];
	initialized = !1;
	observer = new MutationObserver(() => this.requestUpdate());
	constructor() {
		super(), this.optional = !1, this.value = [], this.readonly = !1, this.label = "", this.hint = "", this.error = "", this.orientation = "vertical", this.size = "md", this.addEventListener("input", this.onBoxEvent), this.addEventListener("change", this.onBoxEvent), this.addEventListener("click", this.onClick);
	}
	connectedCallback() {
		if (super.connectedCallback(), !this.initialized) {
			this.initialized = !0;
			let e = [...this.children].filter((e) => e.localName === "bk-checkbox" && e.hasAttribute("checked")).map((e) => e.getAttribute("value") ?? "on");
			this.value.length || (this.value = e), this.defaultValue = [...this.value];
		}
		this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: ["value", "disabled"]
		}), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
		for (let e of this.boxes) e.setGroupState(null);
	}
	static styles = [
		l,
		c,
		e`
    :host { display: block; }
    .group { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-checkbox-group-gap, var(--bk-space-2)); }
    :host([orientation="horizontal"]) .group {
      flex-direction: row; flex-wrap: wrap; align-items: center;
      column-gap: var(--bk-checkbox-group-gap-inline, var(--bk-space-4));
    }
    /* Cards fill the column; side by side they share the row, like the cards of a radio group. */
    :host([variant="card"]) .group { align-items: stretch; }
    :host([orientation="horizontal"][variant="card"]) .group { align-items: stretch; column-gap: var(--bk-checkbox-group-gap-inline, var(--bk-space-2)); }
    :host([orientation="horizontal"][variant="card"]) ::slotted(bk-checkbox) { flex: 1 1 0; min-width: min(100%, 7rem); }
    :host([size="sm"]) .label { font-size: var(--bk-field-label-size, var(--bk-type-small)); }
  `
	];
	get control() {
		return this.renderRoot?.querySelector(".group") ?? null;
	}
	formValue() {
		if (!this.name || !this.value.length) return null;
		let e = new FormData();
		for (let t of this.value) e.append(this.name, t);
		return e;
	}
	formState() {
		return JSON.stringify(this.value);
	}
	resetValue() {
		this.value = [...this.defaultValue];
	}
	restoreValue(e) {
		try {
			let t = JSON.parse(e);
			Array.isArray(t) && (this.value = t.map(String));
		} catch {}
	}
	computeValidity() {
		let e = this.value.length, t = i(this), n = this.min ?? +!!this.required;
		return e < n ? n <= 1 ? {
			flags: { valueMissing: !0 },
			message: r(t, "checkAtLeastOne")
		} : {
			flags: { rangeUnderflow: !0 },
			message: r(t, "checkAtLeast", { min: n })
		} : this.max !== void 0 && e > this.max ? {
			flags: { rangeOverflow: !0 },
			message: r(t, "checkAtMost", { max: this.max })
		} : {
			flags: {},
			message: ""
		};
	}
	focus(e) {
		this.boxes.find((e) => !e.disabled)?.focus(e);
	}
	willUpdate(e) {
		super.willUpdate(e), this.boxes = [...this.children].filter((e) => e instanceof u);
		let t = this.internals;
		t.role = "group", t.ariaLabel = this.label || null, t.ariaDescription = this.error || this.validationText || this.hint || null, t.ariaInvalid = this.invalid || this.error ? "true" : null, t.ariaDisabled = this.isDisabled ? "true" : null, t.ariaReadOnly = this.readonly ? "true" : null;
	}
	updated(e) {
		super.updated(e);
		for (let e of this.renderRoot.querySelectorAll(".label, .hint, .error")) e.setAttribute("aria-hidden", "true");
		let t = {
			disabled: this.isDisabled,
			invalid: this.invalid || !!this.error,
			card: this.variant === "card",
			readonly: this.readonly
		};
		for (let e of this.boxes) e.checked = this.value.includes(e.value), e.size !== this.size && (e.size = this.size), e.setGroupState(t);
	}
	onBoxEvent = (e) => {
		let t = e.target;
		t instanceof u && t.parentElement === this && (e.stopImmediatePropagation(), e.type === "change" && (this.value = this.boxes.filter((e) => e === t ? t.checked : this.value.includes(e.value)).map((e) => e.value), a(this, "input"), a(this, "change")));
	};
	onClick = (e) => {
		let t = e.composedPath()[0];
		(t === this || t.closest?.(".label")) && this.focus();
	};
	render() {
		let e = this.error || this.validationText;
		return o({
			label: this.label,
			hint: this.hint,
			error: e,
			required: this.required || (this.min ?? 0) > 0,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: t`<div class="group" part="group" id="control"><slot></slot></div>`
		});
	}
};
n("bk-checkbox-group", d);
export { d as BkCheckboxGroup };
