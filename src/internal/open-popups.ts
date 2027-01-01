/**
 * A row that shows its actions only under the pointer keeps them while a popup in them is open: the pointer leaves the row
 * on its way to the popup, and a hidden parent hides the popup too. While a popup is open, the host has the state `popup-open`.
 * Bind the same listener to `open` and `close` of the box of the actions. These events do not bubble, so it captures them.
 */
export function openPopups(states: () => CustomStateSet) {
  const open = new Set<EventTarget>();
  return {
    capture: true,
    handleEvent(e: Event) {
      if (e.type === "open") open.add(e.target!);
      else open.delete(e.target!);
      if (open.size) states().add("popup-open");
      else states().delete("popup-open");
    },
  };
}
