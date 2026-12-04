import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-Ds9vvTxJ.js";
import { C as i, S as a, t as o } from "./chunks/styles-QDmRJ8kG.js";
// dist/components/bk-visually-hidden.js
var s = class extends n {
	static properties = { focusable: {
		type: Boolean,
		reflect: !0
	} };
	constructor() {
		super(), this.focusable = !1;
	}
	static styles = [o, t`
    /* Shown by a positive :focus-within (a :not() around it would hide it from the simulated states too). */
    :host { display: inline-flex; flex: none; align-items: center; ${a} }
    :host([focusable]:focus-within) { ${i} }
  `];
	render() {
		return e`<slot></slot>`;
	}
};
r("bk-visually-hidden", s);
export { s as BkVisuallyHidden };
