/**
 * Range selection of a chart (`selectable`). One state machine for every way to select, so each
 * way has the same result:
 *   drag           pointer down, move, up
 *   two clicks     a click sets the start, the next click sets the end (a single-pointer alternative to the drag)
 *   keyboard       Shift + arrow keys set the start and extend the end, Enter applies, Escape cancels
 * Indices are the positions of the visible points.
 */
export class Brush {
  /** Start and end of the selection in progress, null when there is none. */
  anchor: number | null = null;
  head = 0;
  private down: number | null = null;
  private moved = false;

  /** `apply(from, to)` gets the sorted indices of a selection of two points or more. */
  constructor(private readonly apply: (from: number, to: number) => void) {}

  get selecting() { return this.anchor !== null; }

  /** The selection as sorted indices. */
  get span(): [number, number] | null {
    return this.anchor === null ? null : [Math.min(this.anchor, this.head), Math.max(this.anchor, this.head)];
  }

  pointerDown(i: number) {
    this.down = i;
    this.moved = false;
  }

  pointerMove(i: number): boolean {
    if (this.down !== null && i !== this.down && !this.moved) {
      this.moved = true;
      if (this.anchor === null) this.anchor = this.down;
    }
    if (this.anchor !== null && i !== this.head) { this.head = i; return true; }
    return false;
  }

  pointerUp(i: number) {
    if (this.down === null) return;
    this.down = null;
    if (this.moved) this.commit(i);
    else if (this.anchor === null) { this.anchor = i; this.head = i; } else this.commit(i);
  }

  /** Shift + arrow: the selection starts at `from` (the point that had focus) and ends at `to`. */
  extend(from: number, to: number) {
    this.anchor ??= from;
    this.head = to;
  }

  /** Moves the end of a selection in progress (focus moved without Shift). */
  follow(i: number) {
    if (this.anchor !== null) this.head = i;
  }

  /** Enter: applies the selection in progress. Returns whether there was one. */
  commit(i = this.head): boolean {
    if (this.anchor === null) return false;
    const a = Math.min(this.anchor, i), b = Math.max(this.anchor, i);
    this.cancel();
    if (b > a) this.apply(a, b);
    return true;
  }

  /** Escape. Returns whether there was a selection to cancel. */
  cancel(): boolean {
    const had = this.anchor !== null;
    this.anchor = null;
    this.down = null;
    this.moved = false;
    return had;
  }
}
