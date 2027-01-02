import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { E as e, T as s, _ as d, at as f, c, lt as u, q as o, t } from "./chunks/base-BHYrK8c5.js";
import { st as i } from "./chunks/common-DByvcmBg.js";
import { g as l } from "./chunks/state-C5jUTwtS.js";
import { a, n, r } from "./chunks/parts-wdcVs4U-.js";
// dist/i18n/parts/en/components/bk-input-group.js
c("en", "components/bk-input-group", { valueRequired: "Enter a value." });
// dist/components/bk-input-group.js
var p = "bk-input-text, bk-input-number, bk-input-date, bk-input-time, bk-input-date-range, bk-input-color, bk-input-code, bk-select, bk-combobox, bk-input-time-zone", m = class extends a {
	static properties = {
		...a.properties,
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
	i18n = new t(this);
	disabledByGroup = /* @__PURE__ */ new WeakSet();
	constructor() {
		super(), this.label = "", this.hint = "", this.error = "", this.optional = !1, this.value = "", this.addEventListener("input", this.onChild), this.addEventListener("change", this.onChild), this.addEventListener("click", this.onLabelClick);
	}
	static styles = [
		d,
		s,
		e,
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
		return [...this.querySelectorAll(`:scope > :is(${p})`)];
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
		e.target !== this && (e.stopPropagation(), this.recompose(), this.requestUpdate(), l(this, e.type));
	};
	onLabelClick = (e) => {
		let s = e.composedPath()[0];
		s?.classList?.contains("label") && s.getRootNode() === this.shadowRoot && this.focus();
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
		let e = this.errorText;
		return r({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "group",
			control: f`<div class="group" part="group" id="group" role="group" aria-labelledby=${i(this.label ? "label" : void 0)}
        aria-describedby=${i(n(this.fieldHint(this.hint), e))}
        @slotchange=${() => this.requestUpdate()}><slot></slot></div>`
		});
	}
};
o("bk-input-group", m);
export { m as BkInputGroup };
