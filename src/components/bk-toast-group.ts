import { LitElement, css, html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { topModal } from "../internal/announcer.js";
import { base, srOnly } from "../internal/styles.js";
import type { ToastTone } from "./bk-toast.js";
import "./bk-button.js";
import "./bk-spinner.js";
import "./bk-toast.js";

export type { ToastTone } from "./bk-toast.js";

export interface ToastOptions {
  /** Colour and icon; default `neutral`. */
  tone?: ToastTone;
  /** Optional bold first line. */
  heading?: string;
  /** Milliseconds until it hides; 0 keeps it until dismissed. Default 5000 (8000 for danger); 0 for a toast with an action or `loading`, so keyboard users have time to reach it (WCAG 2.2.1). */
  duration?: number;
  /** One action button, e.g. Undo. Clicking it runs `onClick` and hides the toast. */
  action?: { label: string; onClick: () => void };
  /** Custom icon name; `false` for none. */
  icon?: string | false;
  /** Shows a spinner in place of the icon and keeps the toast until it is updated or closed (`duration` defaults to 0). */
  loading?: boolean;
}

/**
 * What `toast()` returns. Call it to hide the toast (as before); `update()` changes it in place;
 * `close()` hides it like the call. `id` is the number for `toaster.hide(id)`.
 */
export interface ToastHandle {
  (): void;
  readonly id: number;
  /** Changes the message and merges `options` into the toast. The new text is announced once. Omitted `duration` restarts the default for the new tone. */
  update(message: string, options?: ToastOptions): void;
  /** Hides the toast. */
  close(): void;
}

export interface ToastPromiseMessages<T> {
  /** Shown while the promise is pending (with a spinner). */
  loading: string;
  /** Shown when it resolves. A function gets the result. */
  success: string | ((result: T) => string);
  /** Shown when it rejects. A function gets the error. */
  error: string | ((error: unknown) => string);
}

interface ToastItem extends ToastOptions {
  id: number;
  message: string;
  leaving?: boolean;
}

let nextId = 1;

/**
 * Shows toasts. Usually you never write this element: `toast()` creates one on first use.
 * Place your own `<bk-toast-group>` to pick the position; `toast()` then uses it.
 *
 * The toaster is the behaviour: a live region in the top layer (popover, so toasts stay visible
 * above open dialogs), timers that pause while the pointer or focus is on the toasts, and one
 * overlay surface per toast. While a modal dialog is open, everything outside it is inert. Then the
 * toaster moves into the dialog and returns to its place when the dialog closes, so toasts stay
 * operable and announced. The content of each is a `<bk-toast>`, which can also be used inline.
 *
 * A toast can change after it showed: `toast()` returns a handle whose `update()` swaps message, tone
 * and heading in place (a pending save turns into "Saved"). Each update is announced once, politely
 * (danger: assertively). `toast.promise()` does this for a promise.
 *
 * i18n keys: `notifications` (region name), plus `dismiss` of `<bk-toast>`.
 *
 * @csspart toast - Each toast's surface (around its `<bk-toast>`).
 * @cssprop --bk-toast-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-toast-fg - Text colour (default --bk-text).
 * @cssprop --bk-toast-border - Border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-toast-radius - Corner radius (default --bk-radius-lg).
 * @cssprop --bk-toast-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-toast-padding - Padding of a toast's surface (default --bk-space-3, --bk-space-4 at the start).
 * @cssprop --bk-toast-group-gap - Space between toasts (default --bk-space-2).
 * @cssprop --bk-toast-width - Width (default --bk-popup-width-lg).
 * @cssprop --bk-toast-group-offset - Distance from the viewport edge (default --bk-space-4).
 * @cssprop --bk-toast-* - Content tokens of each `<bk-toast>` (fg, icon colour, inner gap).
 *
 * @tag bk-toast-group
 */
export class BkToastGroup extends LitElement {
  static properties = { position: { reflect: true }, items: { state: true } };

  /** `bottom-end` (default), `bottom-start`, `bottom-center`, `top-end`, `top-start`, `top-center`. */
  declare position: string;
  /** The toasts that show now. Internal state: use `toast()` to add one. */
  declare items: ToastItem[];
  /** Remaining time per toast; timers pause while the pointer or focus is on the toasts (WCAG 2.2.1). */
  private timers = new Map<number, { handle?: ReturnType<typeof setTimeout>; remaining: number; started: number }>();
  private paused = false;
  /** Where the toaster sits while it is in a modal dialog: the way back. */
  private home?: { parent: Node; next: Node | null };
  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.position = "bottom-end";
    this.items = [];
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute("popover", "manual");
    this.setAttribute("role", "region");
    if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.i18n.t("notifications"));
    this.addEventListener("pointerenter", this.pause);
    this.addEventListener("pointerleave", this.resume);
    this.addEventListener("focusin", this.pause);
    this.addEventListener("focusout", this.resume);
  }

  /** Moves the toaster into the open modal dialog (inert outside it); moves it back when none is open. */
  private relocate() {
    const dialog = topModal();
    const host = dialog ? ((dialog.getRootNode() as ShadowRoot).host ?? dialog) : undefined;
    // Into the light DOM of a `bk-dialog` (it is slotted into the native dialog), else into the dialog.
    const target = dialog && host !== dialog ? host : dialog;
    if (target && target !== this.parentNode) {
      if (!this.home) this.home = { parent: this.parentNode!, next: this.nextSibling };
      dialog!.addEventListener("close", () => this.restore(), { once: true });
      host?.addEventListener("close", () => this.restore(), { once: true });
      target.append(this);
    } else if (!target && this.home) this.restore();
  }

  private restore() {
    const h = this.home;
    if (!h || !this.isConnected) return;
    this.home = undefined;
    (h.parent.isConnected ? h.parent : document.body).insertBefore(this, h.next?.parentNode === h.parent ? h.next : null);
    if (this.items.length) this.showPopover();
  }

  private pause = () => {
    if (this.paused) return;
    this.paused = true;
    for (const t of this.timers.values()) {
      clearTimeout(t.handle);
      t.remaining -= Date.now() - t.started;
    }
  };

  private resume = (e?: Event) => {
    // Focus moving between toasts (light DOM or the toaster's shadow root) keeps them paused.
    const to = (e as FocusEvent | undefined)?.relatedTarget as Node | null | undefined;
    if (e?.type === "focusout" && to && (this.contains(to) || this.shadowRoot!.contains(to))) return;
    if (!this.paused) return;
    this.paused = false;
    for (const [id, t] of this.timers) this.arm(id, t.remaining);
  };

  private arm(id: number, ms: number) {
    const t = { remaining: ms, started: Date.now(), handle: undefined as ReturnType<typeof setTimeout> | undefined };
    if (!this.paused) t.handle = setTimeout(() => this.hide(id), ms);
    this.timers.set(id, t);
  }

  static styles = [base, srOnly, css`
    :host {
      position: fixed; inset: auto; margin: 0; padding: 0; border: 0; background: none; overflow: visible;
      display: flex; flex-direction: column; gap: var(--bk-toast-group-gap, var(--bk-space-2)); pointer-events: none;
      --_o: var(--bk-toast-group-offset, var(--bk-space-4));
      bottom: var(--_o); right: var(--_o); width: min(var(--bk-toast-width, var(--bk-popup-width-lg)), calc(100vw - 2 * var(--_o)));
    }
    :host(:not(:popover-open)) { display: none; }
    :host([position^="top"]) { bottom: auto; top: var(--_o); flex-direction: column-reverse; }
    :host([position$="start"]) { right: auto; left: var(--_o); }
    :host([position$="center"]) { right: auto; left: 50%; translate: -50% 0; }

    /* The overlay surface of one toast; the content is a <bk-toast>. */
    .toast {
      pointer-events: auto;
      padding: var(--bk-toast-padding, var(--bk-space-3) var(--bk-space-3) var(--bk-space-3) var(--bk-space-4));
      background: var(--bk-toast-bg, var(--bk-layer-overlay-bg)); color: var(--bk-toast-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-toast-border, var(--bk-layer-overlay-border)); border-radius: var(--bk-toast-radius, var(--bk-radius-lg));
      box-shadow: var(--bk-toast-shadow, var(--bk-layer-overlay-shadow));
      transition: opacity var(--bk-duration) var(--bk-ease), translate var(--bk-duration) var(--bk-ease);
      @starting-style { opacity: 0; translate: 0 var(--bk-space-2); }
    }
    .toast.leaving { opacity: 0; translate: 0 var(--bk-space-2); }
    @media (prefers-reduced-motion: reduce) { .toast, .toast.leaving { translate: none; } }
    @media (forced-colors: active) { .toast { border-color: CanvasText; } }
  `];

  private defaultDuration(o: ToastOptions) {
    return o.duration ?? (o.loading || o.action ? 0 : o.tone === "danger" ? 8000 : 5000);
  }

  /** Shows a toast and returns its handle: call it to hide the toast, or use `update()` and `close()`. */
  show(message: string, options: ToastOptions = {}): ToastHandle {
    const item: ToastItem = { id: nextId++, message, ...options };
    this.items = [...this.items, item];
    this.relocate();
    if (!this.matches(":popover-open")) this.showPopover();
    const duration = this.defaultDuration(options);
    if (duration > 0) this.arm(item.id, duration);
    this.announce(item);
    const id = item.id;
    const handle = (() => this.hide(id)) as unknown as { -readonly [K in keyof ToastHandle]: ToastHandle[K] };
    handle.id = id;
    handle.close = () => this.hide(id);
    handle.update = (m, o) => this.updateToast(id, m, o);
    return handle as ToastHandle;
  }

  /** Changes a toast that shows: new message, merged options. Does nothing once it is hiding. */
  updateToast(id: number, message: string, options: ToastOptions = {}) {
    const old = this.items.find((t) => t.id === id);
    if (!old || old.leaving) return;
    // `loading` ends with an update unless it is set again.
    const next: ToastItem = { ...old, loading: false, action: undefined, ...options, id, message };
    this.items = this.items.map((t) => (t.id === id ? next : t));
    clearTimeout(this.timers.get(id)?.handle);
    this.timers.delete(id);
    const duration = this.defaultDuration({ ...options, tone: next.tone, loading: next.loading });
    if (duration > 0) this.arm(id, duration);
    this.announce(next);
  }

  /**
   * Screen readers only announce changes inside live regions that already exist, so the two
   * regions are rendered permanently and receive the text; the visible toasts are not live.
   */
  private async announce(item: ToastItem) {
    await this.updateComplete; // the regions don't exist before the first render
    const region = this.renderRoot.querySelector<HTMLElement>(item.tone === "danger" ? "#assertive" : "#polite");
    if (!region) return;
    region.textContent = "";
    requestAnimationFrame(() => (region.textContent = [item.heading, item.message].filter(Boolean).join(": ")));
  }

  /** Hides one toast. */
  hide(id: number) {
    clearTimeout(this.timers.get(id)?.handle);
    this.timers.delete(id);
    this.items = this.items.map((t) => (t.id === id ? { ...t, leaving: true } : t));
    setTimeout(() => {
      this.items = this.items.filter((t) => t.id !== id);
      if (!this.items.length && this.matches(":popover-open")) this.hidePopover();
    }, 200);
  }

  render() {
    return html`<div class="sr-only" id="polite" role="status" aria-live="polite"></div>
      <div class="sr-only" id="assertive" role="alert" aria-live="assertive"></div>
      ${this.renderToasts()}`;
  }

  private renderToasts() {
    return repeat(this.items, (t) => t.id, (t) => html`<div class="toast ${t.leaving ? "leaving" : ""}" part="toast">
      <bk-toast tone=${t.tone ?? "neutral"} heading=${t.heading ?? ""} icon=${t.icon === false || t.loading ? "none" : (t.icon || nothing)} dismissible
          @cancel=${(e: Event) => {
            // The toaster animates the toast out and removes it instead of the toast hiding itself.
            e.preventDefault();
            this.hide(t.id);
          }}>
        ${t.loading ? html`<bk-spinner slot="icon" aria-hidden="true"></bk-spinner>` : nothing}${t.message}
        ${t.action ? html`<bk-button slot="actions" size="sm" variant="ghost" @click=${() => { t.action!.onClick(); this.hide(t.id); }}>${t.action.label}</bk-button>` : nothing}
      </bk-toast>
    </div>`);
  }
}

