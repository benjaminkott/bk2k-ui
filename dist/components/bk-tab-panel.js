import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
/**
 * The content shown for one tab of a `<bk-tabs>`. Only meaningful as a direct child of `<bk-tabs>`,
 * which sets its role, `id`, `aria-labelledby`, `tabindex` and hides it while its tab is not
 * selected.
 *
 * @slot - Panel content.
 * @cssprop --bk-tabs-panel-padding - Padding around the content (default --bk-space-4 on the side facing the tabs).
 *
 * @tag bk-tab-panel
 */
export class BkTabPanel extends LitElement {
    static properties = {
        value: { reflect: true },
    };
    constructor() {
        super();
        this.value = "";
    }
    static styles = [base, css `
    :host {
      display: block; min-width: 0;
      padding: var(--bk-tabs-panel-padding, var(--_panel-padding, var(--bk-space-4) 0 0));
      border-radius: var(--bk-radius-xs);
    }
    :host(:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `];
    render() {
        return html `<slot></slot>`;
    }
}
define("bk-tab-panel", BkTabPanel);
//# sourceMappingURL=bk-tab-panel.js.map