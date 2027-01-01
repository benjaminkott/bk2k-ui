import "./chunks/look-DOEVNJBy.js";
import { I as e, K as t, Y as n, ct as r, it as i } from "./chunks/base-DaKMC_vQ.js";
// dist/components/bk-lines.js
var a = class extends n {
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
		return i`<slot></slot>`;
	}
};
t("bk-lines", a);
export { a as BkLines };
