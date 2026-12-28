import { LitElement } from "lit";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/error.js";
import "../icons/set/refresh.js";
import "#bk/i18n/parts/en/components/bk-message.js";
import "#bk/i18n/parts/de/components/bk-message.js";
import "#bk/i18n/parts/load/components/bk-message.js";
export type MessageFrom = "user" | "assistant" | "system";
export type MessageVariant = "auto" | "bubble" | "plain";
export type MessageStatus = "sending" | "streaming" | "error";
/**
 * One message of a chat: who wrote it, when, and its content. Put messages in a
 * `<bk-message-list>`. The list announces new messages and keeps the newest in view.
 *
 * ```html
 * <bk-message from="user" author="You" time="2026-11-16T14:19">Can you add a story?</bk-message>
 * <bk-message author="Assistant" time="2026-11-16T14:19">
 *   <p>Yes. A mock of <code>fetch()</code> answers the API routes from fixtures.</p>
 *   <bk-code language="sh">npm run storybook</bk-code>
 *   <bk-button variant="ghost" slot="actions" icon="copy" label="Copy" size="sm"></bk-button>
 * </bk-message>
 * ```
 *
 * - `from` says who wrote the message: `user` (the person at the screen), `assistant` (the other
 *   side: an assistant, a bot or another person) or `system` (a note of the app, centred).
 * - `variant`: `auto` (default) draws a bubble for `user` messages at the end of the row and shows
 *   the other messages plain over the full width, as chat apps with an assistant do. `bubble` draws a
 *   bubble for every message (a messenger). `plain` draws no bubble.
 * - `author` and `time` make the header ("Assistant · 14:19") and the accessible name of the
 *   message. `time` accepts an ISO date-time and shows it in the page locale (`Intl`): only the time
 *   for today, otherwise the date and the time. The `header` slot replaces the author text (an icon, a
 *   model chip). The `meta` slot replaces the time (a `bk-time-relative`, "edited"). Without `author`,
 *   `time` and these slots, the message has no header. Use this for the next message of the same
 *   author. The accessible name then uses the default author of `from` (i18n `messageFromUser` …).
 *   A message with a header has the custom state `headed` (`bk-message:state(headed)`).
 *   `<bk-message-list>` adds more space above it, because it starts a turn.
 * - `status`: `sending` shows "Sending…" under the message. `error` shows "Not sent" and a retry
 *   button that fires `retry`. `streaming` shows a typing indicator and marks the message busy
 *   (`aria-busy`), so screen readers read the reply when it is complete. The `status` slot replaces
 *   the built-in status line. `status-text` replaces its text.
 * - The `actions` slot (copy, retry, rate) shows under the message while the pointer is over the message
 *   or the message has the focus, and always on touch screens. An action with `data-reveal="false"` always shows.
 *   The actions stay in the Tab order. When one action gets the focus, the row shows.
 * - The `end` slot puts content at the end of the header row, after the author and the meta. It needs no row of its
 *   own, so use it for the actions of a dense thread (comments in a side panel). It shows like the `actions` slot:
 *   on hover or focus, always on touch screens, and always with `data-reveal="false"`.
 *
 * Composition: a message is content, not a container. The bubble is a small surface on purpose.
 * It is part of what the message says (who speaks), like the fill of a chip. It has no shadow,
 * no elevation and no outer padding. Put the list in a container to give it a surface.
 *
 * Semantics: the message is an `article` that author and time name. In a `bk-message-list`
 * (`role="log"`), screen readers announce new messages.
 *
 * @slot - The content: text, paragraphs, lists, `bk-code`, tables.
 * @slot start - An avatar or icon beside the message (at the end for a user bubble).
 * @slot header - Rich author content (icon, name, model chip). It replaces the `author` text.
 * @slot meta - Meta after the author (a `bk-time-relative`, "edited"). It replaces the formatted `time`.
 * @slot actions - Buttons for the message (copy, retry, rate). They show on hover or focus.
 * @slot end - Content at the end of the header row, for example the actions of a dense thread. It shows on hover or focus.
 * @slot status - A custom status line. It replaces the built-in line of `status`.
 * @csspart base - The `article` (the row of `start` and the message).
 * @csspart start - Wrapper element of the `start` slot.
 * @csspart main - The column of header, content, status and actions.
 * @csspart header - The header row (author and meta).
 * @csspart time - The `<time>` element of `time`.
 * @csspart content - The content (the bubble with a bubble variant).
 * @csspart status - The status line.
 * @csspart retry-button - The retry button of `status="error"`.
 * @csspart actions - Wrapper element of the actions.
 * @csspart end - Wrapper element of the `end` slot, at the end of the header row.
 * @cssprop --bk-message-gap - Gap between header, content, status and actions (default --bk-space-1).
 * @cssprop --bk-message-start-gap - Gap between the `start` slot and the message (default --bk-space-3).
 * @cssprop --bk-message-fg - Text colour of the content (default --bk-text).
 * @cssprop --bk-message-font-size - Size of the content text (default --bk-type-body).
 * @cssprop --bk-message-line-height - Line height of the content (default --bk-line-height-body).
 * @cssprop --bk-message-content-gap - Space between blocks of the content: paragraphs, lists, code (default --bk-space-3).
 * @cssprop --bk-message-header-fg - Colour of the header (default --bk-text-muted).
 * @cssprop --bk-message-header-font-size - Size of the header text (default --bk-text-xs).
 * @cssprop --bk-message-header-gap - Gap between the parts of the header (default --bk-space-1).
 * @cssprop --bk-message-bubble-bg - Background of an assistant or system bubble (default --bk-layer-sunken-bg).
 * @cssprop --bk-message-user-bubble-bg - Background of a user bubble (default --bk-accent-soft).
 * @cssprop --bk-message-bubble-fg - Text colour in a bubble (default --bk-message-fg).
 * @cssprop --bk-message-bubble-border - Border colour of a bubble (default transparent).
 * @cssprop --bk-message-bubble-radius - Corner radius of a bubble (default --bk-radius-xl).
 * @cssprop --bk-message-bubble-corner-radius - Radius of the corner next to the author (default --bk-radius-xs).
 * @cssprop --bk-message-bubble-padding-block - Block padding of a bubble (default --bk-space-2).
 * @cssprop --bk-message-bubble-padding-inline - Inline padding of a bubble (default --bk-space-4).
 * @cssprop --bk-message-bubble-max-width - Maximum width of a bubble (default 85 % of the row, at most --bk-measure-prose).
 * @cssprop --bk-message-system-fg - Text colour of a system message (default --bk-text-muted).
 * @cssprop --bk-message-system-font-size - Size of a system message (default --bk-type-small).
 * @cssprop --bk-message-status-fg - Colour of the status line (default --bk-text-muted).
 * @cssprop --bk-message-status-font-size - Size of the status line (default --bk-text-xs).
 * @cssprop --bk-message-error-fg - Colour of the error status (default --bk-danger-text).
 * @cssprop --bk-message-error-border - Bubble border of a message with an error (default --bk-danger-solid).
 * @cssprop --bk-message-typing-color - Colour of the typing dots (default --bk-text-muted).
 * @cssprop --bk-message-typing-size - Size of a typing dot (default --bk-space-1-5).
 * @cssprop --bk-message-actions-gap - Gap between the actions (default --bk-space-0).
 * @fires {Event} retry - The user pressed the retry button of `status="error"`. The event bubbles and has no detail.
 *
 * @tag bk-message
 */
