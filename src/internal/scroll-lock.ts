/**
 * Locks the scroll of the page while a modal is open. Sets `data-bk-scroll-locked` on `<html>`; tokens.ts turns it
 * into `overflow: hidden` and turns off scroll anchoring, so the position does not move. The value is `gutter`
 * while the page showed a classic scroll bar when the lock started: then `scrollbar-gutter: stable` keeps its room,
 * and the page keeps its width. A page without a scroll bar (overlay scroll bars, a short page) gets no gutter, so
 * it does not get narrower. Several modals share one lock: it ends with the last unlock.
 */
const ATTRIBUTE = "data-bk-scroll-locked";
const holders = new Set<object>();

/** `holder` asks for the lock. Asking again does nothing. */
export function lockScroll(holder: object) {
  const first = !holders.size;
  holders.add(holder);
  if (!first) return;
  const root = document.documentElement;
  // One layout read when the first modal opens: the room of a classic scroll bar beside the page.
  const gutter = window.innerWidth - root.clientWidth > 0;
  root.setAttribute(ATTRIBUTE, gutter ? "gutter" : "");
}

/**
 * `holder` gives the lock back. The page scrolls again when no holder is left. The position stays where it is
 * (also where the app scrolled while the modal was open): scroll anchoring does not apply what changed meanwhile.
 */
export function unlockScroll(holder: object) {
  const had = holders.delete(holder);
  if (!had || holders.size) return;
  const root = document.documentElement;
  if (!root.hasAttribute(ATTRIBUTE)) return;
  const { scrollX: x, scrollY: y } = window;
  root.removeAttribute(ATTRIBUTE);
  // The layout runs now, with the anchoring of the browser; a moved position goes back.
  root.getBoundingClientRect();
  if (window.scrollX !== x || window.scrollY !== y) window.scrollTo({ left: x, top: y, behavior: "instant" });
}
