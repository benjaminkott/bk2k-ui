import { emitDetail } from "./events.js";
import { resizeObserver } from "./server.js";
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
export class VirtualController {
    host;
    options;
    /** Number of rows. */
    count = 0;
    /** First rendered row. */
    start = 0;
    /** Row after the last rendered row. */
    end = 0;
    pitch = GUESS_ROW;
    gapPx = 0;
    measured = false;
    viewport = 0;
    trackTop = 0;
    scrollTop = 0;
    attached = null;
    resize = resizeObserver(() => this.measure(true));
    threshold;
    overscan;
    constructor(host, options) {
        this.host = host;
        this.options = options;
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
        return Math.max(0, this.count * this.pitch - this.gapPx);
    }
    /** Distance of the first rendered row from the top of the track in px. */
    get offset() {
        return this.start * this.pitch;
    }
    /** Sets the row count and keeps the window inside it. Call it in `willUpdate`. */
    setCount(count) {
        this.count = count;
        if (!this.active) {
            this.start = 0;
            this.end = count;
            return;
        }
        this.frame(false);
    }
    /** Makes row `i` part of the window (before the host renders). */
    reveal(i) {
        if (!this.active || i < 0 || (i >= this.start && i < this.end))
            return;
        const rows = this.rowsInView();
        this.scrollTop = Math.max(0, this.trackTop + i * this.pitch - (i < this.start ? 0 : (rows - 1) * this.pitch));
        this.frame(true);
    }
    hostConnected() {
        this.attach();
    }
    hostDisconnected() {
        this.detach();
    }
    hostUpdated() {
        if (!this.active) {
            this.detach();
            return;
        }
        this.attach();
        if (!this.measured)
            this.measure(false, true);
    }
    rowsInView() {
        return this.viewport > 0 ? Math.ceil(this.viewport / this.pitch) : GUESS_ROWS;
    }
    /** Computes the window from the scroll position; `force` renders it even when the visible rows are inside. */
    frame(force) {
        const first = Math.floor(Math.max(0, this.scrollTop - this.trackTop) / this.pitch);
        const last = Math.min(this.count, first + this.rowsInView() + 1);
        if (!force && first >= this.start && last <= this.end && this.end <= this.count && this.end > this.start)
            return false;
        this.start = Math.max(0, Math.min(first, this.count - 1) - this.overscan);
        this.end = Math.min(this.count, last + this.overscan);
        return true;
    }
    attach() {
        const el = this.active ? this.options.scroller() : null;
        if (el === this.attached)
            return;
        this.detach();
        if (!el)
            return;
        this.attached = el;
        el.addEventListener("scroll", this.onScroll, { passive: true });
        this.resize.observe(el);
    }
    detach() {
        if (!this.attached)
            return;
        this.attached.removeEventListener("scroll", this.onScroll);
        this.resize.disconnect();
        this.attached = null;
        this.measured = false;
    }
    onScroll = () => {
        if (!this.attached)
            return;
        this.scrollTop = this.attached.scrollTop;
        if (this.frame(false))
            this.host.requestUpdate();
    };
    /**
     * Reads the row height (probe), the size of the scroller and where the track starts in it. Runs
     * after the first render and on resize, not while the list scrolls.
     */
    measure(fromResize, inUpdate = false) {
        const scroller = this.attached;
        const track = this.options.track();
        if (!scroller || !track)
            return;
        const probe = document.createElement("div");
        probe.setAttribute("aria-hidden", "true");
        probe.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; block-size: 0;
      margin-block-start: ${this.options.rowHeight}; margin-inline-start: ${this.options.gap ?? "0px"}`;
        track.appendChild(probe);
        const cs = getComputedStyle(probe);
        const row = parseFloat(cs.marginBlockStart);
        const gap = parseFloat(cs.marginInlineStart);
        probe.remove();
        const before = this.pitch;
        if (Number.isFinite(row) && row > 0) {
            this.gapPx = Number.isFinite(gap) && gap > 0 ? gap : 0;
            this.pitch = row + this.gapPx;
            this.measured = true;
        }
        this.viewport = scroller.clientHeight;
        this.trackTop = track.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - scroller.clientTop;
        this.scrollTop = scroller.scrollTop;
        if (!(this.frame(false) || before !== this.pitch || fromResize))
            return;
        // After the update of the host, not in it: an update that the host requests while it updates warns in development.
        if (inUpdate)
            void Promise.resolve().then(() => this.host.requestUpdate());
        else
            this.host.requestUpdate();
    }
}
/**
 * Fires a cancelable, bubbling `loadmore` (`{ count }`) when the end of a list comes near the
 * visible part. The app appends items and sets `loading` on the host while it fetches them.
 * It fires once per item count, and again when `loading` ends and the end comes into view again.
 * Cancel the event when there is nothing more: then it fires again only after the items change.
 */
export class LoadMoreController {
    host;
    options;
    observer;
    observed = null;
    root = null;
    armed = true;
    lastCount = -1;
    wasLoading = false;
    /** The app cancelled the last event: nothing more until the items change. */
    done = false;
    constructor(host, options) {
        this.host = host;
        this.options = options;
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
        if (this.wasLoading && !loading && !this.done)
            this.armed = true;
        this.wasLoading = loading;
        if (!this.observer || root !== this.root) {
            this.observer?.disconnect();
            this.root = root;
            this.observer = new IntersectionObserver(this.onIntersect, { root, rootMargin: "0px 0px 50% 0px" });
            this.observed = null;
        }
        if (sentinel !== this.observed || reobserve) {
            if (this.observed)
                this.observer.unobserve(this.observed);
            this.observed = sentinel;
            if (sentinel)
                this.observer.observe(sentinel);
        }
    }
    onIntersect = (entries) => {
        const entry = entries.at(-1);
        if (!entry)
            return;
        if (!entry.isIntersecting || !this.armed || this.options.loading())
            return;
        this.armed = false;
        this.done = !emitDetail(this.host, "loadmore", { count: this.lastCount }, true);
    };
}
//# sourceMappingURL=virtual.js.map