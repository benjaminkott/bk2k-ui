import "./chunks/tokens-DZe6--6p.js";
import "./chunks/heading-text-Cdo9kTAz.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-B-7Hzpj4.js";
import "./chunks/state-CaskPMOf.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CDEzmyIB.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/define-BzWimtG1.js";
import { t as i } from "./chunks/styles-BzahBZEO.js";
import { BkAccordionItem as e } from "./bk-accordion-item.js";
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
		super(), this.multiple = !1, this.variant = "divided", this.addEventListener("toggle", (a) => this.onToggle(a), { capture: !0 }), this.addEventListener("keydown", (a) => this.onKeydown(a));
	}
	static styles = [i, n`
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
		return [...this.children].filter((a) => a instanceof e);
	}
	onToggle(a) {
		let t = a.target;
		if (!this.multiple && t instanceof e && t.parentElement === this && t.open) for (let a of this.items) a !== t && a.toggle(!1);
	}
	onKeydown(a) {
		let t = a.composedPath()[0];
		if (!(t instanceof HTMLElement) || t.getAttribute("part") !== "trigger") return;
		let n = this.items.filter((a) => !a.disabled), r = n.findIndex((a) => a.shadowRoot === t.getRootNode());
		if (r < 0) return;
		let i = n.length - 1, e = {
			ArrowDown: r === i ? 0 : r + 1,
			ArrowUp: r === 0 ? i : r - 1,
			Home: 0,
			End: i
		}[a.key];
		e !== void 0 && (a.preventDefault(), n[e].focus());
	}
	render() {
		return a`<slot></slot>`;
	}
};
r("bk-accordion", o);
export { o as BkAccordion };
