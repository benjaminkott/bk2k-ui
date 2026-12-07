import { css, html, nothing } from "lit";
import { announce } from "./announcer.js";
import { LoadingController } from "./loading.js";
import "../components/bk-spinner.js";
import "#bk/i18n/parts/en/internal/busy.js";
import "#bk/i18n/parts/de/internal/busy.js";
import "#bk/i18n/parts/load/internal/busy.js";
class BusyController {
  host;
  i18n;
  internals;
  loader;
  wasVisible = false;
  ownTabindex = false;
  constructor(host, i18n, internals) {
    this.host = host;
    this.i18n = i18n;
    this.internals = internals;
    this.loader = new LoadingController(host);
    host.addController(this);
  }
  /** The content is inert (and the veil shows). */
  get inert() {
    return this.loader.visible;
  }
  hostUpdate() {
    const { host } = this;
    this.loader.set(host.busy);
    this.internals.ariaBusy = host.busy ? "true" : null;
    const visible = this.loader.visible;
    if (visible && !this.wasVisible) {
      if (host.matches(":focus-within")) {
        if (!host.hasAttribute("tabindex")) {
          host.setAttribute("tabindex", "-1");
          this.ownTabindex = true;
          host.addEventListener("blur", this.release, { once: true });
        }
        host.focus({ preventScroll: true });
      }
      announce(host.busyLabel || this.i18n.t("loading"));
    }
    this.wasVisible = visible;
  }
  hostDisconnected() {
    this.release();
  }
  release = () => {
    if (!this.ownTabindex)
      return;
    this.ownTabindex = false;
    this.host.removeAttribute("tabindex");
  };
  /** The veil with the spinner; render it as the last child of the positioned box. */
  veil() {
    return this.loader.visible ? html`<div class="busy" part="busy" aria-hidden="true"><bk-spinner size="lg"></bk-spinner></div>` : nothing;
  }
}
const busyStyles = css`
  .busy {
    position: absolute; inset: 0; z-index: 3; display: grid; place-items: center; border-radius: inherit;
    background: var(--bk-busy-bg, color-mix(in oklab, var(--bk-layer-base-bg) 60%, transparent)); color: var(--bk-busy-fg, var(--bk-text-muted));
    --bk-spinner-color: var(--bk-busy-fg, var(--bk-text-muted));
    cursor: progress; animation: bk-busy-in var(--bk-duration) var(--bk-ease);
  }
  @keyframes bk-busy-in { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .busy { animation: none; } }
  @media (forced-colors: active) { .busy { background: Canvas; color: CanvasText; --bk-spinner-color: CanvasText; opacity: 0.8; } }
  :host([aria-busy="true"]:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
`;
export {
  BusyController,
  busyStyles
};
//# sourceMappingURL=busy.js.map
