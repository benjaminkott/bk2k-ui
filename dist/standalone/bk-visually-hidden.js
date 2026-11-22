import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { h as i, m as a, t as o } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-visually-hidden.js
var s = class extends e {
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
		return n`<slot></slot>`;
	}
};
r("bk-visually-hidden", s);
export { s as BkVisuallyHidden };
