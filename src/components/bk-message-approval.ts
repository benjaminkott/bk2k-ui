import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/block.js";
import "../icons/set/check-circle.js";
import "../icons/set/front-hand.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-message-approval.js";
import "#bk/i18n/parts/de/components/bk-message-approval.js";
import "#bk/i18n/parts/load/components/bk-message-approval.js";
// end of texts

export type ApprovalOutcome = "approved" | "denied";
export type ApprovalTone = "neutral" | "info" | "warning" | "danger" | "attention";

export interface ApprovalDecideDetail {
  /** The user allowed the action. */
  approved: boolean;
}

/**
 * A request of an agent in the thread. The agent wants to run something and waits for the user to allow
 * or deny it. The request stays in the conversation, so the user can read what came before. The
 * decision also stays there ("You approved").
 *
 * ```html
 * <bk-message author="Assistant">
 *   <bk-message-approval heading="Run a command">
 *     <bk-code>rm -rf dist/</bk-code>
 *   </bk-message-approval>
 * </bk-message>
 * ```
 *
 * - The built-in buttons "Allow" and "Deny" (i18n `approvalAllow`, `approvalDeny`; `allow-label`,
 *   `deny-label`) call `decide()`. The `actions` slot replaces them. A slotted button with
 *   `data-decision="allow"` or `data-decision="deny"` decides on click. Other buttons do what the
 *   app defines (call `decide()` yourself).
 * - `decide(approved)` fires a cancelable `decide` with `{ approved }`. If the app does not cancel the event, `outcome`
 *   becomes `approved` or `denied`. The actions disappear, and a line "You approved" or "You denied"
 *   stays (i18n `approvalApproved`, `approvalDenied`; `outcome-text` replaces it). Set
 *   `outcome` to show a decision that the user made earlier or elsewhere.
 * - `tone`: `attention` (default: something waits for the user), `warning` or `danger` for a
 *   risky action, `info`, `neutral`. The whole border and the tint show the tone.
 * - It is a `group` that the heading names. It does not receive the focus. The message list announces it as
 *   a new message, and the user moves to it with Tab. There is no timeout.
 *
 * A small container: a tinted box with a border in a message.
 *
 * @slot - The detail of the request: what runs, and with which input.
 * @slot actions - Buttons instead of the built-in Allow and Deny.
 * @csspart base - The box.
 * @csspart heading - The heading.
 * @csspart actions - The row of buttons.
 * @csspart outcome - The line of the decision.
 * @cssprop --bk-message-approval-bg - Background (default the soft colour of the tone).
 * @cssprop --bk-message-approval-border - Border colour (default the solid colour of the tone).
 * @cssprop --bk-message-approval-radius - Corner radius (default --bk-radius-container, else --bk-radius-md).
 * @cssprop --bk-message-approval-padding - Padding (default --bk-space-3).
 * @cssprop --bk-message-approval-gap - Space between heading, detail and actions (default --bk-space-2).
 * @cssprop --bk-message-approval-outcome-fg - Colour of the line of the decision (default --bk-text-muted).
 * @fires {CustomEvent<ApprovalDecideDetail>} decide - The user allows or denies the request (`detail.approved`). The event is cancelable: if the app cancels it, nothing is decided. The event bubbles.
 *
 * @tag bk-message-approval
 * @a11y The approval is a `group` that its `heading` names. With `level`, the heading is a `heading` of that level. Otherwise it is a paragraph.
 */
export class BkMessageApproval extends BkElement {
  static properties = {
    heading: {},
    level: { type: Number },
    tone: { reflect: true, useDefault: true },
    outcome: { reflect: true },
    outcomeText: { attribute: "outcome-text" },
    allowLabel: { attribute: "allow-label" },
    denyLabel: { attribute: "deny-label" },
  };

  /** What the agent wants to do ("Run a command"). It names the group. */
  declare heading: string;
  /** Makes the heading a real heading of this level (1–6). */
  declare level: number | undefined;
  /** `attention` (default), `warning`, `danger`, `info` or `neutral`. */
  declare tone: ApprovalTone;
  /** The decision: `approved` or `denied`. Unset (default): the request waits for a decision. */
  declare outcome: ApprovalOutcome | undefined;
  /** Text of the line of the decision instead of the built-in one. */
  declare outcomeText: string | undefined;
  /** Text of the built-in allow button (default: i18n `approvalAllow`). */
  declare allowLabel: string | undefined;
  /** Text of the built-in deny button (default: i18n `approvalDeny`). */
  declare denyLabel: string | undefined;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private internals = this.attachInternals();

  constructor() {
    super();
    this.heading = "";
    this.tone = "attention";
    this.internals.role = "group";
  }

  /** Allows (`true`) or denies (`false`) like the user. It fires `decide`, then sets `outcome`. Returns false if the app cancelled the event. */
  decide(approved: boolean) {
    if (this.outcome) return false;
    if (!emitDetail<ApprovalDecideDetail>(this, "decide", { approved }, true)) return false;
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

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("heading")) this.internals.ariaLabel = this.heading || null;
  }

  private onActionsClick(e: Event) {
    const el = (e.target as Element).closest?.("[data-decision]");
    if (!el || (el as HTMLButtonElement).disabled) return;
    const d = el.getAttribute("data-decision");
    if (d === "allow" || d === "deny") this.decide(d === "allow");
  }

  render() {
    const heading = this.heading
      ? this.level
        ? html`<div class="heading" part="heading" role="heading" aria-level=${this.level}><bk-icon name="front-hand"></bk-icon>${this.heading}</div>`
        : html`<p class="heading" part="heading"><bk-icon name="front-hand"></bk-icon>${this.heading}</p>`
      : nothing;
    const approved = this.outcome === "approved";
    return html`<div class="base" part="base">
      ${heading}
      <div class="detail" ?hidden=${!this.slots.has("")}><slot></slot></div>
      ${this.outcome
        ? html`<p class="outcome" part="outcome"><bk-icon name=${approved ? "check-circle" : "block"}></bk-icon>${this.outcomeText || this.i18n.t(approved ? "approvalApproved" : "approvalDenied")}</p>`
        : html`<div class="actions" part="actions" @click=${this.onActionsClick}><slot name="actions">
            <bk-button variant="solid" tone="accent" size="sm" data-decision="allow">${this.allowLabel || this.i18n.t("approvalAllow")}</bk-button>
            <bk-button size="sm" data-decision="deny">${this.denyLabel || this.i18n.t("approvalDeny")}</bk-button>
          </slot></div>`}
    </div>`;
  }
}

define("bk-message-approval", BkMessageApproval);

declare global {
  interface HTMLElementTagNameMap { "bk-message-approval": BkMessageApproval; }
}
