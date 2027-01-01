import { css, html, nothing } from "lit";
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
import "./bk-button.js";
import "./bk-spinner.js";
import "./bk-toast.js";
import "../icons/set/notifications.js";
import "#bk/i18n/parts/en/components/bk-toast-group.js";
import "#bk/i18n/parts/de/components/bk-toast-group.js";
let nextId = 1;
const progressParts = new LateLoad(lateParts, "bk-progress");
const runs = (o) => !!o.loading || o.progress !== void 0;
const REPEAT_GAP = 1e3;
class BkToastGroup extends BkElement {
  static properties = { position: { reflect: true, useDefault: true }, stacked: { type: Boolean, reflect: true }, max: { type: Number }, items: { state: true } };
  /** Remaining time per toast; timers pause while the pointer or focus is on the toasts (WCAG 2.2.1). */
  timers = /* @__PURE__ */ new Map();
  /** Why the timers wait: the `pointer` or the `focus` is on the toasts, the user drags a toast (`swipe`), the tab is `hidden` (WCAG 2.2.1). */
  holds = /* @__PURE__ */ new Set();
  stopKeyboard;
  stopModals;
  /** Where the toaster sits while it is in a modal dialog: the way back. */
  home;
  i18n = new LocalizeController(this);
  /** The last element outside the toasts that lost the focus. */
  lastOutside;
  /** The element that had the focus before it came to the toasts. */
  returnTo;
  /** The region name that the group set (not the app): it follows the language. */
  /** The role and the name of the region: an `aria-label` of the app has priority over it. */
  internals = this.attachInternals();
  constructor() {
    super();
    this.internals.role = "region";
    this.position = "bottom-end";
    this.stacked = false;
    this.max = 5;
    this.items = [];
  }
  willUpdate(changed) {
    super.willUpdate(changed);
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
    if (document.hidden)
      this.hold("hidden");
    this.stopKeyboard = trackKeyboardInset();
    this.stopModals = watchModals(this.followModals);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this.onVisibility);
    document.removeEventListener("focusout", this.onDocumentFocusOut, true);
    this.stopKeyboard?.();
    this.stopKeyboard = void 0;
    this.stopModals?.();
    this.stopModals = void 0;
    this.holds.clear();
    if (this.home?.parent.isConnected && this.parentNode && !this.isConnected)
      this.restore();
  }
  /** A modal opened or closed: the toasts go to the modal that is on top now, else back. */
  followModals = () => {
    if (!this.isConnected || !(this.items.length || this.home))
      return;
    this.relocate();
    if (this.items.length && !this.matches(":popover-open"))
      this.showPopover();
  };
  /** Moves the toaster into the open modal dialog (inert outside it); moves it back when none is open. */
  relocate() {
    const dialog = topModal();
    const host = dialog ? dialog.getRootNode().host ?? dialog : void 0;
    const target = dialog && host !== dialog ? host : dialog;
    if (target && target !== this.parentNode) {
      if (!this.home)
        this.home = { parent: this.parentNode, next: this.nextSibling };
      dialog.addEventListener("close", this.followModals, { once: true });
      host?.addEventListener("close", this.followModals, { once: true });
      target.append(this);
    } else if (!target && this.home)
      this.restore();
  }
  restore() {
    const h = this.home;
    if (!h || !this.parentNode)
      return;
    this.home = void 0;
    (h.parent.isConnected ? h.parent : document.body).insertBefore(this, h.next?.parentNode === h.parent ? h.next : null);
    if (this.items.length)
      this.showPopover();
  }
  hold(reason) {
    const waiting = this.holds.size > 0;
    this.holds.add(reason);
    if (reason === "pointer" || reason === "focus")
      this.toggleAttribute("data-expanded", true);
    if (waiting)
      return;
    for (const t of this.timers.values()) {
      clearTimeout(t.handle);
      t.remaining -= Date.now() - t.started;
    }
  }
  release(reason) {
    this.holds.delete(reason);
    this.toggleAttribute("data-expanded", this.holds.has("pointer") || this.holds.has("focus"));
    if (this.holds.size)
      return;
    for (const [id, t] of this.timers)
      this.arm(id, t.remaining);
  }
  onPointerEnter = () => this.hold("pointer");
  onPointerLeave = () => this.release("pointer");
  onFocusIn = (e) => {
    const from = e.relatedTarget;
    if (!from || !(this.contains(from) || this.shadowRoot.contains(from)))
      this.returnTo = from ? this.lastOutside : void 0;
    this.hold("focus");
  };
  /** The path has the element in a shadow root, which `relatedTarget` does not show. */
  onDocumentFocusOut = (e) => {
    const path = e.composedPath();
    if (!path.includes(this))
      this.lastOutside = path[0];
  };
  onFocusOut = (e) => {
    const to = e.relatedTarget;
    if (to && (this.contains(to) || this.shadowRoot.contains(to)))
      return;
    this.release("focus");
  };
  onVisibility = () => document.hidden ? this.hold("hidden") : this.release("hidden");
  arm(id, ms) {
    const t = { remaining: ms, started: Date.now(), handle: void 0 };
    if (!this.holds.size)
      t.handle = setTimeout(() => this.hide(id), ms);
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
  defaultDuration(o) {
    return o.duration ?? (runs(o) || o.action || o.actions?.length ? 0 : o.tone === "danger" ? 8e3 : 5e3);
  }
  /**
   * Shows a toast and returns its handle: call it to hide the toast, or use `update()` and `close()`. A toast that is
   * equal to a toast that shows replaces it and returns its handle (see `duplicate`).
   */
  show(message, options = {}) {
    const same = options.duplicate || runs(options) ? void 0 : this.items.find((t) => this.equal(t, message, options));
    if (same)
      return this.repeatToast(same, message, options);
    const item = { id: nextId++, message, ...options };
    this.items = [...this.items, item];
    this.limit(item.id);
    this.relocate();
    if (!this.matches(":popover-open"))
      this.showPopover();
    const duration = this.defaultDuration(options);
    if (duration > 0)
      this.arm(item.id, duration);
    this.announce(item);
    return this.handle(item.id);
  }
  /** Whether a toast that shows has the message, the tone, the heading and the action labels of a new toast. */
  equal(t, message, o) {
    return !t.leaving && !runs(t) && t.message === message && (t.tone ?? "neutral") === (o.tone ?? "neutral") && (t.heading ?? "") === (o.heading ?? "") && JSON.stringify(this.actionsOf(t).map((a) => a.label)) === JSON.stringify(this.actionsOf(o).map((a) => a.label));
  }
  /** All buttons of a toast: `action`, then `actions`. */
  actionsOf(o) {
    return [...o.action ? [o.action] : [], ...o.actions ?? []];
  }
  /** A repeat of a toast that shows: the new options, a new timer and one more announcement (see `duplicate`). */
  repeatToast(old, message, options) {
    const next = { ...old, action: void 0, actions: void 0, dismissible: void 0, ...options, id: old.id, message };
    this.items = this.items.map((t) => t.id === old.id ? next : t);
    clearTimeout(this.timers.get(old.id)?.handle);
    this.timers.delete(old.id);
    const duration = this.defaultDuration(next);
    if (duration > 0)
      this.arm(old.id, duration);
    this.announceRepeat(next);
    return this.handle(old.id);
  }
  handle(id) {
    const handle = (() => this.hide(id));
    handle.id = id;
    handle.close = () => this.hide(id);
    handle.progress = (value, message) => {
      const t = this.items.find((i) => i.id === id);
      if (!t || t.leaving || t.progress === value && (message ?? t.message) === t.message)
        return;
      this.items = this.items.map((i) => i.id === id ? { ...i, progress: value, message: message ?? i.message } : i);
    };
    handle.update = (m, o) => this.updateToast(id, m, o);
    return handle;
  }
  get cap() {
    return this.max >= 1 ? Math.floor(this.max) : Infinity;
  }
  /** Over `max`: dismisses the oldest toasts that hide on a timer (not the new one). Toasts without a timer wait. */
  limit(newId) {
    const live = this.items.filter((t) => !t.leaving);
    let over = live.length - this.cap;
    for (const t of live) {
      if (over <= 0)
        break;
      if (t.id === newId || this.defaultDuration(t) === 0)
        continue;
      this.hide(t.id);
      over--;
    }
  }
  /** Changes a toast that shows: new message, merged options. Does nothing once it is hiding. */
  updateToast(id, message, options = {}) {
    const old = this.items.find((t) => t.id === id);
    if (!old || old.leaving)
      return;
    const { silent, ...rest } = options;
    const next = { ...old, loading: false, progress: void 0, action: void 0, actions: void 0, ...rest, id, message };
    next.ended = old.progress !== void 0 && next.progress === void 0 && next.tone === "success";
    const focused = this.hasFocus(id);
    this.items = this.items.map((t) => t.id === id ? next : t);
    if (!silent || rest.duration !== void 0) {
      clearTimeout(this.timers.get(id)?.handle);
      this.timers.delete(id);
      const duration = this.defaultDuration({ ...rest, tone: next.tone, loading: next.loading, progress: next.progress });
      if (duration > 0)
        this.arm(id, duration);
    }
    if (!silent)
      void this.announce(next);
    if (focused)
      void this.updateComplete.then(() => {
        if (!this.hasFocus(id) && document.activeElement === document.body)
          this.giveBackFocus();
      });
  }
  barEnded(id) {
    this.items = this.items.map((t) => t.id === id ? { ...t, ended: false } : t);
  }
  hasFocus(id) {
    return !!this.renderRoot.querySelector(`.toast[data-id="${id}"]:focus-within`);
  }
  giveBackFocus() {
    if (this.returnTo?.isConnected)
      this.returnTo.focus({ preventScroll: true });
  }
  /** A press on a button of a toast does not take the focus or the caret from the field where the user types. */
  keepFocus = (e) => {
    if (e.composedPath().some((n) => n instanceof Element && n.localName === "bk-button"))
      e.preventDefault();
  };
  /** A click on an action. A toast that is hiding does not run it a second time. */
  act(id, action) {
    if (!this.items.some((t) => t.id === id && !t.leaving))
      return;
    action.onClick();
    this.hide(id);
  }
  /**
   * Screen readers only announce changes inside live regions that already exist, so the two
   * regions always exist and receive the text; the visible toasts are not live.
   */
  async announce(item) {
    const text = [item.heading, item.message].filter(Boolean).join(": ");
    this.lastAnnounced = { text, at: Date.now() };
    await this.updateComplete;
    const region = this.renderRoot.querySelector(item.tone === "danger" ? "#assertive" : "#polite");
    if (!region)
      return;
    region.textContent = "";
    requestAnimationFrame(() => region.textContent = text);
  }
  /** The text of the last announcement and its time: a repeat of it waits for `REPEAT_GAP`. */
  lastAnnounced = { text: "", at: 0 };
  /** The announcements of repeats that wait for the end of `REPEAT_GAP`, by text. */
  repeatTimers = /* @__PURE__ */ new Map();
  /**
   * Announces a repeated toast again: a repeated error is news. A repeat in `REPEAT_GAP` after the same announcement
   * waits for the end of the gap, and all repeats in the gap make one announcement.
   */
  announceRepeat(item) {
    const text = [item.heading, item.message].filter(Boolean).join(": ");
    const wait = this.lastAnnounced.text === text ? this.lastAnnounced.at + REPEAT_GAP - Date.now() : 0;
    if (wait <= 0) {
      void this.announce(item);
      return;
    }
    if (this.repeatTimers.has(text))
      return;
    this.repeatTimers.set(text, setTimeout(() => {
      this.repeatTimers.delete(text);
      const current = this.items.find((t) => t.id === item.id && !t.leaving);
      if (current)
        void this.announce(current);
    }, wait));
  }
  /** Hides one toast. */
  hide(id) {
    if (!this.items.some((t) => t.id === id && !t.leaving))
      return;
    clearTimeout(this.timers.get(id)?.handle);
    this.timers.delete(id);
    if (this.hasFocus(id))
      this.giveBackFocus();
    this.items = this.items.map((t) => t.id === id ? { ...t, leaving: true } : t);
    const el = this.renderRoot.querySelector(`.toast[data-id="${id}"] bk-toast`);
    if (el)
      emitLifecycle(el, "close");
    setTimeout(() => {
      this.items = this.items.filter((t) => t.id !== id);
      if (!this.items.length && this.matches(":popover-open"))
        this.hidePopover();
    }, 200);
  }
  renderParts() {
    return this.items.some((t) => t.progress !== void 0) ? progressParts.start() : void 0;
  }
  render() {
    return html`<div class="sr-only" id="polite" role="status" aria-live="polite"></div>
      <div class="sr-only" id="assertive" role="alert" aria-live="assertive"></div>
      ${this.renderToasts()}`;
  }
  renderToasts() {
    const all = this.items.filter((t) => !t.leaving);
    const waiting = Math.max(0, all.length - this.cap);
    const live = all.slice(waiting);
    const shown = this.items.filter((t) => t.leaving || live.includes(t));
    return html`${waiting ? html`<div class="more" part="more">${this.i18n.t("toastsMore", { count: waiting })}</div>` : nothing}
      ${repeat(shown, (t) => t.id, (t) => {
      const depth = t.leaving ? 0 : live.length - 1 - live.indexOf(t);
      return html`<div class="toast ${t.leaving ? "leaving" : ""} ${t.progress === void 0 && !t.ended ? "" : "bar"} ${t.ended ? "ended" : ""}" part="toast" data-id=${t.id} style=${styleMap({ "--_bk-toast-group-depth": String(depth) })} ?data-deep=${depth > 2}
        @mousedown=${this.keepFocus}
        @pointerdown=${t.dismissible === false ? nothing : this.swipeStart} @pointermove=${this.swipeMove} @pointerup=${this.swipeEnd} @pointercancel=${this.swipeEnd}>
      <bk-toast tone=${t.tone ?? "neutral"} heading=${t.heading ?? ""} icon=${t.icon === false || runs(t) ? "none" : t.icon || nothing} ?dismissible=${t.dismissible !== false}
          @cancel=${(e) => {
        e.preventDefault();
        this.hide(t.id);
      }}>
        ${runs(t) ? html`<bk-spinner slot="icon" aria-hidden="true"></bk-spinner>` : nothing}${t.message}
        ${this.actionsOf(t).map((a) => html`<bk-button slot="actions" size="sm" variant=${a.variant ?? "ghost"} @click=${() => this.act(t.id, a)}>${a.label}</bk-button>`)}
      </bk-toast>
      ${t.progress === void 0 && !t.ended ? nothing : html`<bk-progress class="progress" part="progress" size="sm" hide-label running label=${t.heading || t.message} max="1"
        tone=${t.ended ? "success" : "accent"} aria-hidden=${t.ended ? "true" : nothing} @animationend=${(e) => {
        if (e.animationName === "bar-end")
          this.barEnded(t.id);
      }}
        .value=${t.ended ? 1 : t.progress ?? void 0}></bk-progress>`}
    </div>`;
    })}`;
  }
  /* ---- swipe to dismiss (touch and pen; the close button is the alternative for everyone) ------------------------- */
  swipe;
  /** The direction that dismisses: toward the edge the group sits at (+1 inline-end, -1 inline-start); 0 = both ways (centre). */
  get swipeSide() {
    const rtl = getComputedStyle(this).direction === "rtl";
    const end = this.position.endsWith("end") ? 1 : this.position.endsWith("start") ? -1 : 0;
    return end * (rtl ? -1 : 1);
  }
  swipeStart = (e) => {
    if (e.pointerType === "mouse" || !e.isPrimary)
      return;
    const el = e.currentTarget;
    this.swipe = { el, id: Number(el.dataset.id), x: e.clientX, y: e.clientY, dx: 0, active: false, pointer: e.pointerId };
  };
  swipeMove = (e) => {
    const s = this.swipe;
    if (!s || e.pointerId !== s.pointer)
      return;
    const dx = e.clientX - s.x;
    if (!s.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - s.y))
        return;
      s.active = true;
      try {
        s.el.setPointerCapture(e.pointerId);
      } catch {
      }
      s.el.classList.add("dragging");
      this.hold("swipe");
    }
    const side = this.swipeSide;
    s.dx = side ? Math.max(0, dx * side) * side : dx;
    s.el.style.translate = `${s.dx}px 0`;
    s.el.style.opacity = String(1 - Math.min(Math.abs(s.dx) / (s.el.offsetWidth || 1), 1) * 0.6);
  };
  swipeEnd = (e) => {
    const s = this.swipe;
    if (!s || e.pointerId !== s.pointer)
      return;
    this.swipe = void 0;
    if (!s.active)
      return;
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
function readSwipeDistance(el) {
  const probe = document.createElement("span");
  probe.style.cssText = "position: absolute; visibility: hidden; pointer-events: none";
  el.shadowRoot.appendChild(probe);
  probe.style.marginLeft = "var(--bk-toast-swipe-distance, var(--bk-space-16))";
  const px = parseFloat(getComputedStyle(probe).marginLeft);
  probe.remove();
  return Number.isFinite(px) && px > 0 ? px : 64;
}
define("bk-toast-group", BkToastGroup);
function toast(message, options) {
  let toaster = document.querySelector("bk-toast-group");
  if (!toaster) {
    toaster = document.createElement("bk-toast-group");
    document.body.append(toaster);
  }
  return toaster.show(message, options);
}
toast.promise = (promise, messages, options) => {
  const handle = toast(messages.loading, { ...options, loading: true });
  promise.then((result) => handle.update(typeof messages.success === "function" ? messages.success(result) : messages.success, { tone: "success", loading: false }), (error) => handle.update(typeof messages.error === "function" ? messages.error(error) : messages.error, { tone: "danger", loading: false }));
  return promise;
};
export {
  BkToastGroup,
  toast
};
//# sourceMappingURL=bk-toast-group.js.map
