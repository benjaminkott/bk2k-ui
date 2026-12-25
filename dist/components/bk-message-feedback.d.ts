import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "./bk-tooltip.js";
import "../icons/set/group.js";
import "../icons/set/thumb-down.js";
import "../icons/set/thumb-down-fill.js";
import "../icons/set/thumb-up.js";
import "../icons/set/thumb-up-fill.js";
import "#bk/i18n/parts/en/components/bk-message-feedback.js";
import "#bk/i18n/parts/de/components/bk-message-feedback.js";
import "#bk/i18n/parts/load/components/bk-message-feedback.js";
export type MessageFeedbackValue = "up" | "down" | "";
/**
 * A rating of an answer: "Good answer" and "Bad answer", in the actions of a message.
 *
 * ```html
 * <bk-message author="Assistant">
 *   How about "Northwind"?
 *   <bk-message-feedback slot="actions"></bk-message-feedback>
 * </bk-message>
 * ```
 *
 * - `value` is `up`, `down` or "" (not rated). A choice fires `change`. A click on the chosen
 *   button removes the rating ("").
 * - It is a radio group of two buttons (one Tab stop; ← and → move and choose), named "Rate
 *   this answer" (i18n `feedbackLabel`, `label`). The buttons are "Good answer" and "Bad answer"
 *   (i18n `feedbackGood`, `feedbackBad`; `good-label`, `bad-label`) with a tooltip.
 * - The `comment` slot shows after a rating, for example a field or a button that asks for more.
 *
 * Content, no surface. In the `actions` of a `bk-message`, it shows with the other actions on
 * hover or focus. With a rating, it stays visible (the component has the state `:state(rated)` while it has a value).
 *
 * @slot comment - Shows after a rating, for example a button "Tell us more".
 * @csspart group - The radio group.
 * @csspart good - The "Good answer" button.
 * @csspart bad - The "Bad answer" button.
 * @cssprop --bk-message-feedback-size - Size of the buttons (default --bk-control-sm).
 * @cssprop --bk-message-feedback-fg - Icon colour (default --bk-text-muted).
 * @cssprop --bk-message-feedback-radius - Corner radius of the buttons (default --bk-radius-control, else --bk-radius-sm).
 * @cssprop --bk-message-feedback-selected-bg - Background of the chosen button (default --bk-selected).
 * @cssprop --bk-message-feedback-selected-fg - Icon colour of the chosen button (default --bk-text).
 * @fires {Event} change - The user rates the answer or removes the rating. Read `value`. The event bubbles.
 *
 * @tag bk-message-feedback
 * @keyboard ←, →, ↑, ↓ - Move to the other rating and choose it.
 * @a11y The two buttons are a `radiogroup` (`label`, i18n `feedbackLabel`) of `radio` buttons with one Tab stop. Each button has a name (i18n `feedbackGood`, `feedbackBad`) and a tooltip with the same text.
 */
export declare class BkMessageFeedback extends LitElement {
    static properties: {
        value: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        goodLabel: {
            attribute: string;
        };
        badLabel: {
            attribute: string;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** `up`, `down` or "" (not rated, default). */
    value: MessageFeedbackValue;
    /** Accessible name of the group (default: i18n `feedbackLabel`). */
    label: string | undefined;
    /** Name of the good button (default: i18n `feedbackGood`). */
    goodLabel: string | undefined;
    /** Name of the bad button (default: i18n `feedbackBad`). */
    badLabel: string | undefined;
    /** The user cannot use the buttons. */
    disabled: boolean;
    private i18n;
    private slots;
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    private choose;
    private onKeydown;
    protected willUpdate(changed: PropertyValues): void;
    private renderButton;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-message-feedback": BkMessageFeedback;
    }
}
//# sourceMappingURL=bk-message-feedback.d.ts.map