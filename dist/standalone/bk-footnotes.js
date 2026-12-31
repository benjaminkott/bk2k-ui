import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/arrow-up-BebhA1Kr.js";
import { a, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { c, t as e } from "./chunks/i18n-CZhU98gG.js";
import { u as o } from "./chunks/footnotes-BwFAHOHN.js";
import { t as s } from "./chunks/styles-BzahBZEO.js";
import "./bk-footnotes-item.js";
// dist/i18n/parts/en/components/bk-footnotes.js
c("en", "components/bk-footnotes", { footnotes: "Footnotes" });
// dist/components/bk-footnotes.js
var n = class extends i {
	static properties = { label: {} };
	i18n = new e(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.role = "list";
	}
	connectedCallback() {
		super.connectedCallback(), o();
	}
	willUpdate() {
		this.internals.ariaLabel = this.label || this.i18n.t("footnotes");
	}
	static styles = [s, r`
    :host {
      display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: baseline; min-width: 0;
      column-gap: var(--bk-footnotes-gap, var(--bk-space-2));
      row-gap: var(--bk-footnotes-row-gap, var(--bk-space-1-5));
      font-size: var(--bk-footnotes-font-size, var(--bk-type-small)); line-height: var(--bk-line-height-body);
      color: var(--bk-footnotes-fg, var(--bk-text-muted));
    }
    /* The numbers of all notes share one column: the texts start on one line. */
    ::slotted(bk-footnotes-item) { --_bk-footnotes-subgrid: subgrid; --_bk-footnotes-gap: var(--bk-footnotes-gap, var(--bk-space-2)); }
  `];
	render() {
		return a`<slot></slot>`;
	}
};
t("bk-footnotes", n);
export { n as BkFootnotes };
