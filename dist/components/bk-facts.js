import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
class BkFacts extends LitElement {
  static properties = { min: { reflect: true }, layout: { reflect: true, useDefault: true } };
  constructor() {
    super();
    this.layout = "columns";
    this.attachInternals().role = "list";
  }
  static styles = [base, css`
    :host {
      display: grid; min-width: 0;
      gap: var(--bk-facts-gap-block, var(--bk-space-4)) var(--bk-facts-gap-inline, var(--bk-space-5));
      grid-template-columns: repeat(auto-fit, minmax(min(var(--bk-facts-min, 160px), 100%), 1fr));
    }
    :host([layout="rows"]) { display: block; }
    /* Private variables inherit into the items; an item reads them to lay out its row. The value wraps below the label
       when the row is narrower than the label plus --bk-facts-rows-min. */
    :host([layout="rows"]) ::slotted(bk-facts-item) {
      --_bk-facts-display: flex;
      --_bk-facts-label-flex: 1 0 var(--bk-facts-label-width, 30%);
      --_bk-facts-value-flex: 1000 1 var(--bk-facts-rows-min, var(--bk-measure-min));
      --_bk-facts-pad: var(--bk-facts-row-gap, var(--bk-space-3));
      --_bk-facts-col-gap: var(--bk-facts-gap-inline, var(--bk-space-5));
    }
    :host([layout="rows"]) ::slotted(bk-facts-item:not(:first-child)) { border-block-start: var(--bk-border-width) solid var(--bk-facts-row-divider, var(--bk-line)); }
  `];
  updated() {
    this.min ? this.style.setProperty("--bk-facts-min", this.min) : this.style.removeProperty("--bk-facts-min");
  }
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-facts", BkFacts);
export {
  BkFacts
};
//# sourceMappingURL=bk-facts.js.map
