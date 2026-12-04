import { LitElement } from "lit";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/arrow-down.js";
import "../icons/set/person.js";
/**
 * The scrolling log of a chat: `bk-message` elements, and anything else a conversation shows
 * between them (tool calls, notes, a "thinking" line).
 *
 * ```html
 * <bk-message-list label="Conversation with the assistant">
 *   <bk-message from="user" author="You" time="2026-11-16T14:02">Add Storybook, please.</bk-message>
 *   <bk-message author="Assistant" time="2026-11-16T14:02">I'll set up Storybook 10 first.</bk-message>
 * </bk-message-list>
 * ```
 *
 * - It is a live region (`role="log"`, `aria-live="polite"`): screen readers announce new
 *   messages. A message that is still streaming has `status="streaming"` (`aria-busy`), so screen readers read it
 *   once it is complete.
 * - It scrolls inside: give it a height. In a `<bk-pane>` or a `<bk-panel>` it takes the rest by itself.
 *   Elsewhere make it a flex child with `flex: 1; min-height: 0`, or give it a fixed block size. It opens at the newest message. While the reader is at the end, new messages and
 *   a growing reply keep the end in view; after the reader scrolls up, nothing moves until they
 *   scroll back to the end. Scrolling up by wheel, keys or touch lets go of the end at once, by any
 *   amount, so a reply that streams in can't pull a slow trackpad scroll back down. The reader is
 *   back at the end exactly at the end, or when they scroll from farther up into the last 48px. An IntersectionObserver on a sentinel tells where the reader is, a
 *   ResizeObserver on the content tells when it grows: no layout reads while scrolling.
 * - The scroller is focusable, so keyboard users can scroll it; it shows the focus ring inset.
 * - `scrollToEnd()` jumps to the newest message (after the user sends one), `atEnd` tells if the
 *   reader is at the end.
 * - While the reader is above the end, a floating "Jump to latest" button shows at the bottom; it
 *   counts the messages that came since the reader left the end (`jump-label` overrides the text).
 * - `pin-prompt`: the latest message `from="user"` that lies above the visible part (the one it
 *   answers) shows as a one-line bar across the top while it is out of view; a click scrolls back
 *   to it. Both use IntersectionObservers, no layout reads.
 *
 * Content, not a container: it draws no surface. The padding token gives the scrolling content
 * room from the edges of its container.
 *
 * @slot - The messages, in reading order (oldest first).
 * @csspart scroller - The scrolling element (`role="log"`).
 * @csspart messages - The column of messages.
 * @csspart jump - The "Jump to latest" button (`bk-button floating`).
 * @csspart pinned - The bar of the pinned message.
 * @cssprop --bk-message-list-gap - Space between the messages (default --bk-space-flow).
 * @cssprop --bk-message-list-turn-gap - More space above a message with a header (`bk-message:state(headed)`), which starts a turn (default --bk-space-3).
 * @cssprop --bk-message-list-padding - Space between the edges and the messages, inside the scroller (default 0).
 * @cssprop --bk-message-list-max-width - Widest the column of messages gets; it is centred (default none).
 * @cssprop --bk-message-list-pinned-bg - Background of the pinned bar (default --bk-layer-sticky-bg).
 * @cssprop --bk-message-list-pinned-border - Line under the pinned bar (default --bk-line).
 * @cssprop --bk-message-list-pinned-padding-inline - Space before and after the pinned bar's text (default --bk-space-4).
 *
 * @tag bk-message-list
 * @keyboard ↑, PageUp, Home, Shift + Space - Scroll up: the list stops following new messages.
 * @a11y The scroll area is a focusable `log` with `aria-live="polite"` and a name (`label`, i18n `conversation`), so a screen reader reads new messages. The pinned prompt is a button that scrolls to the prompt. The jump button scrolls to the latest message.
 */
export declare class BkMessageList extends LitElement {
    static properties: {
        label: {};
        pinPrompt: {
            type: BooleanConstructor;
            attribute: string;
            reflect: boolean;
        };
        jumpLabel: {
            attribute: string;
        };
        end: {
            state: boolean;
        };
        fresh: {
            state: boolean;
        };
        pinned: {
            state: boolean;
        };
    };
    /** Accessible name of the log (default: i18n `conversation`). */
    label: string | undefined;
    /** Pins the user's message the visible part answers while it is scrolled out of view. */
    pinPrompt: boolean;
    /** Text of the "Jump to latest" button (default: i18n `jumpToLatest` / `newMessages`). */
    jumpLabel: string | undefined;
    private end;
    /** Messages that came since the reader left the end. */
    private fresh;
    private pinned;
    private i18n;
    private io?;
    private ro?;
    /** Watches the user's messages: which lie entirely above the visible part. */
    private pinIo?;
    private above;
    /** Messages there were when the reader left the end. */
    private countAtLeave;
    /** Sees only the exact end (no tolerance): after the reader scrolled up on purpose, reaching it takes hold again. */
    private strictIo?;
    /** The reader scrolled up on purpose (wheel, keys, touch); the end stays let go until they are back exactly at the end. */
    private left;
    /** The scroller moved since the reader asked to scroll up. */
    private moved;
    private leaveTimer?;
    private touchY;
    constructor();
    static styles: import("lit").CSSResult[];
    /** True while the reader is at the newest message (new content then keeps the end in view). */
    get atEnd(): boolean;
    /** Scrolls to the newest message. */
    scrollToEnd(): void;
    /**
     * The reader asks to scroll up: let go of the end before the first scroll event, so content that grows in between
     * can't pull the view back down. If the scroller does not move (the wheel scrolled a code block in a message), the
     * end takes hold again.
     */
    private leave;
    private onWheel;
    private onTouchStart;
    /** A finger that moves down scrolls the content up. */
    private onTouchMove;
    private onScroll;
    private onKeydown;
    private setEnd;
    private messages;
    private onSlotChange;
    /** Observes the user's messages (with `pin-prompt`). */
    private watchPrompts;
    private prompts;
    private jumpToPinned;
    protected updated(changed: Map<string, unknown>): void;
    private get scroller();
    protected firstUpdated(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    private observe;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-message-list": BkMessageList;
    }
}
//# sourceMappingURL=bk-message-list.d.ts.map