import { LitElement, css, html } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-menu.js";
import { mutationObserver } from "../internal/server.js";
import "#bk/i18n/parts/en/components/bk-menu-bar.js";
import "#bk/i18n/parts/de/components/bk-menu-bar.js";
import "#bk/i18n/parts/load/components/bk-menu-bar.js";
class BkMenuBar extends LitElement {
  static properties = {
    label: {}
  };
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
  /** The title the user focused last; it has the Tab stop. */
  active = null;
  observer = mutationObserver(() => this.syncItems());
  constructor() {
    super();
    this.label = "";
    this.internals.role = "menubar";
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusin", this.onFocusin);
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
  willUpdate(changed) {
    super.willUpdate(changed);
    this.internals.ariaLabel = this.label || this.i18n.t("menuBar");
  }
  /** The menus of the bar. */
  get menus() {
    return [...this.children].filter((el) => el.localName === "bk-menu" && !el.hidden);
  }
  titleOf(menu) {
    return menu.querySelector(':scope > [slot="trigger"]');
  }
  /** The titles in order, without disabled ones. */
  get titles() {
    return this.menus.map((m) => this.titleOf(m)).filter((t) => !!t && !t.hasAttribute("disabled"));
  }
  menuOf(title) {
    return this.menus.find((m) => this.titleOf(m) === title);
  }
  get openMenu() {
    return this.menus.find((m) => m.open);
  }
  /** Roving tabindex and the menuitem role on the titles. */
  syncItems(chosen) {
    if (chosen)
      this.active = chosen;
    const titles = this.titles;
    const active = this.active && titles.includes(this.active) ? this.active : titles[0] ?? null;
    for (const t of titles) {
      if (t.getAttribute("role") !== "menuitem")
        t.setAttribute("role", "menuitem");
      const tab = t === active ? 0 : -1;
      if (t.tabIndex !== tab)
        t.tabIndex = tab;
    }
    for (const m of this.menus)
      if (m.getAttribute("role") !== "none")
        m.setAttribute("role", "none");
    for (const el of this.querySelectorAll(":not(:defined)"))
      customElements.whenDefined(el.localName).then(() => this.syncItems());
  }
  /** Focuses the title used last, or the first one. */
  focus(options) {
    const titles = this.titles;
    (this.active && titles.includes(this.active) ? this.active : titles[0])?.focus(options);
  }
  titleFromEvent(e) {
    const titles = this.titles;
    return e.composedPath().find((n) => titles.includes(n)) ?? null;
  }
  onFocusin = (e) => {
    const title = this.titleFromEvent(e);
    if (title && title !== this.active)
      this.syncItems(title);
  };
  /** A menu is open: hovering another title switches to it. */
  armed = false;
  onOpen = () => {
    this.armed = true;
  };
  onClose = () => {
    setTimeout(() => {
      this.armed = !!this.openMenu;
    }, 0);
  };
  /** Closes the open menu and opens `target`; `focusMenu` moves focus to its first item, else to its title. */
  switchTo(target, focusMenu) {
    const title = this.titleOf(target);
    const current = this.openMenu;
    if (current === target)
      return;
    title?.focus();
    if (title)
      this.syncItems(title);
    current?.hide();
    if (focusMenu)
      target.show();
    else {
      target.show();
      queueMicrotask(() => title?.focus());
    }
  }
  onKeydown = (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
      return;
    const rtl = this.matches(":dir(rtl)");
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    const menus = this.menus.filter((m) => {
      const t = this.titleOf(m);
      return !!t && !t.hasAttribute("disabled");
    });
    if (!menus.length)
      return;
    const title = this.titleFromEvent(e);
    if (!title) {
      const open2 = this.openMenu;
      if (!open2 || e.key !== next && e.key !== prev)
        return;
      e.preventDefault();
      const at2 = menus.indexOf(open2);
      this.switchTo(menus[(at2 + (e.key === next ? 1 : -1) + menus.length) % menus.length], true);
      return;
    }
    const titles = this.titles;
    const at = titles.indexOf(title);
    const target = e.key === next ? titles[(at + 1) % titles.length] : e.key === prev ? titles[(at - 1 + titles.length) % titles.length] : e.key === "Home" ? titles[0] : e.key === "End" ? titles[titles.length - 1] : null;
    if (!target)
      return;
    e.preventDefault();
    const open = this.openMenu;
    if (open) {
      const menu = this.menuOf(target);
      if (menu)
        this.switchTo(menu, true);
      return;
    }
    this.syncItems(target);
    target.focus();
  };
  onPointerOver = (e) => {
    if (e.pointerType === "touch" || !this.armed)
      return;
    const title = this.titleFromEvent(e);
    const menu = this.menuOf(title);
    if (menu && !menu.open && title && !title.hasAttribute("disabled"))
      this.switchTo(menu, false);
  };
  render() {
    return html`<div class="row" part="base" @pointerover=${this.onPointerOver}><slot @slotchange=${() => this.syncItems()}></slot></div>`;
  }
}
define("bk-menu-bar", BkMenuBar);
export {
  BkMenuBar
};
//# sourceMappingURL=bk-menu-bar.js.map
