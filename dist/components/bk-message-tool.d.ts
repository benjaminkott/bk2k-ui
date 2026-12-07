import { LitElement, type PropertyValues } from "lit";
import "./bk-disclosure.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/block.js";
import "../icons/set/check-circle.js";
import "../icons/set/error.js";
import "../icons/set/front-hand.js";
import "../icons/set/label.js";
import "../icons/set/schedule.js";
import "#bk/i18n/parts/en/components/bk-message-tool.js";
import "#bk/i18n/parts/de/components/bk-message-tool.js";
import "#bk/i18n/parts/load/components/bk-message-tool.js";
export type MessageToolState = "pending" | "running" | "waiting" | "done" | "error" | "denied";
/**
 * One tool call of an agent in a message. It shows the name and the state, and on demand the input and the result.
 *
 * ```html
 * <bk-message author="Assistant">
 *   <bk-message-tool name="search_docs" state="done">
 *     <bk-code slot="input" language="json">{ "query": "release" }</bk-code>
 *     <bk-code slot="output">3 results</bk-code>
 *   </bk-message-tool>
 *   <p>The latest release is 2.4.</p>
 * </bk-message>
 * ```
 *
 * - `state`: `pending` (queued), `running` (a pulse line; it does not move with reduced motion), `waiting` (for the user, for example an approval),
 *   `done`, `error` or `denied` (the user said no). Each state shows an icon and a text ("Done",
 *   "Failed"), not a colour alone (i18n `toolPending` … `toolDenied`; `state-text` replaces it).
 * - The line runs over the full width. It shows the state icon and the text, then the state and a chevron
 *   at its end (a `bk-disclosure` of `variant="row"`), so the steps of a job align.
 * - It is a disclosure (WAI-ARIA APG). The line opens to show the `input` and `output` slots, each under
 *   a small label ("Input", "Result"; i18n `toolInput`, `toolOutput`). Click, Enter or Space
 *   toggles it. `state="error"` opens it, so the reason for the failure is visible.
 * - `name` is the text of the line. The `summary` slot replaces it with rich text ("Searched the
 *   docs for **release**"). The `end` slot adds a quiet detail after the state, in the text size of the state. While `running`, a
 *   detail there (the time that the tool has run, "12 s") replaces the state text, because the pulse already says that the tool runs.
 * - The component announces a change of `state` once, politely ("search_docs: Done"). An `error` is assertive.
 *   It does not announce the first state, because the message around it does.
 *
 * Content, no surface: a line between the paragraphs of a message. `framed` makes it a card of its own, for a
 * long job such as a subagent: one raised surface with its line, its input and its result. The whole card is
 * the control. On hover, its border gets stronger (no fill), the focus ring runs around the card, and the
 * result is under a hairline.
 *
 * @slot input - The input of the tool (a `bk-code`).
 * @slot output - The result of the tool (a `bk-code`, a `bk-code-stack`, a list).
 * @slot summary - Rich text of the line instead of `name`.
 * @slot end - A detail after the state, for example the duration.
 * @slot icon - An icon of its own instead of the icon of the state (the robot of a subagent). It uses the colour of the state. While `running`, it
 *   dances in place of the pulse: it leans left and right, hops on each beat and ends each hop with a squash (it does not move with reduced motion).
 *   The state text still says the state.
 * @slot - More content under the input and the result.
 * @csspart disclosure - The `bk-disclosure`.
 * @csspart status - The state text.
 * @csspart input - The wrapper element of the input.
 * @csspart output - The wrapper element of the result.
 * @cssprop --bk-message-tool-padding-inline - Inline padding of the line and the open content (default --bk-space-1).
 * @cssprop --bk-message-tool-padding-block - Block padding of the line (default --bk-space-1).
 * @cssprop --bk-message-tool-radius - Corner radius of the hover area of the line (default --bk-radius-sm).
 * @cssprop --bk-message-tool-fg - Text colour of the line (default --bk-disclosure-fg, else --bk-text-muted).
 * @cssprop --bk-message-tool-gap - Space between input, result and more content (default --bk-space-2).
 * @cssprop --bk-message-tool-label-fg - Colour of the labels "Input" and "Result" (default --bk-text-muted).
 * @cssprop --bk-message-tool-label-size - Size of the labels (default --bk-text-xs).
 * @cssprop --bk-message-tool-done-fg - Icon colour of `done` (default --bk-success-text).
 * @cssprop --bk-message-tool-error-fg - Icon and state colour of `error` (default --bk-danger-text).
 * @cssprop --bk-message-tool-waiting-fg - Icon colour of `waiting` (default --bk-attention-text).
 * @cssprop --bk-message-tool-muted-fg - Icon colour of `pending` and `denied` (default --bk-text-muted).
 * @fires {ToggleEvent} toggle - A `ToggleEvent` that fires when the user opens or closes the element. Does not bubble.
 *
 * @tag bk-message-tool
 * @a11y A `<bk-disclosure>` that the tool name names: the line is a button with `aria-expanded`. A screen reader announces each later change of `state`, and an error at once (assertive). The first state is part of the message. An error opens the details.
 */
export declare class BkMessageTool extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        name: {};
        state: {
            reflect: boolean;
            useDefault: boolean;
        };
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        stateText: {
            attribute: string;
        };
        inputLabel: {
            attribute: string;
        };
        outputLabel: {
            attribute: string;
        };
        framed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        focusRing: {
            state: boolean;
        };
    };
    /** Name of the tool. It is the text of the line. */
    name: string;
    /** `pending`, `running`, `waiting`, `done` (default), `error` or `denied`. */
    state: MessageToolState;
    /** Shows the input and the result. */
    open: boolean;
    /** Text size of the line, as on `bk-disclosure`: `sm`, `md` (default, the size of the text around it) or `lg`. The line stays muted. */
    size: "sm" | "md" | "lg";
    /** Text of the state instead of the built-in one. */
    stateText: string | undefined;
    /** Label of the input (default: i18n `toolInput`). */
    inputLabel: string | undefined;
    /** Label of the result (default: i18n `toolOutput`). */
    outputLabel: string | undefined;
    /** A card of its own: a raised surface with a border. Hover and focus show on the card. */
    framed: boolean;
    /** The line has keyboard focus (`:focus-visible`). The focus ring shows around the frame. */
    private focusRing;
    private i18n;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues<this>): void;
    private get statusText();
    private onFocusIn;
    private onFocusOut;
    private onToggle;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-message-tool": BkMessageTool;
    }
}
//# sourceMappingURL=bk-message-tool.d.ts.map