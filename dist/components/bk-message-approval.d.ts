import { LitElement, type PropertyValues } from "lit";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/block.js";
import "../icons/set/check-circle.js";
import "../icons/set/front-hand.js";
import "#bk/i18n/parts/en/components/bk-message-approval.js";
import "#bk/i18n/parts/de/components/bk-message-approval.js";
import "#bk/i18n/parts/load/components/bk-message-approval.js";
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
export declare class BkMessageApproval extends LitElement {
    static properties: {
        heading: {};
        level: {
            type: NumberConstructor;
        };
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        outcome: {
            reflect: boolean;
        };
        outcomeText: {
            attribute: string;
        };
        allowLabel: {
            attribute: string;
        };
        denyLabel: {
            attribute: string;
        };
    };
    /** What the agent wants to do ("Run a command"). It names the group. */
    heading: string;
    /** Makes the heading a real heading of this level (1–6). */
    level: number | undefined;
    /** `attention` (default), `warning`, `danger`, `info` or `neutral`. */
    tone: ApprovalTone;
    /** The decision: `approved` or `denied`. Unset (default): the request waits for a decision. */
    outcome: ApprovalOutcome | undefined;
    /** Text of the line of the decision instead of the built-in one. */
    outcomeText: string | undefined;
    /** Text of the built-in allow button (default: i18n `approvalAllow`). */
    allowLabel: string | undefined;
    /** Text of the built-in deny button (default: i18n `approvalDeny`). */
    denyLabel: string | undefined;
    private i18n;
    private slots;
    private internals;
    constructor();
    /** Allows (`true`) or denies (`false`) like the user. It fires `decide`, then sets `outcome`. Returns false if the app cancelled the event. */
    decide(approved: boolean): boolean;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues<this>): void;
    private onActionsClick;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-message-approval": BkMessageApproval;
    }
}
//# sourceMappingURL=bk-message-approval.d.ts.map