import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { base } from "../internal/styles.js";
import "./bk-steps-item.js";
class BkSteps extends LitElement {
  static properties = {
    orientation: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    label: {}
  };
  internals = this.attachInternals();
  constructor() {
    super();
    this.orientation = "vertical";
    this.variant = "default";
    this.label = "";
    this.internals.role = "list";
  }
  static styles = [base, css`
    /* The steps read these private variables; their own tokens still win. */
    :host {
      display: block;
      --_bk-steps-m: var(--bk-icon-lg); --_bk-steps-icon: var(--bk-icon-sm); --_bk-steps-sp: var(--bk-space-flow);
      --_bk-steps-title: var(--bk-type-body); --_bk-steps-line-min: var(--bk-space-2);
    }
    .list { display: flex; flex-direction: column; }
    :host([orientation="horizontal"]) { container-type: inline-size; }
    @container (min-width: 32rem) { :host([orientation="horizontal"]) .list { flex-direction: row; align-items: flex-start; } }
  `];
  willUpdate(changed) {
    super.willUpdate(changed);
    this.internals.ariaLabel = this.label || null;
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("orientation") || changed.has("variant"))
      this.refreshSteps();
  }
  /** Steps read their number, direction and variant from the list: render them again when one of them changes. */
  refreshSteps() {
    let count = 0;
    for (const el of this.children)
      if (el.localName === "bk-steps-item") {
        count++;
        el.requestUpdate();
      }
    setHostVars(this, { "--_bk-steps-count": String(Math.max(count, 1)) });
  }
  render() {
    return html`<div class="list" part="base"><slot @slotchange=${this.refreshSteps}></slot></div>`;
  }
}
define("bk-steps", BkSteps);
export {
  BkSteps
};
//# sourceMappingURL=bk-steps.js.map
