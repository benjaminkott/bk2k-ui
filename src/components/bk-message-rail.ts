import { css, html, isServer, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { guard } from "lit/directives/guard.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { formatDateTime } from "../format.js";
import { LocalizeController } from "../i18n.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { unwatchSize, watchSize, readSoon } from "../internal/layout.js";
import { keptLength } from "../internal/resolve-length.js";
import { scrollEdgeStyles, scrollEdges } from "../internal/scroll-edges.js";
import { mutationObserver } from "../internal/server.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import type { BkMessageList, MessagePlace } from "./bk-message-list.js";
import "./bk-message-list.js";
import "./bk-tooltip.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-message-rail.js";
import "#bk/i18n/parts/de/components/bk-message-rail.js";
import "#bk/i18n/parts/load/components/bk-message-rail.js";
// end of texts

/** The pointer rests this long (in ms) on the strip before the tooltip shows. A pointer that only crosses the margin shows nothing. */
const SHOW_DELAY = 150;
/** The tooltip stays open when the pointer moves from the strip to the tooltip within this time (in ms). */
const HIDE_GRACE = 100;
/** The number of characters of a message that the tooltip and the name of an option use. Two lines show fewer. */
const TEXT_LIMIT = 240;
/** A press is a drag when the pointer moves farther than this distance (in px). */
const DRAG_START = 3;
/** The strip moves this fast (in px per ms) while a drag is at an end of it, and faster farther out. */
const EDGE_SPEED = 0.35;

/** A press on the strip that is not over yet. */
interface Drag {
  pointerId: number;
  startY: number;
  moved: boolean;
  /** The pointer was away from the ends of the strip. Before that, only a move towards an end moves the strip. */
  free: boolean;
  /** The place of the reader before the drag. Escape goes back to it. */
  from: MessagePlace | "end" | undefined;
  /** The place that the list got last. */
  to?: string;
}

const shorten = (text: string) => {
  const line = text.slice(0, 2 * TEXT_LIMIT).replace(/\s+/g, " ").trim();
  return line.length > TEXT_LIMIT ? `${line.slice(0, TEXT_LIMIT)}…` : line;
};

/** One dash of a `bk-message-rail`: a message of the user. */
export interface MessageRailItem {
  /** The `id` attribute of the message in the list. */
  id: string;
  /** The message as plain text. The rail shortens a long text. */
  text: string;
  /** Time of the message (ISO 8601), as `time` of `bk-message`. */
  time?: string;
  /** Shows a gap before the dash, for example where a fresh session took over the conversation. */
  gap?: boolean;
  /** A line of its own in the tooltip, for example the reason for the gap. */
  note?: string;
}

/** Detail of the `select` event of a `bk-message-rail`. */
export interface MessageRailSelectDetail {
  /** The `id` of the chosen message. */
  id: string;
  /** Whether the message is in the list now. */
  loaded: boolean;
}

/**
 * A strip of short dashes beside a `bk-message-list`, one for each message of the user. It shows where the reader is in a
 * long conversation, and it works as a scrollbar that shows the messages: click to go to a message, drag to move through
 * the conversation.
 *
 * ```html
 * <bk-message-list pin-prompt label="Conversation">
 *   <bk-message-rail slot="rail"></bk-message-rail>
 *   <bk-message id="m1" from="user" time="2026-11-16T14:02">Add Storybook, please.</bk-message>
 *   <bk-message author="Assistant">I'll set up Storybook 10 first.</bk-message>
 * </bk-message-list>
 * <script type="module">
 *   document.querySelector("bk-message-rail").items = [{ id: "m1", text: "Add Storybook, please.", time: "2026-11-16T14:02" }, …];
 * </script>
 * ```
 *
 * - Put it in the `rail` slot of the list. The `id` of an item is the `id` attribute of a direct child of the list. The
 *   items come from the app as data, oldest first, so they can include messages that the list does not contain yet.
 * - **Choose a message that is in the list:** the list scrolls to it and marks it, as `scrollToMessage()` of the list does with `highlight`.
 * - **Choose a message that is not in the list:** `select` has `loaded: false`. The app loads the page with the message.
 *   The rail waits and jumps when the message comes into the list. Another choice or a scroll of the reader ends the
 *   wait. For full control, the app calls `preventDefault()`, loads the page and calls `list.scrollToMessage(id)`.
 * - It lies over the margin before the text and takes no space. Give the list an inline padding of at least the width of
 *   the rail (`--bk-message-list-padding`), or a centred column (`--bk-message-list-max-width`).
 * - The pointer selects the nearest dash. A tooltip shows the time and at most two lines of the message. The conversation
 *   does not move.
 * - **Drag along the strip:** the conversation follows the pointer, and the tooltip shows the message at the pointer. The
 *   pointer can leave the strip sideways. Past the ends of the strip, the conversation goes to its start or its end. The
 *   conversation stays where the user releases the pointer. Escape goes back to the place before the drag. A drag does not
 *   fire `select`, with one exception: a release on a message that is not in the list fires it one time, with `loaded: false`.
 * - The wheel over the strip scrolls the conversation.
 * - Many messages move the dashes closer together, down to `--bk-message-rail-distance-min`. Then the strip shows the part
 *   around the current place and fades at an end that hides more. A drag near such an end moves the strip on.
 * - It is hidden while the list is narrower than `--bk-message-rail-show-from`, on a device without hover, and with fewer
 *   than two items.
 *
 * @csspart strip - The strip (`role="listbox"`).
 * @csspart dash - A dash.
 * @cssprop --bk-message-rail-size - Width of the area that takes the pointer (default --bk-space-6 plus --bk-space-1).
 * @cssprop --bk-message-rail-inset - Space between the edge of the list and the dashes (default --bk-space-3).
 * @cssprop --bk-message-rail-margin - Smallest space above and below the strip (default --bk-space-6).
 * @cssprop --bk-message-rail-distance - Distance from one dash to the next (default --bk-space-2).
 * @cssprop --bk-message-rail-distance-min - Smallest distance, with many messages (default --bk-space-1-5).
 * @cssprop --bk-message-rail-gap - More space before an item with `gap` (default --bk-space-3).
 * @cssprop --bk-message-rail-dash-height - Height of a dash (default --bk-space-0).
 * @cssprop --bk-message-rail-dash-width - Width of a dash (default --bk-space-2).
 * @cssprop --bk-message-rail-dash-width-current - Width of the dash of the current place and of the neighbours of the active dash (default --bk-space-3).
 * @cssprop --bk-message-rail-dash-width-active - Width of the dash under the pointer or the keyboard (default --bk-space-4).
 * @cssprop --bk-message-rail-color - Colour of a dash (default --bk-line-strong).
 * @cssprop --bk-message-rail-color-current - Colour of the dash of the current place and of the active dash (default --bk-text).
 * @cssprop --bk-message-rail-fade - Length of the fade at an end that hides more (default --bk-space-8).
 * @cssprop --bk-message-rail-show-from - The rail shows from this width of the list (default --bk-breakpoint-md).
 *
 * @fires select - `CustomEvent<MessageRailSelectDetail>`: the user chose a message with a click or a key, or released a drag on a message that is not in the list. `preventDefault()` stops the jump.
 *
 * @tag bk-message-rail
 * @keyboard ↑, ↓ - Go to the previous or the next dash. The tooltip shows its message.
 * @keyboard Home, End - Go to the first or the last dash.
 * @keyboard Enter, Space - Jump to the message.
 * @keyboard Escape - Hide the tooltip. During a drag: go back to the place before the drag.
 * @a11y WAI-ARIA APG listbox with one Tab stop. `aria-activedescendant` marks the active dash. The name of an option contains the time and the text of the message, its description is the `note`. The selected option is the current place. The focus stays on the rail after a jump. While the rail waits for a message, it has `aria-busy`. A dash is smaller than the minimum target size, so the whole strip is one target.
 */
export class BkMessageRail extends BkElement {
  static properties = {
    items: { attribute: false, hasChanged: dataChanged },
    label: {},
    shown: { state: true },
    current: { state: true },
    active: { state: true },
    anchorTop: { state: true },
    waiting: { state: true },
  };

  /** The messages of the user, oldest first, also those that are not in the list yet. */
  declare items: MessageRailItem[];
  /** Accessible name (default: i18n `messageRail`). */
  declare label: string | undefined;
  /** The list has the width for the rail. */
  private declare shown: boolean;
  /** The index of the item that the reader is at, or -1. */
  private declare current: number;
  /** The index of the dash under the pointer or the keyboard, or -1. */
  private declare active: number;
  /** The centre of the active dash in the frame, in px. */
  private declare anchorTop: number;
  /** The id of the chosen message that is not in the list yet. */
  private declare waiting: string | undefined;

  private i18n = new LocalizeController(this);
  private list: BkMessageList | null = null;
  /** The items whose message is in the list: the element to the index of the item. */
  private loaded = new Map<Element, number>();
  /** The message of each item, or `undefined` for one that is not in the list. */
  private messages: (Element | undefined)[] = [];
  /** The items or the children of the list changed. */
  private stale = true;
  private mo = mutationObserver(() => this.refresh());
  /** Watches the ids too: a framework can use an element again for another message. */
  private idMo = mutationObserver(() => this.refresh());
  /** The centres of the dashes in the strip, in px. They stay valid until the size or the items change. */
  private centres?: number[];
  /** The item that the tooltip shows. It stays while the tooltip fades out. */
  private hint?: MessageRailItem;
  private hovered = false;
  private pointerY = 0;
  private timer?: ReturnType<typeof setTimeout>;
  private drag?: Drag;
  /** The end of a drag also fires a click. */
  private dragged = false;
  /** The wheel scrolls the conversation: the strip follows, also under the pointer, until the pointer moves. */
  private wheeled = false;
  /** The frame in which a drag at an end of the strip moves the strip, and the time of the last one. */
  private edgeFrame = 0;
  private edgeTime = 0;

  constructor() {
    super();
    this.items = [];
    this.shown = false;
    this.current = -1;
    this.active = -1;
    this.anchorTop = 0;
  }

  static styles = [base, scrollEdgeStyles, css`
    /* The host covers the list and lets the pointer through. So the strip can calculate with the height of the list:
       100% in the frame. Do not use container query units (cqh) here. With them, Chromium styles the frame and each dash
       again on every style update of the page, for example in each frame of an animation somewhere else. */
    :host {
      position: absolute; inset: var(--_bk-message-list-pinned-size, 0px) 0 0; z-index: 1; display: block; overflow: clip;
      pointer-events: none;
    }
    @media (hover: none), (pointer: coarse) { :host { display: none; } }
    .frame {
      --_bk-message-rail-gap: round(up, var(--bk-message-rail-gap, var(--bk-space-3)), 1px);
      --_bk-message-rail-margin: var(--bk-message-rail-margin, var(--bk-space-6));
      --_bk-message-rail-room: max(0px, 100% - 2 * var(--_bk-message-rail-margin));
      --_bk-message-rail-gaps-size: calc(var(--_bk-message-rail-gaps) * var(--_bk-message-rail-gap));
      /* The distance is a whole number of pixels between the two limits. */
      --_bk-message-rail-step: clamp(round(up, var(--bk-message-rail-distance-min, var(--bk-space-1-5)), 1px),
        round(down, calc((var(--_bk-message-rail-room) - var(--_bk-message-rail-gaps-size)) / var(--_bk-message-rail-count)), 1px),
        round(up, var(--bk-message-rail-distance, var(--bk-space-2)), 1px));
      --_bk-message-rail-block: min(round(down, var(--_bk-message-rail-room), 1px), calc(var(--_bk-message-rail-count) * var(--_bk-message-rail-step) + var(--_bk-message-rail-gaps-size)));
      position: absolute; inset-inline-start: 0; inset-block-start: round(down, calc((100% - var(--_bk-message-rail-block)) / 2), 1px);
      inline-size: var(--bk-message-rail-size, calc(var(--bk-space-6) + var(--bk-space-1))); block-size: var(--_bk-message-rail-block);
      border-radius: var(--bk-radius-xs);
    }
    /* The ring is on the frame: the fade of the strip would hide a part of it. */
    .frame:has(.strip:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .strip {
      --_bk-scroll-edges-block: 1; --_bk-scroll-edges-inline: 0; --_bk-scroll-edges-size: var(--bk-message-rail-fade, var(--bk-space-8));
      position: relative; block-size: 100%; overflow: hidden auto; overscroll-behavior: contain; scrollbar-width: none; cursor: pointer; pointer-events: auto;
      user-select: none; -webkit-user-select: none; touch-action: none;
    }
    .strip:focus { outline: none; }
    .frame > .bk-edge { --_bk-scroll-edges-size: var(--bk-message-rail-fade, var(--bk-space-8)); }
    /* The strip takes the pointer and finds the nearest dash. */
    .item {
      position: relative; box-sizing: border-box; pointer-events: none;
      /* The step again, from the height of the strip. In a strip that fits, the division has no remainder. */
      block-size: max(round(up, var(--bk-message-rail-distance-min, var(--bk-space-1-5)), 1px),
        round(calc((100% - var(--_bk-message-rail-gaps-size)) / var(--_bk-message-rail-count)), 1px));
    }
    .item.gap { margin-block-start: var(--_bk-message-rail-gap); }
    .dash {
      --_bk-message-rail-dash: round(up, var(--bk-message-rail-dash-height, var(--bk-space-0)), 1px);
      position: absolute; inset-inline-start: var(--bk-message-rail-inset, var(--bk-space-3));
      inset-block-start: round(down, calc((100% - var(--_bk-message-rail-dash)) / 2), 1px);
      inline-size: var(--bk-message-rail-dash-width, var(--bk-space-2)); block-size: var(--_bk-message-rail-dash);
      border-radius: var(--bk-radius-full); background: var(--bk-message-rail-color, var(--bk-line-strong));
      transition: inline-size var(--bk-duration-fast) var(--bk-ease), background-color var(--bk-duration-fast) var(--bk-ease);
    }
    .near .dash, .current .dash { inline-size: var(--bk-message-rail-dash-width-current, var(--bk-space-3)); }
    .active .dash, .waiting .dash { inline-size: var(--bk-message-rail-dash-width-active, var(--bk-space-4)); }
    .current .dash, .active .dash, .waiting .dash { background: var(--bk-message-rail-color-current, var(--bk-text)); }
    @media (forced-colors: active) {
      .dash { forced-color-adjust: none; background: GrayText; }
      .current .dash, .active .dash, .waiting .dash { background: CanvasText; }
    }
    .anchor { position: absolute; inset-block-start: 0; inset-inline: 0; pointer-events: none; }
    .hint { display: grid; gap: var(--bk-space-0); }
    .text { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; font-weight: var(--bk-weight-regular); }
  `];

  connectedCallback() {
    super.connectedCallback();
    const parent = this.parentElement;
    this.list = parent?.localName === "bk-message-list" ? parent as BkMessageList : null;
    if (this.list) {
      this.mo.observe(this.list, { childList: true });
      this.idMo.observe(this.list, { subtree: true, attributes: true, attributeFilter: ["id"] });
      for (const type of ["wheel", "touchmove", "pointerdown", "keydown"]) this.list.addEventListener(type, this.onReader, { passive: true });
    }
    watchSize(this, this.readSize);
    this.refresh();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.endDrag();
    unwatchSize(this, this.readSize);
    this.mo.disconnect();
    this.idMo.disconnect();
    for (const type of ["wheel", "touchmove", "pointerdown", "keydown"]) this.list?.removeEventListener(type, this.onReader);
    this.list?.track();
    this.list = null;
    clearTimeout(this.timer);
    this.hovered = false;
    this.active = -1;
    this.waiting = undefined;
  }

  private refresh() {
    this.stale = true;
    this.requestUpdate();
  }

  private readSize = () => {
    const shown = this.clientWidth > 0 && this.clientWidth >= keptLength(this, "var(--bk-message-rail-show-from, var(--bk-breakpoint-md))", 640);
    return () => {
      this.centres = undefined;
      this.shown = shown;
      this.requestUpdate();
      void this.updateComplete.then(() => this.followPlace());
    };
  };

  private get visible() {
    return this.shown && this.items.length > 1;
  }

  private get strip() {
    return this.renderRoot?.querySelector<HTMLElement>(".strip") ?? null;
  }

  private get tooltip() {
    return this.renderRoot?.querySelector("bk-tooltip") ?? null;
  }

  protected willUpdate(changed: PropertyValues) {
    if (isServer) return;
    if (changed.has("items")) {
      this.stale = true;
      // The index of the active dash belongs to the old items.
      const id = (changed.get("items") as MessageRailItem[] | undefined)?.[this.active]?.id;
      if (this.active >= 0) this.active = this.items.findIndex((item) => item.id === id);
    }
    if (changed.has("items") || changed.has("shown")) this.centres = undefined;
    if (this.stale || changed.has("shown")) this.connectItems();
    this.hint = this.items[this.active] ?? this.hint;
  }

  /** Finds the messages of the items in the list, and lets the list tell which one the reader is at. */
  private connectItems() {
    this.stale = false;
    const list = this.list;
    this.loaded.clear();
    this.messages = [];
    if (!list) return;
    if (!this.visible) {
      list.track();
      return;
    }
    const byId = new Map<string, Element>();
    for (const child of list.children) if (child.id) byId.set(child.id, child);
    this.items.forEach((item, i) => {
      const el = byId.get(item.id);
      this.messages[i] = el;
      if (el) this.loaded.set(el, i);
    });
    const waiting = this.waiting;
    if (waiting !== undefined && byId.has(waiting)) {
      this.waiting = undefined;
      list.scrollToMessage(byId.get(waiting)!, { highlight: true });
    }
    list.track([...this.loaded.keys()], this.onPlace);
  }

  private onPlace = (el: Element | undefined) => {
    // Above the first message that is in the list, the reader is in the answer to the message before it.
    const first = this.loaded.values().next().value;
    // The list can contain only the end of a long answer, with no message of the items: then the reader is after the last one.
    this.current = el ? this.loaded.get(el) ?? -1 : first === undefined ? this.items.length - 1 : Math.max(0, first - 1);
  };

  protected updated(changed: PropertyValues) {
    if (changed.has("current") || changed.has("items") || changed.has("shown")) this.followPlace();
  }

  /** Moves the strip along with the current place, but not under the pointer or the keyboard. */
  private followPlace() {
    if (this.drag || this.current < 0 || (!this.wheeled && (this.hovered || this.active >= 0))) return;
    readSoon(() => {
      const top = this.isConnected ? this.placeOf(this.current) : undefined;
      return () => { if (top !== undefined) this.strip!.scrollTop = top; };
    });
  }

  private reveal(index: number) {
    const top = this.placeOf(index);
    if (top !== undefined) this.strip!.scrollTop = top;
  }

  /** The scroll place that shows a dash in the middle of the strip; undefined while all of them show. */
  private placeOf(index: number) {
    const strip = this.strip;
    const centre = this.measure()[index];
    if (!strip || centre === undefined || strip.scrollHeight <= strip.clientHeight) return undefined;
    return Math.round(centre - strip.clientHeight / 2);
  }

  private measure() {
    return this.centres ??= [...this.renderRoot.querySelectorAll<HTMLElement>(".item")].map((el) => el.offsetTop + el.offsetHeight / 2);
  }

  /** The index of the dash that is nearest to a position in the viewport. */
  private nearest(clientY: number) {
    const strip = this.strip!;
    const centres = this.measure();
    const y = clientY - strip.getBoundingClientRect().top + strip.scrollTop;
    let low = 0;
    let high = centres.length - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if ((centres[mid] + centres[mid + 1]) / 2 < y) low = mid + 1;
      else high = mid;
    }
    return low;
  }

  /** Makes a dash the active one and shows its tooltip, after a delay for a pointer that only crosses the margin. */
  private activate(index: number, delay = 0) {
    const moved = index !== this.active;
    this.active = index;
    this.anchorTop = (this.measure()[index] ?? 0) - (this.strip?.scrollTop ?? 0);
    if (!moved) return;
    clearTimeout(this.timer);
    if (delay && !this.tooltip?.open) this.timer = setTimeout(() => this.tooltip?.show(), delay);
    else void this.updateComplete.then(() => this.active >= 0 && this.tooltip?.show());
  }

  private hideTooltip() {
    clearTimeout(this.timer);
    this.tooltip?.hide();
  }

  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    this.hovered = true;
    this.wheeled = false;
    this.pointerY = e.clientY;
    if (this.drag) {
      this.moveDrag(this.drag);
      return;
    }
    this.activate(this.nearest(e.clientY), SHOW_DELAY);
  };

  private onPointerEnter = (e: PointerEvent) => {
    if (this.drag) return;
    // The spacing tokens can change without a change of the size.
    this.centres = undefined;
    clearTimeout(this.timer);
    // The pointer comes back to the same dash before its tooltip shows: start again.
    if (!this.tooltip?.open) this.active = -1;
    this.onPointerMove(e);
  };

  private onPointerLeave = () => {
    if (!this.hovered || this.drag) return;
    this.hovered = false;
    this.wheeled = false;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.active = -1;
      this.hideTooltip();
    }, HIDE_GRACE);
  };

  private onTooltipEnter = () => clearTimeout(this.timer);

  private onTooltipLeave = () => {
    this.hovered = true;
    this.onPointerLeave();
  };

  private onPointerDown = (e: PointerEvent) => {
    this.dragged = false;
    if (e.pointerType === "touch" || e.button !== 0 || !e.isPrimary) return;
    const strip = this.strip!;
    try { strip.setPointerCapture(e.pointerId); } catch { /* the pointer is not active any more */ }
    this.centres = undefined;
    this.drag = { pointerId: e.pointerId, startY: e.clientY, moved: false, free: false, from: undefined };
    this.pointerY = e.clientY;
    window.addEventListener("keydown", this.onDragKeydown, true);
  };

  /** Follows the pointer: the tooltip shows the nearest message, and the conversation goes to the place at the pointer. */
  private moveDrag(drag: Drag) {
    if (!drag.moved) {
      if (Math.abs(this.pointerY - drag.startY) <= DRAG_START) return;
      drag.moved = this.dragged = true;
      drag.from = this.list?.readPlace();
      this.waiting = undefined;
    }
    this.scrub(drag);
    if (!this.edgeFrame && this.edgeSpeed(drag)) {
      this.edgeTime = performance.now();
      this.edgeFrame = requestAnimationFrame(this.moveStrip);
    }
  }

  private scrub(drag: Drag) {
    const strip = this.strip;
    if (!strip) return;
    const centres = this.measure();
    const y = this.pointerY - strip.getBoundingClientRect().top + strip.scrollTop;
    const index = this.nearest(this.pointerY);
    this.activate(index);
    const last = this.items.length - 1;
    const past = y < 0 ? "start" : y > strip.scrollHeight ? "end" : undefined;
    if (past && this.messages[index]) {
      if (drag.to !== past) this.list?.scrub(past);
      drag.to = past;
      return;
    }
    // The pointer is between the dash `before` and the next one.
    const before = y < centres[index] ? Math.max(0, index - 1) : index;
    const next = Math.min(last, before + 1);
    const part = next > before ? Math.max(0, Math.min(1, (y - centres[before]) / (centres[next] - centres[before]))) : 0;
    const mark = this.messages[index];
    // The message is not in the list: the conversation waits for a loaded one, or for the release.
    if (!mark) return;
    const to = `${before} ${part}`;
    if (drag.to === to) return;
    drag.to = to;
    const [a, b] = [this.messages[before], this.messages[next]];
    this.list?.scrub(a && b ? { el: a, next: b, part, mark } : { el: mark, mark });
  }

  /** How fast a drag moves the strip (in px per ms). It is 0 away from the ends, and at an end that hides nothing. */
  private edgeSpeed(drag: Drag) {
    const strip = this.strip;
    if (!strip) return 0;
    const room = strip.scrollHeight - strip.clientHeight;
    if (room <= 0) return 0;
    const box = strip.getBoundingClientRect();
    const zone = Math.max(1, Math.min(keptLength(this, "var(--bk-message-rail-fade, var(--bk-space-8))", 32), box.height / 4));
    const up = box.top + zone - this.pointerY;
    const down = this.pointerY - box.bottom + zone;
    if (up <= 0 && down <= 0) {
      drag.free = true;
      return 0;
    }
    if (up > 0) return strip.scrollTop > 0 && (drag.free || this.pointerY < drag.startY) ? -EDGE_SPEED * Math.min(3, up / zone) : 0;
    return strip.scrollTop < room - 1 && (drag.free || this.pointerY > drag.startY) ? EDGE_SPEED * Math.min(3, down / zone) : 0;
  }

  private moveStrip = (time: number) => {
    this.edgeFrame = 0;
    const { drag, strip } = this;
    const speed = drag && this.edgeSpeed(drag);
    if (!drag || !strip || !speed) return;
    const by = speed * Math.max(1, Math.min(50, time - this.edgeTime));
    this.edgeTime = time;
    // At least one whole pixel: a smaller step can round to no step.
    strip.scrollTop += Math.sign(by) * Math.max(1, Math.round(Math.abs(by)));
    this.scrub(drag);
    this.edgeFrame = requestAnimationFrame(this.moveStrip);
  };

  private onPointerUp = (e: PointerEvent) => {
    const drag = this.drag;
    if (!drag || e.pointerId !== drag.pointerId) return;
    this.endDrag();
    const item = this.items[this.active];
    if (drag.moved && item && !this.messages[this.active]) this.choose(this.active);
  };

  /** The browser ended the press, for example because a dialog opened. The conversation stays where it is. */
  private onCaptureLost = (e: PointerEvent) => {
    if (e.pointerId === this.drag?.pointerId) this.endDrag();
  };

  private onDragKeydown = (e: KeyboardEvent) => {
    const drag = this.drag;
    if (e.key !== "Escape" || !drag) return;
    // Escape ends the drag only, not also a dialog around the conversation.
    e.preventDefault();
    e.stopImmediatePropagation();
    this.dragged = true;
    this.endDrag();
    if (drag.moved && drag.from) this.list?.scrub(drag.from);
    this.active = -1;
    this.hideTooltip();
  };

  private endDrag() {
    const drag = this.drag;
    if (!drag) return;
    this.drag = undefined;
    cancelAnimationFrame(this.edgeFrame);
    this.edgeFrame = 0;
    window.removeEventListener("keydown", this.onDragKeydown, true);
    const strip = this.strip;
    if (strip?.hasPointerCapture(drag.pointerId)) strip.releasePointerCapture(drag.pointerId);
  }

  /** The strip moved under a pointer that stands still. */
  private onStripScroll = () => {
    if (this.drag || this.wheeled) return;
    if (this.hovered) this.activate(this.nearest(this.pointerY), SHOW_DELAY);
    else if (this.active >= 0) this.activate(this.active);
  };

  /** As over a scrollbar: the conversation scrolls, and not the strip or the page. */
  private onWheel = { handleEvent: (e: WheelEvent) => {
    if (e.ctrlKey) return;
    e.preventDefault();
    if (this.drag) return;
    this.wheeled = this.hovered;
    this.active = -1;
    this.hideTooltip();
    this.list?.scrollByWheel(e);
  }, passive: false };

  private onFocus = () => {
    if (!this.strip?.matches(":focus-visible")) return;
    this.toDash(this.current >= 0 ? this.current : this.items.length - 1);
  };

  private onBlur = () => {
    if (this.hovered) return;
    this.active = -1;
    this.hideTooltip();
  };

  private toDash(index: number) {
    const to = Math.max(0, Math.min(this.items.length - 1, index));
    this.reveal(to);
    this.activate(to);
  }

  private onKeydown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const from = this.active >= 0 ? this.active : this.current;
    if (e.key === "ArrowDown") this.toDash(from + 1);
    else if (e.key === "ArrowUp") this.toDash(from - 1);
    else if (e.key === "Home") this.toDash(0);
    else if (e.key === "End") this.toDash(this.items.length - 1);
    else if (e.key === "Enter" || e.key === " ") {
      if (from >= 0 && !e.repeat) this.choose(from);
    } else return;
    e.preventDefault();
  };

  private onClick = (e: MouseEvent) => {
    if (this.dragged) {
      this.dragged = false;
      return;
    }
    const index = this.nearest(e.clientY);
    this.hideTooltip();
    this.choose(index);
  };

  private choose(index: number) {
    const item = this.items[index];
    if (!item) return;
    this.waiting = undefined;
    const inList = () => [...(this.list?.children ?? [])].some((el) => el.id === item.id);
    if (!emitDetail<MessageRailSelectDetail>(this, "select", { id: item.id, loaded: inList() }, true)) return;
    if (!this.list?.scrollToMessage(item.id, { highlight: true })) this.waiting = item.id;
  }

  /** The reader does something else in the conversation: a message that comes later must not move the view. */
  private onReader = (e: Event) => {
    if (this.waiting !== undefined && !e.composedPath().includes(this)) this.waiting = undefined;
  };

  private when(item: MessageRailItem) {
    return item.time ? formatDateTime(item.time, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", locale: this.i18n.locale }) : "";
  }

  render() {
    if (!this.visible) return nothing;
    const { items, active, current, hint } = this;
    // The first item has nothing before it: no gap.
    const gap = (i: number) => i > 0 && !!items[i].gap;
    const vars = { "--_bk-message-rail-count": String(items.length), "--_bk-message-rail-gaps": String(items.filter((_, i) => gap(i)).length) };
    return html`<div class="frame bk-edges" style=${styleMap(vars)}>
        <div class="strip bk-edges-viewport" part="strip" role="listbox" tabindex="0" aria-label=${this.label || this.i18n.t("messageRail")}
          aria-activedescendant=${ifDefined(active >= 0 ? `item-${active}` : undefined)} aria-busy=${ifDefined(this.waiting === undefined ? undefined : "true")}
          @pointerenter=${this.onPointerEnter} @pointermove=${this.onPointerMove} @pointerleave=${this.onPointerLeave}
          @pointerdown=${this.onPointerDown} @pointerup=${this.onPointerUp} @lostpointercapture=${this.onCaptureLost} @click=${this.onClick}
          @wheel=${this.onWheel} @scroll=${this.onStripScroll} @focus=${this.onFocus} @blur=${this.onBlur} @keydown=${this.onKeydown}>${items.map((item, i) => {
            const state = `${gap(i) ? "gap" : ""} ${i === current ? "current" : ""} ${i === active ? "active" : active >= 0 && Math.abs(i - active) === 1 ? "near" : ""} ${item.id === this.waiting ? "waiting" : ""}`;
            // A move of the pointer changes a few dashes. The others, with their dates and texts, stay as they are.
            return guard([item, state, this.i18n.locale, this.i18n.t("messageRailItem")], () => {
              const time = this.when(item);
              const text = shorten(item.text);
              return html`<div id="item-${i}" role="option" class="item ${state}"
              aria-selected=${i === current ? "true" : "false"} aria-label=${time ? this.i18n.t("messageRailItem", { time, text }) : text} aria-description=${item.note || nothing}><span class="dash" part="dash"></span></div>`;
            });
          })}</div>${scrollEdges("block")}
        <!-- The centre of this box is the active dash. Its size changes with each move, so the tooltip follows. -->
        <span class="anchor" id="anchor" aria-hidden="true" style=${styleMap({ "block-size": `${2 * this.anchorTop}px` })}></span>
      </div>
      <bk-tooltip for="anchor" placement="end" @pointerenter=${this.onTooltipEnter} @pointerleave=${this.onTooltipLeave}><div class="hint" slot="content">${hint ? html`
        ${hint.time ? html`<span class="time">${this.when(hint)}</span>` : nothing}
        ${hint.note ? html`<span class="note">${hint.note}</span>` : nothing}
        <span class="text">${shorten(hint.text)}</span>` : nothing}</div></bk-tooltip>`;
  }
}

define("bk-message-rail", BkMessageRail);

declare global {
  interface HTMLElementTagNameMap { "bk-message-rail": BkMessageRail; }
}
