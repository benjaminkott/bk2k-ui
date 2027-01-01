import type { ReactiveController, ReactiveControllerHost } from "lit";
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
export declare class VirtualController implements ReactiveController {
    private host;
    private options;
    /** Number of rows. */
    count: number;
    /** First rendered row. */
    start: number;
    /** Row after the last rendered row. */
    end: number;
    private pitch;
    /** Extra space after some rows (an open detail row of a table), by row index, in the order of the rows. */
    private extras;
    private extraTotal;
    private gapPx;
    private measured;
    /** A row outside the first window had to show: the guessed row height is not good enough for it. */
    private far;
    /** The row that must show, until the host scrolls to it: a measurement in between keeps its window. */
    private target;
    private viewport;
    /** The width of the scroller at the last measurement: the host can lay out its rows by it. */
    private width;
    private trackTop;
    private scrollTop;
    private attached;
    private soon;
    private resize;
    private readonly threshold;
    private readonly overscan;
    constructor(host: ReactiveControllerHost & HTMLElement, options: VirtualOptions);
    /** The list is long enough to render a window only. */
    get active(): boolean;
    /** Height of the track (all rows) in px. */
    get total(): number;
    /** Distance of the first rendered row from the top of the track in px. */
    get offset(): number;
    /** Distance of row `i` from the top of the track in px (with the extra space of the rows before it). */
    top(i: number): number;
    /**
     * Sets extra space after some rows, by row index (px), for example an open detail row below a row of a table.
     * Call it in `willUpdate`, before `setCount`. Returns true when the space changed.
     */
    setExtras(extras: Map<number, number>): boolean;
    /** The row at `y` px from the top of the track (a row whose extra space contains `y` counts as that row). */
    private indexAt;
    /** Sets the row count and keeps the window inside it. Call it in `willUpdate`. */
    setCount(count: number): void;
    /** Makes row `i` part of the window (before the host renders). */
    reveal(i: number): void;
    /** The scroll position that shows row `i` at the near end of the scroller. */
    private placeOf;
    hostConnected(): void;
    hostDisconnected(): void;
    hostUpdated(): void;
    private rowsInView;
    /** Computes the window from the scroll position; `force` renders it even when the visible rows are inside. */
    private frame;
    private attach;
    private detach;
    /** How far the scroller is from the first row (from right to left, `scrollLeft` is negative). */
    private scrolled;
    private onScroll;
    /**
     * Reads the row height (probe), the size of the scroller and where the track starts in it. Runs
     * after the first render and on resize, not while the list scrolls.
     */
    private measure;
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
export declare class LoadMoreController implements ReactiveController {
    private host;
    private options;
    private observer?;
    private observed;
    private root;
    private armed;
    private lastCount;
    private wasLoading;
    /** The app cancelled the last event: nothing more until the items change. */
    private done;
    constructor(host: ReactiveControllerHost & HTMLElement, options: LoadMoreOptions);
    hostDisconnected(): void;
    hostUpdated(): void;
    private onIntersect;
}
//# sourceMappingURL=virtual.d.ts.map