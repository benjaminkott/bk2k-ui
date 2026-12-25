import { LitElement } from "lit";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/arrow-down.js";
import "../icons/set/person.js";
import "#bk/i18n/parts/en/components/bk-message-list.js";
import "#bk/i18n/parts/de/components/bk-message-list.js";
import "#bk/i18n/parts/load/components/bk-message-list.js";
/**
 * The scrolling log of a chat: `bk-message` elements, and anything else that a conversation shows
 * between them (tool calls, notes, a "thinking" line).
 *
 * ```html
 * <bk-message-list label="Conversation with the assistant">
 *   <bk-message from="user" author="You" time="2026-11-16T14:02">Add Storybook, please.</bk-message>
 *   <bk-message author="Assistant" time="2026-11-16T14:02">I'll set up Storybook 10 first.</bk-message>
 * </bk-message-list>
 * ```
 *
 * - It is a live region (`role="log"`, `aria-live="polite"`). Screen readers announce new
 *   messages. A message that is still streaming has `status="streaming"` (`aria-busy`), so screen readers read it
 *   when it is complete.
 * - It scrolls inside: give it a height. In a `<bk-pane>` or a `<bk-panel>`, it uses the remaining space by itself.
 *   Elsewhere, make it a flex child with `flex: 1; min-height: 0`, or give it a fixed block size. It opens at the newest message. While the reader is at the end, new messages and
 *   a growing reply keep the end in view. After the reader scrolls up, nothing moves until the reader
 *   scrolls back to the end. Scrolling up by wheel, keys or touch releases the end at once, by any
 *   amount, so a reply that streams in cannot pull a slow trackpad scroll back down. A change of the content or of the
 *   height of the list never releases the end, for example a field below that gets smaller when the user sends a message. The reader is
 *   back at the end exactly at the end, or when the reader scrolls from farther up into the last 48px. An IntersectionObserver on a sentinel detects where the reader is. A
 *   ResizeObserver on the content detects when the content grows. There are no layout reads while the reader scrolls.
 *   At the end, the edge of the visible part never cuts the header of a message in half: the list then rests a few pixels higher,
 *   within its bottom padding.
 * - The scroller is focusable, so keyboard users can scroll it. It shows the focus ring inset.
 * - `scrollToEnd()` jumps to the newest message (after the user sends a message). `atEnd` says whether the
 *   reader is at the end.
 * - While the reader is above the end, a floating "Go to latest" button shows at the bottom. It
 *   counts the messages that arrived after the reader left the end (`jump-label` overrides the text).
 * - `pin-prompt`: while the latest message `from="user"` (the message that the visible part answers) is above the visible part,
 *   it shows as a one-line bar across the top. A click scrolls back
 *   to the message. Both features use IntersectionObservers and no layout reads.
 *
 * Content, not a container: it draws no surface. The padding token adds space between the scrolling content
 * and the edges of its container.
 *
 * @slot - The messages, in reading order (oldest first).
 * @csspart scroller - The scrolling element (`role="log"`).
 * @csspart messages - The column of messages.
 * @csspart jump - The "Go to latest" button (`bk-button floating`).
 * @csspart pinned - The bar of the pinned message.
 * @cssprop --bk-message-list-gap - Space between the messages (default --bk-space-flow).
 * @cssprop --bk-message-list-turn-gap - More space above a message with a header (`bk-message:state(headed)`), which starts a turn (default --bk-space-3).
 * @cssprop --bk-message-list-padding - Space between the edges and the messages, inside the scroller (default 0).
 * @cssprop --bk-message-list-max-width - Maximum width of the column of messages. The column is centred (default none).
 * @cssprop --bk-message-list-pinned-bg - Background of the pinned bar (default --bk-layer-sticky-bg).
 * @cssprop --bk-message-list-pinned-border - Line under the pinned bar (default --bk-line).
 * @cssprop --bk-message-list-pinned-padding-inline - Space before and after the text of the pinned bar (default --bk-space-4).
 *
 * @tag bk-message-list
 * @keyboard ↑, PageUp, Home, Shift + Space - Scroll up. The list stops following new messages.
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
    /** Pins the user message that the visible part answers while that message is out of view. */
    pinPrompt: boolean;
    /** Text of the "Go to latest" button (default: i18n `jumpToLatest` / `newMessages`). */
    jumpLabel: string | undefined;
    private end;
    /** Messages that arrived after the reader left the end. */
    private fresh;
    private pinned;
    private i18n;
    private io?;
    private ro?;
    /** Watches the user messages and detects which are entirely above the visible part. */
    private pinIo?;
    private above;
    /** The number of messages and the last of them when the reader left the end. */
    private countAtLeave;
    private lastAtLeave?;
    /** Detects only the exact end (no tolerance). After the reader scrolled up on purpose, reaching the end starts the following again. */
    private strictIo?;
    /** The reader scrolled up on purpose (wheel, keys, touch). The list does not follow the end until the reader is back exactly at the end. */
    private left;
    /** The scroller moved after the reader asked to scroll up. */
    private moved;
    /** The next scroll event comes from `scrollToEnd()`. */
    private placed;
    /** The scroll position while the list is at the end. */
    private endTop;
    /** The largest possible scroll position at that time, and the positions of the two gauges (see `lowest`). */
    private endMax;
    private endGauges;
    private leaveTimer?;
    private touchY;
    constructor();
    static styles: import("lit").CSSResult[];
    /** True while the reader is at the newest message (new content then keeps the end in view). */
    get atEnd(): boolean;
    /** Scrolls to the newest message. */
    scrollToEnd(): void;
    /**
     * The end is in view. If the top edge (or the pinned bar) cuts the header of a message, the list rests higher, so the
     * header is entirely below the edge. The bottom padding gives the room, so nothing at the end gets out of view.
     */
    private clearHeader;
    /**
     * The reader asks to scroll up. The list releases the end before the first scroll event, so content that grows in between
     * cannot pull the view back down. If the scroller does not move (the wheel scrolled a code block in a message), the
     * list follows the end again.
     */
    private leave;
    private onWheel;
    private onTouchStart;
    /** A finger that moves down scrolls the content up. */
    private onTouchMove;
    private onScroll;
    /** Remembers the position at the end, and sets the gauges to their end. */
    private hold;
    private get gauges();
    /**
     * The lowest position that the browser itself can have set since `hold()`. When the content gets shorter or the scroller
     * gets taller, the browser moves the position up to the new end. When the content then grows again before an observer
     * runs, the position alone looks as if the reader moved up. The gauges tell how far the end was away.
     */
    private get lowest();
    private get distance();
    /**
     * Whether the reader moved up from the end without a wheel, a key or a touch (the scrollbar, find in page, a script). At the
     * end the scroller has no scroll anchor, so only the reader sets a position above `lowest`.
     */
    private get movedUp();
    /** Keeps the position at the end, or releases the end when the reader moved up. */
    private follow;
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