import "./i18n-Bmm0-lrE.js";
import "./tokens-CMJc0nX-.js";
import "./define-C0eNrWwq.js";
import { a as e, n as t, u as n } from "./lit-DhzMfPbw.js";
import { t as r } from "./events-CslF_ewR.js";
import { r as i } from "./field-Dju4ZVjT.js";
import { t as a } from "./form-control-DprpWYED.js";
import { n as o, t as s } from "./slots-BtFY2vtW.js";
import { c } from "./styles-QZza-cKi.js";
// dist/internal/toggle-control.js
var l = {
	sm: n`var(--bk-checkbox-size, var(--bk-checkbox-size-sm, var(--bk-icon-sm)))`,
	md: n`var(--bk-checkbox-size, var(--bk-checkbox-size-md, calc((var(--bk-icon-sm) + var(--bk-icon-md)) / 2)))`,
	lg: n`var(--bk-checkbox-size, var(--bk-checkbox-size-lg, var(--bk-icon-md)))`
}, u = class extends a {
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
	slots = new s(this);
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
	static toggleStyles = n`
    ${c}
    /*
     * Whole pixels: the control stands at the top of a line of text (middle gives a fraction of a pixel),
     * and the line of its label is a whole number of pixels high. A track or a box on half a pixel paints
     * its knob or its mark off centre.
     */
    :host { display: inline-flex; vertical-align: top; --_bk-toggle-control-fs: var(--bk-text-md); --_bk-toggle-control-line: var(--bk-field-height-md, var(--bk-control-md)); }
    :host([size="sm"]) { --_bk-toggle-control-fs: var(--bk-type-small); --_bk-toggle-control-line: var(--bk-field-height-sm, var(--bk-control-sm)); }
    :host([size="lg"]) { --_bk-toggle-control-fs: var(--bk-type-lead); --_bk-toggle-control-line: var(--bk-field-height-lg, var(--bk-control-lg)); }
    /*
     * In a row of form controls (bk-form-row sets --_bk-form-row-toggle to 1) the label is as high as a field of
     * the size, and the middle of the control is on its middle line. --_bk-toggle-control-centre is the distance
     * from the top of the label to the middle of the control: a box is centred on the first line, which is 1lh
     * high and starts 1px below the top (the padding of .text). Outside such a row both values are 0.
     */
    :host { --_bk-toggle-control-centre: calc(1lh / 2 + 1px); }
    label {
      min-block-size: calc(var(--_bk-form-row-toggle, 0) * var(--_bk-toggle-control-line));
      padding-block-start: calc(var(--_bk-form-row-toggle, 0) * max(0px, round(down, calc(var(--_bk-toggle-control-line) / 2 - var(--_bk-toggle-control-centre)), 1px)));
    }
    label { position: relative; display: inline-flex; align-items: flex-start; gap: var(--bk-space-inline); cursor: pointer; color: var(--bk-text); font-size: var(--_bk-toggle-control-fs); line-height: var(--bk-line-height-tight); }
    /* Label first: the control goes to the end of the row; the host fills the width it gets. */
    :host([label-position="start"]) label { flex: 1; flex-direction: row-reverse; justify-content: space-between; }
    :host([disabled]) label, :host(:state(disabled)) label { cursor: not-allowed; opacity: var(--bk-disabled-opacity); }
    :host(:state(readonly)) label { cursor: default; }
    .text { display: grid; gap: var(--bk-space-0); padding-top: 1px; }
    /* No box of its own: the parts are in the row of the label. Only a card with a picture gives it one (choice-media.ts). */
    .words { display: contents; }
    /* Without a label there is no text, and no gap before it. */
    .text[hidden] { display: none; }
    /* The pointer target is at least --bk-target-min, also for a small control without a label. */
    .indicator { position: relative; }
    .indicator::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    @media (forced-colors: active) { .indicator { border: var(--bk-border-width) solid CanvasText; } }
    /*
     * The native input lies on the indicator: the browser scrolls a focused element into view, and an input
     * at another place moves the page between pointerdown and pointerup. The click then does not toggle.
     * The input is on top of the mark and the thumb: it gets the pointer, so a test tool that clicks the
     * element with the role (getByRole("checkbox")) can reach it.
     */
    input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: inherit; }
    .indicator:has(> input:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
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
	renderMedia(e) {
		return t;
	}
	inputAttrs() {
		return {};
	}
	render() {
		let n = this.validationText, r = n ? "error" : this.description ? "description" : void 0, a = !!this.label || this.slots.has(""), s = e`<input type="checkbox" ?checked=${this.checked} .checked=${this.checked} ?disabled=${this.isDisabled} ?required=${this.required}
        role=${this.inputAttrs().role ?? t} aria-labelledby=${a ? "label" : t} aria-describedby=${r ?? t}
        aria-invalid=${this.invalid ? "true" : t} aria-label=${a ? t : this.forwardedName ?? t}
        aria-readonly=${this.group?.readonly ? "true" : t}
        @click=${(e) => {
			this.group?.readonly && e.preventDefault();
		}} @input=${this.onInput} @change=${this.onChange} />`, c = a || this.required || !!n || !!this.description;
		return e`<label part="base">
      ${this.renderIndicator(s)}
      ${this.renderMedia(a)}
      <span class="words" ?hidden=${!c && !this.slots.has("start") && !this.slots.has("end")}>
      <slot name="start"></slot>
      <span class="text" ?hidden=${!c}><span part="label" id="label">${o(this.slots, this.label)}${this.required ? i(this.requiredText) : t}</span>${n ? e`<span class="error" part="error" id="error">${n}</span>` : this.description ? e`<span class="hint" part="description" id="description">${this.description}</span>` : t}</span>
      <slot name="end"></slot>
      </span>
    </label>`;
	}
};
export { l as n, u as t };
