/**
 * Locks the scroll of the page while a modal is open. Sets `data-bk-scroll-locked` on `<html>`;
 * tokens.ts turns it into `overflow: hidden` with `scrollbar-gutter: stable`, so the page does not
 * jump. Several modals share one lock: it ends with the last unlock.
 */
const ATTRIBUTE = "data-bk-scroll-locked";
const holders = new Set();
/** `holder` asks for the lock. Asking again does nothing. */
export function lockScroll(holder) {
    holders.add(holder);
    document.documentElement.setAttribute(ATTRIBUTE, "");
}
/** `holder` gives the lock back. The page scrolls again when no holder is left. */
export function unlockScroll(holder) {
    holders.delete(holder);
    if (!holders.size)
        document.documentElement.removeAttribute(ATTRIBUTE);
}
//# sourceMappingURL=scroll-lock.js.map