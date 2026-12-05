import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

/**
 * The content for one tab of a `<bk-tabs>`. Use it only as a direct child of `<bk-tabs>`. The tabs element
 * sets its role, `id`, `aria-labelledby` and `tabindex`, and hides it while its tab is not
 * selected.
 *
 * A closed panel has `hidden="until-found"`: Ctrl+F and `#fragment` links find text in it, and the tabs select its tab.
 *
 * @slot - Panel content.
 * @cssprop --bk-tabs-panel-padding - Padding around the content (default --bk-space-4 on the side facing the tabs).
 *
 * @tag bk-tabs-panel
 */
export class BkTabsPanel extends LitElement {
  static properties = {
    value: { reflect: true, useDefault: true },
  };

  /** Value of the `<bk-tabs-item>` that shows this panel. */
  declare value: string;

  constructor() {
    super();
    this.value = "";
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

declare global {
  interface HTMLElementTagNameMap { "bk-tabs-panel": BkTabsPanel; }
}
