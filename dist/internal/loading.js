import { isServer } from "lit";
class LoadingController {
  host;
  /** The real state (what the owner asked for). */
  active = false;
  /** Whether the visual shows now. */
  visible = false;
  shownAt = 0;
  timer = 0;
  constructor(host) {
    this.host = host;
    host.addController(this);
  }
  /** Sets the real state; the visual follows with the delay and the minimum time. Call it from `willUpdate()`. */
  set(active) {
    if (active === this.active)
      return;
    if (isServer) {
      this.active = active;
      return;
    }
    this.active = active;
    clearTimeout(this.timer);
    if (active) {
      if (this.visible)
        return;
      const { delay } = this.read();
      if (delay <= 0)
        this.show(true);
      else
        this.timer = window.setTimeout(() => this.show(true), delay);
    } else if (this.visible) {
      const { min } = this.read();
      const rest = min - (performance.now() - this.shownAt);
      if (rest <= 0)
        this.show(false);
      else
        this.timer = window.setTimeout(() => this.show(false), rest);
    }
  }
  hostDisconnected() {
    clearTimeout(this.timer);
    this.visible = false;
    this.shownAt = 0;
  }
  hostConnected() {
    if (this.active && !this.visible) {
      this.active = false;
      this.set(true);
    }
  }
  show(visible) {
    this.visible = visible;
    if (visible)
      this.shownAt = performance.now();
    this.host.requestUpdate();
  }
  /** The two tokens in ms. A hidden probe resolves them (a token is a custom property: it stays a string until a real property takes it). */
  read() {
    return readLoadingTimes(this.host);
  }
}
function readLoadingTimes(el) {
  if (!el.isConnected)
    return { delay: 200, min: 400 };
  const probe = document.createElement("span");
  probe.style.cssText = "position: absolute; visibility: hidden; pointer-events: none";
  (el.shadowRoot ?? el).appendChild(probe);
  const probed = getComputedStyle(probe);
  const ms = (name, fallback) => {
    probe.style.transitionDuration = `var(${name}, ${fallback}ms)`;
    const raw = probed.transitionDuration.split(",")[0].trim();
    const n = parseFloat(raw);
    return Number.isFinite(n) ? raw.endsWith("ms") ? n : n * 1e3 : fallback;
  };
  const times = { delay: ms("--bk-loading-delay", 200), min: ms("--bk-loading-min", 400) };
  probe.remove();
  return times;
}
export {
  LoadingController,
  readLoadingTimes
};
//# sourceMappingURL=loading.js.map
