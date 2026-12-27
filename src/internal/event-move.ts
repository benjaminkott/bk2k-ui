/*
 * The move of an event in `bk-calendar-week` and `bk-calendar-month`: the pointer drag (a mouse or a pen after a short
 * movement, a finger after a long press) and the keys of the keyboard move. Each calendar finds the place under the
 * pointer and draws the preview itself.
 */
import { DRAG_THRESHOLD, LONG_PRESS, TOUCH_SLOP, autoScroll, preventEvent, suppressClick } from "./drag.js";
import { describeKeys, matchesKeys } from "../shortcuts.js";

/** The keys that pick up the focused event of a `movable` calendar (⌘X on a Mac). */
export const PICK_UP = "Mod+X";

/** The keys of the pick-up, spelled out for the description of an event. */
export const pickUpKeys = (locale: string) => describeKeys(PICK_UP, { locale });

/** Whether a keydown picks up the focused event. */
export const isPickUp = (e: KeyboardEvent) => matchesKeys(e, PICK_UP);

/** Whether a keydown drops a picked-up event: Enter, Space or Ctrl+V (⌘V). */
export const isDrop = (e: KeyboardEvent) => e.key === "Enter" || e.key === " " || matchesKeys(e, "Mod+V");

/**
 * The step of an arrow key: `x` along the writing direction (+1 to the end of the line, mirrored in right-to-left
 * text), `y` down the page. Null for other keys.
 */
export function arrowStep(e: KeyboardEvent, rtl: boolean) {
  const inline = rtl ? -1 : 1;
  switch (e.key) {
    case "ArrowLeft": return { x: -inline, y: 0 };
    case "ArrowRight": return { x: inline, y: 0 };
    case "ArrowUp": return { x: 0, y: -1 };
    case "ArrowDown": return { x: 0, y: 1 };
    default: return null;
  }
}

/** What the calendar does in a pointer drag. */
export interface EventDragHost {
  /** The drag starts. `x` and `y` are the point of the press. */
  dragStart(x: number, y: number): void;
  /** One frame of the drag: the pointer is at `x`, `y`. */
  dragMove(x: number, y: number): void;
  /** The drag ends: `commit` drops the event at the last place, else the event stays. */
  dragEnd(commit: boolean): void;
}

interface Pending {
  x: number;
  y: number;
  id: number;
  touch: boolean;
  timer: number;
}

/**
 * The pointer drag of an event. A mouse or a pen drags after `DRAG_THRESHOLD`. A finger drags after a press of
 * `LONG_PRESS`; a finger that moves before scrolls the page. Near the edge of a scroll container, the container
 * scrolls. Escape cancels. The release does not click the element under the pointer.
 */
export class EventDrag {
  private pending: Pending | null = null;
  private dragging = false;
  private x = 0;
  private y = 0;
  private raf = 0;
  private scrollers: Element[] = [];

  /** `scrollers` gives the scroll containers around the calendar, the innermost first (`scrollParents()`). */
  constructor(private host: EventDragHost, private findScrollers: () => Element[]) {}

  /** True while the pointer drags an event. */
  get active() {
    return this.dragging;
  }

  /** True from the press until the release. */
  get busy() {
    return !!this.pending;
  }

  /**
   * Watches a press on a movable event. The drag starts after the movement or the long press. With `direct`, a finger drags after a short
   * movement too: for a grip with `touch-action: none`, where a finger does not scroll.
   */
  press(e: PointerEvent, direct = false) {
    if (this.pending || e.button !== 0 || !e.isPrimary) return;
    const touch = e.pointerType === "touch" && !direct;
    this.pending = { x: e.clientX, y: e.clientY, id: e.pointerId, touch, timer: 0 };
    if (touch) this.pending.timer = window.setTimeout(() => this.start(), LONG_PRESS);
    window.addEventListener("pointermove", this.onMove, true);
    window.addEventListener("pointerup", this.onUp, true);
    window.addEventListener("pointercancel", this.onCancel, true);
    window.addEventListener("contextmenu", this.onContextMenu, true);
    window.addEventListener("dragstart", preventEvent, true);
  }

  /** Stops a drag without a drop (the calendar disconnects, or `movable` goes off). */
  cancel() {
    const was = this.dragging;
    this.stop();
    if (was) this.host.dragEnd(false);
  }

  private start() {
    const p = this.pending;
    if (!p || this.dragging) return;
    window.clearTimeout(p.timer);
    p.timer = 0;
    this.dragging = true;
    this.x = p.x;
    this.y = p.y;
    this.scrollers = this.findScrollers();
    getSelection()?.removeAllRanges();
    document.addEventListener("selectstart", preventEvent, true);
    window.addEventListener("touchmove", preventEvent, { passive: false });
    window.addEventListener("keydown", this.onKey, true);
    this.host.dragStart(p.x, p.y);
    const loop = () => {
      if (!this.dragging) return;
      autoScroll(this.scrollers, this.x, this.y);
      this.host.dragMove(this.x, this.y);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private stop() {
    if (this.pending?.timer) window.clearTimeout(this.pending.timer);
    this.pending = null;
    this.dragging = false;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("pointermove", this.onMove, true);
    window.removeEventListener("pointerup", this.onUp, true);
    window.removeEventListener("pointercancel", this.onCancel, true);
    window.removeEventListener("contextmenu", this.onContextMenu, true);
    window.removeEventListener("dragstart", preventEvent, true);
    document.removeEventListener("selectstart", preventEvent, true);
    window.removeEventListener("touchmove", preventEvent);
    window.removeEventListener("keydown", this.onKey, true);
  }

  private onMove = (e: PointerEvent) => {
    const p = this.pending;
    if (!p || e.pointerId !== p.id) return;
    if (this.dragging) {
      this.x = e.clientX;
      this.y = e.clientY;
      e.preventDefault();
      return;
    }
    const dist = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    if (p.touch) {
      if (dist > TOUCH_SLOP) this.stop(); // the finger scrolls
      return;
    }
    if (dist < DRAG_THRESHOLD) return;
    this.start();
    this.x = e.clientX;
    this.y = e.clientY;
  };

  private onUp = (e: PointerEvent) => {
    if (!this.pending || e.pointerId !== this.pending.id) return;
    const was = this.dragging;
    if (was) {
      this.host.dragMove(e.clientX, e.clientY);
      // The release must not click the event under the pointer.
      suppressClick();
    }
    this.stop();
    if (was) this.host.dragEnd(true);
  };

  private onCancel = (e: PointerEvent) => {
    if (this.pending && e.pointerId === this.pending.id) this.cancel();
  };

  private onContextMenu = (e: Event) => {
    if (this.pending?.touch || this.dragging) e.preventDefault();
  };

  private onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    this.cancel();
  };
}
