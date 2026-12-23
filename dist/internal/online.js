class OnlineController {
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
export {
  OnlineController
};
//# sourceMappingURL=online.js.map
