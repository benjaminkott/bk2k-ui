import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
class BkTabsPanel extends BkElement {
  static properties = {
    value: { reflect: true, useDefault: true }
  };
  internals = this.attachInternals();
  constructor() {
    super();
    this.value = "";
    this.internals.role = "tabpanel";
  }
  /** `<bk-tabs>` calls it on each update: the tab that names the panel (`null`: none). An app does not call it. */
  setTab(tab) {
    this.internals.ariaLabelledByElements = tab ? [tab] : null;
  }
  static styles = [base, css`
    :host {
      display: block; min-width: 0;
      padding: var(--bk-tabs-panel-padding, var(--_bk-tabs-panel-padding, var(--bk-space-4) 0 0));
      border-radius: var(--bk-radius-xs);
    }
    /* Closed: hidden="until-found" skips the content but find-in-page and #fragment links reach it (bk-tabs selects the tab). */
    :host([hidden="until-found"]) { display: block !important; padding: 0; margin: 0; border: 0; }
    :host(:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `];
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-tabs-panel", BkTabsPanel);
export {
  BkTabsPanel
};
//# sourceMappingURL=bk-tabs-panel.js.map