export declare class BkMessage extends LitElement {
    static properties: {
        from: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        author: {};
        time: {};
        status: {
            reflect: boolean;
        };
        statusText: {
            attribute: string;
        };
        retryLabel: {
            attribute: string;
        };
    };
    /** Who wrote the message: `user`, `assistant` (default) or `system`. */
    from: MessageFrom;
    /** `auto` (default): a bubble for user messages, plain for the others; `bubble`: every message in a bubble; `plain`: no bubble. */
    variant: MessageVariant;
    /** Name of the author. It shows in the header and is part of the accessible name. */
    author: string;
    /** ISO date-time of the message. It shows in the page locale. */
    time: string;
    /** `sending`, `streaming` (the app writes the reply) or `error` (not sent; offers retry). Unset (default): none. */
    status: MessageStatus | undefined;
    /** Text of the status line instead of the built-in one ("Sending…", "Not sent"). */
    statusText: string | undefined;
    /** Text of the retry button (default: i18n `messageRetry`). */
    retryLabel: string | undefined;
    private i18n;
    private slots;
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The author named in the accessible name: `author`, else the default of `from`. */
    private get authorName();
    /** `time` for the header: only the time for today, otherwise date and time. */
    private shortTime;
    private onRetry;
    private renderStatus;
    /** The custom state `headed` while the message shows a header (author, time, or the header or meta slot). */
    protected updated(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-message": BkMessage;
    }
}
//# sourceMappingURL=bk-message.d.ts.map