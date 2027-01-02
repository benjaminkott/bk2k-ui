import "./chunks/look-DOEVNJBy.js";
import { H as e, V as t, X as n, _ as r, at as i, lt as a, q as o } from "./chunks/base-BHYrK8c5.js";
// dist/components/bk-visually-hidden.js
var s = class extends n {
	static properties = { focusable: {
		type: Boolean,
		reflect: !0
	} };
	constructor() {
		super(), this.focusable = !1;
	}
	static styles = [r, a`
    /* Shown by a positive :focus-within (a :not() around it would hide it from the simulated states too). */
    :host { display: inline-flex; flex: none; align-items: center; ${t} }
    :host([focusable]:focus-within) { ${e} }
  `];
	render() {
		return i`<slot></slot>`;
	}
};
o("bk-visually-hidden", s);
export { s as BkVisuallyHidden };
