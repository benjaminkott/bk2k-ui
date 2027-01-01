import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { BkAccordionItem } from "./bk-accordion-item.js";
class BkAccordion extends BkElement {
  static properties = {
    multiple: { type: Boolean, reflect: true },
    variant: { reflect: true, useDefault: true }
  };
  constructor() {
    super();
    this.multiple = false;
    this.variant = "divided";
    this.addEventListener("toggle", (e) => this.onToggle(e), { capture: true });
    this.addEventListener("keydown", (e) => this.onKeydown(e));
  }
  static styles = [base, css`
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
    return [...this.children].filter((c) => c instanceof BkAccordionItem);
  }
  onToggle(e) {
    const item = e.target;
    if (this.multiple || !(item instanceof BkAccordionItem) || item.parentElement !== this || !item.open)
      return;
    for (const other of this.items)
      if (other !== item)
        other.toggle(false);
  }
  onKeydown(e) {
    const origin = e.composedPath()[0];
    if (!(origin instanceof HTMLElement) || origin.getAttribute("part") !== "trigger")
      return;
    const buttons = this.items.filter((i) => !i.disabled);
    const current = buttons.findIndex((i) => i.shadowRoot === origin.getRootNode());
    if (current < 0)
      return;
    const last = buttons.length - 1;
    const next = { ArrowDown: current === last ? 0 : current + 1, ArrowUp: current === 0 ? last : current - 1, Home: 0, End: last }[e.key];
    if (next === void 0)
      return;
    e.preventDefault();
    buttons[next].focus();
  }
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-accordion", BkAccordion);
export {
  BkAccordion
};
//# sourceMappingURL=bk-accordion.js.map
