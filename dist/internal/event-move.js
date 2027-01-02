import { DRAG_THRESHOLD, LONG_PRESS, TOUCH_SLOP, autoScroll, preventEvent, suppressClick } from "./drag.js";
import { describeKeys, matchesKeys } from "../shortcuts.js";
const PICK_UP = "Mod+X";
const pickUpKeys = (locale) => describeKeys(PICK_UP, { locale });
const isPickUp = (e) => matchesKeys(e, PICK_UP);
const isDrop = (e) => e.key === "Enter" || e.key === " " || matchesKeys(e, "Mod+V");
function arrowStep(e, rtl) {
  const inline = rtl ? -1 : 1;
  switch (e.key) {
    case "ArrowLeft":
      return { x: -inline, y: 0 };
    case "ArrowRight":
      return { x: inline, y: 0 };
    case "ArrowUp":
      return { x: 0, y: -1 };
    case "ArrowDown":
      return { x: 0, y: 1 };
    default:
      return null;
  }
}
class EventDrag {
  host;
  findScrollers;
  pending = null;
  dragging = false;
  x = 0;
  y = 0;
  raf = 0;
  scrollers = [];
  /** `scrollers` gives the scroll containers around the calendar, the innermost first (`scrollParents()`). */
  constructor(host, findScrollers) {
    this.host = host;
    this.findScrollers = findScrollers;
  }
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
  press(e, direct = false) {
    if (this.pending || e.button !== 0 || !e.isPrimary)
      return;
    const touch = e.pointerType === "touch" && !direct;
    this.pending = { x: e.clientX, y: e.clientY, id: e.pointerId, touch, timer: 0 };
    if (touch)
      this.pending.timer = window.setTimeout(() => this.start(), LONG_PRESS);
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
    if (was)
      this.host.dragEnd(false);
  }
  start() {
    const p = this.pending;
    if (!p || this.dragging)
      return;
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
      if (!this.dragging)
        return;
      autoScroll(this.scrollers, this.x, this.y);
      this.host.dragMove(this.x, this.y);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() {
    if (this.pending?.timer)
      window.clearTimeout(this.pending.timer);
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
  onMove = (e) => {
    const p = this.pending;
    if (!p || e.pointerId !== p.id)
      return;
    if (this.dragging) {
      this.x = e.clientX;
      this.y = e.clientY;
      e.preventDefault();
      return;
    }
    const dist = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    if (p.touch) {
      if (dist > TOUCH_SLOP)
        this.stop();
      return;
    }
    if (dist < DRAG_THRESHOLD)
      return;
    this.start();
    this.x = e.clientX;
    this.y = e.clientY;
  };
  onUp = (e) => {
    if (!this.pending || e.pointerId !== this.pending.id)
      return;
    const was = this.dragging;
    if (was) {
      this.host.dragMove(e.clientX, e.clientY);
      suppressClick();
    }
    this.stop();
    if (was)
      this.host.dragEnd(true);
  };
  onCancel = (e) => {
    if (this.pending && e.pointerId === this.pending.id)
      this.cancel();
  };
  onContextMenu = (e) => {
    if (this.pending?.touch || this.dragging)
      e.preventDefault();
  };
  onKey = (e) => {
    if (e.key !== "Escape")
      return;
    e.preventDefault();
    e.stopPropagation();
    this.cancel();
  };
}
export {
  EventDrag,
  PICK_UP,
  arrowStep,
  isDrop,
  isPickUp,
  pickUpKeys
};
//# sourceMappingURL=event-move.js.map
