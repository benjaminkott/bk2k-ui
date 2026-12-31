import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import type { BkMenu } from "./bk-menu.js";
import "./bk-menu.js";
import { mutationObserver } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-menu-bar.js";
import "#bk/i18n/parts/de/components/bk-menu-bar.js";
import "#bk/i18n/parts/load/components/bk-menu-bar.js";
// end of texts

/**
 * A row of menus, the menubar of a desktop-style app (File, Edit, View). It follows the WAI-ARIA APG
 * "Menubar" pattern. It has layout and behaviour only: each child is a normal `<bk-menu>` with its
 * own panel, items, submenus and `select` event.
 *
 * ```html
 * <bk-menu-bar label="Application">
 *   <bk-menu>
 *     <bk-button slot="trigger" variant="ghost">File</bk-button>
 *     <bk-menu-item value="save" shortcut="Ctrl+S">Save</bk-menu-item>
 *   </bk-menu>
 *   <bk-menu>
 *     <bk-button slot="trigger" variant="ghost">Edit</bk-button>
 *     <bk-menu-item value="undo" shortcut="Ctrl+Z">Undo</bk-menu-item>
 *   </bk-menu>
 * </bk-menu-bar>
 * ```
 *
 * Keyboard: the bar is one Tab stop (roving tabindex; Tab moves focus to the title used last). ←/→ move
 * between the titles (wrapping). Home and End move to the first and the last title. ↓, ↑, Enter and Space
 * open a menu (see `<bk-menu>`). While a menu is open, ← and → inside it close it and open the
 * neighbour menu (an item with a submenu uses → for the submenu). Esc closes the menu and returns focus
 * to its title. Hover: when one menu is open, moving the pointer to another title opens that menu.
 * When no menu is open, hover has no effect.
 *
 * The titles are the `trigger` elements of the child menus. Use `<bk-button variant="ghost">` for them:
 * they have the hover, pressed and focus states of the button, and an open title shows `--bk-hover`.
 *
 * i18n keys: `menuBar` (name when there is no `label`).
 *
 * @slot - `<bk-menu>` elements.
 * @csspart base - The row of titles.
 * @cssprop --bk-menu-bar-gap - Space between the titles (default --bk-space-1).
 * @keyboard ←, → - Move between the titles (and between open menus).
 * @keyboard Home, End - Move to the first or last title.
 * @keyboard ↓, ↑, Enter, Space - Open the menu of the title.
 * @keyboard Escape - Close the menu and return focus to its title.
 * @a11y WAI-ARIA APG menubar: the bar is `role="menubar"`, each title is a `menuitem` with `aria-haspopup="menu"` and `aria-expanded`.
 * @tag bk-menu-bar
 */
export class BkMenuBar extends BkElement {
  static properties = {
    label: {},
  };

  /** Accessible name of the menubar (default: i18n `menuBar`; alternative: `aria-label`). */
  declare label: string;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();
  /** The title the user focused last; it has the Tab stop. */
  private active: HTMLElement | null = null;
  private observer = mutationObserver(() => this.syncItems());

