import type { ReactiveController, ReactiveControllerHost } from "lit";
import { readSoon } from "./layout.js";
import { emitDetail } from "./events.js";
import { resizeObserver } from "./server.js";

/*
 * Long lists: VirtualController renders only the rows in view (a window), LoadMoreController
 * fires `loadmore` when the end of a list comes into view.
 */

/** What a `VirtualController` needs from its host. */
export interface VirtualOptions {
  /** The element that scrolls (the list, or the popup around it). */
  scroller: () => HTMLElement | null;
  /** The element that holds all rows at full height (the virtual track) inside the scroller. */
  track: () => HTMLElement | null;
  /** The direction in which the rows follow each other: `block` (default) or `inline`, for a strip. The track of a strip starts at the start of its scroller. */
  axis?: "block" | "inline";
  /** CSS length of one row, for example `var(--_bk-options-vrow)`. Read once through a probe in the track. */
  rowHeight: string;
  /** CSS length of the space between two rows (default none). */
  gap?: string;
  /** Rows up to this count render in full (default 100). */
  threshold?: number;
  /** Rows rendered before and after the visible rows (default 8). */
  overscan?: number;
}

/** Row height before the probe could read it (it reads it after the first render). */
const GUESS_ROW = 32;
/** Rows assumed in view before the scroller has a size (a hidden popup). */
const GUESS_ROWS = 12;

/**
 * Renders only the visible window of a long list of rows of one fixed height.
 *
 * The host sets `count` (in `willUpdate`), renders the rows `start` to `end` in a window inside a
 * track of `total` px, moved down by `offset` px, and calls `reveal(i)` when row `i` must be
 * rendered (the active descendant of a listbox: `aria-activedescendant` must point to a row in the
 * DOM). The host then scrolls the row into view as usual. The controller follows the scroll
 * position and asks the host to render again when the visible rows leave the window.
 *
 * The row height is a token: a hidden probe takes it as its margin, and the computed margin is the
 * resolved length in px. The controller reads it once, and again when the scroller changes its size.
 */
export class VirtualController implements ReactiveController {
  /** Number of rows. */
  count = 0;
  /** First rendered row. */
  start = 0;
  /** Row after the last rendered row. */
  end = 0;

  private pitch = GUESS_ROW;
  /** Extra space after some rows (an open detail row of a table), by row index, in the order of the rows. */
  private extras: [number, number][] = [];
  private extraTotal = 0;
  private gapPx = 0;
  private measured = false;
  /** A row outside the first window had to show: the guessed row height is not good enough for it. */
  private far = false;
  /** The row that must show, until the host scrolls to it: a measurement in between keeps its window. */
  private target = -1;
  private viewport = 0;
  /** The width of the scroller at the last measurement: the host can lay out its rows by it. */
  private width = -1;
  private trackTop = 0;
  private scrollTop = 0;
  private attached: HTMLElement | null = null;
  private soon: (() => void) | undefined;
  private resize = resizeObserver(() => this.measure(true));
  private readonly threshold: number;
  private readonly overscan: number;

  constructor(private host: ReactiveControllerHost & HTMLElement, private options: VirtualOptions) {
    this.threshold = options.threshold ?? 100;
    this.overscan = options.overscan ?? 8;
    host.addController(this);
  }

  /** The list is long enough to render a window only. */
  get active() {
    return this.count > this.threshold;
  }

  /** Height of the track (all rows) in px. */
  get total() {
    return Math.max(0, this.count * this.pitch - this.gapPx + this.extraTotal);
  }

  /** Distance of the first rendered row from the top of the track in px. */
  get offset() {
    return this.top(this.start);
  }

  /** Distance of row `i` from the top of the track in px (with the extra space of the rows before it). */
  top(i: number) {
    let extra = 0;
    for (const [index, px] of this.extras) {
      if (index >= i) break;
      extra += px;
    }
    return i * this.pitch + extra;
  }

