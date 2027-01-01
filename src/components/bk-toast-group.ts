import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { repeat } from "lit/directives/repeat.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { topModal, watchModals } from "../internal/announcer.js";
import { emitLifecycle } from "../internal/events.js";
import { trackKeyboardInset } from "../internal/viewport.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-toast-group.js";
import { base, srOnly } from "../internal/styles.js";
import type { ButtonVariant } from "./bk-button.js";
import type { ToastTone } from "./bk-toast.js";
import "./bk-button.js";
import "./bk-spinner.js";
import "./bk-toast.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/notifications.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-toast-group.js";
import "#bk/i18n/parts/de/components/bk-toast-group.js";
// end of texts

export type { ToastTone } from "./bk-toast.js";

export interface ToastAction {
  /** Text of the button. */
  label: string;
  /** Runs on click; the toast then hides. */
  onClick: () => void;
  /** Visual weight of the button, as `variant` of `<bk-button>`; default `ghost`. */
  variant?: ButtonVariant;
}

export interface ToastOptions {
  /** Colour and icon; default `neutral`. */
  tone?: ToastTone;
  /** Optional bold first line. */
  heading?: string;
  /** Milliseconds until it hides; 0 keeps it until dismissed. Default 5000 (8000 for danger); 0 for a toast with actions or `loading`, so keyboard users have time to reach it (WCAG 2.2.1). */
  duration?: number;
  /** One action button, for example Undo. Clicking it runs `onClick` and hides the toast. */
  action?: ToastAction;
  /**
   * Several action buttons, for example "Restart now" and "Do not restart". Each runs its `onClick` and hides the toast.
   * With `action`, the button of `action` is first.
   */
  actions?: ToastAction[];
  /**
   * `false`: no close button, and a swipe does not dismiss the toast. Use it only for a toast with actions, or for one
   * that the app closes itself: the user has no other way to hide it. Default true.
   */
  dismissible?: boolean;
  /** Custom icon name; `false` for none. */
  icon?: string | false;
  /** Shows a spinner in place of the icon and keeps the toast until the app updates or closes it (`duration` defaults to 0). */
  loading?: boolean;
  /**
   * The progress of a task, 0 to 1, as a bar along the bottom edge, with a spinner as the icon. `null` shows a bar whose length is not known yet. The toast stays
   * until the app updates or closes it, as with `loading`. Move the bar with `progress()` of the handle.
   */
  progress?: number | null;
  /**
   * Shows a new toast also when an equal toast shows. By default (false), a toast with the message, the tone, the
   * heading and the action labels of a toast that shows replaces that toast: its timer starts again, and the group
   * announces it again. A toast with `loading` or `progress` is never equal to another toast.
   */
  duplicate?: boolean;
}

/** The options of `update()`. */
export interface ToastUpdateOptions extends ToastOptions {
  /**
   * Changes the toast without an announcement, for example a countdown in the text. The timer of the toast does not
   * start again; only `duration` sets a new one. The focus and the buttons stay.
   */
  silent?: boolean;
}

/**
 * What `toast()` returns. Call it to hide the toast (as before); `update()` changes it in place;
 * `close()` hides it like the call. `id` is the number for `toaster.hide(id)`.
 */
export interface ToastHandle {
  (): void;
  readonly id: number;
  /**
   * Changes the message and merges `options` into the toast. The component announces the new text once, unless
   * `silent` is set. An omitted `duration` restarts the default for the new tone (not with `silent`). `action`, `actions`,
   * `loading` and `progress` end with an update that does not set them again.
   */
  update(message: string, options?: ToastUpdateOptions): void;
  /**
   * Moves the bar of the toast (0 to 1, `null`: not known) and, with `message`, changes its text. Everything else stays: the buttons,
   * the focus, the timer. The group does not announce it. Do nothing else for each report of a server.
   */
  progress(value: number | null, message?: string): void;
  /** Hides the toast. */
  close(): void;
}

export interface ToastPromiseMessages<T> {
  /** Shown while the promise is pending (with a spinner). */
  loading: string;
  /** Shown when it resolves. A function receives the result. */
  success: string | ((result: T) => string);
  /** Shown when it rejects. A function receives the error. */
  error: string | ((error: unknown) => string);
}

interface ToastItem extends ToastOptions {
  id: number;
  message: string;
  /** The task ended well: its full bar shows for a moment. */
  ended?: boolean;
  leaving?: boolean;
}

let nextId = 1;

/** The bar, in use with `progress`. */
const progressParts = new LateLoad(lateParts, "bk-progress");
/** A toast that stays while a task runs. */
const runs = (o: ToastOptions) => !!o.loading || o.progress !== undefined;

