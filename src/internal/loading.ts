import type { ReactiveController, ReactiveControllerHost } from "lit";
import { isServer } from "lit";
import { readSoon } from "./layout.js";

/**
 * Turns a state that can be short (a button waits for a save, a region reloads) into a visual that
 * does not flicker: the visual shows only after `--bk-loading-delay` and, once shown, stays for
 * `--bk-loading-min`. A request that ends before the delay never shows anything. Set both tokens to 0
 * to turn this off.
 *
 * The real state stays the owner's: `aria-busy`, `disabled` and the like follow `active`, never `visible`.
 *
 * ```ts
 * private loader = new LoadingController(this);
 * protected willUpdate(changed) { if (changed.has("loading")) this.loader.set(this.loading); }
 * render() { return this.loader.visible ? spinner : nothing; }
 * ```
 */
export class LoadingController implements ReactiveController {
  /** The real state (what the owner asked for). */
  active = false;
  /** Whether the visual shows now. */
  visible = false;
  private shownAt = 0;
  private timer = 0;
  private times: { delay: number; min: number } | undefined;
  /** Takes this element out of the queue of the next frame. */
  private leave?: () => void;

  constructor(private host: ReactiveControllerHost & HTMLElement) {
    host.addController(this);
  }

  /** Sets the real state; the visual follows with the delay and the minimum time. Call it from `willUpdate()`. */
  set(active: boolean) {
    if (active === this.active) return;
    // The server renders the state; the visual waits for the browser.
    if (isServer) { this.active = active; return; }
    this.active = active;
    this.stop();
    if (active) {
      if (this.visible) return; // still shown from the last run: keep it
      const since = performance.now();
      // Not now: a read during the render makes the browser compute the styles, once for each element.
      this.leave = readSoon(() => {
        this.leave = undefined;
        this.times = readLoadingTimes(this.host);
        const rest = this.times.delay - (performance.now() - since);
        return () => {
          if (rest <= 0) this.show(true);
          else this.timer = window.setTimeout(() => this.show(true), rest);
        };
      });
    } else if (this.visible) {
      const rest = (this.times?.min ?? 400) - (performance.now() - this.shownAt);
      if (rest <= 0) this.show(false);
      else this.timer = window.setTimeout(() => this.show(false), rest);
    }
  }

  private stop() {
    clearTimeout(this.timer);
    this.leave?.();
    this.leave = undefined;
  }

  hostDisconnected() {
    this.stop();
    // A re-connected host starts from its real state.
    this.visible = false;
    this.shownAt = 0;
  }

  hostConnected() {
    // A host that was disconnected while active shows its visual again after the delay.
    if (this.active && !this.visible) {
      this.active = false;
      this.set(true);
    }
  }

  private show(visible: boolean) {
    this.visible = visible;
    if (visible) this.shownAt = performance.now();
    this.host.requestUpdate();
  }
}

type Times = { delay: number; min: number };

/** A token that is a plain time (`200ms`, `0.2s`) needs no probe. */
const plainTime = (text: string) => {
  const [, n, unit] = /^([\d.]+)(ms|s)?$/.exec(text.trim()) ?? [];
  return n === undefined || (!unit && Number(n)) ? undefined : Number(n) * (unit === "s" ? 1000 : 1);
};

/** `--bk-loading-delay` and `--bk-loading-min` of an element, in milliseconds (200 and 400 when the tokens are missing). */
export function readLoadingTimes(el: HTMLElement): Times {
  if (!el.isConnected) return { delay: 200, min: 400 };
  const style = getComputedStyle(el);
  const ms = (name: string, fallback: number) => {
    const text = style.getPropertyValue(name);
    return text.trim() ? plainTime(text) ?? probeTime(el, name, fallback) : fallback;
  };
  return { delay: ms("--bk-loading-delay", 200), min: ms("--bk-loading-min", 400) };
}

/** A hidden probe resolves an expression: a custom property stays a text until a real property takes it. */
function probeTime(el: HTMLElement, name: string, fallback: number) {
  const probe = document.createElement("span");
  probe.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; transition-duration: var(${name}, ${fallback}ms)`;
  (el.shadowRoot ?? el).appendChild(probe);
  const raw = getComputedStyle(probe).transitionDuration.split(",")[0].trim(), n = parseFloat(raw);
  probe.remove();
  return Number.isFinite(n) ? (raw.endsWith("ms") ? n : n * 1000) : fallback;
}
