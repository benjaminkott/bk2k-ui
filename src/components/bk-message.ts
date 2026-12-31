import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { formatDateTime, toDate } from "../format.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-spinner.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/error.js";
import "../icons/set/refresh.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-message.js";
import "#bk/i18n/parts/de/components/bk-message.js";
import "#bk/i18n/parts/load/components/bk-message.js";
// end of texts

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
export class BkMessage extends BkElement {
  static properties = {
    from: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    author: {},
    time: {},
    status: { reflect: true },
    statusText: { attribute: "status-text" },
    retryLabel: { attribute: "retry-label" },
  };

  /** Who wrote the message: `user`, `assistant` (default) or `system`. */
  declare from: MessageFrom;
  /** `auto` (default): a bubble for user messages, plain for the others; `bubble`: every message in a bubble; `plain`: no bubble. */
  declare variant: MessageVariant;
  /** Name of the author. It shows in the header and is part of the accessible name. */
  declare author: string;
  /** ISO date-time of the message. It shows in the page locale. */
  declare time: string;
  /** `sending`, `streaming` (the app writes the reply) or `error` (not sent; offers retry). Unset (default): none. */
  declare status: MessageStatus | undefined;
  /** Text of the status line instead of the built-in one ("Sending…", "Not sent"). */
  declare statusText: string | undefined;
  /** Text of the retry button (default: i18n `messageRetry`). */
  declare retryLabel: string | undefined;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private internals = this.attachInternals();

  constructor() {
    super();
    this.from = "assistant";
    this.variant = "auto";
    this.author = "";
    this.time = "";
  }

