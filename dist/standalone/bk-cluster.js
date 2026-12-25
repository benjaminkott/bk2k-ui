import "./chunks/tokens-yUStV4Ic.js";
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { b as r } from "./chunks/styles-X0gPQvC3.js";
import { a as e, i, t as o } from "./chunks/define-bCbYtSG7.js";
// dist/components/bk-cluster.js
var s = class extends t {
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
	static styles = [r, n`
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
  `];
	internals = this.attachInternals();
	content = e((a) => {
		a.some((a) => a.target === this || a.target.parentNode === this) && this.requestUpdate();
	});
	connectedCallback() {
		super.connectedCallback(), this.content.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"overflow",
				"truncate",
				"hidden",
				"slot"
			]
		}), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.content.disconnect();
	}
	willUpdate() {
		[...i(this)?.children ?? []].some((a) => !a.hasAttribute("hidden") && !(a.getAttribute("slot") ?? "") && (a.hasAttribute("truncate") || a.getAttribute("overflow") === "ellipsis")) ? this.internals.states.add("cut") : this.internals.states.delete("cut");
	}
	render() {
		return a`<slot></slot>`;
	}
};
o("bk-cluster", s);
export { s as BkCluster };