  /**
   * Sets extra space after some rows, by row index (px), for example an open detail row below a row of a table.
   * Call it in `willUpdate`, before `setCount`. Returns true when the space changed.
   */
  setExtras(extras: Map<number, number>) {
    const next = [...extras].filter(([, px]) => px > 0).sort((a, b) => a[0] - b[0]);
    const same = next.length === this.extras.length && next.every(([i, px], n) => this.extras[n][0] === i && this.extras[n][1] === px);
    if (same) return false;
    this.extras = next;
    this.extraTotal = next.reduce((sum, [, px]) => sum + px, 0);
    return true;
  }

  /** The row at `y` px from the top of the track (a row whose extra space contains `y` counts as that row). */
  private indexAt(y: number) {
    let extra = 0;
    for (const [index, px] of this.extras) {
      const end = (index + 1) * this.pitch + extra;
      if (y < end) break;
      if (y < end + px) return index;
      extra += px;
    }
    return Math.floor((y - extra) / this.pitch);
  }

  /** Sets the row count and keeps the window inside it. Call it in `willUpdate`. */
  setCount(count: number) {
    this.count = count;
    if (!this.active) {
      this.start = 0;
      this.end = count;
      return;
    }
    this.frame(false);
  }

  /** Makes row `i` part of the window (before the host renders). */
  reveal(i: number) {
    if (!this.active || i < 0 || (i >= this.start && i < this.end)) return;
    this.far = true;
    if (!this.measured) this.measure(false);
    this.target = i;
    this.scrollTop = this.placeOf(i);
    this.frame(true);
  }

  /** The scroll position that shows row `i` at the near end of the scroller. */
  private placeOf(i: number) {
    return Math.max(0, this.trackTop + this.top(i) - (i < this.start ? 0 : (this.rowsInView() - 1) * this.pitch));
  }

  hostConnected() {
    this.attach();
  }

  hostDisconnected() {
    this.soon?.();
    this.soon = undefined;
    this.detach();
  }

  hostUpdated() {
    if (!this.active) {
      this.detach();
      return;
    }
    this.attach();
    // The observer of the scroller measures too, but a track can come later than its scroller.
    // A far row that shows (a chosen value) needs the row height at once: the scroll position depends on it.
    if (!this.measured && this.far) this.measure(false);
    if (!this.measured) this.soon ??= readSoon(() => () => {
      this.soon = undefined;
      if (!this.measured) this.measure(false);
    });
  }

  private rowsInView() {
    return this.viewport > 0 ? Math.ceil(this.viewport / this.pitch) : GUESS_ROWS;
  }

  /** Computes the window from the scroll position; `force` renders it even when the visible rows are inside. */
  private frame(force: boolean) {
    const first = this.indexAt(Math.max(0, this.scrollTop - this.trackTop));
    const last = Math.min(this.count, first + this.rowsInView() + 1);
    if (!force && first >= this.start && last <= this.end && this.end <= this.count && this.end > this.start) return false;
    this.start = Math.max(0, Math.min(first, this.count - 1) - this.overscan);
    this.end = Math.min(this.count, last + this.overscan);
    return true;
  }

  private attach() {
    const el = this.active ? this.options.scroller() : null;
    if (el === this.attached) return;
    this.detach();
    if (!el) return;
    this.attached = el;
    el.addEventListener("scroll", this.onScroll, { passive: true });
    this.resize.observe(el);
  }

  private detach() {
    if (!this.attached) return;
    this.attached.removeEventListener("scroll", this.onScroll);
    this.resize.disconnect();
    this.attached = null;
    this.measured = false;
  }

  /** How far the scroller is from the first row (from right to left, `scrollLeft` is negative). */
  private scrolled(scroller: HTMLElement) {
    return this.options.axis === "inline" ? Math.abs(scroller.scrollLeft) : scroller.scrollTop;
  }

  private onScroll = () => {
    if (!this.attached) return;
    this.target = -1;
    this.scrollTop = this.scrolled(this.attached);
    if (this.frame(false)) this.host.requestUpdate();
  };

