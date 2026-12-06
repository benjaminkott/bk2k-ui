import { css, html, type PropertyValues } from "lit";
import { containsDeep, deepActiveElement } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { BkMenu } from "./bk-menu.js";
import type { BkMenuItem } from "./bk-menu-item.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/keyboard.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-menu-context.js";
import "#bk/i18n/parts/de/components/bk-menu-context.js";
import "#bk/i18n/parts/load/components/bk-menu-context.js";
// end of texts

export type { MenuSelectDetail } from "./bk-menu-list.js";

/** Time that a finger must rest on the screen before a long press opens the menu (ms). */
const LONG_PRESS = 500;
/** Distance that a finger may move before a press is a scroll and not a long press (px). */
const MOVE_TOLERANCE = 10;
/** Pointer events that a nested context menu already handled. */
const claimed = new WeakSet<Event>();

/**
 * A context menu: the menu that opens on a right-click on an area, on a long press on touch
 * screens, or on Shift+F10 or the ContextMenu key on a focused element in the area.
 *
 * ```html
 * <bk-menu-context @select=${onAction}>
 *   <bk-stack slot="target">…file rows…</bk-stack>
 *   <bk-menu-item value="open" icon="open-in-new">Open</bk-menu-item>
 *   <bk-menu-item value="rename" icon="edit">Rename</bk-menu-item>
 *   <bk-menu-divider></bk-menu-divider>
 *   <bk-menu-item value="delete" icon="delete" tone="danger">Delete</bk-menu-item>
 * </bk-menu-context>
 * ```
 *
 * Behaviour around content: the element in the `target` slot is the area. The other children are
 * the items of a `<bk-menu>` (this element extends it). From the pointer, the menu opens at the pointer. From
 * the keyboard, it opens at the focused element. A long press opens it when the finger lifts.
 * The browser does not show its own context menu while the menu is enabled. `disabled` restores
 * the browser menu. A nested `<bk-menu-context>` has priority for its own area.
 *
 * Keyboard: the menu keyboard model of `<bk-menu>` (WAI-ARIA APG "Menu"). From the keyboard, the first
 * item has the focus. From the pointer, the menu has the focus and ↓ moves to the first item. Esc closes
 * the menu and returns the focus to the element that had it. Tab closes the menu and moves on.
 *
 * `contextTarget` is the element that the menu opened for (the element under the pointer, or the
 * focused element). The menu sets it before `open` fires, so an `open` listener can enable, disable or
 * hide items for it. `select` (bubbles, cancelable) says what the user chose.
 *
 * A context menu is hidden: nothing shows that it exists. Offer each of its actions in another
 * place too, for example a `<bk-menu>` behind a "More" button in the row.
 *
 * i18n keys: `contextMenu` (name of the menu when there is no `label`). `label` has priority.
 *
 * @slot target - The area that has the context menu.
 * @slot - `<bk-menu-item>`, `<bk-menu-divider>` and `<bk-menu-label>` elements.
 * @csspart target - Wrapper element of the target slot.
 * @csspart menu - The floating menu panel (the overlay surface).
 * @csspart list - The `<bk-menu-list>` inside the panel.
 * @cssprop --bk-menu-context-offset - Gap between the pointer and the menu (default 0). From the keyboard, the gap is --bk-menu-offset.
 * @cssprop --bk-menu-* - Menu tokens (surface, padding, widths, row padding). See `<bk-menu>`.
 * @cssprop --bk-menu-item-* - Item tokens. See `<bk-menu-item>`.
 * @fires {CustomEvent<MenuSelectDetail>} select - The user chose an item. `detail` is `{ value, item }`. The event bubbles and is cancelable. `preventDefault()` keeps the menu open.
 * @fires {Event} open - Fires after the menu opens. Does not bubble.
 * @fires {Event} close - Fires after the menu closes. Does not bubble.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` that fires after the menu opens or closes. Does not bubble.
 *
 * @tag bk-menu-context
 * @keyboard ContextMenu, Shift + F10 - Open the menu for the focused element.
 * @a11y WAI-ARIA APG menu, with the keyboard of `<bk-menu>`. From the keyboard, the menu opens at the focused element and its first item has the focus. Escape returns the focus to that element. Tab closes the menu and moves on.
 */
export class BkMenuContext extends BkMenu {
  static properties = { ...BkMenu.properties, disabled: { type: Boolean, reflect: true } };

  /** Restores the context menu of the browser for the area. */
  declare disabled: boolean;
  /** The element that the menu opened for: the element under the pointer, or the focused element. */
  contextTarget: Element | null = null;

  private returnTo: HTMLElement | null = null;
  /** `showAt()` positioned the next opening (otherwise `show()` positions it at the start of the area). */
  private placed = false;
  private keyOpenedAt = -Infinity;
  private press?: { id: number; x: number; y: number; target: Element; timer: ReturnType<typeof setTimeout>; long: boolean };
  private suppressClickUntil = 0;

  /** It opens at the pointer: no sheet. */
  protected override get defaultSheet(): BkMenu["sheet"] { return "never"; }

