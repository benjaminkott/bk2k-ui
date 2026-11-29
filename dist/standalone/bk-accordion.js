import { o as e, p as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { t as i } from "./chunks/styles-BOJehZUz.js";
import { BkAccordionItem as a } from "./bk-accordion-item.js";
// dist/components/bk-accordion.js
var o = class extends e {
	static properties = {
		multiple: {
			type: Boolean,
			reflect: !0
		},
		variant: { reflect: !0 },
		density: { reflect: !0 }
	};
	constructor() {
		super(), this.multiple = !1, this.variant = "divided", this.density = "default", this.addEventListener("toggle", (e) => this.onToggle(e), { capture: !0 }), this.addEventListener("keydown", (e) => this.onKeydown(e));
	}
	static styles = [i, t`
    :host { display: block; border-block-start: var(--bk-border-width) solid var(--bk-accordion-border, var(--bk-line)); }
    /* The items read these: the block padding of their button and content, and their hairline. */
    :host([density="compact"]) { --_accordion-pad: var(--bk-row-pad-default); --_accordion-pad-inline: var(--bk-row-pad-inline); }
    :host([density="comfortable"]) { --_accordion-pad: var(--bk-space-4); }
    :host([variant="plain"]) {
      display: flex; flex-direction: column; gap: var(--bk-accordion-gap-rows, var(--bk-row-spacing));
      border-block-start: 0; --_accordion-line: 0px; --_accordion-inset: 0px;
      --_accordion-title-wrap: nowrap; --_accordion-weight: var(--bk-weight-regular);
      --_accordion-chevron-order: -1; --_accordion-chevron-closed: -90deg; --_accordion-chevron-open: 0deg;
      /* Like in a tree, what a row opens to starts after its chevron. */
      --_accordion-content-indent: calc(var(--bk-icon-md) + var(--bk-accordion-gap, var(--bk-space-2)));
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
		let n = this.items.filter((e) => !e.disabled), r = n.findIndex((t) => t.contains(e.target) || t === e.target);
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
		return r`<slot></slot>`;
	}
};
n("bk-accordion", o);
export { o as BkAccordion };
