import "./chunks/tokens-bv_cwaDR.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-Bn9pvQ8I.js";
// dist/components/bk-cluster.js
var i = class extends t {
	static properties = {
		align: { reflect: !0 },
		nowrap: {
			type: Boolean,
			reflect: !0
		}
	};
	constructor() {
		super(), this.nowrap = !1;
	}
	static styles = n`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. inherit = as if it weren't there. */
    :host { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-cluster-gap, var(--bk-space-cluster)); min-width: 0;
      /* A centred band (bk-page-section align="center") sets it for the rows in it. */
      justify-content: var(--_bk-page-section-justify, normal); text-align: inherit !important; }
    :host([hidden]) { display: none; }
    :host([nowrap]) { flex-wrap: nowrap; }
    /* One line, and one part gives way: the text that can be cut (truncate) takes the whole loss, the rest keeps its
       width. A text that is cut only last (data-bar-uncut) gives way after the others. */
    /* The ratio is large on purpose: a loss of a fraction of a pixel already shows an ellipsis. The smaller factor
       is 1, not a fraction: factors that add up to less than 1 take only a part of the loss, and the row overflows. */
    :host([nowrap]) ::slotted([overflow="ellipsis"]) { flex-shrink: 10000000; min-width: 0; }
    :host([nowrap]) ::slotted([overflow="ellipsis"][data-bar-uncut]) { flex-shrink: 1; }
    :host([nowrap]:state(cut)) ::slotted(:not([overflow="ellipsis"])) { flex-shrink: 0; }
    :host([align="start"]) { align-items: flex-start; }
    :host([align="end"]) { align-items: flex-end; }
    :host([align="baseline"]) { align-items: baseline; }
    :host([align="stretch"]) { align-items: stretch; }
  `;
	internals = this.attachInternals();
	onSlotChange(e) {
		e.target.assignedElements().some((e) => e.hasAttribute("truncate") || e.getAttribute("overflow") === "ellipsis") ? this.internals.states.add("cut") : this.internals.states.delete("cut");
	}
	render() {
		return e`<slot @slotchange=${this.onSlotChange}></slot>`;
	}
};
r("bk-cluster", i);
export { i as BkCluster };
