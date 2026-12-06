import { css, html, nothing, type ReactiveController, type ReactiveControllerHost } from "lit";
import { announce } from "./announcer.js";
import { LoadingController } from "./loading.js";
import type { LocalizeController } from "../i18n.js";
import "../components/bk-spinner.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/internal/busy.js";
import "#bk/i18n/parts/de/internal/busy.js";
import "#bk/i18n/parts/load/internal/busy.js";
// end of texts

/** What a component needs for `busy`: the two properties and the host of the controller. */
export type BusyHost = ReactiveControllerHost & HTMLElement & { busy: boolean; busyLabel: string | undefined };

/**
 * `busy` on a region (card, panel, pane): the content stays, but a veil and a spinner cover it and the user cannot use it
 * while it reloads. Shared by `bk-card`, `bk-panel` and `bk-pane`.
 *
 * - `aria-busy` (through the ElementInternals of the host) follows `busy` at once. The host gets no attribute.
 * - The veil, the inert content and the announcement follow after `--bk-loading-delay` and stay
 *   `--bk-loading-min` (see `LoadingController`), so a fast reload does not flash.
 * - Focus inside the region moves to the region itself when the content turns inert.
 * - The component announces the text once, politely, through the shared live region (the content is inert and hidden from assistive technology).
 *
 * The component binds `?inert=${busy.inert}` to each content element and renders `busy.veil()` last.
 */
export class BusyController implements ReactiveController {
  private loader: LoadingController;
  private wasVisible = false;
  private ownTabindex = false;

  constructor(private host: BusyHost, private i18n: LocalizeController, private internals: ElementInternals) {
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
      // Before the content turns inert: focus inside would be lost.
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

  private release = () => {
    if (!this.ownTabindex) return;
    this.ownTabindex = false;
    this.host.removeAttribute("tabindex");
  };

  /** The veil with the spinner; render it as the last child of the positioned box. */
  veil() {
    return this.loader.visible ? html`<div class="busy" part="busy" aria-hidden="true"><bk-spinner size="lg"></bk-spinner></div>` : nothing;
  }
}

/** Styles of the veil. The box that renders it is `position: relative`. */
export const busyStyles = css`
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
