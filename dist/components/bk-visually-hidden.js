import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base, srOnlyRules, srOnlyShownRules } from "../internal/styles.js";
class BkVisuallyHidden extends BkElement {
  static properties = {
    focusable: { type: Boolean, reflect: true }
  };
  constructor() {
    super();
    this.focusable = false;
  }
  static styles = [base, css`
    /* Shown by a positive :focus-within (a :not() around it would hide it from the simulated states too). */
    :host { display: inline-flex; flex: none; align-items: center; ${srOnlyRules} }
    :host([focusable]:focus-within) { ${srOnlyShownRules} }
  `];
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-visually-hidden", BkVisuallyHidden);
export {
  BkVisuallyHidden
};
//# sourceMappingURL=bk-visually-hidden.js.map
