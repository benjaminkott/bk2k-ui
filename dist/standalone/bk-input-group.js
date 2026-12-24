import "./chunks/tokens-Chigt90c.js";
import "./chunks/slots-BZFhndBA.js";
import { a as e, u } from "./chunks/lit-CE6ENMV5.js";
import { t } from "./chunks/if-defined-Jy3ojgpy.js";
import { c, l, t as a } from "./chunks/i18n-D3y5_9G0.js";
import { t as o } from "./chunks/define-BakTEp2d.js";
import { t as s } from "./chunks/events-CslF_ewR.js";
import { n, t as i } from "./chunks/field-DvN_kc6t.js";
import { t as r } from "./chunks/form-control-C7OO2BV_.js";
import { c as d, l as f, t as p } from "./chunks/styles-X0gPQvC3.js";
// dist/i18n/parts/load/components/bk-input-group.js
l("en", "components/bk-input-group", { valueRequired: "Enter a value." }), c("components/bk-input-group", { de: () => import("./chunks/bk-input-group-CbUKdoay.js") });
// dist/components/bk-input-group.js
var m = "bk-input-text, bk-input-number, bk-input-date, bk-input-time, bk-input-date-range, bk-input-color, bk-input-code, bk-select, bk-combobox, bk-input-time-zone", h = class extends r {
	static properties = {
		...r.properties,
		label: {},
		hint: {},
		error: {},
		optional: {
			type: Boolean,
			reflect: !0
		},
		value: {},
		compose: { attribute: !1 }
	};
	defaultValue = "";
	i18n = new a(this);
	disabledByGroup = /* @__PURE__ */ new WeakSet();
	constructor() {
		super(), this.label = "", this.hint = "", this.error = "", this.optional = !1, this.value = "", this.addEventListener("input", this.onChild), this.addEventListener("change", this.onChild), this.addEventListener("click", this.onLabelClick);
	}
	static styles = [
		p,
		d,
		f,
		u`
    :host { display: block; }
    .group { display: flex; align-items: flex-start; gap: var(--bk-input-group-gap, var(--bk-space-2)); min-width: 0; }
    .group ::slotted(*) { flex: var(--bk-input-group-item-flex, 1 1 0); min-width: 0; }
  `
	];
	get control() {
		return this.renderRoot?.querySelector(".group") ?? null;
	}
	get controls() {
		return [...this.querySelectorAll(`:scope > :is(${m})`)];
	}
	focus(e) {
		this.controls.find((e) => !e.disabled)?.focus(e);
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "";
	}
	formValue() {
		return this.compose || this.value ? this.value : null;
	}
	resetValue() {
		this.value = this.defaultValue, queueMicrotask(() => this.recompose());
	}
	restoreValue(e) {
		this.value = e;
	}
	computeValidity() {
		return this.required && this.groupEmpty ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("valueRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	get groupEmpty() {
		return this.compose || this.value ? !this.value : this.controls.every((e) => !(e.value ?? ""));
	}
	recompose() {
		if (!this.compose) return;
		let e = this.controls;
		this.value = this.compose(e.map((e) => String(e.value ?? "")), e);
	}
	onChild = (e) => {
		e.target !== this && (e.stopPropagation(), this.recompose(), this.requestUpdate(), s(this, e.type));
	};
	onLabelClick = (e) => {
		let u = e.composedPath()[0];
		u?.classList?.contains("label") && u.getRootNode() === this.shadowRoot && this.focus();
	};
	willUpdate(e) {
		super.willUpdate(e), this.hasUpdated || this.recompose();
	}
	updated(e) {
		super.updated(e), this.passDisabled();
	}
	passDisabled() {
		for (let e of this.controls) this.isDisabled && !e.disabled ? (e.disabled = !0, this.disabledByGroup.add(e)) : !this.isDisabled && this.disabledByGroup.has(e) && (e.disabled = !1, this.disabledByGroup.delete(e));
	}
	get errorText() {
		return this.error || this.validationText;
	}
	render() {
		let u = this.errorText;
		return n({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: u,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "group",
			control: e`<div class="group" part="group" id="group" role="group" aria-labelledby=${t(this.label ? "label" : void 0)}
        aria-describedby=${t(i(this.fieldHint(this.hint), u))}
        @slotchange=${() => this.requestUpdate()}><slot></slot></div>`
		});
	}
};
o("bk-input-group", h);
export { h as BkInputGroup };
