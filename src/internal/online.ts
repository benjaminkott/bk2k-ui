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
export class OnlineController implements ReactiveController {
  // Node has a `navigator` without `onLine`: the server renders the page as online.
  online = typeof navigator?.onLine === "boolean" ? navigator.onLine : true;

  constructor(private host: ReactiveControllerHost, private onChange?: (online: boolean) => void) {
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

  private up = () => this.set(true);
  private down = () => this.set(false);

  private set(online: boolean) {
    if (online === this.online) return;
    this.online = online;
    this.onChange?.(online);
    this.host.requestUpdate();
  }
}
