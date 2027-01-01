import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { layoutItems } from "../internal/styles.js";
import { lightDom, childrenObserver } from "../internal/server.js";
import { define } from "../internal/define.js";
const CONTAINERS = /* @__PURE__ */ new Set(["bk-card", "bk-surface", "bk-panel"]);
class BkStack extends BkElement {
  static properties = {
    align: { reflect: true }
  };
  internals = this.attachInternals();
  /** Only a change of the children themselves counts: a stack can contain the whole page, and something in it changes all the time. */
  content = childrenObserver(this, () => this.look());
  connectedCallback() {
    super.connectedCallback();
    this.content.observe(this, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["hidden", "slot"] });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.content.disconnect();
  }
  willUpdate() {
    this.look();
  }
  /** Whether the stack contains only cards, surfaces or panels: they stand further apart. */
  look() {
    const items = [...lightDom(this)?.children ?? []].filter((el) => !el.hasAttribute("hidden") && !(el.getAttribute("slot") ?? ""));
    const text = [...lightDom(this)?.childNodes ?? []].some((node) => node.nodeType === 3 && !!node.textContent?.trim());
    if (!text && items.length > 0 && items.every((el) => CONTAINERS.has(el.localName)))
      this.internals.states.add("containers");
    else
      this.internals.states.delete("containers");
  }
  static styles = [layoutItems, css`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. inherit = as if it weren't there. */
    :host { display: flex; flex-direction: column; gap: var(--bk-stack-gap, var(--bk-space-flow)); min-width: 0; text-align: inherit !important; align-items: var(--_bk-page-section-items, normal); }
    :host(:state(containers)) { gap: var(--bk-stack-gap, calc(2.5 * var(--bk-page-space, calc(var(--bk-space-components) / 2.5)))); }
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
export {
  BkStack
};
//# sourceMappingURL=bk-stack.js.map