  /**
   * Reads the row height (probe), the size of the scroller and where the track starts in it. Runs
   * after the first render and on resize, not while the list scrolls.
   */
  private measure(fromResize: boolean) {
    const scroller = this.attached;
    const track = this.options.track();
    if (!scroller || !track) return;
    const probe = document.createElement("div");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; block-size: 0;
      margin-block-start: ${this.options.rowHeight}; margin-inline-start: ${this.options.gap ?? "0px"}`;
    track.appendChild(probe);
    const cs = getComputedStyle(probe);
    const row = parseFloat(cs.marginBlockStart);
    const gap = parseFloat(cs.marginInlineStart);
    probe.remove();
    const before = this.pitch, { viewport, trackTop, width } = this;
    if (Number.isFinite(row) && row > 0) {
      this.gapPx = Number.isFinite(gap) && gap > 0 ? gap : 0;
      this.pitch = row + this.gapPx;
      this.measured = true;
    }
    const inline = this.options.axis === "inline";
    this.viewport = inline ? scroller.clientWidth : scroller.clientHeight;
    this.width = scroller.clientWidth;
    this.trackTop = inline ? 0 : track.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - scroller.clientTop;
    this.scrollTop = this.target >= 0 && this.target < this.count ? this.placeOf(this.target) : this.scrolled(scroller);
    if (fromResize) this.target = -1;
    const resized = fromResize && (viewport !== this.viewport || trackTop !== this.trackTop || width !== this.width);
    if (!(this.frame(false) || before !== this.pitch || resized)) return;
    this.host.requestUpdate();
  }
}

/** What a `LoadMoreController` needs from its host. */
export interface LoadMoreOptions {
  /** An empty element at the end of the list. */
  sentinel: () => Element | null;
  /** The element that scrolls; null: the viewport (and every clipping ancestor). */
  root?: () => Element | null;
  /** The host shows its loading row: no new event until it ends. */
  loading: () => boolean;
  /** The number of items now (the controller arms the event again when it changes). */
  count: () => number;
}

/** Detail of the `loadmore` event. */
export interface LoadMoreDetail {
  /** The number of items in the list when the end came into view. */
  count: number;
}

/**
 * Fires a cancelable, bubbling `loadmore` (`{ count }`) when the end of a list comes near the
 * visible part. The app appends items and sets `loading` on the host while it fetches them.
 * It fires once per item count, and again when `loading` ends and the end comes into view again.
 * Cancel the event when there is nothing more: then it fires again only after the items change.
 */
export class LoadMoreController implements ReactiveController {
  private observer?: IntersectionObserver;
  private observed: Element | null = null;
  private root: Element | null = null;
  private armed = true;
  private lastCount = -1;
  private wasLoading = false;
  /** The app cancelled the last event: nothing more until the items change. */
  private done = false;

  constructor(private host: ReactiveControllerHost & HTMLElement, private options: LoadMoreOptions) {
    host.addController(this);
  }

  hostDisconnected() {
    this.observer?.disconnect();
    this.observer = undefined;
    this.observed = null;
  }

  hostUpdated() {
    const count = this.options.count();
    const loading = this.options.loading();
    const root = this.options.root?.() ?? null;
    const sentinel = this.options.sentinel();
    let reobserve = false;
    if (count !== this.lastCount) {
      this.lastCount = count;
      this.armed = true;
      this.done = false;
      reobserve = true;
    }
    if (this.wasLoading && !loading && !this.done) this.armed = true;
    this.wasLoading = loading;
    if (!this.observer || root !== this.root) {
      this.observer?.disconnect();
      this.root = root;
      this.observer = new IntersectionObserver(this.onIntersect, { root, rootMargin: "0px 0px 50% 0px" });
      this.observed = null;
    }
    if (sentinel !== this.observed || reobserve) {
      if (this.observed) this.observer.unobserve(this.observed);
      this.observed = sentinel;
      if (sentinel) this.observer.observe(sentinel);
    }
  }

  private onIntersect = (entries: IntersectionObserverEntry[]) => {
    const entry = entries.at(-1);
    if (!entry) return;
    if (!entry.isIntersecting || !this.armed || this.options.loading()) return;
    this.armed = false;
    this.done = !emitDetail<LoadMoreDetail>(this.host, "loadmore", { count: this.lastCount }, true);
  };
}
