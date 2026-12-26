/*
 * Shared parts of the pointer drags of the library (`bk-sortable`, `bk-split-grid`, `bk-tree`).
 */

/** Distance (px) that a mouse or pen moves before a press becomes a drag. A shorter movement stays a click. */
export const DRAG_THRESHOLD = 4;

/** A touch that moves this far (px) before the long press scrolls the page. */
export const TOUCH_SLOP = 8;

/** Time (ms) that a finger presses an item before a touch drag starts. A shorter touch scrolls or clicks. */
export const LONG_PRESS = 300;

/** Auto-scroll: the edge zone (px) where a container scrolls during a drag. */
const EDGE = 48;

/** Auto-scroll: the top speed in px per frame. */
const SPEED = 18;

/** Fields where a press selects text instead of starting a drag. */
export const EDITABLE = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

/** Controls that keep their own press and click inside a drag handle (a button in the header of a pane). */
export const INTERACTIVE = `a[href], button, summary, label, ${EDITABLE}, [role=button], [role=link], [role=menuitem], [role=checkbox], [role=switch], [role=tab], [role=slider], [role=textbox]`;

/** Calls `preventDefault()`. A listener for events that a drag stops (text selection, touch scrolling). */
export function preventEvent(e: Event) {
  e.preventDefault();
}

function stopClick(e: Event) {
  e.preventDefault();
  e.stopPropagation();
  window.removeEventListener("click", stopClick, true);
}

/** Stops the click that follows the release of a drag: the release must not click the element under the pointer. */
export function suppressClick() {
  window.addEventListener("click", stopClick, true);
  setTimeout(() => window.removeEventListener("click", stopClick, true), 0);
}

/** Scroll containers around `el` (crossing shadow roots), innermost first, then the page. */
export function scrollParents(el: Element) {
  const out: Element[] = [];
  let n: Node | null = el;
  while (n) {
    n = (n as Element).assignedSlot ?? n.parentNode ?? null;
    if (n instanceof ShadowRoot) n = n.host;
    if (!(n instanceof Element) || n === document.documentElement || n === document.body) break;
    const s = getComputedStyle(n);
    if (/(auto|scroll|overlay)/.test(s.overflowY + s.overflowX)) out.push(n);
  }
  if (document.scrollingElement) out.push(document.scrollingElement);
  return out;
}

/** The speed of the auto-scroll (px per frame) at a distance from an edge: faster near the edge, 0 outside the zone. */
export const edgeSpeed = (distance: number) => (distance < EDGE ? Math.ceil(SPEED * (1 - Math.max(distance, 0) / EDGE)) : 0);

/** Scrolls the innermost container whose edge the pointer is near (and that can still scroll that way). */
export function autoScroll(scrollers: Element[], x: number, y: number) {
  for (const s of scrollers) {
    const page = s === document.scrollingElement;
    const r = page ? { top: 0, left: 0, bottom: innerHeight, right: innerWidth } : s.getBoundingClientRect();
    if (!page && (x < r.left || x > r.right || y < r.top || y > r.bottom)) continue;
    const dy = edgeSpeed(r.bottom - y) - edgeSpeed(y - r.top);
    const dx = edgeSpeed(r.right - x) - edgeSpeed(x - r.left);
    const canY = (dy > 0 && s.scrollTop + s.clientHeight < s.scrollHeight) || (dy < 0 && s.scrollTop > 0);
    const canX = (dx > 0 && s.scrollLeft + s.clientWidth < s.scrollWidth) || (dx < 0 && s.scrollLeft > 0);
    if (canY || canX) {
      s.scrollBy(canX ? dx : 0, canY ? dy : 0);
      return;
    }
  }
}
