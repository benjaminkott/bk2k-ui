import "./chunks/tokens-B-dk20vn.js";
import { a, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { b as n } from "./chunks/styles-BzahBZEO.js";
// dist/components/bk-lines.js
var e = class extends i {
	static properties = { align: { reflect: !0 } };
	static styles = [n, r`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. inherit = as if it weren't there. */
    :host { display: flex; flex-direction: column; gap: var(--bk-lines-gap, var(--bk-space-lines)); min-width: 0; text-align: inherit !important; }
    :host([hidden]) { display: none; }
    :host([align="start"]) { align-items: flex-start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: flex-end; }
  `];
	render() {
		return a`<slot></slot>`;
	}
};
t("bk-lines", e);
export { e as BkLines };
