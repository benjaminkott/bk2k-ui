import type { ReactiveController, ReactiveControllerHost } from "lit";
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
export declare class OnlineController implements ReactiveController {
    private host;
    private onChange?;
    online: boolean;
    constructor(host: ReactiveControllerHost, onChange?: ((online: boolean) => void) | undefined);
    hostConnected(): void;
    hostDisconnected(): void;
    private up;
    private down;
    private set;
}
//# sourceMappingURL=online.d.ts.map