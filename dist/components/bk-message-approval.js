import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/block.js";
import "../icons/set/check-circle.js";
import "../icons/set/front-hand.js";
import "#bk/i18n/parts/en/components/bk-message-approval.js";
import "#bk/i18n/parts/de/components/bk-message-approval.js";
import "#bk/i18n/parts/load/components/bk-message-approval.js";
class BkMessageApproval extends LitElement {
  static properties = {
    heading: {},
    level: { type: Number },
    tone: { reflect: true, useDefault: true },
    outcome: { reflect: true },
    outcomeText: { attribute: "outcome-text" },
    allowLabel: { attribute: "allow-label" },
    denyLabel: { attribute: "deny-label" }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  internals = this.attachInternals();
  constructor() {
    super();
    this.heading = "";
    this.tone = "attention";
    this.internals.role = "group";
  }
  /** Allows (`true`) or denies (`false`) like the user. It fires `decide`, then sets `outcome`. Returns false if the app cancelled the event. */
  decide(approved) {
    if (this.outcome)
      return false;
    if (!emitDetail(this, "decide", { approved }, true))
      return false;
    this.outcome = approved ? "approved" : "denied";
    return true;
  }
  static styles = [base, css`
    :host {
      display: block; min-width: 0;
      --_bk-appr-soft: var(--bk-attention-soft); --_bk-appr-solid: var(--bk-attention-solid); --_bk-appr-text: var(--bk-attention-text);
    }
    :host([tone="warning"]) { --_bk-appr-soft: var(--bk-warning-soft); --_bk-appr-solid: var(--bk-warning-solid); --_bk-appr-text: var(--bk-warning-text); }
    :host([tone="danger"]) { --_bk-appr-soft: var(--bk-danger-soft); --_bk-appr-solid: var(--bk-danger-solid); --_bk-appr-text: var(--bk-danger-text); }
    :host([tone="info"]) { --_bk-appr-soft: var(--bk-info-soft); --_bk-appr-solid: var(--bk-info-solid); --_bk-appr-text: var(--bk-info-text); }
    :host([tone="neutral"]) { --_bk-appr-soft: var(--bk-layer-sunken-bg); --_bk-appr-solid: var(--bk-line-strong); --_bk-appr-text: var(--bk-text-muted); }
    /* Decided: the request steps back, the tone stays in the border only. */
    :host([outcome]) { --_bk-appr-soft: transparent; --_bk-appr-solid: var(--bk-line); }
    .base {
      display: grid; gap: var(--bk-message-approval-gap, var(--bk-space-2)); grid-template-columns: minmax(0, 1fr);
      padding: var(--bk-message-approval-padding, var(--bk-space-3));
      background: var(--bk-message-approval-bg, var(--_bk-appr-soft));
      border: var(--bk-border-width) solid var(--bk-message-approval-border, var(--_bk-appr-solid));
      border-radius: var(--bk-message-approval-radius, var(--bk-radius-container, var(--bk-radius-md)));
    }
    .heading { display: flex; align-items: center; gap: var(--bk-space-1-5); margin: 0; font-size: inherit; font-weight: var(--bk-weight-semibold); line-height: var(--bk-line-height-heading); }
    .heading bk-icon { flex: none; --bk-icon-size: var(--bk-icon-md); color: var(--_bk-appr-text); }
    .detail { min-width: 0; }
    .detail[hidden] { display: none; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
    .outcome { margin: 0; display: flex; align-items: center; gap: var(--bk-space-1); font-size: var(--bk-type-small); color: var(--bk-message-approval-outcome-fg, var(--bk-text-muted)); }
    .outcome bk-icon { --bk-icon-size: var(--bk-icon-sm); }
    @media (forced-colors: active) { .base { border-color: CanvasText; } }
  `];
  willUpdate(changed) {
    if (changed.has("heading"))
      this.internals.ariaLabel = this.heading || null;
  }
  onActionsClick(e) {
    const el = e.target.closest?.("[data-decision]");
    if (!el || el.disabled)
      return;
    const d = el.getAttribute("data-decision");
    if (d === "allow" || d === "deny")
      this.decide(d === "allow");
  }
  render() {
    const heading = this.heading ? this.level ? html`<div class="heading" part="heading" role="heading" aria-level=${this.level}><bk-icon name="front-hand"></bk-icon>${this.heading}</div>` : html`<p class="heading" part="heading"><bk-icon name="front-hand"></bk-icon>${this.heading}</p>` : nothing;
    const approved = this.outcome === "approved";
    return html`<div class="base" part="base">
      ${heading}
      <div class="detail" ?hidden=${!this.slots.has("")}><slot></slot></div>
      ${this.outcome ? html`<p class="outcome" part="outcome"><bk-icon name=${approved ? "check-circle" : "block"}></bk-icon>${this.outcomeText || this.i18n.t(approved ? "approvalApproved" : "approvalDenied")}</p>` : html`<div class="actions" part="actions" @click=${this.onActionsClick}><slot name="actions">
            <bk-button variant="solid" tone="accent" size="sm" data-decision="allow">${this.allowLabel || this.i18n.t("approvalAllow")}</bk-button>
            <bk-button size="sm" data-decision="deny">${this.denyLabel || this.i18n.t("approvalDeny")}</bk-button>
          </slot></div>`}
    </div>`;
  }
}
define("bk-message-approval", BkMessageApproval);
export {
  BkMessageApproval
};
//# sourceMappingURL=bk-message-approval.js.map
