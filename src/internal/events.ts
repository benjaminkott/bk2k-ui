/**
 * Whether an event of this type crosses shadow roots. As on the platform, `change` does not: the native `change` of an
 * `<input>` stays in its shadow root. So the `change` of a field inside a component of the app does not reach the
 * listeners outside that component. The component fires its own `change` (with its own detail). Other events cross.
 */
function composes(type: string) {
  return type !== "change";
}

/** Fires a native-style event from the host: bubbles, and crosses shadow roots like the platform's own (not `change`). */
export function emit(el: HTMLElement, type: string) {
  return el.dispatchEvent(new Event(type, { bubbles: true, composed: composes(type) }));
}

/** Fires a CustomEvent with a typed detail; bubbles and is composed (not `change`). Returns false if cancelled. */
export function emitDetail<T>(el: HTMLElement, type: string, detail: T, cancelable = false) {
  return el.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: composes(type), cancelable }));
}

/**
 * Lifecycle events (open, close, toggle, cancel) stay on the element, like the native `<dialog>`
 * `close` or the popover `toggle`: no bubbling, not composed. `cancelable` for "before" events.
 */
export function emitLifecycle(el: HTMLElement, type: "open" | "close" | "cancel", cancelable = false) {
  return el.dispatchEvent(new Event(type, { cancelable }));
}

/** A native ToggleEvent (`oldState`/`newState` "open" | "closed"), non-bubbling like the platform's. */
export function emitToggle(el: HTMLElement, open: boolean) {
  return el.dispatchEvent(new ToggleEvent("toggle", { oldState: open ? "closed" : "open", newState: open ? "open" : "closed" }));
}