  constructor() {
    super();
    this.disabled = false;
    this.fallbackNameKey = "contextMenu";
    // A tap that ended a long press must not also activate what is under the finger.
    this.addEventListener("click", (e) => {
      if (performance.now() > this.suppressClickUntil) return;
      this.suppressClickUntil = 0;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, { capture: true });
    // No browser menu over the menu itself.
    this.addEventListener("contextmenu", (e) => {
      if (this.panel && e.composedPath().includes(this.panel)) e.preventDefault();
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
  get items(): BkMenuItem[] {
    return super.items.filter((i) => {
      let top: Element = i;
      while (top.parentElement && top.parentElement !== this) top = top.parentElement;
      return top.slot !== "target";
    });
  }

  private get point() {
    return this.renderRoot?.querySelector<HTMLElement>(".anchor") ?? null;
  }

  /**
   * Opens the menu at a point in viewport coordinates (`clientX`/`clientY`), for `target`.
   * The focus moves to the menu, as after a right-click.
   */
  async showAt(x: number, y: number, target: Element | null = null) {
    const r = this.getBoundingClientRect();
    await this.openAt({ x: x - r.left, y: y - r.top, width: 0, height: 0 }, target, "pointer");
  }

  private async openAt(box: { x: number; y: number; width: number; height: number }, target: Element | null, from: "pointer" | "keyboard") {
    if (this.disabled) return;
    const active = deepActiveElement();
    if (this.open) {
      // Right-click elsewhere while open: move the menu, keep where focus goes back to.
      this.skipFocusRestore = true;
      const closed = new Promise((r) => this.addEventListener("close", r, { once: true }));
      this.hide();
      await closed;
    } else {
      this.returnTo = active instanceof HTMLElement && active !== document.body ? active : null;
    }
    await this.updateComplete;
    const point = this.point!;
    const s = point.style;
    s.insetInlineStart = "auto";
    s.left = `${box.x}px`;
    s.top = `${box.y}px`;
    s.width = `${box.width}px`;
    s.height = `${box.height}px`;
    this.panel!.dataset.at = from;
    this.contextTarget = target;
    this.placed = true;
    this.openFocus = from === "keyboard" ? "first" : "panel";
    this.show();
  }

  protected updated(changed: PropertyValues) {
    if (changed.has("open") && this.open && !this.placed) {
      // Opened with show() or `open`: at the start corner of the area.
      const s = this.point?.style;
      if (s) for (const p of ["left", "top", "width", "height", "inset-inline-start"]) s.removeProperty(p);
      if (this.panel) this.panel.dataset.at = "keyboard";
    }
    if (changed.has("open") && this.open) this.placed = false;
    if (changed.has("disabled") && this.disabled && this.open) this.hide();
    super.updated(changed);
  }

  protected get focusReturn() {
    return this.returnTo;
  }

  /** Focus in the area is not focus in the menu. */
  protected focusInPanel() {
    const a = deepActiveElement();
    return containsDeep(this, a) && !this.inTarget(a);
  }

  private inTarget(node: Node | null) {
    const area = this.renderRoot?.querySelector(".target");
    for (const el of area?.querySelector("slot")?.assignedElements({ flatten: true }) ?? []) if (containsDeep(el, node)) return true;
    return false;
  }

  /** The element in the light DOM that an event is for (retargeted out of nested shadow roots). */
  private static eventTarget(e: Event) {
    return e.target instanceof Element ? e.target : null;
  }

  private onContextMenu(e: MouseEvent) {
    if (this.disabled || e.defaultPrevented) return;
    e.preventDefault();
    // Shift+F10 and the ContextMenu key also fire `contextmenu`; the keydown opened the menu already.
    if (performance.now() - this.keyOpenedAt < 1000) return;
    const target = BkMenuContext.eventTarget(e);
    if (this.press) {
      // A long press (Android fires `contextmenu` for it): open when the finger lifts, so lifting
      // it doesn't light-dismiss the menu at once.
      this.press.long = true;
      return;
    }
    this.showAt(e.clientX, e.clientY, target);
  }

  private onKeydown(e: KeyboardEvent) {
    if (this.disabled || e.defaultPrevented) return;
    if (!(e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey))) return;
    const target = BkMenuContext.eventTarget(e);
    if (!target) return;
    e.preventDefault();
    e.stopPropagation(); // an outer context menu stays closed
    this.keyOpenedAt = performance.now();
    const r = target.getBoundingClientRect();
    const host = this.getBoundingClientRect();
    this.openAt({ x: r.left - host.left, y: r.top - host.top, width: r.width, height: r.height }, target, "keyboard");
  }

  private onPressStart(e: PointerEvent) {
    this.cancelPress();
    if (this.disabled || e.pointerType !== "touch" || !e.isPrimary || claimed.has(e)) return;
    claimed.add(e); // an outer context menu leaves this press to the inner one
    const target = BkMenuContext.eventTarget(e);
    if (!target) return;
    const press = { id: e.pointerId, x: e.clientX, y: e.clientY, target, long: false, timer: setTimeout(() => (press.long = true), LONG_PRESS) };
    this.press = press;
  }

  private onPressMove(e: PointerEvent) {
    const p = this.press;
    if (!p || p.id !== e.pointerId || p.long) return;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > MOVE_TOLERANCE) this.cancelPress();
  }

  private onPressEnd(e: PointerEvent) {
    const p = this.press;
    if (!p || p.id !== e.pointerId) return;
    this.cancelPress();
    if (!p.long) return;
    this.suppressClickUntil = performance.now() + 600;
    // After the pointerup's light dismiss has run.
    setTimeout(() => this.showAt(p.x, p.y, p.target));
  }

  private cancelPress() {
    if (this.press) clearTimeout(this.press.timer);
    this.press = undefined;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.cancelPress();
  }

  protected renderAnchor() {
    return html`<div class="target" part="target" @contextmenu=${this.onContextMenu} @keydown=${this.onKeydown}
        @pointerdown=${this.onPressStart} @pointermove=${this.onPressMove} @pointerup=${this.onPressEnd} @pointercancel=${this.onPressEnd}>
        <slot name="target"></slot>
      </div><span class="anchor" aria-hidden="true"></span>`;
  }
}

define("bk-menu-context", BkMenuContext);

declare global {
  interface HTMLElementTagNameMap { "bk-menu-context": BkMenuContext; }
}
