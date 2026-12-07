import { css, html } from "lit";
import { containsDeep, deepActiveElement } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { BkMenu } from "./bk-menu.js";
import "../icons/set/keyboard.js";
import "#bk/i18n/parts/en/components/bk-menu-context.js";
import "#bk/i18n/parts/de/components/bk-menu-context.js";
import "#bk/i18n/parts/load/components/bk-menu-context.js";
const LONG_PRESS = 500;
const MOVE_TOLERANCE = 10;
const claimed = /* @__PURE__ */ new WeakSet();
class BkMenuContext extends BkMenu {
  static properties = { ...BkMenu.properties, disabled: { type: Boolean, reflect: true } };
  /** The element that the menu opened for: the element under the pointer, or the focused element. */
  contextTarget = null;
  returnTo = null;
  /** `showAt()` positioned the next opening (otherwise `show()` positions it at the start of the area). */
  placed = false;
  keyOpenedAt = -Infinity;
  press;
  suppressClickUntil = 0;
  /** It opens at the pointer: no sheet. */
  get defaultSheet() {
    return "never";
  }
  constructor() {
    super();
    this.disabled = false;
    this.fallbackNameKey = "contextMenu";
    this.addEventListener("click", (e) => {
      if (performance.now() > this.suppressClickUntil)
        return;
      this.suppressClickUntil = 0;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, { capture: true });
    this.addEventListener("contextmenu", (e) => {
      if (this.panel && e.composedPath().includes(this.panel))
        e.preventDefault();
    });
  }
  static styles = [...BkMenu.styles, css`
    :host { display: block; position: relative; vertical-align: baseline; }
    :host(:not([disabled])) { -webkit-touch-callout: none; }
    .target { display: block; }
    /* The point or box the menu opens at, placed by showAt() and the keyboard. */
    .anchor { position: absolute; display: block; inset-block-start: 0; inset-inline-start: 0; inline-size: 0; block-size: 0; pointer-events: none; }
    .panel[data-at="pointer"] { --_bk-popup-offset: var(--bk-menu-context-offset, 0); }
  `];
  /** The items of the menu (not the items in the target area or in nested menus). */
  get items() {
    return super.items.filter((i) => {
      let top = i;
      while (top.parentElement && top.parentElement !== this)
        top = top.parentElement;
      return top.slot !== "target";
    });
  }
  get point() {
    return this.renderRoot?.querySelector(".anchor") ?? null;
  }
  /**
   * Opens the menu at a point in viewport coordinates (`clientX`/`clientY`), for `target`.
   * The focus moves to the menu, as after a right-click.
   */
  async showAt(x, y, target = null) {
    const r = this.getBoundingClientRect();
    await this.openAt({ x: x - r.left, y: y - r.top, width: 0, height: 0 }, target, "pointer");
  }
  async openAt(box, target, from) {
    if (this.disabled)
      return;
    const active = deepActiveElement();
    if (this.open) {
      this.skipFocusRestore = true;
      const closed = new Promise((r) => this.addEventListener("close", r, { once: true }));
      this.hide();
      await closed;
    } else {
      this.returnTo = active instanceof HTMLElement && active !== document.body ? active : null;
    }
    await this.updateComplete;
    const point = this.point;
    const s = point.style;
    s.insetInlineStart = "auto";
    s.left = `${box.x}px`;
    s.top = `${box.y}px`;
    s.width = `${box.width}px`;
    s.height = `${box.height}px`;
    this.panel.dataset.at = from;
    this.contextTarget = target;
    this.placed = true;
    this.openFocus = from === "keyboard" ? "first" : "panel";
    this.show();
  }
  updated(changed) {
    if (changed.has("open") && this.open && !this.placed) {
      const s = this.point?.style;
      if (s)
        for (const p of ["left", "top", "width", "height", "inset-inline-start"])
          s.removeProperty(p);
      if (this.panel)
        this.panel.dataset.at = "keyboard";
    }
    if (changed.has("open") && this.open)
      this.placed = false;
    if (changed.has("disabled") && this.disabled && this.open)
      this.hide();
    super.updated(changed);
  }
  get focusReturn() {
    return this.returnTo;
  }
  /** Focus in the area is not focus in the menu. */
  focusInPanel() {
    const a = deepActiveElement();
    return containsDeep(this, a) && !this.inTarget(a);
  }
  inTarget(node) {
    const area = this.renderRoot?.querySelector(".target");
    for (const el of area?.querySelector("slot")?.assignedElements({ flatten: true }) ?? [])
      if (containsDeep(el, node))
        return true;
    return false;
  }
  /** The element in the light DOM that an event is for (retargeted out of nested shadow roots). */
  static eventTarget(e) {
    return e.target instanceof Element ? e.target : null;
  }
  onContextMenu(e) {
    if (this.disabled || e.defaultPrevented)
      return;
    e.preventDefault();
    if (performance.now() - this.keyOpenedAt < 1e3)
      return;
    const target = BkMenuContext.eventTarget(e);
    if (this.press) {
      this.press.long = true;
      return;
    }
    this.showAt(e.clientX, e.clientY, target);
  }
  onKeydown(e) {
    if (this.disabled || e.defaultPrevented)
      return;
    if (!(e.key === "ContextMenu" || e.key === "F10" && e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey))
      return;
    const target = BkMenuContext.eventTarget(e);
    if (!target)
      return;
    e.preventDefault();
    e.stopPropagation();
    this.keyOpenedAt = performance.now();
    const r = target.getBoundingClientRect();
    const host = this.getBoundingClientRect();
    this.openAt({ x: r.left - host.left, y: r.top - host.top, width: r.width, height: r.height }, target, "keyboard");
  }
  onPressStart(e) {
    this.cancelPress();
    if (this.disabled || e.pointerType !== "touch" || !e.isPrimary || claimed.has(e))
      return;
    claimed.add(e);
    const target = BkMenuContext.eventTarget(e);
    if (!target)
      return;
    const press = { id: e.pointerId, x: e.clientX, y: e.clientY, target, long: false, timer: setTimeout(() => press.long = true, LONG_PRESS) };
    this.press = press;
  }
  onPressMove(e) {
    const p = this.press;
    if (!p || p.id !== e.pointerId || p.long)
      return;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > MOVE_TOLERANCE)
      this.cancelPress();
  }
  onPressEnd(e) {
    const p = this.press;
    if (!p || p.id !== e.pointerId)
      return;
    this.cancelPress();
    if (!p.long)
      return;
    this.suppressClickUntil = performance.now() + 600;
    setTimeout(() => this.showAt(p.x, p.y, p.target));
  }
  cancelPress() {
    if (this.press)
      clearTimeout(this.press.timer);
    this.press = void 0;
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.cancelPress();
  }
  renderAnchor() {
    return html`<div class="target" part="target" @contextmenu=${this.onContextMenu} @keydown=${this.onKeydown}
        @pointerdown=${this.onPressStart} @pointermove=${this.onPressMove} @pointerup=${this.onPressEnd} @pointercancel=${this.onPressEnd}>
        <slot name="target"></slot>
      </div><span class="anchor" aria-hidden="true"></span>`;
  }
}
define("bk-menu-context", BkMenuContext);
export {
  BkMenuContext
};
//# sourceMappingURL=bk-menu-context.js.map
