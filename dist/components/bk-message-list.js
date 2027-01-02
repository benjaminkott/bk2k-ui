import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { resizeObserver } from "../internal/server.js";
import { formatDateTime } from "../format.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base, interactive, srOnly, containScroll } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/arrow-down.js";
import "../icons/set/person.js";
import "#bk/i18n/parts/en/components/bk-message-list.js";
import "#bk/i18n/parts/de/components/bk-message-list.js";
const END_TOLERANCE = 48;
const HEADER_ROOM = 8;
const STILL_FRAMES = 3;
const MAX_FRAMES = 20;
const HIGHLIGHT_MS = 2400;
const FAR = 1e7;
class BkMessageList extends BkElement {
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
  /** The largest possible scroll position at that time, and the positions of the two gauges (see `lowest`). */
  endMax = 0;
  endGauges = [0, 0];
  leaveTimer;
  touchY = 0;
  /** The elements that a rail shows, and the function that gets the current one (see `track`). */
  tracked;
  trackIo;
  /** The tracked elements whose top edge is above the reading line. */
  passed = /* @__PURE__ */ new Set();
  /** The message that `scrollToMessage()` went to, and its position in the scroller. It is the current one until the view moves. */
  chosen;
  /** The mark of `highlight()`. */
  highlighted;
  /** The frame in which the list corrects the position after `scrollToMessage()` or `scrub()`. */
  aligning = 0;
  /** The place that these frames go to, the position that they set last, and how many of them are left. */
  goal;
  alignedAt = 0;
  stillFrames = 0;
  framesLeft = 0;
  constructor() {
    super();
    this.pinPrompt = false;
    this.end = true;
    this.fresh = 0;
    this.pinned = null;
  }
  static styles = [base, srOnly, interactive, containScroll(".scroller"), css`
    /* bk-message-rail reads the height of the pinned bar and stays below it. */
    :host { position: relative; display: flex; flex-direction: column; min-height: 0; min-width: 0; --_bk-message-list-pinned-size: 0px; }
    :host([pin-prompt]) { --_bk-message-list-pinned-size: calc(round(up, calc(var(--bk-text-sm) * var(--bk-leading-body)), 1px) + 2 * var(--bk-space-1-5) + var(--bk-border-width)); }
    /* The browser scrolls the list on a layer of its own (will-change). Without it, Chromium with one pixel per CSS pixel can
       leave the view black or old: older messages come in above, the list scrolls to its end in the same frame, and the
       messages in view change from skipped to rendered (content-visibility). */
    /* The room of the scroll bar is there from the start. Without it, the bar makes each message narrower when it appears, and
       the next Tab past a long list then lays out each message that is not in view, one after the other (seconds). */
    .scroller { flex: 1 1 auto; will-change: scroll-position; min-height: 0; overflow-y: auto; scrollbar-gutter: stable; padding: var(--bk-message-list-padding, 0); }
    /* A message scrolled to stays clear of the pinned bar. */
    :host([pin-prompt]) .scroller { scroll-padding-block-start: var(--_bk-message-list-pinned-size); }
    .messages ::slotted(*) { scroll-margin-block-start: var(--bk-message-list-jump-gap, var(--bk-space-2)); }
    /* Two boxes that nobody sees and nobody can scroll. The browser makes the position of the first smaller when the content
       gets shorter, and the position of the second when the list gets taller. Each keeps the smaller position, also when the
       size comes back before the list can see the change (see lowest). */
    .messages { position: relative; }
    .gauge { position: absolute; inset: 0; overflow: clip; contain: strict; visibility: hidden; pointer-events: none; --_bk-message-list-gauge: 10000000px; }
    .gauge > div { block-size: 100%; overflow: hidden; overflow-anchor: none; }
    .messages > .gauge > div { block-size: calc(var(--_bk-message-list-gauge) - 100%); }
    .gauge > div > div { block-size: var(--_bk-message-list-gauge); }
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
      font: inherit; font-size: var(--bk-text-sm); line-height: var(--bk-line-height-body); text-align: start; cursor: pointer;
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
    this.stopAligning();
    this.chosen = void 0;
    this.toEnd();
    this.reportPlace();
  }
  /**
   * Scrolls to a message: its top edge is then a small distance (`--bk-message-list-jump-gap`) below the pinned bar.
   * `message` is the `id` of a direct child of the list, or the child itself. Returns false when it is not in the list.
   * Call it directly after the app adds the message: the list corrects the position while the messages render. It stops
   * when the reader scrolls. With `highlight`, the list also marks the message (`highlight()`).
   */
  scrollToMessage(message, { highlight = false } = {}) {
    const el = this.find(message);
    if (!el || el.parentElement !== this || el.slot)
      return false;
    this.stopAligning();
    const place = { el, mark: el };
    if (this.scroller)
      this.align(place);
    this.keepAligned(place);
    this.reportPlace();
    if (highlight)
      this.highlight(el);
    return true;
  }
  /**
   * Marks a message with a soft tint for about two seconds, so the reader sees which one is meant. It does not scroll and
   * does not move the focus. `message` is the `id` of a direct child of the list, or an element at any depth in the list.
   * Returns false when it is not in the list. A new call ends the mark of the call before.
   */
  highlight(message) {
    const el = this.find(message);
    if (!el || el === this || !this.contains(el))
      return false;
    this.highlighted?.cancel();
    const spread = "var(--bk-message-list-highlight-spread, var(--bk-space-1-5))";
    const tint = "var(--bk-message-list-highlight-bg, var(--bk-accent-soft))";
    const borderRadius = "var(--bk-message-list-highlight-radius, var(--bk-radius-md))";
    const line = "var(--bk-message-list-highlight-border, var(--bk-accent-ring))";
    const on = { backgroundColor: tint, boxShadow: `0 0 0 ${spread} ${tint}`, borderRadius, outline: `1px solid ${line}`, outlineOffset: spread };
    const off = { ...on, backgroundColor: "transparent", boxShadow: `0 0 0 ${spread} transparent`, outline: "1px solid transparent" };
    this.highlighted = el.animate(matchMedia("(prefers-reduced-motion: reduce)").matches ? [on, on] : [on, { ...on, offset: 0.7 }, off], { duration: HIGHLIGHT_MS, id: "bk-highlight" });
    return true;
  }
  find(message) {
    return typeof message === "string" ? [...this.children].find((child) => child.id === message) : message;
  }
  /**
   * For `bk-message-rail`: goes to a place in the next frame. More calls in one frame scroll one time, to the last place.
   * `"start"` and `"end"` are the two ends of the content.
   * @internal
   */
  scrub(place) {
    if (place === "end") {
      this.scrollToEnd();
      return;
    }
    const first = [...this.children].find((el) => !el.slot);
    const goal = place === "start" ? first && { el: first, top: FAR, mark: this.tracked?.targets[0] } : place;
    if (goal)
      this.keepAligned(goal);
  }
  /** For `bk-message-rail`: the place of the reader, for `scrub()`. @internal */
  readPlace() {
    if (this.end)
      return "end";
    const edge = this.scroller?.getBoundingClientRect().top ?? 0;
    const el = [...this.children].find((child) => !child.slot && child.getBoundingClientRect().bottom > edge);
    return el && { el, top: this.topOf(el), mark: this.chosen?.el };
  }
  /** Messages that come into view get their real height, and new ones render late: both move the message again. */
  keepAligned(goal) {
    this.goal = goal;
    this.stillFrames = 0;
    this.framesLeft = MAX_FRAMES;
    if (this.aligning)
      return;
    if (this.scroller)
      this.alignedAt = this.scroller.scrollTop;
    this.aligning = requestAnimationFrame(this.alignStep);
  }
  alignStep = () => {
    const goal = this.goal;
    const away = this.scrolledAway();
    if (away)
      this.chosen = void 0;
    if (away || goal.el.parentElement !== this) {
      this.stopAligning();
      this.reportPlace();
      return;
    }
    const mark = this.chosen?.el;
    this.stillFrames = this.scroller && !this.align(goal) ? this.stillFrames + 1 : 0;
    if (mark !== this.chosen?.el)
      this.reportPlace();
    if (this.stillFrames < STILL_FRAMES && --this.framesLeft)
      this.aligning = requestAnimationFrame(this.alignStep);
    else {
      this.stopAligning();
      this.reportPlace();
    }
  };
  /**
   * Whether the scrollbar or a script scrolled since the last `align()`. The scroller has no scroll anchor during that time,
   * so the browser itself only moves the position up to the end of content that got shorter.
   */
  scrolledAway() {
    const { scroller } = this;
    if (!scroller)
      return false;
    const by = scroller.scrollTop - this.alignedAt;
    return by > 1 || by < -1 && this.distance > 1;
  }
  stopAligning() {
    cancelAnimationFrame(this.aligning);
    this.aligning = 0;
    this.goal = void 0;
    this.scroller?.style.removeProperty("overflow-anchor");
  }
  /** Scrolls to a place. Returns whether its message moved. */
  align(goal) {
    const scroller = this.scroller;
    const { el, mark } = goal;
    const before = this.topOf(el);
    scroller.style.setProperty("overflow-anchor", "none");
    if (scroller.scrollHeight <= scroller.clientHeight)
      el.scrollIntoView({ block: "start" });
    else
      scroller.scrollTop += before - this.wantedTop(goal, before);
    const top = this.topOf(el);
    this.alignedAt = scroller.scrollTop;
    this.chosen = mark && { el: mark, top: mark === el ? top : this.topOf(mark) };
    if (this.distance > END_TOLERANCE)
      this.setEnd(false);
    return Math.abs(top - before) >= 1;
  }
  /** How far below the top edge the message of a place belongs. `before` is where it is now. */
  wantedTop({ el, next, part, top }, before) {
    if (top !== void 0)
      return top;
    const rest = (parseFloat(getComputedStyle(this.scroller).scrollPaddingBlockStart) || 0) + (parseFloat(getComputedStyle(el).scrollMarginBlockStart) || 0);
    return next && part ? rest - part * (this.topOf(next) - before) : rest;
  }
  /** The position of an element below the top edge of the scroller. */
  topOf(el) {
    const scroller = this.scroller;
    return el.getBoundingClientRect().top - scroller.getBoundingClientRect().top - scroller.clientTop;
  }
  /**
   * For `bk-message-rail`: tells which of `targets` (in reading order) the reader is at. That is the last one whose top
   * edge passed the top of the visible part, at the end the last one, and after `scrollToMessage()` the message that it
   * went to. `undefined`: all targets are below. Without `targets`, the list stops.
   * @internal
   */
  track(targets, change) {
    if (this.tracked && targets && this.tracked.targets.at(-1) !== targets.at(-1))
      this.chosen = void 0;
    this.tracked = targets && change ? { targets, change } : void 0;
    this.watchPlace();
    this.reportPlace();
  }
  /** For `bk-message-rail`: a wheel over the rail scrolls the conversation, as over a scrollbar. @internal */
  scrollByWheel(e) {
    const scroller = this.scroller;
    if (!scroller)
      return;
    this.stopAligning();
    if (e.deltaY < 0)
      this.leave();
    scroller.scrollTop += e.deltaY * (e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : e.deltaMode === WheelEvent.DOM_DELTA_PAGE ? scroller.clientHeight : 1);
  }
  watchPlace() {
    this.trackIo?.disconnect();
    this.trackIo = void 0;
    const targets = this.tracked?.targets ?? [];
    const known = new Set(targets);
    for (const el of this.passed)
      if (!known.has(el))
        this.passed.delete(el);
    const scroller = this.scroller;
    if (!scroller || !targets.length)
      return;
    const line = (parseFloat(getComputedStyle(scroller).scrollPaddingBlockStart) || 0) + 2 * (parseFloat(getComputedStyle(targets[0]).scrollMarginBlockStart) || 0) + 1;
    this.trackIo = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.boundingClientRect.top < (e.rootBounds?.top ?? 0))
          this.passed.add(e.target);
        else
          this.passed.delete(e.target);
      }
      this.reportPlace();
    }, { root: scroller, rootMargin: `${-line}px 0px 10000000px 0px`, threshold: [0, 1] });
    for (const el of targets)
      this.trackIo.observe(el);
  }
  reportPlace() {
    if (!this.tracked)
      return;
    const { targets, change } = this.tracked;
    const chosen = this.chosen && targets.includes(this.chosen.el) ? this.chosen.el : void 0;
    change(chosen ?? (this.end ? targets.at(-1) : targets.findLast((el) => this.passed.has(el))));
  }
  /** Puts the end into view, for the reader or because the content changed. */
  toEnd() {
    if (this.aligning)
      return;
    const scroller = this.scroller;
    if (!scroller)
      return;
    const before = scroller.scrollTop;
    scroller.scrollTop = scroller.scrollHeight;
    this.clearHeader(scroller);
    this.hold(scroller);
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
        this.toEnd();
      }
    }, 200);
  }
  onWheel = { handleEvent: (e) => {
    this.stopAligning();
    if (e.deltaY < 0)
      this.leave();
  }, passive: true };
  onTouchStart = { handleEvent: (e) => {
    this.stopAligning();
    this.touchY = e.touches[0]?.clientY ?? 0;
  }, passive: true };
  /** A finger that moves down scrolls the content up. */
  onTouchMove = { handleEvent: (e) => {
    if ((e.touches[0]?.clientY ?? 0) > this.touchY + 2)
      this.leave();
  }, passive: true };
  onScroll = { handleEvent: () => {
    this.moved = true;
    if (this.chosen && !this.aligning && Math.abs(this.topOf(this.chosen.el) - this.chosen.top) > 1) {
      this.chosen = void 0;
      this.reportPlace();
    }
    if (this.placed)
      this.placed = false;
    else if (this.end)
      this.follow();
  }, passive: true };
  /** Remembers the position at the end, and sets the gauges to their end. */
  hold(scroller) {
    this.endTop = scroller.scrollTop;
    this.endMax = scroller.scrollHeight - scroller.clientHeight;
    this.endGauges = this.gauges.map((gauge) => {
      gauge.scrollTop = gauge.scrollHeight;
      return gauge.scrollTop;
    });
  }
  get gauges() {
    return [...this.renderRoot.querySelectorAll(".gauge > div")];
  }
  /**
   * The lowest position that the browser itself can have set since `hold()`. When the content gets shorter or the scroller
   * gets taller, the browser moves the position up to the new end. When the content then grows again before an observer
   * runs, the position alone looks as if the reader moved up. The gauges tell how far the end was away.
   */
  get lowest() {
    const moved = this.gauges.reduce((sum, gauge, i) => sum + Math.max(0, this.endGauges[i] - gauge.scrollTop), 0);
    return Math.min(this.endTop, this.endMax - moved);
  }
  get distance() {
    const scroller = this.scroller;
    return scroller ? scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight : 0;
  }
  /**
   * Whether the reader moved up from the end without a wheel, a key or a touch (the scrollbar, find in page, a script). At the
   * end the scroller has no scroll anchor, so only the reader sets a position above `lowest`.
   */
  get movedUp() {
    const scroller = this.scroller;
    return !!scroller && this.distance > END_TOLERANCE && scroller.scrollTop < this.lowest - 1;
  }
  /** Keeps the position at the end, or releases the end when the reader moved up. */
  follow() {
    const scroller = this.scroller;
    if (!scroller)
      return;
    if (this.movedUp)
      this.setEnd(false);
    else if (scroller.scrollTop < this.endTop - 1 && scroller.scrollTop >= this.lowest - 1 && this.distance > 1)
      this.toEnd();
    else
      this.hold(scroller);
  }
  onKeydown(e) {
    this.stopAligning();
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
    this.reportPlace();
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
    }, { root: this.scroller, rootMargin: "0px 0px 10000000px 0px" });
    for (const el of this.prompts())
      this.pinIo.observe(el);
  }
  prompts() {
    return this.messages().filter((el) => el.getAttribute("from") === "user");
  }
  jumpToPinned() {
    const pinned = this.pinned;
    if (!pinned)
      return;
    this.scrollToMessage(pinned);
    pinned.focus?.({ preventScroll: true });
  }
  updated(changed) {
    if (!changed.has("pinPrompt") || !this.hasUpdated)
      return;
    this.watchPrompts();
    this.watchPlace();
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
    this.trackIo?.disconnect();
    clearTimeout(this.leaveTimer);
    this.stopAligning();
    this.trackIo = void 0;
    this.io = this.strictIo = this.ro = this.pinIo = void 0;
  }
  observe() {
    const scroller = this.scroller;
    const sentinel = this.renderRoot.querySelector(".sentinel");
    const messages = this.renderRoot.querySelector(".messages");
    if (!scroller || !sentinel || !messages || this.io)
      return;
    this.io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        this.left = false;
        if (!this.end)
          this.hold(scroller);
        this.setEnd(true);
      } else if (this.end && !this.movedUp)
        this.toEnd();
      else
        this.setEnd(false);
    }, { root: scroller, rootMargin: `0px 0px ${END_TOLERANCE}px 0px` });
    this.io.observe(sentinel);
    this.strictIo = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !this.left)
        return;
      this.left = false;
      this.hold(scroller);
      this.setEnd(true);
    }, { root: scroller });
    this.strictIo.observe(sentinel);
    this.ro = resizeObserver(() => {
      if (!this.end)
        return;
      if (this.movedUp)
        this.setEnd(false);
      else
        this.toEnd();
    });
    this.ro.observe(messages);
    this.ro.observe(scroller);
    this.watchPrompts();
    this.watchPlace();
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
      <slot name="rail"></slot>
      <div class="scroller ${this.end ? "end" : ""}" part="scroller" role="log" aria-live="polite" aria-label=${this.label || this.i18n.t("conversation")} tabindex="0"
        @wheel=${this.onWheel} @touchstart=${this.onTouchStart} @touchmove=${this.onTouchMove} @scroll=${this.onScroll} @keydown=${this.onKeydown}>
        <div class="messages" part="messages"><slot @slotchange=${this.onSlotChange}></slot><div class="gauge" aria-hidden="true"><div><div></div></div></div></div>
        <div class="sentinel" aria-hidden="true"></div>
      </div>
      <div class="gauge" aria-hidden="true"><div><div></div></div></div>
      ${this.end ? nothing : html`<bk-button class="jump" part="jump" floating size="sm" icon="arrow-down" @click=${() => this.scrollToEnd()}>${jump}</bk-button>`}`;
  }
}
define("bk-message-list", BkMessageList);
export {
  BkMessageList
};
//# sourceMappingURL=bk-message-list.js.map
