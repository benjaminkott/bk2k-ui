import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitLifecycle } from "../internal/events.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-popover.js";
import "../icons/set/info.js";
import "#bk/i18n/parts/en/components/bk-popover-help.js";
import "#bk/i18n/parts/de/components/bk-popover-help.js";
import "#bk/i18n/parts/load/components/bk-popover-help.js";
class BkPopoverHelp extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    heading: {},
    label: {},
    placement: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true }
  };
  i18n = new LocalizeController(this);
  constructor() {
    super();
    this.placement = "bottom-start";
    this.size = "sm";
  }
  static styles = [base, css`
    :host { display: inline-flex; vertical-align: middle; }
    bk-button { --bk-button-quiet-fg: var(--bk-popover-help-fg, var(--bk-text-muted)); }
    bk-popover { --bk-popover-max-width: var(--bk-popover-help-max-width, var(--bk-popup-width-sm)); }
    .content { display: grid; gap: var(--bk-popover-help-gap, var(--bk-space-1)); }
    .heading {
      margin: 0; font-size: var(--bk-popover-help-heading-size, var(--bk-type-body));
      font-weight: var(--bk-popover-help-heading-weight, var(--bk-weight-semibold));
    }
  `];
  /** Opens the panel. */
  show() {
    this.inner?.show();
  }
  /** Closes the panel. */
  hide() {
    this.inner?.hide();
  }
  get inner() {
    return this.renderRoot?.querySelector("bk-popover") ?? null;
  }
  render() {
    const name = this.label || this.i18n.t("moreInformation");
    return html`<bk-popover part="popover" placement=${this.placement} label=${this.heading || name}
      @open=${() => emitLifecycle(this, "open")} @close=${() => emitLifecycle(this, "close")}>
      <bk-button slot="trigger" part="button" variant="quiet" size=${this.size} icon="info" label=${name}></bk-button>
      <div class="content">${this.heading ? html`<p class="heading" part="heading">${this.heading}</p>` : nothing}<slot></slot></div>
    </bk-popover>`;
  }
}
define("bk-popover-help", BkPopoverHelp);
export {
  BkPopoverHelp
};
//# sourceMappingURL=bk-popover-help.js.map
