import "./chunks/tokens-CMJc0nX-.js";
import { a as e, t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { t as r } from "./chunks/define-C0eNrWwq.js";
import { T as i, t as a, w as o } from "./chunks/styles-QZza-cKi.js";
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
