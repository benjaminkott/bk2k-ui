import "./chunks/tokens-DG-CTQUZ.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-DLf_4gxE.js";
import { t as i } from "./chunks/host-vars-DTKbhBPu.js";
import { r as a } from "./chunks/resolve-length-CoBb_GtV.js";
import { t as o } from "./chunks/styles-R5Ao6OjN.js";
// dist/components/bk-facts.js
var s = class extends t {
	static properties = {
		min: { reflect: !0 },
		layout: {
			reflect: !0,
			useDefault: !0
		}
	};
	constructor() {
		super(), this.layout = "columns", this.attachInternals().role = "list";
	}
	static styles = [o, n`
    :host {
      display: grid; min-width: 0;
      gap: var(--bk-facts-gap-block, var(--bk-space-4)) var(--bk-facts-gap-inline, var(--bk-space-5));
      grid-template-columns: repeat(auto-fit, minmax(min(var(--_bk-facts-min, var(--bk-facts-min, 160px)), 100%), 1fr));
    }
    /* One grid for all rows: the label column is as wide as the widest label, up to --bk-facts-label-width, and never
       leaves less than --bk-facts-rows-min for the value. Each item spans the columns as a subgrid: label, value, actions. */
    :host([layout="rows"]) { display: block; container-type: inline-size; }
    .rows { display: contents; }
    :host([layout="rows"]) .rows {
      display: grid;
      grid-template-columns: fit-content(max(min(var(--bk-facts-label-width, 60%), calc(100% - var(--bk-facts-rows-min, var(--bk-measure-min)))), var(--bk-measure-min) / 2)) minmax(0, 1fr) auto;
      column-gap: 0; row-gap: 0;
    }
    /* Private variables inherit into the items; an item reads them to lay out its row. */
    :host([layout="rows"]) ::slotted(bk-facts-item) {
      --_bk-facts-subgrid: subgrid; --_bk-facts-span: 1 / -1;
      --_bk-facts-col-gap: var(--bk-facts-gap-inline, var(--bk-space-5));
      --_bk-facts-pad: var(--bk-facts-row-gap, var(--bk-space-3));
    }
    :host([layout="rows"]) ::slotted(bk-facts-item:not(:first-child)) { border-block-start: var(--bk-border-width) solid var(--bk-facts-row-divider, var(--bk-line)); }
    /* A narrow list: the label and the actions share the first line, the value takes the line below at full width.
       A container query cannot read a token, so the breakpoint is fixed. */
    @container (inline-size < 24rem) {
      .rows { grid-template-columns: minmax(0, 1fr) auto !important; }
      ::slotted(bk-facts-item) { --_bk-facts-label-area: 1 / 1; --_bk-facts-actions-area: 1 / 2; --_bk-facts-value-area: 2 / 1 / 3 / -1; }
    }
  `];
	updated() {
		i(this, { "--_bk-facts-min": a(this.min) ? `var(--bk-width-${this.min})` : "" });
	}
	render() {
		return e`<div class="rows"><slot></slot></div>`;
	}
};
r("bk-facts", s);
export { s as BkFacts };
