/** The popups that are open. Weak references: a popup that left the page does not stay in the memory. */
let shown: WeakRef<HTMLElement>[] = [];

const open = (ref: WeakRef<HTMLElement>) => !!ref.deref()?.matches(":popover-open");

/** Notes a popup that shows now. `showPopup()` and the sheets call it. */
export function notePopup(popup: HTMLElement) {
  shown = [...shown.filter(open), new WeakRef(popup)];
}

/**
 * Whether a popup is open that Escape closes: a list, a menu, a calendar, a colour panel, a popover. They are
 * `popover="auto"`. A tooltip, the bubble of a slider and a manual popover do not count.
 */
export function popupOpen() {
  shown = shown.filter(open);
  return shown.some((ref) => ref.deref()!.popover === "auto");
}
