import "./chunks/look-DOEVNJBy.js";
import { B as e, K as t, V as n, Y as r, _ as i, ct as a, it as o } from "./chunks/base-s3v2ML2a.js";
// dist/components/bk-visually-hidden.js
var s = class extends r {
	static properties = { focusable: {
		type: Boolean,
		reflect: !0
	} };
	constructor() {
		super(), this.focusable = !1;
	}
	static styles = [i, a`
    /* Shown by a positive :focus-within (a :not() around it would hide it from the simulated states too). */
    :host { display: inline-flex; flex: none; align-items: center; ${e} }
    :host([focusable]:focus-within) { ${n} }
  `];
	render() {
		return o`<slot></slot>`;
	}
};
t("bk-visually-hidden", s);
export { s as BkVisuallyHidden };
