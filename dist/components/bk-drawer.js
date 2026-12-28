import { css, html } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitLifecycle } from "../internal/events.js";
import { BkDialog } from "./bk-dialog.js";
import "#bk/i18n/parts/en/components/bk-drawer.js";
import "#bk/i18n/parts/de/components/bk-drawer.js";
import "#bk/i18n/parts/load/components/bk-drawer.js";
const TAP_SLOP = 8;
class BkDrawer extends BkDialog {
  /** `floating` and its options (`resizable`, `persist-key`, the move and resize labels) and `sheet` are for the dialog only. */
  static properties = {
    ...Object.fromEntries(Object.entries(BkDialog.properties).filter(([k]) => !["floating", "resizable", "persistKey", "moveLabel", "resizeLabel", "sheet"].includes(k))),
    placement: { reflect: true, useDefault: true },
    swipe: { type: Boolean, reflect: true }
  };
  i18nDrawer = new LocalizeController(this);
  handle;
  /** The detent heights in px. The drawer reads them when a gesture starts (see `readDetents`). */
  detents = [];
  /** Current height of the sheet in px. */
  sheetHeight = 0;
  drag;
  constructor() {
    super();
    this.placement = "end";
    this.swipe = false;
  }
  /** A drawer is always modal. */
  get nonModal() {
    return false;
  }
  /** A drawer has its own placement: it is never the bottom sheet of `bk-dialog` (`swipe` makes its own sheet). */
  get sheetAllowed() {
    return false;
  }
  get sheetOn() {
    return this.swipe && this.placement === "bottom";
  }
  static styles = [...BkDialog.styles, css`
    :host { --_bk-drawer-size: var(--bk-drawer-size, var(--bk-drawer-size-md)); --_bk-drawer-r: var(--bk-drawer-radius, var(--bk-radius-xl)); }
    :host([size="sm"]) { --_bk-drawer-size: var(--bk-drawer-size, var(--bk-drawer-size-sm)); }
    :host([size="lg"]) { --_bk-drawer-size: var(--bk-drawer-size, var(--bk-drawer-size-lg)); }
    :host([size="full"]) { --_bk-drawer-size: 100vmax; } /* capped to the viewport below */

    dialog {
      --_bk-drawer-from: 100% 0;
      margin: 0; max-width: none; max-height: none; border-radius: 0;
      opacity: 1; scale: 1; translate: var(--_bk-drawer-from);
      transition: translate var(--bk-duration) var(--bk-ease),
        overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    dialog[open] { opacity: 1; scale: 1; translate: 0 0; }
    @starting-style { dialog[open] { opacity: 1; scale: 1; translate: var(--_bk-drawer-from); } }

    :host([placement="start"]) dialog, :host(:is([placement="end"], :not([placement]))) dialog {
      width: min(var(--_bk-drawer-size), 100%); height: 100dvh; inset-block: 0;
    }
    /* Safe areas: the drawer pads itself on the edge it touches, so content never sits under a notch or a home bar.
       At the top it keeps clear of the window controls of an app window on its side. */
    :host(:is([placement="end"], :not([placement]))) dialog { padding-inline-end: var(--bk-safe-end); padding-block-start: var(--bk-window-controls-end); }
    :host([placement="start"]) dialog { padding-inline-start: var(--bk-safe-start); padding-block-start: var(--bk-window-controls-start); }
    :host(:is([placement="end"], :not([placement])):dir(rtl)) dialog { padding-inline-end: var(--bk-safe-start); padding-block-start: var(--bk-window-controls-start); }
    :host([placement="start"]:dir(rtl)) dialog { padding-inline-start: var(--bk-safe-end); padding-block-start: var(--bk-window-controls-end); }
    :host([placement="top"]) dialog { padding-block-start: max(var(--bk-safe-top), var(--bk-window-controls-start), var(--bk-window-controls-end)); }
    :host([placement="bottom"]) dialog { padding-block-end: var(--bk-safe-bottom); }
    :host(:is([placement="end"], :not([placement]))) dialog {
      inset-inline: auto 0; border-start-start-radius: var(--_bk-drawer-r); border-end-start-radius: var(--_bk-drawer-r);
    }
    :host([placement="start"]) dialog {
      --_bk-drawer-from: -100% 0;
      inset-inline: 0 auto; border-start-end-radius: var(--_bk-drawer-r); border-end-end-radius: var(--_bk-drawer-r);
    }
    :host(:is([placement="end"], :not([placement])):dir(rtl)) dialog { --_bk-drawer-from: -100% 0; }
    :host([placement="start"]:dir(rtl)) dialog { --_bk-drawer-from: 100% 0; }

    :host([placement="top"]) dialog, :host([placement="bottom"]) dialog {
      width: 100%; height: min(var(--_bk-drawer-size), 100dvh); inset-inline: 0;
    }
    :host([placement="bottom"]) dialog {
      --_bk-drawer-from: 0 100%;
      inset-block: auto 0; border-start-start-radius: var(--_bk-drawer-r); border-start-end-radius: var(--_bk-drawer-r);
    }
    :host([placement="top"]) dialog {
      --_bk-drawer-from: 0 -100%;
      inset-block: 0 auto; border-end-start-radius: var(--_bk-drawer-r); border-end-end-radius: var(--_bk-drawer-r);
    }

    /* The bottom sheet: the handle, and a height that follows the gesture. */
    :host([swipe][placement="bottom"]) dialog {
      transition: translate var(--bk-duration) var(--bk-ease), height var(--bk-duration) var(--bk-ease),
        overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    :host([swipe][placement="bottom"]) dialog.dragging { transition: translate var(--bk-duration) var(--bk-ease), overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete; }
    .handle {
      flex: none; display: grid; place-items: center; min-block-size: var(--bk-target-min); cursor: grab; touch-action: none; user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    .handle[hidden] { display: none; }
    .handle::before {
      content: ""; inline-size: var(--bk-drawer-handle-width, var(--bk-space-10)); block-size: var(--bk-drawer-handle-height, var(--bk-space-1));
      border-radius: var(--bk-radius-full); background: var(--bk-drawer-handle-color, var(--bk-line-strong));
    }
    .handle:focus { outline: none; }
    .handle:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    dialog.dragging .handle { cursor: grabbing; }
    :host([swipe][placement="bottom"]) .header { touch-action: none; }
    /* Reads --bk-drawer-detents as px: grid tracks resolve lengths and percentages. */
    .probe { position: fixed; inset: 0 auto auto 0; inline-size: 0; block-size: 100dvh; display: grid; visibility: hidden; pointer-events: none; grid-template-rows: var(--bk-drawer-detents, 50% 90%); }
    @media (prefers-reduced-motion: reduce) {
      :host([swipe][placement="bottom"]) dialog { transition: translate var(--bk-duration) var(--bk-ease), overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete; }
    }
  `];
  /** Reads the detents as px, lowest first, never above the viewport. */
  readDetents() {
    const probe = this.renderRoot.querySelector(".probe");
    const rows = probe ? getComputedStyle(probe).gridTemplateRows.split(" ").map(parseFloat).filter((n) => n > 0) : [];
    this.detents = (rows.length ? rows : [innerHeight / 2]).map((n) => Math.min(n, innerHeight)).sort((a, b) => a - b);
    return this.detents;
  }
  get sheetDialog() {
    return this.renderRoot.querySelector("dialog");
  }
  setSheet(h) {
    this.sheetHeight = h;
    this.sheetDialog?.style.setProperty("height", `${h}px`);
    this.handle?.setAttribute("aria-valuenow", String(Math.round(h / innerHeight * 100)));
  }
  render() {
    return html`${super.render()}<div class="probe" aria-hidden="true"></div>`;
  }
  updated(changed) {
    super.updated(changed);
    this.handle?.setAttribute("aria-label", this.i18nDrawer.t("resizeSheet"));
    if (!(changed.has("swipe") || changed.has("placement") || changed.has("open")))
      return;
    const dialog = this.sheetDialog;
    if (!dialog)
      return;
    if (!this.handle) {
      const h = document.createElement("div");
      h.className = "handle";
      h.setAttribute("part", "handle");
      h.setAttribute("role", "separator");
      h.setAttribute("aria-orientation", "horizontal");
      h.setAttribute("aria-valuemin", "0");
      h.setAttribute("aria-valuemax", "100");
      h.tabIndex = 0;
      h.addEventListener("pointerdown", (e) => this.onDown(e));
      h.addEventListener("keydown", (e) => this.onHandleKey(e));
      this.handle = h;
      dialog.prepend(h);
      dialog.querySelector(".header")?.addEventListener("pointerdown", (e) => this.onDown(e));
    }
    this.handle.hidden = !this.sheetOn;
    this.handle.setAttribute("aria-label", this.i18nDrawer.t("resizeSheet"));
    if (!this.sheetOn) {
      dialog.style.removeProperty("height");
      return;
    }
    if (this.open && (changed.has("open") || changed.has("swipe") || changed.has("placement")))
      this.setSheet(this.readDetents()[0]);
  }
  onDown(e) {
    if (!this.sheetOn || e.button !== 0 || this.drag)
      return;
    if (e.target.closest?.("button, bk-button, a, input"))
      return;
    const dialog = this.sheetDialog;
    this.readDetents();
    this.drag = { id: e.pointerId, y: e.clientY, h: this.sheetHeight || dialog.offsetHeight, moves: [{ t: e.timeStamp, y: e.clientY }], onHandle: e.currentTarget === this.handle };
    dialog.classList.add("dragging");
    const move = (ev) => {
      const d = this.drag;
      if (!d || ev.pointerId !== d.id)
        return;
      d.moves.push({ t: ev.timeStamp, y: ev.clientY });
      if (d.moves.length > 6)
        d.moves.shift();
      const top = this.detents[this.detents.length - 1];
      this.setSheet(Math.max(0, Math.min(top, d.h - (ev.clientY - d.y))));
    };
    const end = (ev) => {
      const d = this.drag;
      if (!d || ev.pointerId !== d.id)
        return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      this.drag = void 0;
      dialog.classList.remove("dragging");
      if (d.onHandle && ev.type === "pointerup" && d.moves.every((m) => Math.abs(m.y - d.y) < TAP_SLOP))
        this.step();
      else
        this.release(d.moves);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }
  /** A tap on the handle moves to the next detent, and from the last detent to the first. */
  step() {
    const list = this.detents;
    const at = list.reduce((best, h, k) => Math.abs(h - this.sheetHeight) < Math.abs(list[best] - this.sheetHeight) ? k : best, 0);
    this.setSheet(list[(at + 1) % list.length]);
  }
  /** Release: the sheet closes when it ends below half of the first detent (also by a throw). Otherwise it snaps to the nearest detent. */
  release(moves) {
    const first = moves[0];
    const last = moves[moves.length - 1];
    const v = last.t - first.t >= 16 ? (last.y - first.y) / (last.t - first.t) : 0;
    const projected = this.sheetHeight - v * 120;
    const lowest = this.detents[0];
    if (projected < lowest / 2 && this.dismissible) {
      if (emitLifecycle(this, "cancel", true)) {
        this.close("swipe");
        return;
      }
    }
    const nearest = this.detents.reduce((a, b) => Math.abs(b - projected) < Math.abs(a - projected) ? b : a);
    this.setSheet(nearest);
  }
  onHandleKey(e) {
    if (!this.sheetOn)
      return;
    const list = this.readDetents();
    const at = list.reduce((best, h, k) => Math.abs(h - this.sheetHeight) < Math.abs(list[best] - this.sheetHeight) ? k : best, 0);
    const to = e.key === "ArrowUp" ? Math.min(list.length - 1, at + 1) : e.key === "ArrowDown" ? Math.max(0, at - 1) : e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : -1;
    if (to < 0)
      return;
    e.preventDefault();
    this.setSheet(list[to]);
  }
}
define("bk-drawer", BkDrawer);
export {
  BkDrawer
};
//# sourceMappingURL=bk-drawer.js.map
