import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/heading-text-Cp_RHsTh.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-DN_l7IzC.js";
import "./chunks/state-D6tbJjnn.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-DJmsIw8J.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-CWjK4kmD.js";
import { t as i } from "./chunks/styles-R5Ao6OjN.js";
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
	static styles = [i, n`
    :host { display: block; border-block-start: var(--bk-border-width) solid var(--bk-accordion-border, var(--bk-line)); }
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
		return e`<slot></slot>`;
	}
};
r("bk-accordion", o);
export { o as BkAccordion };
