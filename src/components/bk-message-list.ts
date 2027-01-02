import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { resizeObserver } from "../internal/server.js";
import { formatDateTime } from "../format.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base, interactive, srOnly, containScroll } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/arrow-down.js";
import "../icons/set/person.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-message-list.js";
import "#bk/i18n/parts/de/components/bk-message-list.js";
// end of texts

/** The distance (in px) that the reader may be above the end and still count as "at the end". */
const END_TOLERANCE = 48;
/** Space (in px) between the edge and a header that would be cut, if the bottom padding has it. */
const HEADER_ROOM = 8;
/** `scrollToMessage()` corrects the position until it stays the same for this number of frames. */
const STILL_FRAMES = 3;
/** The largest number of frames in which `scrollToMessage()` corrects the position. */
const MAX_FRAMES = 20;

/** How long (in ms) `highlight()` marks a message, with the fade at the end. */
const HIGHLIGHT_MS = 2400;

/** A distance (in px) that is longer than each conversation. */
const FAR = 10_000_000;

/**
 * A place in the conversation for `bk-message-rail`. `el` is `top` px below the top edge of the visible part. Without
 * `top`, it is where `scrollToMessage()` puts a message. With `next` and `part` (0 to 1), the place is between the two.
 * @internal
 */
export interface MessagePlace { el: Element; next?: Element; part?: number; top?: number; mark?: Element }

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
 * - `scrollToMessage()` puts a message at the top, a small distance below the pinned bar. It takes the `id` of the
 *   message or the element. An app that loads older messages first calls it directly after it adds them.
 *   With `{ highlight: true }`, a soft tint marks the message for about two seconds. `highlight()` only marks it.
 * - The `rail` slot takes a `<bk-message-rail>`: a strip of dashes in the margin, one for each message of the user.
 *
 * Content, not a container: it draws no surface. The padding token adds space between the scrolling content
 * and the edges of its container.
 *
 * @slot - The messages, in reading order (oldest first).
 * @slot rail - A `<bk-message-rail>`. It lies over the margin before the text and takes no space.
 * @csspart scroller - The scrolling element (`role="log"`).
 * @csspart messages - The column of messages.
 * @csspart jump - The "Go to latest" button (`bk-button floating`).
 * @csspart pinned - The bar of the pinned message.
 * @cssprop --bk-message-list-gap - Space between the messages (default --bk-space-flow).
 * @cssprop --bk-message-list-turn-gap - More space above a message with a header (`bk-message:state(headed)`), which starts a turn (default --bk-space-3).
 * @cssprop --bk-message-list-padding - Space between the edges and the messages, inside the scroller (default 0).
 * @cssprop --bk-message-list-max-width - Maximum width of the column of messages. The column is centred (default none).
 * @cssprop --bk-message-list-jump-gap - Space above a message that the list scrolls to, below the pinned bar (default --bk-space-2).
 * @cssprop --bk-message-list-highlight-bg - Tint of a message that `highlight()` marks (default --bk-accent-soft).
 * @cssprop --bk-message-list-highlight-border - Line around the tint (default --bk-accent-ring).
 * @cssprop --bk-message-list-highlight-spread - How far the tint goes past the message on each side (default --bk-space-1-5).
 * @cssprop --bk-message-list-highlight-radius - Corners of the message in the tint (default --bk-radius-md).
 * @cssprop --bk-message-list-pinned-bg - Background of the pinned bar (default --bk-layer-sticky-bg).
 * @cssprop --bk-message-list-pinned-border - Line under the pinned bar (default --bk-line).
 * @cssprop --bk-message-list-pinned-padding-inline - Space before and after the text of the pinned bar (default --bk-space-4).
 *
 * @tag bk-message-list
 * @keyboard ↑, PageUp, Home, Shift + Space - Scroll up. The list stops following new messages.
 * @a11y The scroll area is a focusable `log` with `aria-live="polite"` and a name (`label`, i18n `conversation`), so a screen reader reads new messages. The pinned prompt is a button that scrolls to the prompt. The jump button scrolls to the latest message.
 */
export class BkMessageList extends BkElement {
  static properties = {
    label: {},
    pinPrompt: { type: Boolean, attribute: "pin-prompt", reflect: true },
    jumpLabel: { attribute: "jump-label" },
    end: { state: true },
    fresh: { state: true },
    pinned: { state: true },
  };

