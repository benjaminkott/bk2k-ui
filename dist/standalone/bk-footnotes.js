import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-_JV9Pund.js";
import "./chunks/parts-Dij-JSZL.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
import { K as e, Y as o, _ as n, c, ct as i, it as a, t } from "./chunks/base-s3v2ML2a.js";
import { u as s } from "./chunks/footnotes-BCGVlNqx.js";
import "./bk-footnotes-item.js";
// dist/i18n/parts/en/components/bk-footnotes.js
c("en", "components/bk-footnotes", { footnotes: "Footnotes" });
// dist/components/bk-footnotes.js
var r = class extends o {
	static properties = { label: {} };
	i18n = new t(this);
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
	static styles = [n, i`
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
e("bk-footnotes", r);
export { r as BkFootnotes };
