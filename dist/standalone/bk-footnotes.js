import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/i18n-DFfGgd3d.js";
import { t as i } from "./chunks/define-BITyXiYW.js";
import { u as a } from "./chunks/footnotes-BeisMxLk.js";
import { t as o } from "./chunks/styles-CaeyhYDA.js";
import "./bk-footnotes-item.js";
// dist/components/bk-footnotes.js
var s = class extends t {
	static properties = { label: {} };
	i18n = new r(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.role = "list";
	}
	connectedCallback() {
		super.connectedCallback(), a();
	}
	willUpdate() {
		this.internals.ariaLabel = this.label || this.i18n.t("footnotes");
	}
	static styles = [o, n`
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
i("bk-footnotes", s);
export { s as BkFootnotes };
