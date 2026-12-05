/*
 * Shared parts of the pointer drags of the library (`bk-sortable`, `bk-split-grid`).
 */

/** Distance (px) that a mouse or pen moves before a press becomes a drag. A shorter movement stays a click. */
export const DRAG_THRESHOLD = 4;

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
