import "./chunks/tokens-DG-CTQUZ.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-CWjK4kmD.js";
import { T as i, t as a, w as o } from "./chunks/styles-R5Ao6OjN.js";
// dist/components/bk-visually-hidden.js
var s = class extends t {
	static properties = { focusable: {
		type: Boolean,
		reflect: !0
	} };
	constructor() {
		super(), this.focusable = !1;
	}
	static styles = [a, n`
    /* Shown by a positive :focus-within (a :not() around it would hide it from the simulated states too). */
    :host { display: inline-flex; flex: none; align-items: center; ${o} }
    :host([focusable]:focus-within) { ${i} }
  `];
	render() {
		return e`<slot></slot>`;
	}
};
r("bk-visually-hidden", s);
export { s as BkVisuallyHidden };
