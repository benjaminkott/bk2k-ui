import { a as e, l as t, n } from "./lit-CWIsG8Ds.js";
import { t as r } from "./events-DQ4e9cPN.js";
import { r as i } from "./field-dAlgJprB.js";
import { t as a } from "./form-control-D2qWckAQ.js";
import { s as o } from "./styles-Bz8F79EW.js";
// dist/internal/toggle-control.js
var s = {
	sm: t`var(--bk-checkbox-size, var(--bk-checkbox-size-sm, var(--bk-icon-sm)))`,
	md: t`var(--bk-checkbox-size, var(--bk-checkbox-size-md, calc((var(--bk-icon-sm) + var(--bk-icon-md)) / 2)))`,
	lg: t`var(--bk-checkbox-size, var(--bk-checkbox-size-lg, var(--bk-icon-md)))`
}, c = class extends a {
	static properties = {
		...a.properties,
		checked: {
			type: Boolean,
			reflect: !0
		},
		value: {},
		label: {},
		description: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		labelPosition: {
			attribute: "label-position",
			reflect: !0,
			useDefault: !0
		},
		variant: { reflect: !0 }
	};
	defaultChecked = !1;
	group = null;
	constructor() {
		super(), this.checked = !1, this.value = "on", this.label = "", this.description = "", this.size = "md", this.labelPosition = "end";
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultChecked ||= this.hasAttribute("checked");
	}
	setGroupState(e) {
		this.group = e, this.requestUpdate();
	}
	get isDisabled() {
		return super.isDisabled || !!this.group?.disabled;
	}
	willUpdate(e) {
		super.willUpdate(e);
		let t = this.internals.states;
		this.isDisabled ? t.add("disabled") : t.delete("disabled"), this.invalid || this.group?.invalid ? t.add("invalid") : t.delete("invalid"), this.variant === "card" || this.variant !== "default" && this.group?.card ? t.add("card") : t.delete("card"), this.group?.readonly ? t.add("readonly") : t.delete("readonly");
	}
	static toggleStyles = t`
    ${o}
    /*
     * Whole pixels: the control stands at the top of a line of text (middle gives a fraction of a pixel),
     * and the line of its label is a whole number of pixels high. A track or a box on half a pixel paints
     * its knob or its mark off centre.
     */
    :host { display: inline-flex; vertical-align: top; --_bk-toggle-control-fs: var(--bk-text-md); }
    :host([size="sm"]) { --_bk-toggle-control-fs: var(--bk-type-small); }
    :host([size="lg"]) { --_bk-toggle-control-fs: var(--bk-type-lead); }
    label { display: inline-flex; align-items: flex-start; gap: var(--bk-space-inline); cursor: pointer; color: var(--bk-text); font-size: var(--_bk-toggle-control-fs); line-height: var(--bk-line-height-tight); }
    /* Label first: the control goes to the end of the row; the host fills the width it gets. */
    :host([label-position="start"]) label { flex: 1; flex-direction: row-reverse; justify-content: space-between; }
    :host([disabled]) label, :host(:state(disabled)) label { cursor: not-allowed; opacity: var(--bk-disabled-opacity); }
    :host(:state(readonly)) label { cursor: default; }
    .text { display: grid; gap: var(--bk-space-0); padding-top: 1px; }
    .text:empty { display: none; }
    /* The pointer target is at least --bk-target-min, also for a small control without a label. */
    .indicator { position: relative; }
    .indicator::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    @media (forced-colors: active) { .indicator { border: var(--bk-border-width) solid CanvasText; } }
    input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; pointer-events: none; }
    input:focus-visible + .indicator { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `;
	get control() {
		return this.renderRoot?.querySelector("input") ?? null;
	}
	formValue() {
		return this.checked && !this.group ? this.value : null;
	}
	computeValidity() {
		return this.group ? {
			flags: {},
			message: ""
		} : super.computeValidity();
	}
	resetValue() {
		this.checked = this.defaultChecked;
	}
	restoreValue(e) {
		this.checked = e === this.value;
	}
	focus(e) {
		this.control?.focus(e);
	}
	toggle() {
		this.isDisabled || this.group?.readonly || (this.checked = !this.checked, r(this, "input"), r(this, "change"));
	}
	onInput(e) {
		this.checked = e.target.checked;
	}
	onChange(e) {
		this.checked = e.target.checked, r(this, "change");
	}
	inputAttrs() {
		return {};
	}
	render() {
		let t = this.validationText, r = t ? "error" : this.description ? "description" : void 0;
		return e`<label part="base">
      <input type="checkbox" ?checked=${this.checked} .checked=${this.checked} ?disabled=${this.isDisabled} ?required=${this.required}
        role=${this.inputAttrs().role ?? n} aria-describedby=${r ?? n}
        aria-invalid=${this.invalid ? "true" : n} aria-label=${this.label ? n : this.forwardedName ?? n}
        aria-readonly=${this.group?.readonly ? "true" : n}
        @click=${(e) => {
			this.group?.readonly && e.preventDefault();
		}} @input=${this.onInput} @change=${this.onChange} />
      ${this.renderIndicator()}
      <slot name="start"></slot>
      <span class="text"><span part="label"><slot>${this.label}</slot>${this.required ? i(this.requiredText) : n}</span>${t ? e`<span class="error" part="error" id="error">${t}</span>` : this.description ? e`<span class="hint" part="description" id="description">${this.description}</span>` : n}</span>
      <slot name="end"></slot>
    </label>`;
	}
};
export { s as n, c as t };
