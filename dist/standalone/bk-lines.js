import "./chunks/tokens-BXQvk0pX.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-BZgD7KXX.js";
// dist/components/bk-lines.js
var i = class extends t {
	static properties = { align: { reflect: !0 } };
	static styles = n`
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