/** The time in ms in which the group announces a repeated toast only once more (see `duplicate`). */
const REPEAT_GAP = 1000;

/**
 * Shows toasts. Usually you do not write this element: `toast()` creates one on first use.
 * Add your own `<bk-toast-group>` to choose the position. `toast()` then uses it.
 *
 * The toaster is the behaviour: a live region in the top layer (popover, so toasts stay visible
 * above open dialogs), timers that pause while the pointer or the focus is on the toasts, and one
 * overlay surface per toast. While a modal dialog is open, everything outside it is inert. The
 * toaster then moves into the dialog and returns to its place when the dialog closes, so toasts stay
 * operable and announced. This also applies to a `<bk-dialog>` or `<bk-drawer>` in a shadow root (the navigation
 * drawer of `<bk-shell-app>`), and to toasts that show already when the dialog opens. The content of each toast is a `<bk-toast>`, which you can also use inline.
 *
 * A toast can change after it shows: `toast()` returns a handle whose `update()` replaces the message, the tone
 * and the heading in place (a pending save turns into "Saved"). The toaster announces each update once, politely
 * (danger: assertively). `toast.promise()` handles a promise in this way.
 *
 * A task that takes long shows its progress: `toast("Exporting", { progress: 0 })`, then `handle.progress(0.4)` for each report. The bar
 * moves evenly between the reports. End it with `update()`: "Exported", with the tone `success`. For several tasks at once, show
 * one toast for the whole or a `<bk-tasks-tray>`, not one toast for each task.
 *
 * `stacked` folds several toasts into a deck: the newest is in front, and older toasts show a little behind it. The deck opens
 * while the pointer or the focus is on it (so each toast is reachable and the timers wait). On a touch screen a swipe
 * toward the edge dismisses a toast; the close button stays as the alternative. Timers also wait while the tab is hidden.
 * Each toast that closes fires `close` on its `<bk-toast>` (does not bubble).
 *
 * The group avoids the screen edge, the notch and the on-screen keyboard (`--bk-safe-*`, `--bk-keyboard-inset`).
 *
 * A toast can have several actions (`actions`), for example an announcement with "Restart now" and "Do not restart".
 * It stays until the user decides. For a countdown in the text, call `update()` with `silent: true` and the same
 * `actions`: the group does not announce each second, and the buttons stay. Announce an important step with an update
 * without `silent`.
 *
 * An announcement that the user must answer has no close button with `dismissible: false`. A press on a button of a
 * toast does not take the focus from the field where the user types.
 *
 * When a toast hides or loses its buttons while one of them has the focus, the group gives the focus back to the element
 * that had it before the toasts.
 *
 * A toast that is equal to a toast that shows (the same message, tone, heading and action labels) does not show a second
 * time. It replaces the toast that shows, whose timer starts again. So a repeated "Saved" or a repeated error stays
 * longer instead of a stack of copies. `toast()` returns the handle of that toast. The group announces the repeat
 * again, at most once in each second: a quick series of the same toast makes one more announcement, not one
 * for each toast. Set `duplicate: true` to show a toast as a new toast in all cases. A `loading` toast is never equal
 * to another toast.
 *
 * `max` (default 5) limits the toasts that show at the same time. When a new toast exceeds the limit, the group
 * dismisses the oldest toasts that hide on a timer. A toast that waits for the user (actions, `loading`,
 * `duration` 0) is not dismissed: the oldest of them wait behind a line "N more notifications", and each appears
 * when a toast before it closes.
 *
 * i18n keys: `notifications` (region name), `toastsMore` (the line of the toasts that wait), plus `dismiss` of `<bk-toast>`.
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
 * @cssprop --bk-toast-group-bottom - Height at the bottom edge that a fixed control of the app uses, for example a shutter button on a phone (default 0px). Toasts at the bottom stand above it. Set it on `:root`: the group of `toast()` is in the body.
 * @cssprop --bk-toast-stack-offset - With `stacked`: how far each older toast peeks out behind the one in front (default --bk-space-2).
 * @cssprop --bk-toast-stack-scale - With `stacked`: how much smaller each older toast is than the one in front (a number, default 0.05).
 * @cssprop --bk-toast-swipe-distance - Distance of a swipe that dismisses a toast (default --bk-space-16).
 * @cssprop --bk-toast-more-fg - Text colour of the line of the toasts that wait over `max` (default --bk-text-muted).
 * @csspart progress - The bar of a toast with `progress`.
 * @csspart more - The line of the toasts that wait over `max`.
 * @cssprop --bk-toast-* - Content tokens of each `<bk-toast>` (fg, icon colour, inner gap).
 *
 * @tag bk-toast-group
 * @a11y A polite live region (`status`) and an assertive one (`alert`) announce each toast once; a danger toast is assertive. The timers wait while the pointer or the focus is on the toasts, so each toast is reachable by keyboard. When a toast hides or loses its buttons while one of them has the focus, the focus goes back to the element that had it before. A `silent` update is not announced.
 */
