import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
class BkStack extends LitElement {
  static properties = {
    align: { reflect: true }
  };
  static styles = css`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. inherit = as if it weren't there. */
    :host { display: flex; flex-direction: column; gap: var(--bk-stack-gap, var(--bk-space-flow)); min-width: 0; text-align: inherit !important; align-items: var(--_bk-page-section-items, normal); }
    :host([hidden]) { display: none; }
    :host([align="start"]) { align-items: flex-start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: flex-end; }
    /* A grid counts its columns from its width: it takes the whole width, also in a centred stack (a centred band). */
    ::slotted(bk-grid) { align-self: stretch; }
  `;
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-stack", BkStack);
export {
  BkStack
};
//# sourceMappingURL=bk-stack.js.map
