import { LitElement, css, html } from "lit";
import { layoutItems } from "../internal/styles.js";
import { define } from "../internal/define.js";

/**
 * Vertical layout: children in a column with even gaps. The basic building block for page
 * sections, forms and card bodies.
 *
 * With an alignment other than `stretch` (also in a centred `<bk-page-section>`), a `<bk-grid>` in the stack uses the
 * whole width: it needs the width for its columns.
 *
 * Native headings and paragraphs need no margin reset: the layout supplies their spacing.
 *
 * @slot - The stacked children.
 * @cssprop --bk-stack-gap - Gap between children (default --bk-space-flow). Spacing is global: there is no gap for one element. Change the role token or this token in CSS.
 *
 * @tag bk-stack
 */
export class BkStack extends LitElement {
  static properties = {
    align: { reflect: true },
  };

  /** Cross-axis alignment: `stretch` (default), `start`, `center`, `end`. */
  declare align: "stretch" | "start" | "center" | "end" | undefined;

  static styles = [layoutItems, css`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. inherit = as if it weren't there. */
    :host { display: flex; flex-direction: column; gap: var(--bk-stack-gap, var(--bk-space-flow)); min-width: 0; text-align: inherit !important; align-items: var(--_bk-page-section-items, normal); }
    :host([hidden]) { display: none; }
    :host([align="start"]) { align-items: flex-start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: flex-end; }
    /* A grid counts its columns from its width: it takes the whole width, also in a centred stack (a centred band). */
    ::slotted(bk-grid) { align-self: stretch; }
  `];

  render() {
    return html`<slot></slot>`;
  }
}

define("bk-stack", BkStack);

declare global {
  interface HTMLElementTagNameMap { "bk-stack": BkStack; }
}
