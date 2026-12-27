import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { base } from "../internal/styles.js";
import "./bk-disclosure.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-text.js";
import { mutationObserver } from "../internal/server.js";
import "../icons/set/error.js";
import "../icons/set/group.js";
import "#bk/i18n/parts/en/components/bk-message-tool-group.js";
import "#bk/i18n/parts/de/components/bk-message-tool-group.js";
import "#bk/i18n/parts/load/components/bk-message-tool-group.js";
class BkMessageToolGroup extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    label: {},
    open: { type: Boolean, reflect: true },
    running: { state: true },
    failed: { state: true }
  };
  i18n = new LocalizeController(this);
  observer = mutationObserver(() => this.readSteps());
  constructor() {
    super();
    this.label = "";
    this.open = false;
    this.running = false;
    this.failed = 0;
  }
  static styles = [base, css`
    :host { display: block; min-width: 0; }
    bk-disclosure { --bk-disclosure-content-gap: var(--bk-space-2); }
    /* The steps are dense rows: the surface around them is tighter than a compact surface. */
    [part="steps"] { --bk-surface-padding-sm: var(--bk-message-tool-group-padding, var(--bk-space-2)); }
    /* The pulse and the failed count stay whole: a long text in the end slot gives way instead. */
    bk-spinner, [part="failed"] { flex: none; white-space: nowrap; }
  `];
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["state"] });
    this.readSteps();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  /** The state of the group is the state of its steps. */
  readSteps() {
    const steps = [...this.children];
    this.running = steps.some((s) => s.getAttribute("state") === "running");
    this.failed = steps.filter((s) => s.getAttribute("state") === "error").length;
  }
  onToggle(e) {
    e.stopPropagation();
    this.open = e.newState === "open";
    emitToggle(this, this.open);
  }
  render() {
    const failed = this.i18n.t("toolGroupFailed", { count: this.failed });
    return html`<bk-disclosure part="disclosure" label=${this.label} ?open=${this.open} @toggle=${this.onToggle}>
      <slot name="summary" slot="summary">${this.label}</slot>
      ${this.running ? html`<bk-spinner slot="end" variant="pulse" size="sm" label=${this.i18n.t("toolRunning")}></bk-spinner>` : nothing}
      ${this.failed ? html`<bk-text slot="end" part="failed" variant="inherit" tone="danger" title=${failed}><bk-icon slot="start" name="error" label=${failed}></bk-icon><span aria-hidden="true">${this.failed}</span></bk-text>` : nothing}
      <slot name="end" slot="end"></slot>
      <bk-surface part="steps" layer="raised" padding="sm" radius="md" role="group" aria-label=${this.label}>
        <bk-stack><slot></slot></bk-stack>
      </bk-surface>
    </bk-disclosure>`;
  }
}
define("bk-message-tool-group", BkMessageToolGroup);
export {
  BkMessageToolGroup
};
//# sourceMappingURL=bk-message-tool-group.js.map
