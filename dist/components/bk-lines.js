import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { layoutItems } from "../internal/styles.js";
import { define } from "../internal/define.js";
class BkLines extends BkElement {
  static properties = {
    align: { reflect: true }
  };
  static styles = [layoutItems, css`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. inherit = as if it weren't there. */
    :host { display: flex; flex-direction: column; gap: var(--bk-lines-gap, var(--bk-space-lines)); min-width: 0; text-align: inherit !important; }
    :host([hidden]) { display: none; }
    :host([align="start"]) { align-items: flex-start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: flex-end; }
  `];
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-lines", BkLines);
export {
  BkLines
};
//# sourceMappingURL=bk-lines.js.map
