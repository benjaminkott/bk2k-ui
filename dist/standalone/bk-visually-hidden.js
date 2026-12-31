import "./chunks/tokens-B-dk20vn.js";
import { a, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { T as n, t as e, w as o } from "./chunks/styles-BzahBZEO.js";
// dist/components/bk-visually-hidden.js
var s = class extends i {
	static properties = { focusable: {
		type: Boolean,
		reflect: !0
	} };
	constructor() {
		super(), this.focusable = !1;
	}
	static styles = [e, r`
    /* Shown by a positive :focus-within (a :not() around it would hide it from the simulated states too). */
    :host { display: inline-flex; flex: none; align-items: center; ${o} }
    :host([focusable]:focus-within) { ${n} }
  `];
	render() {
		return a`<slot></slot>`;
	}
};
t("bk-visually-hidden", s);
export { s as BkVisuallyHidden };