  static styles = [base, css`
    /* In a bk-message-list, a message with a header starts a turn: it gets more room above it. */
    :host(:state(headed):not(:first-child)) { margin-block-start: var(--_bk-message-turn-gap, 0px); }
    :host {
      display: block; min-width: 0;
      --_bk-message-bubble-bg: var(--bk-message-bubble-bg, var(--bk-layer-sunken-bg));
      --_bk-message-gap: var(--bk-message-gap, var(--bk-space-1));
    }
    :host([from="user"]) { --_bk-message-bubble-bg: var(--bk-message-user-bubble-bg, var(--bk-accent-soft)); }
    /* The start column and the main column share their rows (subgrid): the avatar is in the first row, centred on
       the header row when there is a header, else at the top of the content. */
    .message {
      display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; min-width: 0;
      column-gap: var(--bk-message-start-gap, var(--bk-space-3));
    }
    .message.has-start { grid-template-columns: auto minmax(0, 1fr); }
    .start { grid-row: 1; grid-column: 1; display: flex; }
    .message.headed .start { align-self: center; }
    .main {
      grid-column: -2; grid-row: 1 / span 4; min-width: 0; display: grid; grid-template-rows: subgrid; row-gap: 0;
      justify-items: start; grid-template-columns: minmax(0, 1fr);
    }
    .main > * { max-inline-size: 100%; }
    .main > :not([hidden]) ~ :not([hidden]) { margin-block-start: var(--_bk-message-gap); }

    .header { justify-self: stretch; display: flex; align-items: center; gap: var(--bk-message-header-gap, var(--bk-space-1)); }
    .byline {
      flex: 1; min-inline-size: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-message-header-gap, var(--bk-space-1));
      font-size: var(--bk-message-header-font-size, var(--bk-text-xs)); line-height: var(--bk-line-height-tight);
      color: var(--bk-message-header-fg, var(--bk-text-muted));
    }
    .header ::slotted(bk-icon), .header ::slotted(svg) { flex: none; }
    time { font-variant-numeric: tabular-nums; white-space: nowrap; }

    .content {
      min-width: 0; color: var(--bk-message-fg, var(--bk-text));
      font-size: var(--bk-message-font-size, var(--bk-type-body)); line-height: var(--bk-message-line-height, var(--bk-line-height-body));
      overflow-wrap: anywhere;
    }
    :host(:not([variant="bubble"]):not([from="user"])) .content,
    :host([variant="plain"]) .content { justify-self: stretch; }
    /* Blocks of the content: no outer margins, one gap between them. The first block is the first child without a
       slot: the elements of the named slots (meta, actions, status) can stand before it in the light DOM. */
    ::slotted(:is(p, ul, ol, dl, pre, blockquote, table, figure, h1, h2, h3, h4, h5, h6, div, bk-code, bk-table, bk-stack, bk-alert, bk-surface, bk-steps, bk-prose, bk-code-stack, bk-message-approval, bk-message-reasoning, bk-disclosure, bk-cluster, bk-lines, bk-tree, bk-card)) { margin-block: 0; }
    ::slotted(:is(p, ul, ol, dl, pre, blockquote, table, figure, h1, h2, h3, h4, h5, h6, div, bk-code, bk-table, bk-stack, bk-alert, bk-surface, bk-steps, bk-prose, bk-code-stack, bk-message-approval, bk-message-reasoning, bk-disclosure, bk-cluster, bk-lines, bk-tree, bk-card):not(:nth-child(1 of :not([slot])))) {
      margin-block-start: var(--bk-message-content-gap, var(--bk-space-3));
    }

    /* Bubble: user messages in auto, every message in bubble. */
    :host([variant="bubble"]) .content, :host([from="user"]:is([variant="auto"], :not([variant]))) .content {
      max-inline-size: var(--bk-message-bubble-max-width, min(var(--bk-measure-prose), 85%));
      padding: var(--bk-message-bubble-padding-block, var(--bk-space-2)) var(--bk-message-bubble-padding-inline, var(--bk-space-4));
      background: var(--_bk-message-bubble-bg); color: var(--bk-message-bubble-fg, var(--bk-message-fg, var(--bk-text)));
      border: var(--bk-border-width) solid var(--bk-message-bubble-border, transparent);
      border-radius: var(--bk-message-bubble-radius, var(--bk-radius-xl));
      border-start-start-radius: var(--bk-message-bubble-corner-radius, var(--bk-radius-xs));
    }
    /* A user bubble sits at the end of the row; its pointed corner is next to the author, at the top end. */
    :host([from="user"]:not([variant="plain"])) .message.has-start { grid-template-columns: minmax(0, 1fr) auto; }
    :host([from="user"]:not([variant="plain"])) .start { grid-column: 2; }
    :host([from="user"]:not([variant="plain"])) .main { grid-column: 1; }
    :host([from="user"]:not([variant="plain"])) .main { justify-items: end; }
    :host([from="user"]:not([variant="plain"])) .byline { justify-content: flex-end; }
    :host([variant="bubble"][from="user"]) .content, :host([from="user"]:is([variant="auto"], :not([variant]))) .content {
      border-start-start-radius: var(--bk-message-bubble-radius, var(--bk-radius-xl));
      border-start-end-radius: var(--bk-message-bubble-corner-radius, var(--bk-radius-xs));
    }
    /* The :is() matches every variant and keeps the weight of the bubble rules above. */
    :host([status="error"]:is([variant], :not([variant]))) .content { border-color: var(--bk-message-error-border, var(--bk-danger-solid)); }

    /* System: a centred note of the app. */
    :host([from="system"]) .message { justify-content: center; grid-template-columns: auto; }
    :host([from="system"]) .message.has-start { grid-template-columns: auto auto; }
    :host([from="system"]) .main { justify-items: center; text-align: center; }
    :host([from="system"]) .content {
      justify-self: center; color: var(--bk-message-system-fg, var(--bk-text-muted)); font-size: var(--bk-message-system-font-size, var(--bk-type-small));
    }
    :host([from="system"][variant="bubble"]) .content { border-radius: var(--bk-message-bubble-radius, var(--bk-radius-xl)); }

    .status {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-1);
      font-size: var(--bk-message-status-font-size, var(--bk-text-xs)); color: var(--bk-message-status-fg, var(--bk-text-muted));
    }
    :host([status="error"]) .status { color: var(--bk-message-error-fg, var(--bk-danger-text)); }
    .status bk-icon { --bk-icon-size: var(--bk-icon-sm); }

    .typing { display: inline-flex; gap: var(--bk-space-1); align-items: center; block-size: 1lh; vertical-align: bottom; }
    /* Dots after text keep a word space from it; dots alone start at the edge. */
    .content.has-text > .typing { margin-inline-start: var(--bk-space-1); }
    .typing i {
      inline-size: var(--bk-message-typing-size, var(--bk-space-1-5)); block-size: var(--bk-message-typing-size, var(--bk-space-1-5));
      border-radius: var(--bk-radius-full); background: var(--bk-message-typing-color, var(--bk-text-muted));
      animation: bk-typing 1.2s ease-in-out infinite;
    }
    .typing i:nth-child(2) { animation-delay: 0.15s; }
    .typing i:nth-child(3) { animation-delay: 0.3s; }
    @keyframes bk-typing { 0%, 80%, 100% { opacity: 0.3; } 40% { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .typing i { animation: none; opacity: 0.6; } }

    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-message-actions-gap, var(--bk-space-0)); }
    /* Small controls at the end of the header are centred on its line and do not make it higher. */
    .end {
      flex: none; display: flex; align-items: center; gap: var(--bk-message-actions-gap, var(--bk-space-0));
      font-size: var(--bk-message-header-font-size, var(--bk-text-xs)); line-height: var(--bk-line-height-tight);
      block-size: 1lh; overflow: visible;
    }
    .actions ::slotted(*), .end ::slotted(*) { transition: opacity var(--bk-duration-fast) var(--bk-ease); }
    /* Hidden until the message is hovered or holds focus; touch screens always show them. The row keeps its
       space, so nothing moves on hover. The actions stay focusable: Tab shows the row. */
    @media (hover: hover) {
      :is(.actions, .end) ::slotted(:not([data-reveal="false"])) { opacity: 0; }
      :host(:hover) :is(.actions, .end) ::slotted(*), :host(:focus-within) :is(.actions, .end) ::slotted(*) { opacity: 1; }
    }
    @media (forced-colors: active) {
      :host([variant="bubble"]) .content, :host([from="user"]:is([variant="auto"], :not([variant]))) .content { border-color: CanvasText; }
      .typing i { background: CanvasText; }
    }
  `];

