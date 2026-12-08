import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { navLook } from "./bk-nav-item.js";
import "./bk-nav-group.js";
import "./bk-nav-divider.js";
import "#bk/i18n/parts/en/components/bk-nav.js";
import "#bk/i18n/parts/de/components/bk-nav.js";
import "#bk/i18n/parts/load/components/bk-nav.js";
class BkNav extends LitElement {
  static properties = {
    label: {},
    orientation: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    collapsed: { type: Boolean },
    drawer: { type: Boolean, attribute: false }
  };
  /** Effective tab-row layout: horizontal and not in a drawer. */
  get horizontal() {
    return this.orientation === "horizontal" && !this.drawer;
  }
  /** Effective rail: collapsed, vertical and not in a drawer. */
  get rail() {
    return this.collapsed && !this.horizontal && !this.drawer;
  }
  i18n = new LocalizeController(this);
  /** The states `collapsed` and `drawer`: the host has only the attributes of the app. */
  internals = this.attachInternals();
  checkTimer;
  iconTimer;
  /** The nav reported its items without an icon: one warning per nav. */
  iconsWarned = false;
  /** The accessible name of the landmark. */
  get landmarkName() {
    return this.label || this.i18n.t("mainNavigation");
  }
  constructor() {
    super();
    this.label = "";
    this.collapsed = false;
    this.orientation = "vertical";
    this.variant = "underline";
    this.drawer = false;
  }
  static styles = [base, css`
    :host { display: block; }
    .list { display: flex; flex-direction: column; gap: var(--bk-nav-gap, var(--bk-row-spacing)); margin: 0; padding: 0; }
    /* A menu among the items (an appearance menu) is one row: its bk-nav-item trigger fills the row like the items. */
    ::slotted(bk-menu) { display: block; --_bk-popover-anchor-display: grid; }
    /* A fixed box (from bk-shell-app): the nav centres the items in it from the first frame, so they stay put while the rail animates. */
    :host(:state(collapsed):not([orientation="horizontal"]):not(:state(drawer))) .list { align-items: center; inline-size: var(--bk-nav-rail-size, 100%); }
    :host([orientation="horizontal"]:not(:state(drawer))) .list {
      flex-direction: row; align-items: center; gap: var(--bk-nav-horizontal-gap, var(--bk-space-2));
    }
    /* The variants hand the mark of the current item to the items and groups of the row (they read it only when horizontal). */
    :host([variant="pills"]), :host([variant="solid"]), :host([variant="text"]) { --_bk-nav-mark-bar: none; }
    :host([variant="pills"]) {
      --_bk-nav-mark-bg: var(--bk-nav-pill-bg, var(--bk-accent-soft)); --_bk-nav-mark-fg: var(--bk-nav-pill-fg, var(--bk-accent-text));
      --_bk-nav-mark-radius: var(--bk-nav-pill-radius, var(--bk-radius-full));
    }
    :host([variant="solid"]) {
      --_bk-nav-mark-bg: var(--bk-nav-solid-bg, var(--bk-accent-solid)); --_bk-nav-mark-fg: var(--bk-nav-solid-fg, var(--bk-on-accent));
    }
    :host([variant="text"]) { --_bk-nav-mark-fg: var(--bk-nav-text-fg, var(--bk-accent-text)); }
  `];
  willUpdate(changed) {
    super.willUpdate(changed);
    for (const state of ["collapsed", "drawer"]) {
      if (this[state])
        this.internals.states.add(state);
      else
        this.internals.states.delete(state);
    }
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("collapsed") || changed.has("orientation") || changed.has("drawer"))
      this.syncLook();
    if (changed.has("label"))
      this.checkName();
    if (changed.has("collapsed"))
      this.checkIcons();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.checkTimer);
    clearTimeout(this.iconTimer);
  }
  /** Warns once when a nav that can collapse to a rail has items without an icon (after the page settled). */
  checkIcons() {
    if (this.iconsWarned)
      return;
    clearTimeout(this.iconTimer);
    this.iconTimer = setTimeout(() => {
      if (!this.isConnected || this.iconsWarned || this.horizontal)
        return;
      const slot = this.closest("bk-shell-app > [slot]")?.getAttribute("slot") ?? "";
      if (!this.collapsed && !["sidebar-header", "sidebar", "sidebar-footer"].includes(slot))
        return;
      const bare = [...this.querySelectorAll("bk-nav-item")].filter((el) => !el.icon && !el.querySelector(':scope > [slot="start"]') && !el.parentElement?.closest("bk-nav-group[icon]"));
      if (!bare.length)
        return;
      this.iconsWarned = true;
      const [has, show, its] = bare.length === 1 ? ["item has", "it shows", "its"] : ["items have", "they show", "their"];
      console.warn(`<bk-nav>: ${bare.length} ${has} no icon; in the rail ${show} the first letter of ${its} label. Give each item an icon.`, bare);
    }, 100);
  }
  /** Warns once per name when another nav of the document has the same name (after the page settled). */
  checkName() {
    clearTimeout(this.checkTimer);
    this.checkTimer = setTimeout(() => {
      if (!this.isConnected)
        return;
      const name = this.landmarkName;
      const same = [...document.querySelectorAll("bk-nav")].filter((n) => n.landmarkName === name);
      if (same.length < 2 || same[0] !== this || warned.has(name))
        return;
      warned.add(name);
      console.warn(`bk-nav: ${same.length} navigation landmarks are named "${name}". Give each <bk-nav> its own label.`, same);
    }, 100);
  }
  /** Sets the rail and horizontal state on every item, group and divider (also ones nested in groups, see navLook). */
  syncLook() {
    for (const el of this.querySelectorAll("bk-nav-item, bk-nav-group, bk-nav-divider")) {
      if (el.localName === "bk-nav-divider")
        Object.assign(el, { horizontal: this.horizontal });
      else
        Object.assign(el, navLook(el));
    }
  }
  onSlot = () => {
    this.syncLook();
    this.checkIcons();
  };
  render() {
    return html`<nav part="nav" aria-label=${this.label || this.i18n.t("mainNavigation")}>
      <div class="list" part="list" role="list"><slot @slotchange=${this.onSlot}></slot></div>
    </nav>`;
  }
}
const warned = /* @__PURE__ */ new Set();
define("bk-nav", BkNav);
export {
  BkNav
};
//# sourceMappingURL=bk-nav.js.map
