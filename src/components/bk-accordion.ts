import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { BkAccordionItem } from "./bk-accordion-item.js";

/**
 * Stacked sections that show and hide their content: FAQs, settings groups, long forms in parts.
 * It contains `<bk-accordion-item>`s, separated by hairlines, and has no surface of its own. Put it in a
 * `<bk-card>` or `<bk-surface>` for a frame. With `padding="none"` the rows reach the edges of the frame. Then the
 * border of the frame replaces the hairline above the first and below the last item.
 *
 * ```html
 * <bk-accordion>
 *   <bk-accordion-item heading="Is it accessible?" open>Yes, it follows the WAI-ARIA pattern.</bk-accordion-item>
 *   <bk-accordion-item heading="Can I theme it?">Every value is a token.</bk-accordion-item>
 * </bk-accordion>
 * ```
 *
 * `variant="plain"` has no hairlines. It is a list of rows that open (tasks, logs, files). Each row
 * has the hover of a row, one line in the regular weight, and a title that ends in an ellipsis. The
 * chevron is at the start, like in a tree, so rows with and without actions align. The content that
 * a row opens starts after the chevron.
 *
 * One item is open at a time: when the user opens an item, the others close. With `multiple` the items open
 * independently. The user can close each item again.
 *
 * Keyboard (APG accordion): Tab moves the focus through the buttons. Enter and Space toggle an item. Arrow Down and
 * Arrow Up move the focus to the next or previous button (wrapping). Home and End move it to the first or last button.
 *
 * @slot - The `<bk-accordion-item>`s.
 * @cssprop --bk-accordion-border - Hairline under each item and above the first (default --bk-line). A container without padding hides the two outer ones.
 * @cssprop --bk-accordion-gap-rows - Space between the items of `variant="plain"` (default --bk-row-spacing).
 *
 * @tag bk-accordion
 * @keyboard Tab - Move through the headers.
 * @keyboard Enter, Space - Expand or collapse the focused item.
 * @keyboard ↓, ↑ - Move to the next or previous header (wrapping).
 * @keyboard Home, End - Move to the first or last header.
 * @a11y WAI-ARIA APG accordion: each header is a button with `aria-expanded` that controls its panel.
 */
export class BkAccordion extends BkElement {
  static properties = {
    multiple: { type: Boolean, reflect: true },
    variant: { reflect: true, useDefault: true },
  };

  /** The items open independently, not one at a time. */
  declare multiple: boolean;
  /** `divided`: hairlines between the items. `plain`: no hairlines, rows with a gap between them. */
  declare variant: "divided" | "plain";

  constructor() {
    super();
    this.multiple = false;
    this.variant = "divided";
    // `toggle` doesn't bubble, but capture listeners on ancestors still see it.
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

  private get items() {
    return [...this.children].filter((c): c is BkAccordionItem => c instanceof BkAccordionItem);
  }

  private onToggle(e: Event) {
    const item = e.target;
    if (this.multiple || !(item instanceof BkAccordionItem) || item.parentElement !== this || !item.open) return;
    for (const other of this.items) if (other !== item) other.toggle(false);
  }

  private onKeydown(e: KeyboardEvent) {
    // Only the trigger of an item of this accordion: a control in a panel (a select, a slider) keeps its arrow keys.
    const origin = e.composedPath()[0];
    if (!(origin instanceof HTMLElement) || origin.getAttribute("part") !== "trigger") return;
    const buttons = this.items.filter((i) => !i.disabled);
    const current = buttons.findIndex((i) => i.shadowRoot === origin.getRootNode());
    if (current < 0) return;
    const last = buttons.length - 1;
    const next = { ArrowDown: current === last ? 0 : current + 1, ArrowUp: current === 0 ? last : current - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    buttons[next].focus();
  }

  render() {
    return html`<slot></slot>`;
  }
}

define("bk-accordion", BkAccordion);

declare global {
  interface HTMLElementTagNameMap { "bk-accordion": BkAccordion; }
}