  /** The author named in the accessible name: `author`, else the default of `from`. */
  private get authorName() {
    if (this.author) return this.author;
    return this.i18n.t(this.from === "user" ? "messageFromUser" : this.from === "system" ? "messageFromSystem" : "messageFromAssistant");
  }

  /** `time` for the header: only the time for today, otherwise date and time. */
  private shortTime(d: Date) {
    const locale = this.i18n.locale;
    const today = new Date();
    return d.toDateString() === today.toDateString()
      ? formatDateTime(d, { locale, timeStyle: "short" })
      : formatDateTime(d, { locale, dateStyle: "medium", timeStyle: "short" });
  }

  private onRetry() {
    emit(this, "retry");
  }

  private renderStatus() {
    if (this.status === "sending") {
      return html`<bk-spinner></bk-spinner><span>${this.statusText || this.i18n.t("messageSending")}</span>`;
    }
    if (this.status === "error") {
      return html`<bk-icon name="error"></bk-icon><span>${this.statusText || this.i18n.t("messageNotSent")}</span>
        <bk-button part="retry-button" class="retry" size="sm" variant="ghost" tone="danger" icon="refresh" @click=${this.onRetry}>${this.retryLabel || this.i18n.t("messageRetry")}</bk-button>`;
    }
    return nothing;
  }

  /** The custom state `headed` while the message shows a header (author, time, or the header or meta slot). */
  protected updated() {
    const s = this.slots;
    const headed = !!this.author || !!(this.time && toDate(this.time)) || s.has("header") || s.has("meta");
    try {
      if (headed) this.internals.states.add("headed");
      else this.internals.states.delete("headed");
    } catch { /* custom states unsupported: the list keeps its plain gap */ }
  }

  render() {
    const s = this.slots;
    const date = this.time ? toDate(this.time) : undefined;
    const label = date
      ? this.i18n.t("messageLabel", { author: this.authorName, time: formatDateTime(date, { locale: this.i18n.locale, dateStyle: "medium", timeStyle: "short" }) })
      : this.authorName;
    const hasAuthor = !!this.author || s.has("header");
    const hasMeta = !!date || s.has("meta");
    const builtInStatus = this.status === "sending" || this.status === "error";
    const streaming = this.status === "streaming";
    const headed = hasAuthor || hasMeta || s.has("end");
    return html`<div class="message ${s.has("start") ? "has-start" : ""} ${headed ? "headed" : ""}" part="base" role="article" aria-label=${label} aria-busy=${ifDefined(streaming ? "true" : undefined)}>
      <div class="start" part="start" ?hidden=${!s.has("start")}><slot name="start"></slot></div>
      <div class="main" part="main">
        <div class="header" part="header" ?hidden=${!headed}>
          <div class="byline">
            <slot name="header">${this.author}</slot>
            ${hasAuthor && hasMeta ? html`<span aria-hidden="true">·</span>` : nothing}
            <slot name="meta">${date ? html`<time part="time" datetime=${this.time}>${this.shortTime(date)}</time>` : nothing}</slot>
          </div>
          <div class="end" part="end" ?hidden=${!s.has("end")}><slot name="end"></slot></div>
        </div>
        <div class=${s.has("") ? "content has-text" : "content"} part="content" ?hidden=${!s.has("") && !streaming}><slot></slot>${streaming
          ? html`<span class="typing" role="img" aria-label=${this.i18n.t("messageWriting")}><i></i><i></i><i></i></span>` : nothing}</div>
        <div class="status" part="status" ?hidden=${!s.has("status") && !builtInStatus}><slot name="status">${this.renderStatus()}</slot></div>
        <div class="actions" part="actions" ?hidden=${!s.has("actions")}><slot name="actions"></slot></div>
      </div>
    </div>`;
  }
}

define("bk-message", BkMessage);

declare global {
  interface HTMLElementTagNameMap { "bk-message": BkMessage; }
}
