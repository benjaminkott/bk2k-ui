import "./chunks/tokens-BXQvk0pX.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-BZgD7KXX.js";
import { C as i, S as a, t as o } from "./chunks/styles-DzVYD2W_.js";
// dist/components/bk-visually-hidden.js
var s = class extends t {
	static properties = { focusable: {
		type: Boolean,
		reflect: !0
	} };
	constructor() {
		super(), this.focusable = !1;
	}
	static styles = [o, n`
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
