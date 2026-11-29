import { o as e, p as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { t as i, v as a, y as o } from "./chunks/styles-BOJehZUz.js";
// dist/components/bk-visually-hidden.js
var s = class extends e {
	static properties = { focusable: {
		type: Boolean,
		reflect: !0
	} };
	constructor() {
		super(), this.focusable = !1;
	}
	static styles = [i, t`
    /* Shown by a positive :focus-within (a :not() around it would hide it from the simulated states too). */
    :host { display: inline-flex; flex: none; align-items: center; ${a} }
    :host([focusable]:focus-within) { ${o} }
  `];
	render() {
		return r`<slot></slot>`;
	}
};
n("bk-visually-hidden", s);
export { s as BkVisuallyHidden };
