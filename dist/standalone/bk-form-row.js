import "./chunks/tokens-DG-CTQUZ.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { b as r } from "./chunks/styles-R5Ao6OjN.js";
import { t as i } from "./chunks/define-DLf_4gxE.js";
// dist/components/bk-form-row.js
var a = class extends t {
	static styles = [r, n`
    :host { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--bk-form-row-gap, var(--bk-space-flow)); min-width: 0; }
    :host([hidden]) { display: none; }
    /* A field grows from its minimum. A line of the row has no free room while it contains a field. */
    ::slotted(*) { flex: 1 1 min(var(--bk-form-row-field-min, calc(var(--bk-width-panel) / 2)), 100%); }
    ::slotted(:is(bk-button, bk-button-group, bk-checkbox, bk-switch, bk-radio, bk-segmented, button)) { flex: 0 1 auto; }
    /* A toggle is as high as a field of its size, with its control on the middle line (toggle-control.ts, bk-radio). */
    ::slotted(:is(bk-checkbox, bk-switch, bk-radio)) { --_bk-form-row-toggle: 1; }
  `];
	render() {
		return e`<slot></slot>`;
	}
};
i("bk-form-row", a);
export { a as BkFormRow };
