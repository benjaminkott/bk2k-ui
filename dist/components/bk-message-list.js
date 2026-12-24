import { LitElement, css, html, nothing } from "lit";
import { formatDateTime } from "../format.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base, interactive, srOnly } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/arrow-down.js";
import "../icons/set/person.js";
import "#bk/i18n/parts/en/components/bk-message-list.js";
import "#bk/i18n/parts/de/components/bk-message-list.js";
import "#bk/i18n/parts/load/components/bk-message-list.js";
const END_TOLERANCE = 48;
const HEADER_ROOM = 8;
class BkMessageList extends LitElement {
  static properties = {
    label: {},
    pinPrompt: { type: Boolean, attribute: "pin-prompt", reflect: true },
    jumpLabel: { attribute: "jump-label" },
    end: { state: true },
    fresh: { state: true },
    pinned: { state: true }
  };
  i18n = new LocalizeController(this);
  io;
  ro;
  /** Watches the user messages and detects which are entirely above the visible part. */
  pinIo;
  above = /* @__PURE__ */ new Set();
  /** The number of messages and the last of them when the reader left the end. */
  countAtLeave = 0;
  lastAtLeave;
  /** Detects only the exact end (no tolerance). After the reader scrolled up on purpose, reaching the end starts the following again. */
  strictIo;
  /** The reader scrolled up on purpose (wheel, keys, touch). The list does not follow the end until the reader is back exactly at the end. */
  left = false;
  /** The scroller moved after the reader asked to scroll up. */
  moved = false;
  /** The next scroll event comes from `scrollToEnd()`. */
  placed = false;
  /** The scroll position while the list is at the end. */
  endTop = 0;
  leaveTimer;
  touchY = 0;
  constructor() {
    super();
    this.pinPrompt = false;
    this.end = true;
    this.fresh = 0;
    this.pinned = null;
  }
  static styles = [base, srOnly, interactive, css`
    :host { position: relative; display: flex; flex-direction: column; min-height: 0; min-width: 0; }
    .scroller { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: var(--bk-message-list-padding, 0); }
    /* A message scrolled to stays clear of the pinned bar. */
    :host([pin-prompt]) .scroller { scroll-padding-block-start: calc(round(up, calc(var(--bk-text-sm) * var(--bk-leading-body)), 1px) + 2 * var(--bk-space-1-5) + var(--bk-border-width)); }
    /* At the end the list itself keeps the end in view (see movedUp). */
    .scroller.end { overflow-anchor: none; }
    .scroller:focus { outline: none; }
    .scroller:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .messages {
      display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-message-list-gap, var(--bk-space-flow));
      max-inline-size: var(--bk-message-list-max-width, none); margin-inline: auto;
      /* A message with a header starts a turn: bk-message reads this gap (no :state() inside ::slotted()). */
      --_bk-message-turn-gap: var(--bk-message-list-turn-gap, var(--bk-space-3));
    }
    /* The browser does not lay out or paint a message that is far out of view, so the cost of a long conversation does not
       grow with its length. A message keeps its last height; one that was never in view counts with an estimate, and the
       scroll anchor of the browser corrects the difference. The clip margin leaves room for focus rings and shadows. */
    @supports (overflow-anchor: auto) and (overflow-clip-margin: 1px) {
      .messages ::slotted(*) {
        content-visibility: auto; contain-intrinsic-block-size: auto calc(10 * var(--bk-space-4)); overflow-clip-margin: var(--bk-space-3);
      }
    }
    /* A message with a header starts a turn: it gets more room above than the next message of the same author. */
    .sentinel { block-size: 1px; margin-block-start: -1px; }
    .jump { position: absolute; inset-block-end: var(--bk-space-3); inset-inline-start: 50%; translate: -50% 0; z-index: 1; }
    :host(:dir(rtl)) .jump { translate: 50% 0; }
    /* Over the top of the log, not in its flow: the messages don't move when it comes and goes. */
    .pinned {
      position: absolute; inset-block-start: 0; inset-inline: 0; z-index: 1;
      display: flex; align-items: center; gap: var(--bk-space-2); margin: 0;
      padding: var(--bk-space-1-5) var(--bk-message-list-pinned-padding-inline, var(--bk-space-4));
      border: 0; border-block-end: var(--bk-border-width) solid var(--bk-message-list-pinned-border, var(--bk-line));
      /* Opaque also on hover: the tint lies over the background, and the messages below do not show through. */
      --_bk-interactive-bg: var(--bk-message-list-pinned-bg, var(--bk-layer-sticky-bg)); color: var(--bk-text-muted);
      font: inherit; font-size: var(--bk-text-sm); text-align: start; cursor: pointer;
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    .pinned .row { display: flex; align-items: center; gap: var(--bk-space-1-5); inline-size: 100%; max-inline-size: var(--bk-message-list-max-width, none); margin-inline: auto; min-width: 0; }
    /* As the icon in the header of a message (bk-text): the prompt starts where the names start. */
    .pinned bk-icon { flex: none; --bk-icon-size: 1em; color: var(--bk-text-faint); }
    .pinned .text { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .pinned .time { flex: none; font-size: var(--bk-text-xs); color: var(--bk-text-faint); }
    @media (hover: hover) { .pinned:hover { color: var(--bk-text); } }
  `];
  /** True while the reader is at the newest message (new content then keeps the end in view). */
  get atEnd() {
    return this.end;
  }
  /** Scrolls to the newest message. */
  scrollToEnd() {
    const scroller = this.scroller;
    if (!scroller)
      return;
    const before = scroller.scrollTop;
    scroller.scrollTop = scroller.scrollHeight;
    this.clearHeader(scroller);
    this.endTop = scroller.scrollTop;
    if (this.endTop !== before)
      this.placed = true;
    this.left = false;
    this.setEnd(true);
  }
  /**
   * The end is in view. If the top edge (or the pinned bar) cuts the header of a message, the list rests higher, so the
   * header is entirely below the edge. The bottom padding gives the room, so nothing at the end gets out of view.
   */
  clearHeader(scroller) {
    const box = scroller.getBoundingClientRect();
    const style = getComputedStyle(scroller);
    const messages = this.messages();
    const passed = this.pinPrompt && messages.some((m) => m.getAttribute("from") === "user" && m.getBoundingClientRect().bottom <= box.top);
    const bar = this.renderRoot.querySelector(".pinned")?.offsetHeight;
    const edge = box.top + scroller.clientTop + (passed ? bar ?? (parseFloat(style.scrollPaddingBlockStart) || 0) : 0);
    for (const message of messages) {
      const own = message.getBoundingClientRect();
      if (own.top >= edge || own.bottom <= edge)
        continue;
      const header = message.shadowRoot?.querySelector('[part="header"]:not([hidden])')?.getBoundingClientRect();
      if (!header || header.top >= edge || header.bottom <= edge)
        continue;
      const room = parseFloat(style.paddingBlockEnd) || 0;
      if (edge - header.top <= room)
        scroller.scrollTop -= Math.min(room, edge - header.top + HEADER_ROOM);
      return;
    }
  }
  /**
   * The reader asks to scroll up. The list releases the end before the first scroll event, so content that grows in between
   * cannot pull the view back down. If the scroller does not move (the wheel scrolled a code block in a message), the
   * list follows the end again.
   */
  leave() {
    const scroller = this.scroller;
    if (!this.end || !scroller || scroller.scrollTop <= 0)
      return;
    this.left = true;
    this.moved = false;
    this.setEnd(false);
    clearTimeout(this.leaveTimer);
    this.leaveTimer = setTimeout(() => {
      if (this.left && !this.moved) {
        this.left = false;
        this.setEnd(true);
      }
    }, 200);
  }
  onWheel = { handleEvent: (e) => {
    if (e.deltaY < 0)
      this.leave();
  }, passive: true };
  onTouchStart = { handleEvent: (e) => {
    this.touchY = e.touches[0]?.clientY ?? 0;
  }, passive: true };
  /** A finger that moves down scrolls the content up. */
  onTouchMove = { handleEvent: (e) => {
    if ((e.touches[0]?.clientY ?? 0) > this.touchY + 2)
      this.leave();
  }, passive: true };
  onScroll = { handleEvent: () => {
    this.moved = true;
    if (this.placed)
      this.placed = false;
    else if (this.end)
      this.follow();
  }, passive: true };
  /**
   * Whether the reader moved up from the end without a wheel, a key or a touch (the scrollbar, a script). At the end the
   * scroller has no scroll anchor, so nothing else makes the position smaller and leaves a distance to the end.
   */
  get movedUp() {
    const scroller = this.scroller;
    return !!scroller && scroller.scrollTop < this.endTop - 1 && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight > END_TOLERANCE;
  }
  /** Keeps the position at the end, or releases the end when the reader moved up. */
  follow() {
    if (this.movedUp)
      this.setEnd(false);
    else
      this.endTop = this.scroller?.scrollTop ?? 0;
  }
  onKeydown(e) {
    if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || e.key === " " && e.shiftKey)
      this.leave();
  }
  setEnd(end) {
    if (end === this.end)
      return;
    this.end = end;
    if (end)
      this.fresh = 0;
    else {
      const messages = this.messages();
      this.countAtLeave = messages.length;
      this.lastAtLeave = messages.at(-1);
    }
  }
  messages() {
    const slot = this.renderRoot?.querySelector(".messages slot");
    return (slot?.assignedElements() ?? []).filter((el) => el.localName === "bk-message");
  }
  onSlotChange = () => {
    if (!this.end) {
      const messages = this.messages();
      const last = this.lastAtLeave ? messages.indexOf(this.lastAtLeave) : -1;
      this.fresh = last >= 0 ? messages.length - 1 - last : Math.max(0, messages.length - this.countAtLeave);
    }
    this.watchPrompts();
  };
  /** Observes the user's messages (with `pin-prompt`). */
  watchPrompts() {
    this.pinIo?.disconnect();
    this.above.clear();
    if (!this.pinPrompt || !this.scroller) {
      this.pinned = null;
      return;
    }
    this.pinIo ??= new IntersectionObserver((entries) => {
      for (const e of entries) {
        const top = e.rootBounds?.top ?? 0;
        if (!e.isIntersecting && e.boundingClientRect.bottom <= top)
          this.above.add(e.target);
        else
          this.above.delete(e.target);
      }
      this.pinned = [...this.prompts()].reverse().find((el) => this.above.has(el)) ?? null;
    }, { root: this.scroller });
    for (const el of this.prompts())
      this.pinIo.observe(el);
  }
  prompts() {
    return this.messages().filter((el) => el.getAttribute("from") === "user");
  }
  jumpToPinned() {
    this.pinned?.scrollIntoView({ block: "start" });
    this.pinned?.focus?.({ preventScroll: true });
  }
  updated(changed) {
    if (changed.has("pinPrompt") && this.hasUpdated)
      this.watchPrompts();
  }
  get scroller() {
    return this.renderRoot?.querySelector(".scroller") ?? null;
  }
  firstUpdated() {
    this.observe();
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated)
      this.observe();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.io?.disconnect();
    this.strictIo?.disconnect();
    this.ro?.disconnect();
    this.pinIo?.disconnect();
    clearTimeout(this.leaveTimer);
    this.io = this.strictIo = this.ro = this.pinIo = void 0;
  }
  observe() {
    const scroller = this.scroller;
    const sentinel = this.renderRoot.querySelector(".sentinel");
    const messages = this.renderRoot.querySelector(".messages");
    if (!scroller || !sentinel || !messages || this.io)
      return;
    this.io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting)
        this.left = false;
      this.setEnd(entry.isIntersecting);
    }, { root: scroller, rootMargin: `0px 0px ${END_TOLERANCE}px 0px` });
    this.io.observe(sentinel);
    this.strictIo = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !this.left)
        return;
      this.left = false;
      this.setEnd(true);
    }, { root: scroller });
    this.strictIo.observe(sentinel);
    this.ro = new ResizeObserver(() => {
      if (!this.end)
        return;
      if (this.movedUp)
        this.setEnd(false);
      else
        this.scrollToEnd();
    });
    this.ro.observe(messages);
    this.ro.observe(scroller);
    this.watchPrompts();
  }
  render() {
    const t = this.i18n.t.bind(this.i18n);
    const jump = this.jumpLabel || (this.fresh ? t("newMessages", { count: this.fresh }) : t("jumpToLatest"));
    const pin = this.pinned;
    const pinText = pin ? (pin.textContent ?? "").replace(/\s+/g, " ").trim() : "";
    const pinTime = pin?.getAttribute("time");
    return html`${pin ? html`<button class="pinned interactive filled" part="pinned" type="button" @click=${this.jumpToPinned}>
        <span class="row"><bk-icon name="person"></bk-icon><span class="sr-only">${t("pinnedPrompt")}: </span><span class="text">${pinText}</span>
        ${pinTime ? html`<span class="time">${formatDateTime(pinTime, { timeStyle: "short", locale: this.i18n.locale })}</span>` : nothing}</span>
      </button>` : nothing}
      <div class="scroller ${this.end ? "end" : ""}" part="scroller" role="log" aria-live="polite" aria-label=${this.label || this.i18n.t("conversation")} tabindex="0"
        @wheel=${this.onWheel} @touchstart=${this.onTouchStart} @touchmove=${this.onTouchMove} @scroll=${this.onScroll} @keydown=${this.onKeydown}>
        <div class="messages" part="messages"><slot @slotchange=${this.onSlotChange}></slot></div>
        <div class="sentinel" aria-hidden="true"></div>
      </div>
      ${this.end ? nothing : html`<bk-button class="jump" part="jump" floating size="sm" icon="arrow-down" @click=${() => this.scrollToEnd()}>${jump}</bk-button>`}`;
  }
}
define("bk-message-list", BkMessageList);
export {
  BkMessageList
};
//# sourceMappingURL=bk-message-list.js.map
