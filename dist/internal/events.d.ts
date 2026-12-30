/** Fires a native-style event from the host: bubbles, and crosses shadow roots like the platform's own (not `change`). */
export declare function emit(el: HTMLElement, type: string): boolean;
/** Fires a CustomEvent with a typed detail; bubbles and is composed (not `change`). Returns false if cancelled. */
export declare function emitDetail<T>(el: HTMLElement, type: string, detail: T, cancelable?: boolean): boolean;
/**
 * Lifecycle events (open, close, toggle, cancel) stay on the element, like the native `<dialog>`
 * `close` or the popover `toggle`: no bubbling, not composed. `cancelable` for "before" events.
 */
export declare function emitLifecycle(el: HTMLElement, type: "open" | "close" | "cancel", cancelable?: boolean): boolean;
/** A native ToggleEvent (`oldState`/`newState` "open" | "closed"), non-bubbling like the platform's. */
export declare function emitToggle(el: HTMLElement, open: boolean): boolean;
//# sourceMappingURL=events.d.ts.map