  /** Accessible name of the log (default: i18n `conversation`). */
  declare label: string | undefined;
  /** Pins the user message that the visible part answers while that message is out of view. */
  declare pinPrompt: boolean;
  /** Text of the "Go to latest" button (default: i18n `jumpToLatest` / `newMessages`). */
  declare jumpLabel: string | undefined;
  private declare end: boolean;
  /** Messages that arrived after the reader left the end. */
  private declare fresh: number;
  private declare pinned: HTMLElement | null;

  private i18n = new LocalizeController(this);
  private io?: IntersectionObserver;
  private ro?: ResizeObserver;
  /** Watches the user messages and detects which are entirely above the visible part. */
  private pinIo?: IntersectionObserver;
  private above = new Set<Element>();
  /** The number of messages and the last of them when the reader left the end. */
  private countAtLeave = 0;
  private lastAtLeave?: Element;
  /** Detects only the exact end (no tolerance). After the reader scrolled up on purpose, reaching the end starts the following again. */
  private strictIo?: IntersectionObserver;
  /** The reader scrolled up on purpose (wheel, keys, touch). The list does not follow the end until the reader is back exactly at the end. */
  private left = false;
  /** The scroller moved after the reader asked to scroll up. */
  private moved = false;
  /** The next scroll event comes from `scrollToEnd()`. */
  private placed = false;
  /** The scroll position while the list is at the end. */
  private endTop = 0;
  /** The largest possible scroll position at that time, and the positions of the two gauges (see `lowest`). */
  private endMax = 0;
  private endGauges = [0, 0];
  private leaveTimer?: ReturnType<typeof setTimeout>;
  private touchY = 0;
  /** The elements that a rail shows, and the function that gets the current one (see `track`). */
  private tracked?: { targets: Element[]; change: (current: Element | undefined) => void };
  private trackIo?: IntersectionObserver;
  /** The tracked elements whose top edge is above the reading line. */
  private passed = new Set<Element>();
  /** The message that `scrollToMessage()` went to, and its position in the scroller. It is the current one until the view moves. */
  private chosen?: { el: Element; top: number };
  /** The mark of `highlight()`. */
  private highlighted?: Animation;
  /** The frame in which the list corrects the position after `scrollToMessage()` or `scrub()`. */
  private aligning = 0;
  /** The place that these frames go to, the position that they set last, and how many of them are left. */
  private goal?: MessagePlace;
  private alignedAt = 0;
  private stillFrames = 0;
  private framesLeft = 0;

  constructor() {
    super();
    this.pinPrompt = false;
    this.end = true;
    this.fresh = 0;
    this.pinned = null;
  }

