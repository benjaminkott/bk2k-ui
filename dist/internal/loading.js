import { isServer } from "lit";
import { readSoon } from "./layout.js";
class LoadingController {
  host;
  /** The real state (what the owner asked for). */
  active = false;
  /** Whether the visual shows now. */
  visible = false;
  shownAt = 0;
  timer = 0;
  times;
  /** Takes this element out of the queue of the next frame. */
  leave;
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
    this.stop();
    if (active) {
      if (this.visible)
        return;
      const since = performance.now();
      this.leave = readSoon(() => {
        this.leave = void 0;
        this.times = readLoadingTimes(this.host);
        const rest = this.times.delay - (performance.now() - since);
        return () => {
          if (rest <= 0)
            this.show(true);
          else
            this.timer = window.setTimeout(() => this.show(true), rest);
        };
      });
    } else if (this.visible) {
      const rest = (this.times?.min ?? 400) - (performance.now() - this.shownAt);
      if (rest <= 0)
        this.show(false);
      else
        this.timer = window.setTimeout(() => this.show(false), rest);
    }
  }
  stop() {
    clearTimeout(this.timer);
    this.leave?.();
    this.leave = void 0;
  }
  hostDisconnected() {
    this.stop();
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
}
const plainTime = (text) => {
  const [, n, unit] = /^([\d.]+)(ms|s)?$/.exec(text.trim()) ?? [];
  return n === void 0 || !unit && Number(n) ? void 0 : Number(n) * (unit === "s" ? 1e3 : 1);
};
function readLoadingTimes(el) {
  if (!el.isConnected)
    return { delay: 200, min: 400 };
  const style = getComputedStyle(el);
  const ms = (name, fallback) => {
    const text = style.getPropertyValue(name);
    return text.trim() ? plainTime(text) ?? probeTime(el, name, fallback) : fallback;
  };
  return { delay: ms("--bk-loading-delay", 200), min: ms("--bk-loading-min", 400) };
}
function probeTime(el, name, fallback) {
  const probe = document.createElement("span");
  probe.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; transition-duration: var(${name}, ${fallback}ms)`;
  (el.shadowRoot ?? el).appendChild(probe);
  const raw = getComputedStyle(probe).transitionDuration.split(",")[0].trim(), n = parseFloat(raw);
  probe.remove();
  return Number.isFinite(n) ? raw.endsWith("ms") ? n : n * 1e3 : fallback;
}
export {
  LoadingController,
  readLoadingTimes
};
//# sourceMappingURL=loading.js.map
