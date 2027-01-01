import "./chunks/look-DOEVNJBy.js";
import "./chunks/heading-text-R9CDVeNx.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/parts-Ck7O1K0a.js";
import "./chunks/icons-shared-CPoecUeC.js";
import { K as e, Y as t, _ as n, ct as r, it as i } from "./chunks/base-BmP-RTiA.js";
import { BkAccordionItem as a } from "./bk-accordion-item.js";
// dist/components/bk-accordion.js
var o = class extends t {
	static properties = {
		multiple: {
			type: Boolean,
			reflect: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	constructor() {
		super(), this.multiple = !1, this.variant = "divided", this.addEventListener("toggle", (e) => this.onToggle(e), { capture: !0 }), this.addEventListener("keydown", (e) => this.onKeydown(e));
	}
	static styles = [n, r`
    :host { display: block; border-block-start: var(--_bk-accordion-edge-start, var(--bk-border-width)) solid var(--bk-accordion-border, var(--bk-line)); }
    /* A container without padding sets the two edges to 0: its own border is the outer line, also around its corners. */
    :host(:not([variant="plain"])) ::slotted(bk-accordion-item:last-child) { border-block-end-width: var(--_bk-accordion-edge-end, var(--bk-border-width)); }
    /* The items read these: the block padding of their button and content, and their hairline. */
    :host([variant="plain"]) {
      display: flex; flex-direction: column; gap: var(--bk-accordion-gap-rows, var(--bk-row-spacing));
      border-block-start: 0; --_bk-accordion-line: 0px; --_bk-accordion-inset: 0px;
      --_bk-accordion-title-wrap: nowrap; --_bk-accordion-weight: var(--bk-weight-regular);
      --_bk-accordion-chevron-order: -1; --_bk-accordion-chevron-closed: -90deg; --_bk-accordion-chevron-open: 0deg;
      /* Like in a tree, what a row opens to starts after its chevron. */
      --_bk-accordion-content-indent: calc(var(--bk-icon-md) + var(--bk-accordion-gap, var(--bk-space-2)));
    }
  `];
	get items() {
		return [...this.children].filter((e) => e instanceof a);
	}
	onToggle(e) {
		let t = e.target;
		if (!this.multiple && t instanceof a && t.parentElement === this && t.open) for (let e of this.items) e !== t && e.toggle(!1);
	}
	onKeydown(e) {
		let t = e.composedPath()[0];
		if (!(t instanceof HTMLElement) || t.getAttribute("part") !== "trigger") return;
		let n = this.items.filter((e) => !e.disabled), r = n.findIndex((e) => e.shadowRoot === t.getRootNode());
		if (r < 0) return;
		let i = n.length - 1, a = {
			ArrowDown: r === i ? 0 : r + 1,
			ArrowUp: r === 0 ? i : r - 1,
			Home: 0,
			End: i
		}[e.key];
		a !== void 0 && (e.preventDefault(), n[a].focus());
	}
	render() {
		return i`<slot></slot>`;
	}
};
e("bk-accordion", o);
export { o as BkAccordion };
