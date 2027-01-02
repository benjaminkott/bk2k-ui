import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-DByvcmBg.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import { X as e, _ as o, at as n, c, lt as i, q as a, t } from "./chunks/base-BHYrK8c5.js";
import { u as s } from "./chunks/footnotes-BOg-3sg5.js";
import "./bk-footnotes-item.js";
// dist/i18n/parts/en/components/bk-footnotes.js
c("en", "components/bk-footnotes", { footnotes: "Footnotes" });
// dist/components/bk-footnotes.js
var r = class extends e {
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
	static styles = [o, i`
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
		return n`<slot></slot>`;
	}
};
a("bk-footnotes", r);
export { r as BkFootnotes };
