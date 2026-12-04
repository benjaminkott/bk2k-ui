/** Fires a native-style event from the host: bubbles and crosses shadow roots, like the platform's own. */
export function emit(el, type) {
    return el.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
}
/** Fires a CustomEvent with a typed detail; bubbles and is composed. Returns false if cancelled. */
export function emitDetail(el, type, detail, cancelable = false) {
    return el.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true, cancelable }));
}
/**
 * Lifecycle events (open, close, toggle, cancel) stay on the element, like the native `<dialog>`
 * `close` or the popover `toggle`: no bubbling, not composed. `cancelable` for "before" events.
 */
export function emitLifecycle(el, type, cancelable = false) {
    return el.dispatchEvent(new Event(type, { cancelable }));
}
/** A native ToggleEvent (`oldState`/`newState` "open" | "closed"), non-bubbling like the platform's. */
export function emitToggle(el, open) {
    return el.dispatchEvent(new ToggleEvent("toggle", { oldState: open ? "closed" : "open", newState: open ? "open" : "closed" }));
}
//# sourceMappingURL=events.js.map