import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-nYcWf8OA.js";
// dist/components/bk-lines.js
var i = class extends n {
	static properties = { align: { reflect: !0 } };
	static styles = t`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. inherit = as if it weren't there. */
    :host { display: flex; flex-direction: column; gap: var(--bk-lines-gap, var(--bk-space-lines)); min-width: 0; text-align: inherit !important; }
    :host([hidden]) { display: none; }
    :host([align="start"]) { align-items: flex-start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: flex-end; }
  `;
	render() {
		return e`<slot></slot>`;
	}
};
r("bk-lines", i);
export { i as BkLines };