define("bk-toast-group", BkToastGroup);

/**
 * Shows a toast. Creates a `<bk-toast-group>` on first use unless the page has one.
 * Returns a handle: call it (or `close()`) to hide the toast early, `update()` to change it.
 *
 *   toast("Saved");
 *   toast("Could not save", { tone: "danger", action: { label: "Retry", onClick: save } });
 *   const t = toast("Uploading", { loading: true });
 *   t.update("Uploaded", { tone: "success" });
 */
export function toast(message: string, options?: ToastOptions): ToastHandle {
  let toaster = document.querySelector("bk-toast-group");
  if (!toaster) {
    toaster = document.createElement("bk-toast-group");
    document.body.append(toaster);
  }
  return toaster.show(message, options);
}

/**
 * Shows a loading toast (spinner) for a promise, then turns it into a success or danger toast.
 * Returns the promise, so `await toast.promise(save(), {...})` works and a rejection still rejects.
 *
 *   toast.promise(save(), { loading: "Saving", success: "Saved", error: (e) => `Failed: ${e}` });
 */
toast.promise = <T>(promise: Promise<T>, messages: ToastPromiseMessages<T>, options?: ToastOptions): Promise<T> => {
  const handle = toast(messages.loading, { ...options, loading: true });
  promise.then(
    (result) => handle.update(typeof messages.success === "function" ? messages.success(result) : messages.success, { tone: "success", loading: false }),
    (error) => handle.update(typeof messages.error === "function" ? messages.error(error) : messages.error, { tone: "danger", loading: false }),
  );
  return promise;
};

declare global {
  interface HTMLElementTagNameMap { "bk-toast-group": BkToastGroup; }
}
