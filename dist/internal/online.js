/**
 * Follows the connection of the browser: `online` is `navigator.onLine`, kept current by the `online` and `offline`
 * events. The host re-renders when it changes. The controller calls `onChange` with the new value.
 *
 * `navigator.onLine` says "no network at all" reliably; "online" only means that there is a network. A save that
 * fails still needs its own error.
 *
 * ```ts
 * private connection = new OnlineController(this);
 * render() { return this.connection.online ? nothing : html`You are offline`; }
 * ```
 */
export class OnlineController {
    host;
    onChange;
    // Node has a `navigator` without `onLine`: the server renders the page as online.
    online = typeof navigator?.onLine === "boolean" ? navigator.onLine : true;
    constructor(host, onChange) {
        this.host = host;
        this.onChange = onChange;
        host.addController(this);
    }
    hostConnected() {
        this.set(navigator.onLine);
        window.addEventListener("online", this.up);
        window.addEventListener("offline", this.down);
    }
    hostDisconnected() {
        window.removeEventListener("online", this.up);
        window.removeEventListener("offline", this.down);
    }
    up = () => this.set(true);
    down = () => this.set(false);
    set(online) {
        if (online === this.online)
            return;
        this.online = online;
        this.onChange?.(online);
        this.host.requestUpdate();
    }
}
//# sourceMappingURL=online.js.map