export class BkToastGroup extends BkElement {
  static properties = { position: { reflect: true, useDefault: true }, stacked: { type: Boolean, reflect: true }, max: { type: Number }, items: { state: true } };

  /** `bottom-end` (default), `bottom-start`, `bottom-center`, `top-end`, `top-start`, `top-center`. */
  declare position: string;
  /** Folds several toasts into a deck (newest in front); it opens on hover and focus. */
  declare stacked: boolean;
  /** The most toasts that show at the same time (default 5). A new toast over it dismisses the oldest toasts with a timer; toasts without a timer wait. */
  declare max: number;
  /** The toasts that show now (not public: use `toast()` or `show()` to add one). */
  private declare items: ToastItem[];
  /** Remaining time per toast; timers pause while the pointer or focus is on the toasts (WCAG 2.2.1). */
  private timers = new Map<number, { handle?: ReturnType<typeof setTimeout>; remaining: number; started: number }>();
  /** Why the timers wait: the `pointer` or the `focus` is on the toasts, the user drags a toast (`swipe`), the tab is `hidden` (WCAG 2.2.1). */
  private holds = new Set<"pointer" | "focus" | "swipe" | "hidden">();
  private stopKeyboard?: () => void;
  private stopModals?: () => void;
  /** Where the toaster sits while it is in a modal dialog: the way back. */
  private home?: { parent: Node; next: Node | null };
  private i18n = new LocalizeController(this);
  /** The last element outside the toasts that lost the focus. */
  private lastOutside?: HTMLElement;
  /** The element that had the focus before it came to the toasts. */
  private returnTo?: HTMLElement;
  /** The region name that the group set (not the app): it follows the language. */
  /** The role and the name of the region: an `aria-label` of the app has priority over it. */
  private internals = this.attachInternals();

