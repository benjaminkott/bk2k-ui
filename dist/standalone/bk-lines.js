import "./chunks/tokens-ddP0ebZQ.js";
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { b as r } from "./chunks/styles-BFPFCrrC.js";
import { t as i } from "./chunks/define-WfZfIn-y.js";
// dist/components/bk-lines.js
var e = class extends t {
	static properties = { align: { reflect: !0 } };
	static styles = [r, n`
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
i("bk-lines", e);
export { e as BkLines };
