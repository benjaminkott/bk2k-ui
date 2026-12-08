import "./chunks/tokens-D0Kf98Cj.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/host-vars-DTKbhBPu.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-CAhzoQs_.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/arrow-up-BfHTuP3c.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { c as r, l as i, t as a } from "./chunks/i18n-BcvrIcOe.js";
import { t as o } from "./chunks/define-CBhrubD1.js";
import { u as s } from "./chunks/footnotes-BeisMxLk.js";
import { t as c } from "./chunks/styles-DzVYD2W_.js";
import "./bk-footnotes-item.js";
// dist/i18n/parts/load/components/bk-footnotes.js
i("en", "components/bk-footnotes", { footnotes: "Footnotes" }), r("components/bk-footnotes", { de: () => import("./chunks/bk-footnotes-BI9NODJU.js") });
// dist/components/bk-footnotes.js
var l = class extends t {
	static properties = { label: {} };
	i18n = new a(this);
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
	static styles = [c, n`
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
		return e`<slot></slot>`;
	}
};
o("bk-footnotes", l);
export { l as BkFootnotes };