  constructor() {
    super();
    this.internals.role = "region";
    this.position = "bottom-end";
    this.stacked = false;
    this.max = 5;
    this.items = [];
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // The name of the region follows the language. An `aria-label` of the app replaces it.
    this.internals.ariaLabel = this.i18n.t("notifications");
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute("popover", "manual");
    this.addEventListener("pointerenter", this.onPointerEnter);
    this.addEventListener("pointerleave", this.onPointerLeave);
    this.addEventListener("focusin", this.onFocusIn);
    this.addEventListener("focusout", this.onFocusOut);
    document.addEventListener("focusout", this.onDocumentFocusOut, true);
    document.addEventListener("visibilitychange", this.onVisibility);
    if (document.hidden) this.hold("hidden");
    this.stopKeyboard = trackKeyboardInset();
    // A modal that opens while toasts show: they move into it, else they would be inert.
    this.stopModals = watchModals(this.followModals);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this.onVisibility);
    document.removeEventListener("focusout", this.onDocumentFocusOut, true);
    this.stopKeyboard?.();
    this.stopKeyboard = undefined;
    this.stopModals?.();
    this.stopModals = undefined;
    this.holds.clear();
    // The app removed the dialog that contains the group: the group goes back, so its toasts and its position stay.
    if (this.home?.parent.isConnected && this.parentNode && !this.isConnected) this.restore();
  }

  /** A modal opened or closed: the toasts go to the modal that is on top now, else back. */
  private followModals = () => {
    if (!this.isConnected || !(this.items.length || this.home)) return;
    this.relocate();
    if (this.items.length && !this.matches(":popover-open")) this.showPopover();
  };

  /** Moves the toaster into the open modal dialog (inert outside it); moves it back when none is open. */
  private relocate() {
    const dialog = topModal();
    const host = dialog ? ((dialog.getRootNode() as ShadowRoot).host ?? dialog) : undefined;
    // Into the light DOM of a `bk-dialog` (the dialog slots it into the native dialog), else into the dialog.
    const target = dialog && host !== dialog ? host : dialog;
    if (target && target !== this.parentNode) {
      if (!this.home) this.home = { parent: this.parentNode!, next: this.nextSibling };
      dialog!.addEventListener("close", this.followModals, { once: true });
      host?.addEventListener("close", this.followModals, { once: true });
      target.append(this);
    } else if (!target && this.home) this.restore();
  }

  private restore() {
    const h = this.home;
    if (!h || !this.parentNode) return;
    this.home = undefined;
    (h.parent.isConnected ? h.parent : document.body).insertBefore(this, h.next?.parentNode === h.parent ? h.next : null);
    if (this.items.length) this.showPopover();
  }

  private hold(reason: "pointer" | "focus" | "swipe" | "hidden") {
    const waiting = this.holds.size > 0;
    this.holds.add(reason);
    if (reason === "pointer" || reason === "focus") this.toggleAttribute("data-expanded", true);
    if (waiting) return;
    for (const t of this.timers.values()) {
      clearTimeout(t.handle);
      t.remaining -= Date.now() - t.started;
    }
  }

  private release(reason: "pointer" | "focus" | "swipe" | "hidden") {
    this.holds.delete(reason);
    this.toggleAttribute("data-expanded", this.holds.has("pointer") || this.holds.has("focus"));
    if (this.holds.size) return;
    for (const [id, t] of this.timers) this.arm(id, t.remaining);
  }

  private onPointerEnter = () => this.hold("pointer");
  private onPointerLeave = () => this.release("pointer");
  private onFocusIn = (e: FocusEvent) => {
    const from = e.relatedTarget as Node | null;
    // The focus comes from outside the toasts (from nowhere: there is nothing to give back).
    if (!from || !(this.contains(from) || this.shadowRoot!.contains(from))) this.returnTo = from ? this.lastOutside : undefined;
    this.hold("focus");
  };
  /** The path has the element in a shadow root, which `relatedTarget` does not show. */
  private onDocumentFocusOut = (e: FocusEvent) => {
    const path = e.composedPath();
    if (!path.includes(this)) this.lastOutside = path[0] as HTMLElement;
  };
  private onFocusOut = (e: FocusEvent) => {
    // Focus moving between toasts (light DOM or the toaster's shadow root) keeps them paused.
    const to = e.relatedTarget as Node | null;
    if (to && (this.contains(to) || this.shadowRoot!.contains(to))) return;
    this.release("focus");
  };
  private onVisibility = () => (document.hidden ? this.hold("hidden") : this.release("hidden"));

  private arm(id: number, ms: number) {
    const t = { remaining: ms, started: Date.now(), handle: undefined as ReturnType<typeof setTimeout> | undefined };
    if (!this.holds.size) t.handle = setTimeout(() => this.hide(id), ms);
    this.timers.set(id, t);
  }

  static styles = [base, srOnly, css`
    :host {
      position: fixed; inset: auto; margin: 0; padding: 0; border: 0; background: none; overflow: visible;
      display: flex; flex-direction: column; gap: var(--bk-toast-group-gap, var(--bk-space-2)); pointer-events: none;
      /* Only the toasts take the pointer: between them, the title bar of an app window still drags the window. */
      -webkit-app-region: initial; app-region: initial;
      --_bk-toast-group-o: var(--bk-toast-group-offset, var(--bk-space-4)); --_bk-toast-group-dir: -1;
      /* Off the edge, a fixed control of the app, the notch and the keyboard. */
      inset-block-end: calc(var(--_bk-toast-group-o) + var(--bk-toast-group-bottom, 0px) + var(--bk-safe-bottom) + var(--bk-keyboard-inset)); inset-inline-end: calc(var(--_bk-toast-group-o) + var(--bk-safe-end));
      width: min(var(--bk-toast-width, var(--bk-popup-width-lg)), calc(100vw - 2 * var(--_bk-toast-group-o) - var(--bk-safe-start) - var(--bk-safe-end)));
    }
    :host(:not(:popover-open)) { display: none; }
    :host([position^="top"]) { inset-block-end: auto; inset-block-start: calc(var(--_bk-toast-group-o) + var(--bk-safe-top)); flex-direction: column-reverse; --_bk-toast-group-dir: 1; }
    :host([position$="start"]) { inset-inline-end: auto; inset-inline-start: calc(var(--_bk-toast-group-o) + var(--bk-safe-start)); }
    /* In a corner: below the window controls of an app window. */
    :host(:is([position="top-start"], [position="top-end"])) { inset-block-start: calc(var(--_bk-toast-group-o) + max(var(--bk-safe-top), var(--bk-window-controls-start), var(--bk-window-controls-end))); }
    :host([position$="center"]) { inset-inline: 0; margin-inline: auto; }
    /* A deck: all toasts share one cell, the older ones are smaller and peek out behind the newest. It opens (the normal
       column) while the pointer or the focus is on it. */
    :host([stacked]:not([data-expanded])) { display: grid; }
    :host([stacked]:not([data-expanded])) .toast {
      grid-area: 1 / 1; align-self: end; z-index: calc(10 - var(--_bk-toast-group-depth, 0)); transform-origin: bottom center;
      transform: translateY(calc(var(--_bk-toast-group-dir) * var(--_bk-toast-group-depth, 0) * var(--bk-toast-stack-offset, var(--bk-space-2)))) scale(calc(1 - var(--_bk-toast-group-depth, 0) * var(--bk-toast-stack-scale, 0.05)));
    }
    :host([stacked][position^="top"]:not([data-expanded])) .toast { align-self: start; transform-origin: top center; }
    :host([stacked]:not([data-expanded])) .toast[data-deep] { opacity: 0; pointer-events: none; }
    /* The line of the toasts that wait over max, at the end of the oldest toasts. A closed deck hides it. */
    .more {
      pointer-events: auto; align-self: center; padding: var(--bk-space-1-5) var(--bk-space-3);
      background: var(--bk-toast-bg, var(--bk-layer-overlay-bg)); color: var(--bk-toast-more-fg, var(--bk-text-muted));
      border: var(--bk-border-width) solid var(--bk-toast-border, var(--bk-layer-overlay-border)); border-radius: var(--bk-radius-full);
      box-shadow: var(--bk-toast-shadow, var(--bk-layer-overlay-shadow));
      font-size: var(--bk-text-sm); line-height: var(--bk-line-height-body);
    }
    .toast, .more { -webkit-app-region: no-drag; app-region: no-drag; }
    @media (forced-colors: active) { .more { border-color: CanvasText; } }
    :host([stacked]:not([data-expanded])) .more { display: none; }

    /* The overlay surface of one toast; the content is a <bk-toast>. */
    .toast {
      pointer-events: auto;
      padding: var(--bk-toast-padding, var(--bk-space-3) var(--bk-space-3) var(--bk-space-3) var(--bk-space-4));
      background: var(--bk-toast-bg, var(--bk-layer-overlay-bg)); color: var(--bk-toast-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-toast-border, var(--bk-layer-overlay-border)); border-radius: var(--bk-toast-radius, var(--bk-radius-lg));
      box-shadow: var(--bk-toast-shadow, var(--bk-layer-overlay-shadow));
      touch-action: pan-y;
      transition: opacity var(--bk-duration) var(--bk-ease), translate var(--bk-duration) var(--bk-ease), transform var(--bk-duration) var(--bk-ease);
      @starting-style { opacity: 0; translate: 0 var(--bk-space-2); }
    }
    .toast.leaving { opacity: 0; translate: 0 var(--bk-space-2); }
    .toast.dragging { transition: none; }
    /* The bar is the bottom edge of the toast. The spinner shows the work, so the bar needs no band. */
    bk-spinner { font-size: var(--bk-icon-md); }
    /* The task is done: the bar fills up in the colour of success and goes, and the check mark comes in. */
    .toast.ended .progress { animation: bar-end var(--bk-duration-slow) var(--bk-ease) var(--bk-duration-slow) forwards; }
    @keyframes bar-end { to { opacity: 0; } }
    .toast.ended bk-toast::part(icon) { animation: icon-in var(--bk-duration-slow) var(--bk-ease); }
    @keyframes icon-in { from { opacity: 0; scale: 0.4; } }
    @media (prefers-reduced-motion: reduce) { .toast.ended bk-toast::part(icon) { animation: none; } }
    .toast.bar { position: relative; overflow: clip; }
    .progress { position: absolute; inset-inline: 0; inset-block-end: 0; --bk-progress-radius: 0px; --bk-progress-height: var(--bk-space-1); --bk-progress-band: transparent; }
    @media (prefers-reduced-motion: reduce) { .toast, .toast.leaving { translate: none; transition: none; } }
    @media (forced-colors: active) { .toast { border-color: CanvasText; } }
  `];

  private defaultDuration(o: ToastOptions) {
    return o.duration ?? (runs(o) || o.action || o.actions?.length ? 0 : o.tone === "danger" ? 8000 : 5000);
  }

  /**
   * Shows a toast and returns its handle: call it to hide the toast, or use `update()` and `close()`. A toast that is
   * equal to a toast that shows replaces it and returns its handle (see `duplicate`).
   */
  show(message: string, options: ToastOptions = {}): ToastHandle {
    const same = options.duplicate || runs(options) ? undefined : this.items.find((t) => this.equal(t, message, options));
    if (same) return this.repeatToast(same, message, options);
    const item: ToastItem = { id: nextId++, message, ...options };
    this.items = [...this.items, item];
    this.limit(item.id);
    this.relocate();
    if (!this.matches(":popover-open")) this.showPopover();
    const duration = this.defaultDuration(options);
    if (duration > 0) this.arm(item.id, duration);
    this.announce(item);
    return this.handle(item.id);
  }

  /** Whether a toast that shows has the message, the tone, the heading and the action labels of a new toast. */
  private equal(t: ToastItem, message: string, o: ToastOptions) {
    return !t.leaving && !runs(t) && t.message === message && (t.tone ?? "neutral") === (o.tone ?? "neutral")
      && (t.heading ?? "") === (o.heading ?? "")
      && JSON.stringify(this.actionsOf(t).map((a) => a.label)) === JSON.stringify(this.actionsOf(o).map((a) => a.label));
  }

  /** All buttons of a toast: `action`, then `actions`. */
  private actionsOf(o: ToastOptions): ToastAction[] {
    return [...(o.action ? [o.action] : []), ...(o.actions ?? [])];
  }

  /** A repeat of a toast that shows: the new options, a new timer and one more announcement (see `duplicate`). */
  private repeatToast(old: ToastItem, message: string, options: ToastOptions) {
    const next: ToastItem = { ...old, action: undefined, actions: undefined, dismissible: undefined, ...options, id: old.id, message };
    this.items = this.items.map((t) => (t.id === old.id ? next : t));
    clearTimeout(this.timers.get(old.id)?.handle);
    this.timers.delete(old.id);
    const duration = this.defaultDuration(next);
    if (duration > 0) this.arm(old.id, duration);
    this.announceRepeat(next);
    return this.handle(old.id);
  }

  private handle(id: number): ToastHandle {
    const handle = (() => this.hide(id)) as unknown as { -readonly [K in keyof ToastHandle]: ToastHandle[K] };
    handle.id = id;
    handle.close = () => this.hide(id);
    handle.progress = (value, message) => {
      const t = this.items.find((i) => i.id === id);
      if (!t || t.leaving || (t.progress === value && (message ?? t.message) === t.message)) return;
      this.items = this.items.map((i) => (i.id === id ? { ...i, progress: value, message: message ?? i.message } : i));
    };
    handle.update = (m, o) => this.updateToast(id, m, o);
    return handle as ToastHandle;
  }

  private get cap() {
    return this.max >= 1 ? Math.floor(this.max) : Infinity;
  }

  /** Over `max`: dismisses the oldest toasts that hide on a timer (not the new one). Toasts without a timer wait. */
  private limit(newId: number) {
    const live = this.items.filter((t) => !t.leaving);
    let over = live.length - this.cap;
    for (const t of live) {
      if (over <= 0) break;
      if (t.id === newId || this.defaultDuration(t) === 0) continue;
      this.hide(t.id);
      over--;
    }
  }

  /** Changes a toast that shows: new message, merged options. Does nothing once it is hiding. */
  updateToast(id: number, message: string, options: ToastUpdateOptions = {}) {
    const old = this.items.find((t) => t.id === id);
    if (!old || old.leaving) return;
    const { silent, ...rest } = options;
    // `loading` and the actions end with an update unless it sets them again.
    const next: ToastItem = { ...old, loading: false, progress: undefined, action: undefined, actions: undefined, ...rest, id, message };
    // A task that ended well shows its full bar for a moment.
    next.ended = old.progress !== undefined && next.progress === undefined && next.tone === "success";
    const focused = this.hasFocus(id);
    this.items = this.items.map((t) => (t.id === id ? next : t));
    // A silent update leaves the timer as it is, unless it sets a duration.
    if (!silent || rest.duration !== undefined) {
      clearTimeout(this.timers.get(id)?.handle);
      this.timers.delete(id);
      const duration = this.defaultDuration({ ...rest, tone: next.tone, loading: next.loading, progress: next.progress });
      if (duration > 0) this.arm(id, duration);
    }
    if (!silent) void this.announce(next);
    // The update can remove the button that has the focus.
    if (focused) void this.updateComplete.then(() => { if (!this.hasFocus(id) && document.activeElement === document.body) this.giveBackFocus(); });
  }

  private barEnded(id: number) {
    this.items = this.items.map((t) => (t.id === id ? { ...t, ended: false } : t));
  }

  private hasFocus(id: number) {
    return !!this.renderRoot.querySelector(`.toast[data-id="${id}"]:focus-within`);
  }

  private giveBackFocus() {
    if (this.returnTo?.isConnected) this.returnTo.focus({ preventScroll: true });
  }

  /** A press on a button of a toast does not take the focus or the caret from the field where the user types. */
  private keepFocus = (e: MouseEvent) => {
    if (e.composedPath().some((n) => n instanceof Element && n.localName === "bk-button")) e.preventDefault();
  };

  /** A click on an action. A toast that is hiding does not run it a second time. */
  private act(id: number, action: ToastAction) {
    if (!this.items.some((t) => t.id === id && !t.leaving)) return;
    action.onClick();
    this.hide(id);
  }

  /**
   * Screen readers only announce changes inside live regions that already exist, so the two
   * regions always exist and receive the text; the visible toasts are not live.
   */
  private async announce(item: ToastItem) {
    const text = [item.heading, item.message].filter(Boolean).join(": ");
    this.lastAnnounced = { text, at: Date.now() };
    await this.updateComplete; // the regions don't exist before the first render
    const region = this.renderRoot.querySelector<HTMLElement>(item.tone === "danger" ? "#assertive" : "#polite");
    if (!region) return;
    region.textContent = "";
    requestAnimationFrame(() => (region.textContent = text));
  }

  /** The text of the last announcement and its time: a repeat of it waits for `REPEAT_GAP`. */
  private lastAnnounced = { text: "", at: 0 };
  /** The announcements of repeats that wait for the end of `REPEAT_GAP`, by text. */
  private repeatTimers = new Map<string, ReturnType<typeof setTimeout>>();

  /**
   * Announces a repeated toast again: a repeated error is news. A repeat in `REPEAT_GAP` after the same announcement
   * waits for the end of the gap, and all repeats in the gap make one announcement.
   */
  private announceRepeat(item: ToastItem) {
    const text = [item.heading, item.message].filter(Boolean).join(": ");
    const wait = this.lastAnnounced.text === text ? this.lastAnnounced.at + REPEAT_GAP - Date.now() : 0;
    if (wait <= 0) {
      void this.announce(item);
      return;
    }
    // One announcement waits already for the repeats of this text.
    if (this.repeatTimers.has(text)) return;
    this.repeatTimers.set(text, setTimeout(() => {
      this.repeatTimers.delete(text);
      const current = this.items.find((t) => t.id === item.id && !t.leaving);
      if (current) void this.announce(current);
    }, wait));
  }

  /** Hides one toast. */
  hide(id: number) {
    if (!this.items.some((t) => t.id === id && !t.leaving)) return;
    clearTimeout(this.timers.get(id)?.handle);
    this.timers.delete(id);
    if (this.hasFocus(id)) this.giveBackFocus();
    this.items = this.items.map((t) => (t.id === id ? { ...t, leaving: true } : t));
    // Each toast that closes says so on its own element (like the native dialog: no bubbling).
    const el = this.renderRoot.querySelector(`.toast[data-id="${id}"] bk-toast`);
    if (el) emitLifecycle(el as HTMLElement, "close");
    setTimeout(() => {
      this.items = this.items.filter((t) => t.id !== id);
      if (!this.items.length && this.matches(":popover-open")) this.hidePopover();
    }, 200);
  }

  protected override renderParts() {
    return this.items.some((t) => t.progress !== undefined) ? progressParts.start() : undefined;
  }

  render() {
    return html`<div class="sr-only" id="polite" role="status" aria-live="polite"></div>
      <div class="sr-only" id="assertive" role="alert" aria-live="assertive"></div>
      ${this.renderToasts()}`;
  }

  private renderToasts() {
    const all = this.items.filter((t) => !t.leaving);
    // Over `max` the oldest toasts wait (they have no timer); a line counts them.
    const waiting = Math.max(0, all.length - this.cap);
    const live = all.slice(waiting);
    const shown = this.items.filter((t) => t.leaving || live.includes(t));
    return html`${waiting ? html`<div class="more" part="more">${this.i18n.t("toastsMore", { count: waiting })}</div>` : nothing}
      ${repeat(shown, (t) => t.id, (t) => {
      // Depth in the deck: the newest toast is 0; the ones from the third on fade out.
      const depth = t.leaving ? 0 : live.length - 1 - live.indexOf(t);
      return html`<div class="toast ${t.leaving ? "leaving" : ""} ${t.progress === undefined && !t.ended ? "" : "bar"} ${t.ended ? "ended" : ""}" part="toast" data-id=${t.id} style=${styleMap({ "--_bk-toast-group-depth": String(depth) })} ?data-deep=${depth > 2}
        @mousedown=${this.keepFocus}
        @pointerdown=${t.dismissible === false ? nothing : this.swipeStart} @pointermove=${this.swipeMove} @pointerup=${this.swipeEnd} @pointercancel=${this.swipeEnd}>
      <bk-toast tone=${t.tone ?? "neutral"} heading=${t.heading ?? ""} icon=${t.icon === false || runs(t) ? "none" : (t.icon || nothing)} ?dismissible=${t.dismissible !== false}
          @cancel=${(e: Event) => {
            // The toaster animates the toast out and removes it instead of the toast hiding itself.
            e.preventDefault();
            this.hide(t.id);
          }}>
        ${runs(t) ? html`<bk-spinner slot="icon" aria-hidden="true"></bk-spinner>` : nothing}${t.message}
        ${this.actionsOf(t).map((a) => html`<bk-button slot="actions" size="sm" variant=${a.variant ?? "ghost"} @click=${() => this.act(t.id, a)}>${a.label}</bk-button>`)}
      </bk-toast>
      ${t.progress === undefined && !t.ended ? nothing : html`<bk-progress class="progress" part="progress" size="sm" hide-label running label=${t.heading || t.message} max="1"
        tone=${t.ended ? "success" : "accent"} aria-hidden=${t.ended ? "true" : nothing} @animationend=${(e: AnimationEvent) => { if (e.animationName === "bar-end") this.barEnded(t.id); }}
        .value=${t.ended ? 1 : t.progress ?? undefined}></bk-progress>`}
    </div>`;
    })}`;
  }

  /* ---- swipe to dismiss (touch and pen; the close button is the alternative for everyone) ------------------------- */

  private swipe?: { el: HTMLElement; id: number; x: number; y: number; dx: number; active: boolean; pointer: number };

  /** The direction that dismisses: toward the edge the group sits at (+1 inline-end, -1 inline-start); 0 = both ways (centre). */
  private get swipeSide() {
    const rtl = getComputedStyle(this).direction === "rtl";
    const end = this.position.endsWith("end") ? 1 : this.position.endsWith("start") ? -1 : 0;
    return end * (rtl ? -1 : 1);
  }

  private swipeStart = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || !e.isPrimary) return;
    const el = e.currentTarget as HTMLElement;
    this.swipe = { el, id: Number(el.dataset.id), x: e.clientX, y: e.clientY, dx: 0, active: false, pointer: e.pointerId };
  };

  private swipeMove = (e: PointerEvent) => {
    const s = this.swipe;
    if (!s || e.pointerId !== s.pointer) return;
    const dx = e.clientX - s.x;
    if (!s.active) {
      // A tap or a vertical scroll is not a swipe: wait for a clear sideways move.
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
      s.active = true;
      try { s.el.setPointerCapture(e.pointerId); } catch { /* the pointer is gone */ }
      s.el.classList.add("dragging");
      this.hold("swipe");
    }
    const side = this.swipeSide;
    s.dx = side ? Math.max(0, dx * side) * side : dx;
    s.el.style.translate = `${s.dx}px 0`;
    s.el.style.opacity = String(1 - Math.min(Math.abs(s.dx) / (s.el.offsetWidth || 1), 1) * 0.6);
  };

  private swipeEnd = (e: PointerEvent) => {
    const s = this.swipe;
    if (!s || e.pointerId !== s.pointer) return;
    this.swipe = undefined;
    if (!s.active) return;
    s.el.classList.remove("dragging");
    this.release("swipe");
    const { width } = s.el.getBoundingClientRect();
    const threshold = Math.min(width * 0.4, readSwipeDistance(this));
    if (e.type === "pointerup" && Math.abs(s.dx) >= threshold) {
      s.el.style.translate = `${Math.sign(s.dx) * (width + 24)}px 0`;
      s.el.style.opacity = "0";
      this.hide(s.id);
    } else {
      s.el.style.translate = "";
      s.el.style.opacity = "";
    }
  };
}

/** The distance of a dismissing swipe (`--bk-toast-swipe-distance`) in px, read through a hidden probe once per swipe. */
function readSwipeDistance(el: HTMLElement) {
  const probe = document.createElement("span");
  probe.style.cssText = "position: absolute; visibility: hidden; pointer-events: none";
  el.shadowRoot!.appendChild(probe);
  probe.style.marginLeft = "var(--bk-toast-swipe-distance, var(--bk-space-16))";
  const px = parseFloat(getComputedStyle(probe).marginLeft);
  probe.remove();
  return Number.isFinite(px) && px > 0 ? px : 64;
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