  constructor() {
    super();
    this.label = "";
    this.internals.role = "menubar";
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusin", this.onFocusin);
    // `open` and `close` do not bubble, but they pass the capture phase.
    this.addEventListener("open", this.onOpen, true);
    this.addEventListener("close", this.onClose, true);
  }

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, attributes: true, attributeFilter: ["disabled", "hidden"], subtree: true });
    this.syncItems();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  static styles = [base, css`
    :host { display: block; }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-menu-bar-gap, var(--bk-space-1)); }
    /* The open title looks pressed. */
    ::slotted(bk-menu[open]) { --bk-button-ghost-bg: var(--bk-hover); }
  `];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.internals.ariaLabel = this.label || this.i18n.t("menuBar");
  }

  /** The menus of the bar. */
  private get menus() {
    return [...this.children].filter((el): el is BkMenu => el.localName === "bk-menu" && !(el as HTMLElement).hidden);
  }

  private titleOf(menu: BkMenu) {
    return menu.querySelector<HTMLElement>(':scope > [slot="trigger"]');
  }

  /** The titles in order, without disabled ones. */
  private get titles() {
    return this.menus.map((m) => this.titleOf(m)).filter((t): t is HTMLElement => !!t && !t.hasAttribute("disabled"));
  }

  private menuOf(title: Element | null) {
    return this.menus.find((m) => this.titleOf(m) === title);
  }

  private get openMenu() {
    return this.menus.find((m) => m.open);
  }

  /** Roving tabindex and the menuitem role on the titles. */
  private syncItems(chosen?: HTMLElement) {
    if (chosen) this.active = chosen;
    const titles = this.titles;
    const active = this.active && titles.includes(this.active) ? this.active : titles[0] ?? null;
    for (const t of titles) {
      if (t.getAttribute("role") !== "menuitem") t.setAttribute("role", "menuitem");
      const tab = t === active ? 0 : -1;
      if (t.tabIndex !== tab) t.tabIndex = tab;
    }
    for (const m of this.menus) if (m.getAttribute("role") !== "none") m.setAttribute("role", "none");
    for (const el of this.querySelectorAll(":not(:defined)")) customElements.whenDefined(el.localName).then(() => this.syncItems());
  }

  /** Focuses the title used last, or the first one. */
  focus(options?: FocusOptions) {
    const titles = this.titles;
    (this.active && titles.includes(this.active) ? this.active : titles[0])?.focus(options);
  }

  private titleFromEvent(e: Event) {
    const titles = this.titles;
    return e.composedPath().find((n): n is HTMLElement => titles.includes(n as HTMLElement)) ?? null;
  }

  private onFocusin = (e: FocusEvent) => {
    const title = this.titleFromEvent(e);
    if (title && title !== this.active) this.syncItems(title);
  };

  /** A menu is open: hovering another title switches to it. */
  private armed = false;

  private onOpen = () => { this.armed = true; };

  private onClose = () => {
    // A switch closes one menu and opens the next: wait to see whether another is open.
    setTimeout(() => { this.armed = !!this.openMenu; }, 0);
  };

  /** Closes the open menu and opens `target`; `focusMenu` moves focus to its first item, else to its title. */
  private switchTo(target: BkMenu, focusMenu: boolean) {
    const title = this.titleOf(target);
    const current = this.openMenu;
    if (current === target) return;
    title?.focus();
    if (title) this.syncItems(title);
    current?.hide();
    if (focusMenu) target.show();
    else {
      target.show();
      queueMicrotask(() => title?.focus());
    }
  }

  private onKeydown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const rtl = this.matches(":dir(rtl)");
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    const menus = this.menus.filter((m) => { const t = this.titleOf(m); return !!t && !t.hasAttribute("disabled"); });
    if (!menus.length) return;
    const title = this.titleFromEvent(e);
    // Inside an open menu (not a submenu, which stops these keys itself): switch to the neighbour menu.
    if (!title) {
      const open = this.openMenu;
      if (!open || (e.key !== next && e.key !== prev)) return;
      e.preventDefault();
      const at = menus.indexOf(open);
      this.switchTo(menus[(at + (e.key === next ? 1 : -1) + menus.length) % menus.length], true);
      return;
    }
    const titles = this.titles;
    const at = titles.indexOf(title);
    const target = e.key === next ? titles[(at + 1) % titles.length]
      : e.key === prev ? titles[(at - 1 + titles.length) % titles.length]
      : e.key === "Home" ? titles[0]
      : e.key === "End" ? titles[titles.length - 1] : null;
    if (!target) return;
    e.preventDefault();
    const open = this.openMenu;
    if (open) {
      const menu = this.menuOf(target);
      if (menu) this.switchTo(menu, true);
      return;
    }
    this.syncItems(target);
    target.focus();
  };

  private onPointerOver = (e: PointerEvent) => {
    if (e.pointerType === "touch" || !this.armed) return;
    const title = this.titleFromEvent(e);
    const menu = this.menuOf(title);
    if (menu && !menu.open && title && !title.hasAttribute("disabled")) this.switchTo(menu, false);
  };

  render() {
    return html`<div class="row" part="base" @pointerover=${this.onPointerOver}><slot @slotchange=${() => this.syncItems()}></slot></div>`;
  }
}

define("bk-menu-bar", BkMenuBar);

declare global {
  interface HTMLElementTagNameMap { "bk-menu-bar": BkMenuBar; }
}
