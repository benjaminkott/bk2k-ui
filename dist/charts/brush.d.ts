/**
 * Range selection of a chart (`selectable`). One state machine for every way to select, so each
 * way has the same result:
 *   drag           pointer down, move, up
 *   two clicks     a click sets the start, the next click sets the end (a single-pointer alternative to the drag)
 *   keyboard       Shift + arrow keys set the start and extend the end, Enter applies, Escape cancels
 * Indices are the positions of the visible points.
 */
export declare class Brush {
    private readonly apply;
    /** Start and end of the selection in progress, null when there is none. */
    anchor: number | null;
    head: number;
    private down;
    private moved;
    /** `apply(from, to)` gets the sorted indices of a selection of two points or more. */
    constructor(apply: (from: number, to: number) => void);
    get selecting(): boolean;
    /** The selection as sorted indices. */
    get span(): [number, number] | null;
    pointerDown(i: number): void;
    pointerMove(i: number): boolean;
    pointerUp(i: number): void;
    /** Shift + arrow: the selection starts at `from` (the point that had focus) and ends at `to`. */
    extend(from: number, to: number): void;
    /** Moves the end of a selection in progress (focus moved without Shift). */
    follow(i: number): void;
    /** Enter: applies the selection in progress. Returns whether there was one. */
    commit(i?: number): boolean;
    /** Escape. Returns whether there was a selection to cancel. */
    cancel(): boolean;
}
//# sourceMappingURL=brush.d.ts.map