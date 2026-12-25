import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-C2e-ppTw.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/arrow-up-BebhA1Kr.js";
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as e } from "./chunks/i18n-PfFKELlG.js";
import { t as o } from "./chunks/define-C1_30Ewy.js";
import { u as s } from "./chunks/footnotes-BwFAHOHN.js";
import { t as r } from "./chunks/styles-BFPFCrrC.js";
import "./bk-footnotes-item.js";
// dist/i18n/parts/load/components/bk-footnotes.js
l("en", "components/bk-footnotes", { footnotes: "Footnotes" }), c("components/bk-footnotes", { de: () => import("./chunks/bk-footnotes-DhQdWRZh.js") });
// dist/components/bk-footnotes.js
var i = class extends t {
	static properties = { label: {} };
	i18n = new e(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.role = "list";
	}
	connectedCallback() {
		super.connectedCallback(), s();
	}
	willUpdate() {
		this.internals.ariaLabel = this.label || this.i18n.t("footnotes");
	}
	static styles = [r, n`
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
o("bk-footnotes", i);
export { i as BkFootnotes };
