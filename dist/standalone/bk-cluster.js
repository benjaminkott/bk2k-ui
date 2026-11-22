import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
// dist/components/bk-cluster.js
var i = class extends e {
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
	static styles = t`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. inherit = as if it weren't there. */
    :host { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-cluster-gap, var(--bk-space-cluster)); min-width: 0; text-align: inherit !important; }
    :host([hidden]) { display: none; }
    :host([nowrap]) { flex-wrap: nowrap; }
    /* One line, and one part gives way: the text that may be cut (truncate) takes the whole loss, the rest keeps its
       width. A text that is cut only last (data-bar-uncut) gives way after the others. */
    /* The ratio is large on purpose: a loss of a fraction of a pixel already shows an ellipsis. The smaller factor
       is 1, not a fraction: factors that add up to less than 1 take only a part of the loss, and the row overflows. */
    :host([nowrap]) ::slotted([truncate]) { flex-shrink: 10000000; min-width: 0; }
    :host([nowrap]) ::slotted([truncate][data-bar-uncut]) { flex-shrink: 1; }
    :host([nowrap]:state(cut)) ::slotted(:not([truncate])) { flex-shrink: 0; }
    :host([align="start"]) { align-items: flex-start; }
    :host([align="end"]) { align-items: flex-end; }
    :host([align="baseline"]) { align-items: baseline; }
    :host([align="stretch"]) { align-items: stretch; }
  `;
	internals = this.attachInternals();
	onSlotChange(e) {
		e.target.assignedElements().some((e) => e.hasAttribute("truncate")) ? this.internals.states.add("cut") : this.internals.states.delete("cut");
	}
	render() {
		return n`<slot @slotchange=${this.onSlotChange}></slot>`;
	}
};
r("bk-cluster", i);
export { i as BkCluster };