  static styles = [base, srOnly, interactive, containScroll('.scroller'), css`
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
    this.chosen = undefined;
    this.toEnd();
    this.reportPlace();
  }

  /**
   * Scrolls to a message: its top edge is then a small distance (`--bk-message-list-jump-gap`) below the pinned bar.
   * `message` is the `id` of a direct child of the list, or the child itself. Returns false when it is not in the list.
   * Call it directly after the app adds the message: the list corrects the position while the messages render. It stops
   * when the reader scrolls. With `highlight`, the list also marks the message (`highlight()`).
   */
  scrollToMessage(message: string | Element, { highlight = false }: { highlight?: boolean } = {}): boolean {
    const el = this.find(message);
    if (!el || el.parentElement !== this || el.slot) return false;
    this.stopAligning();
    const place = { el, mark: el };
    if (this.scroller) this.align(place);
    this.keepAligned(place);
    this.reportPlace();
    if (highlight) this.highlight(el);
    return true;
  }

  /**
   * Marks a message with a soft tint for about two seconds, so the reader sees which one is meant. It does not scroll and
   * does not move the focus. `message` is the `id` of a direct child of the list, or an element at any depth in the list.
   * Returns false when it is not in the list. A new call ends the mark of the call before.
   */
  highlight(message: string | Element): boolean {
    const el = this.find(message);
    if (!el || el === this || !this.contains(el)) return false;
    this.highlighted?.cancel();
    const spread = "var(--bk-message-list-highlight-spread, var(--bk-space-1-5))";
    const tint = "var(--bk-message-list-highlight-bg, var(--bk-accent-soft))";
    const borderRadius = "var(--bk-message-list-highlight-radius, var(--bk-radius-md))";
    const line = "var(--bk-message-list-highlight-border, var(--bk-accent-ring))";
    // Forced colours remove the tint and the shadow, and the outline stays.
    const on = { backgroundColor: tint, boxShadow: `0 0 0 ${spread} ${tint}`, borderRadius, outline: `1px solid ${line}`, outlineOffset: spread };
    const off = { ...on, backgroundColor: "transparent", boxShadow: `0 0 0 ${spread} transparent`, outline: "1px solid transparent" };
    // An animation writes no attribute on the element of the app, and it moves with the element.
    this.highlighted = el.animate(matchMedia("(prefers-reduced-motion: reduce)").matches ? [on, on] : [on, { ...on, offset: 0.7 }, off], { duration: HIGHLIGHT_MS, id: "bk-highlight" });
    return true;
  }

  private find(message: string | Element) {
    return typeof message === "string" ? [...this.children].find((child) => child.id === message) : message;
  }

  /**
   * For `bk-message-rail`: goes to a place in the next frame. More calls in one frame scroll one time, to the last place.
   * `"start"` and `"end"` are the two ends of the content.
   * @internal
   */
  scrub(place: MessagePlace | "start" | "end") {
    if (place === "end") {
      this.scrollToEnd();
      return;
    }
    const first = [...this.children].find((el) => !el.slot);
    const goal = place === "start" ? first && { el: first, top: FAR, mark: this.tracked?.targets[0] } : place;
    if (goal) this.keepAligned(goal);
  }

  /** For `bk-message-rail`: the place of the reader, for `scrub()`. @internal */
  readPlace(): MessagePlace | "end" | undefined {
    if (this.end) return "end";
    const edge = this.scroller?.getBoundingClientRect().top ?? 0;
    const el = [...this.children].find((child) => !child.slot && child.getBoundingClientRect().bottom > edge);
    return el && { el, top: this.topOf(el), mark: this.chosen?.el };
  }

  /** Messages that come into view get their real height, and new ones render late: both move the message again. */
  private keepAligned(goal: MessagePlace) {
    this.goal = goal;
    this.stillFrames = 0;
    this.framesLeft = MAX_FRAMES;
    if (this.aligning) return;
    if (this.scroller) this.alignedAt = this.scroller.scrollTop;
    this.aligning = requestAnimationFrame(this.alignStep);
  }

  private alignStep = () => {
    const goal = this.goal!;
    const away = this.scrolledAway();
    if (away) this.chosen = undefined;
    if (away || goal.el.parentElement !== this) {
      this.stopAligning();
      this.reportPlace();
      return;
    }
    const mark = this.chosen?.el;
    this.stillFrames = this.scroller && !this.align(goal) ? this.stillFrames + 1 : 0;
    if (mark !== this.chosen?.el) this.reportPlace();
    if (this.stillFrames < STILL_FRAMES && --this.framesLeft) this.aligning = requestAnimationFrame(this.alignStep);
    else {
      this.stopAligning();
      this.reportPlace();
    }
  };

  /**
   * Whether the scrollbar or a script scrolled since the last `align()`. The scroller has no scroll anchor during that time,
   * so the browser itself only moves the position up to the end of content that got shorter.
   */
  private scrolledAway() {
    const { scroller } = this;
    if (!scroller) return false;
    const by = scroller.scrollTop - this.alignedAt;
    return by > 1 || (by < -1 && this.distance > 1);
  }

  private stopAligning() {
    cancelAnimationFrame(this.aligning);
    this.aligning = 0;
    this.goal = undefined;
    this.scroller?.style.removeProperty("overflow-anchor");
  }

  /** Scrolls to a place. Returns whether its message moved. */
  private align(goal: MessagePlace) {
    const scroller = this.scroller!;
    const { el, mark } = goal;
    const before = this.topOf(el);
    scroller.style.setProperty("overflow-anchor", "none");
    // Without a height of its own the list does not scroll: the page does.
    if (scroller.scrollHeight <= scroller.clientHeight) el.scrollIntoView({ block: "start" });
    else scroller.scrollTop += before - this.wantedTop(goal, before);
    const top = this.topOf(el);
    this.alignedAt = scroller.scrollTop;
    this.chosen = mark && { el: mark, top: mark === el ? top : this.topOf(mark) };
    // A list that opens or follows the end must not go back there.
    if (this.distance > END_TOLERANCE) this.setEnd(false);
    return Math.abs(top - before) >= 1;
  }

  /** How far below the top edge the message of a place belongs. `before` is where it is now. */
  private wantedTop({ el, next, part, top }: MessagePlace, before: number) {
    if (top !== undefined) return top;
    const rest = (parseFloat(getComputedStyle(this.scroller!).scrollPaddingBlockStart) || 0) + (parseFloat(getComputedStyle(el).scrollMarginBlockStart) || 0);
    return next && part ? rest - part * (this.topOf(next) - before) : rest;
  }

  /** The position of an element below the top edge of the scroller. */
  private topOf(el: Element) {
    const scroller = this.scroller!;
    return el.getBoundingClientRect().top - scroller.getBoundingClientRect().top - scroller.clientTop;
  }

  /**
   * For `bk-message-rail`: tells which of `targets` (in reading order) the reader is at. That is the last one whose top
   * edge passed the top of the visible part, at the end the last one, and after `scrollToMessage()` the message that it
   * went to. `undefined`: all targets are below. Without `targets`, the list stops.
   * @internal
   */
  track(targets?: Element[], change?: (current: Element | undefined) => void) {
    // A new message at the end moves the reader on from the message that the reader chose.
    if (this.tracked && targets && this.tracked.targets.at(-1) !== targets.at(-1)) this.chosen = undefined;
    this.tracked = targets && change ? { targets, change } : undefined;
    this.watchPlace();
    this.reportPlace();
  }

  /** For `bk-message-rail`: a wheel over the rail scrolls the conversation, as over a scrollbar. @internal */
  scrollByWheel(e: WheelEvent) {
    const scroller = this.scroller;
    if (!scroller) return;
    this.stopAligning();
    if (e.deltaY < 0) this.leave();
    scroller.scrollTop += e.deltaY * (e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : e.deltaMode === WheelEvent.DOM_DELTA_PAGE ? scroller.clientHeight : 1);
  }

  private watchPlace() {
    this.trackIo?.disconnect();
    this.trackIo = undefined;
    const targets = this.tracked?.targets ?? [];
    const known = new Set(targets);
    for (const el of this.passed) if (!known.has(el)) this.passed.delete(el);
    const scroller = this.scroller;
    if (!scroller || !targets.length) return;
    // The reading line is a little below the place where scrollToMessage() puts a message.
    const line = (parseFloat(getComputedStyle(scroller).scrollPaddingBlockStart) || 0) + 2 * (parseFloat(getComputedStyle(targets[0]).scrollMarginBlockStart) || 0) + 1;
    // The area starts at the line and goes far below the list. So an element is entirely in it until its top edge passes
    // the line, and the observer also reports an element that a jump moves past the visible part.
    this.trackIo = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.boundingClientRect.top < (e.rootBounds?.top ?? 0)) this.passed.add(e.target);
        else this.passed.delete(e.target);
      }
      this.reportPlace();
    }, { root: scroller, rootMargin: `${-line}px 0px 10000000px 0px`, threshold: [0, 1] });
    for (const el of targets) this.trackIo.observe(el);
  }

  private reportPlace() {
    if (!this.tracked) return;
    const { targets, change } = this.tracked;
    const chosen = this.chosen && targets.includes(this.chosen.el) ? this.chosen.el : undefined;
    change(chosen ?? (this.end ? targets.at(-1) : targets.findLast((el) => this.passed.has(el))));
  }

  /** Puts the end into view, for the reader or because the content changed. */
  private toEnd() {
    // The reader jumps to a message near the end: the content that renders for it does not pull the view to the end.
    if (this.aligning) return;
    const scroller = this.scroller;
    if (!scroller) return;
    const before = scroller.scrollTop;
    scroller.scrollTop = scroller.scrollHeight;
    this.clearHeader(scroller);
    this.hold(scroller);
    if (this.endTop !== before) this.placed = true;
    this.left = false;
    this.setEnd(true);
  }

  /**
   * The end is in view. If the top edge (or the pinned bar) cuts the header of a message, the list rests higher, so the
   * header is entirely below the edge. The bottom padding gives the room, so nothing at the end gets out of view.
   */
  private clearHeader(scroller: HTMLElement) {
    const box = scroller.getBoundingClientRect();
    const style = getComputedStyle(scroller);
    const messages = this.messages();
    const passed = this.pinPrompt && messages.some((m) => m.getAttribute("from") === "user" && m.getBoundingClientRect().bottom <= box.top);
    const bar = this.renderRoot.querySelector<HTMLElement>(".pinned")?.offsetHeight;
    const edge = box.top + scroller.clientTop + (passed ? bar ?? (parseFloat(style.scrollPaddingBlockStart) || 0) : 0);
    for (const message of messages) {
      // Only the message on the edge: a read inside a message out of view makes the browser lay it out.
      const own = message.getBoundingClientRect();
      if (own.top >= edge || own.bottom <= edge) continue;
      const header = message.shadowRoot?.querySelector('[part="header"]:not([hidden])')?.getBoundingClientRect();
      if (!header || header.top >= edge || header.bottom <= edge) continue;
      const room = parseFloat(style.paddingBlockEnd) || 0;
      if (edge - header.top <= room) scroller.scrollTop -= Math.min(room, edge - header.top + HEADER_ROOM);
      return;
    }
  }

  /**
   * The reader asks to scroll up. The list releases the end before the first scroll event, so content that grows in between
   * cannot pull the view back down. If the scroller does not move (the wheel scrolled a code block in a message), the
   * list follows the end again.
   */
  private leave() {
    const scroller = this.scroller;
    if (!this.end || !scroller || scroller.scrollTop <= 0) return;
    this.left = true;
    this.moved = false;
    this.setEnd(false);
    clearTimeout(this.leaveTimer);
    this.leaveTimer = setTimeout(() => {
      if (this.left && !this.moved) {
        // Content can have grown in the meantime.
        this.toEnd();
      }
    }, 200);
  }

  private onWheel = { handleEvent: (e: WheelEvent) => { this.stopAligning(); if (e.deltaY < 0) this.leave(); }, passive: true };
  private onTouchStart = { handleEvent: (e: TouchEvent) => { this.stopAligning(); this.touchY = e.touches[0]?.clientY ?? 0; }, passive: true };
  /** A finger that moves down scrolls the content up. */
  private onTouchMove = { handleEvent: (e: TouchEvent) => { if ((e.touches[0]?.clientY ?? 0) > this.touchY + 2) this.leave(); }, passive: true };
  private onScroll = { handleEvent: () => {
    this.moved = true;
    if (this.chosen && !this.aligning && Math.abs(this.topOf(this.chosen.el) - this.chosen.top) > 1) {
      this.chosen = undefined;
      this.reportPlace();
    }
    // The list moved the scroller itself: a read of the position here would only force the layout.
    if (this.placed) this.placed = false;
    else if (this.end) this.follow();
  }, passive: true };

  /** Remembers the position at the end, and sets the gauges to their end. */
  private hold(scroller: HTMLElement) {
    this.endTop = scroller.scrollTop;
    this.endMax = scroller.scrollHeight - scroller.clientHeight;
    this.endGauges = this.gauges.map((gauge) => {
      gauge.scrollTop = gauge.scrollHeight;
      return gauge.scrollTop;
    });
  }

  private get gauges() {
    return [...this.renderRoot.querySelectorAll<HTMLElement>(".gauge > div")];
  }

  /**
   * The lowest position that the browser itself can have set since `hold()`. When the content gets shorter or the scroller
   * gets taller, the browser moves the position up to the new end. When the content then grows again before an observer
   * runs, the position alone looks as if the reader moved up. The gauges tell how far the end was away.
   */
  private get lowest() {
    const moved = this.gauges.reduce((sum, gauge, i) => sum + Math.max(0, this.endGauges[i] - gauge.scrollTop), 0);
    return Math.min(this.endTop, this.endMax - moved);
  }

  private get distance() {
    const scroller = this.scroller;
    return scroller ? scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight : 0;
  }

  /**
   * Whether the reader moved up from the end without a wheel, a key or a touch (the scrollbar, find in page, a script). At the
   * end the scroller has no scroll anchor, so only the reader sets a position above `lowest`.
   */
  private get movedUp() {
    const scroller = this.scroller;
    return !!scroller && this.distance > END_TOLERANCE && scroller.scrollTop < this.lowest - 1;
  }

  /** Keeps the position at the end, or releases the end when the reader moved up. */
  private follow() {
    const scroller = this.scroller;
    if (!scroller) return;
    if (this.movedUp) this.setEnd(false);
    // The browser moved the position, and the content has its old height again: no resize follows.
    else if (scroller.scrollTop < this.endTop - 1 && scroller.scrollTop >= this.lowest - 1 && this.distance > 1) this.toEnd();
    else this.hold(scroller);
  }

  private onKeydown(e: KeyboardEvent) {
    this.stopAligning();
    if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || (e.key === " " && e.shiftKey)) this.leave();
  }

  private setEnd(end: boolean) {
    if (end === this.end) return;
    this.end = end;
    if (end) this.fresh = 0;
    else {
      const messages = this.messages();
      this.countAtLeave = messages.length;
      this.lastAtLeave = messages.at(-1);
    }
    this.reportPlace();
  }

  private messages() {
    const slot = this.renderRoot?.querySelector<HTMLSlotElement>(".messages slot");
    return (slot?.assignedElements() ?? []).filter((el) => el.localName === "bk-message");
  }

  private onSlotChange = () => {
    if (!this.end) {
      // Only what came after the last message counts: an app can put older messages above.
      const messages = this.messages();
      const last = this.lastAtLeave ? messages.indexOf(this.lastAtLeave) : -1;
      this.fresh = last >= 0 ? messages.length - 1 - last : Math.max(0, messages.length - this.countAtLeave);
    }
    this.watchPrompts();
  };

  /** Observes the user's messages (with `pin-prompt`). */
  private watchPrompts() {
    this.pinIo?.disconnect();
    this.above.clear();
    if (!this.pinPrompt || !this.scroller) {
      this.pinned = null;
      return;
    }
    this.pinIo ??= new IntersectionObserver((entries) => {
      for (const e of entries) {
        const top = e.rootBounds?.top ?? 0;
        if (!e.isIntersecting && e.boundingClientRect.bottom <= top) this.above.add(e.target);
        else this.above.delete(e.target);
      }
      this.pinned = [...this.prompts()].reverse().find((el) => this.above.has(el)) ?? null;
      // The area goes far below the list. So a prompt changes its state only at the top edge, and the observer also
      // reports a prompt that a jump moves past the visible part.
    }, { root: this.scroller, rootMargin: "0px 0px 10000000px 0px" });
    for (const el of this.prompts()) this.pinIo.observe(el);
  }

  private prompts() {
    return this.messages().filter((el) => el.getAttribute("from") === "user") as HTMLElement[];
  }

  private jumpToPinned() {
    const pinned = this.pinned;
    if (!pinned) return;
    this.scrollToMessage(pinned);
    pinned.focus?.({ preventScroll: true });
  }

  protected updated(changed: Map<string, unknown>) {
    if (!changed.has("pinPrompt") || !this.hasUpdated) return;
    this.watchPrompts();
    this.watchPlace(); // structure-ok: the app changes `pinPrompt`
  }

  private get scroller() {
    return this.renderRoot?.querySelector<HTMLElement>(".scroller") ?? null;
  }

  protected firstUpdated() {
    this.observe();
  }

  connectedCallback() {
    super.connectedCallback();
    // The element moved in the document: disconnect stopped the observers.
    if (this.hasUpdated) this.observe();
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
    this.trackIo = undefined;
    this.io = this.strictIo = this.ro = this.pinIo = undefined;
  }

  private observe() {
    const scroller = this.scroller;
    const sentinel = this.renderRoot.querySelector(".sentinel");
    const messages = this.renderRoot.querySelector(".messages");
    if (!scroller || !sentinel || !messages || this.io) return;
    // Coming into the last 48px from farther up takes hold of the end; leaving them lets go.
    this.io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        this.left = false;
        if (!this.end) this.hold(scroller);
        this.setEnd(true);
      } else if (this.end && !this.movedUp) this.toEnd();
      else this.setEnd(false);
    }, { root: scroller, rootMargin: `0px 0px ${END_TOLERANCE}px 0px` });
    this.io.observe(sentinel);
    this.strictIo = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !this.left) return;
      this.left = false;
      this.hold(scroller);
      this.setEnd(true);
    }, { root: scroller });
    this.strictIo.observe(sentinel);
    // Resize observations run after layout and before intersections are updated: while the reader is
    // at the end, the end stays in view when the content grows or the scroller shrinks. The first
    // observation opens the log at the newest message.
    this.ro = resizeObserver(() => {
      if (!this.end) return;
      // Messages that come into view get their height before the scroll event of the reader: do not go back to the end then.
      if (this.movedUp) this.setEnd(false);
      else this.toEnd();
    });
    this.ro.observe(messages);
    this.ro.observe(scroller);
    this.watchPrompts();
    this.watchPlace(); // structure-ok: reads only with a message rail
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

declare global {
  interface HTMLElementTagNameMap { "bk-message-list": BkMessageList; }
}
