import { css } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
class BkNavDivider extends BkElement {
  static properties = {
    horizontal: { type: Boolean }
  };
  /** The role, the hidden state and the state `horizontal`: the host has only the attributes of the app. */
  internals = this.attachInternals();
  constructor() {
    super();
    this.internals.role = "none";
    this.internals.ariaHidden = "true";
    this.horizontal = false;
  }
  connectedCallback() {
    super.connectedCallback();
    const nav = this.closest("bk-nav");
    this.horizontal = !!nav?.horizontal;
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (this.horizontal)
      this.internals.states.add("horizontal");
    else
      this.internals.states.delete("horizontal");
  }
  static styles = [base, css`
    :host {
      display: block; flex: none; align-self: stretch; block-size: var(--bk-border-width);
      margin-block: calc(var(--bk-nav-divider-spacing, var(--bk-space-2)) - var(--bk-nav-gap, var(--bk-row-spacing)));
      margin-inline: var(--bk-nav-divider-inset, var(--bk-space-1));
      background: var(--bk-nav-divider-color, var(--bk-nav-group-guide, var(--bk-line)));
    }
    :host(:state(horizontal)) {
      inline-size: var(--bk-border-width); block-size: var(--bk-nav-divider-length, var(--bk-icon-md)); align-self: center;
      margin-block: 0;
      margin-inline: calc(var(--bk-nav-divider-spacing, var(--bk-space-2)) - var(--bk-nav-horizontal-gap, var(--bk-space-1)));
    }
    @media (forced-colors: active) { :host { background: CanvasText; } }
  `];
}
define("bk-nav-divider", BkNavDivider);
export {
  BkNavDivider
};
//# sourceMappingURL=bk-nav-divider.js.map
