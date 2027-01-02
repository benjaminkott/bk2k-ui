import "./chunks/look-DOEVNJBy.js";
import { L as e, X as t, at as n, lt as r, q as i } from "./chunks/base-BHYrK8c5.js";
// dist/components/bk-lines.js
var a = class extends t {
	static properties = { align: { reflect: !0 } };
	static styles = [e, r`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. inherit = as if it weren't there. */
    :host { display: flex; flex-direction: column; gap: var(--bk-lines-gap, var(--bk-space-lines)); min-width: 0; text-align: inherit !important; }
    :host([hidden]) { display: none; }
    :host([align="start"]) { align-items: flex-start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: flex-end; }
  `];
	render() {
		return n`<slot></slot>`;
	}
};
i("bk-lines", a);
export { a as BkLines };
