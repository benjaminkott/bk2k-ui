import { a as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { t as n } from "./chunks/if-defined-z_20pBRr.js";
import { t as r } from "./chunks/i18n-CNsBRNPu.js";
import { t as i } from "./chunks/define-CzVPD4Zi.js";
import { t as a } from "./chunks/events-DQ4e9cPN.js";
import { n as o, t as s } from "./chunks/field-DkBkSgJI.js";
import { t as c } from "./chunks/form-control-D7dqSP9M.js";
import { c as l, s as u, t as d } from "./chunks/styles-DwSR-9a3.js";
// dist/components/bk-input-group.js
var f = "bk-input-text, bk-input-number, bk-input-date, bk-input-time, bk-input-date-range, bk-input-color, bk-input-code, bk-select, bk-combobox, bk-input-time-zone", p = class extends c {
	static properties = {
		...c.properties,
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
	i18n = new r(this);
	disabledByGroup = /* @__PURE__ */ new WeakSet();
	constructor() {
		super(), this.label = "", this.hint = "", this.error = "", this.optional = !1, this.value = "", this.addEventListener("input", this.onChild), this.addEventListener("change", this.onChild), this.addEventListener("click", this.onLabelClick);
	}
	static styles = [
		d,
		u,
		l,
		t`
    :host { display: block; }
    .group { display: flex; align-items: flex-start; gap: var(--bk-input-group-gap, var(--bk-space-2)); min-width: 0; }
    .group ::slotted(*) { flex: var(--bk-input-group-item-flex, 1 1 0); min-width: 0; }
  `
	];
	get control() {
		return this.renderRoot?.querySelector(".group") ?? null;
	}
	get controls() {
		return [...this.querySelectorAll(`:scope > :is(${f})`)];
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
		e.target !== this && (e.stopPropagation(), this.recompose(), this.requestUpdate(), a(this, e.type));
	};
	onLabelClick = (e) => {
		let t = e.composedPath()[0];
		t?.classList?.contains("label") && t.getRootNode() === this.shadowRoot && this.focus();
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
		let t = this.errorText;
		return o({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: t,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "group",
			control: e`<div class="group" part="group" id="group" role="group" aria-labelledby=${n(this.label ? "label" : void 0)}
        aria-describedby=${n(s(this.fieldHint(this.hint), t))}
        @slotchange=${() => this.requestUpdate()}><slot></slot></div>`
		});
	}
};
i("bk-input-group", p);
export { p as BkInputGroup };
