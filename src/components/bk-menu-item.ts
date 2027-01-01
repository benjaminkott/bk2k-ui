import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { showAnchored } from "../internal/anchor.js";
import { SlotController, ChildrenController } from "../internal/slots.js";
import { base, popupMotion, popupSurface, srOnly } from "../internal/styles.js";
import { ariaKeyShortcuts, isKeys } from "../shortcuts.js";
import "./bk-icon.js";
import "./bk-kbd.js";
import { lightDom } from "../internal/server.js";
import { ownText } from "../internal/own-text.js";
import { emitDetail } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/chevron-right.js";
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/external.js";
import "../icons/set/label.js";
import "../icons/set/menu.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-menu-item.js";
import "#bk/i18n/parts/de/components/bk-menu-item.js";
// end of texts

export type { NavigateDetail } from "../internal/link.js";

export interface MenuItemRemoveDetail {
  /** The `value` of the item (or its label text when it has none). */
  value: string;
  item: BkMenuItem;
}

/** Items with an open submenu. A menu asks them whether the pointer moves towards the submenu. */
const openSubmenus = new Set<BkMenuItem>();
/** Delay before a hovered item opens its submenu, and before the submenu closes after the pointer leaves the item. */
const HOVER_DELAY = 150;
/** Time that a pointer may rest inside the hover-intent triangle before the submenu closes. */
const INTENT_DELAY = 300;

type Point = { x: number; y: number };
const side = (p: Point, a: Point, b: Point) => (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y);
/** Whether `p` is inside the triangle `a`, `b`, `c`. */
function inTriangle(p: Point, a: Point, b: Point, c: Point) {
  const d1 = side(p, a, b);
  const d2 = side(p, b, c);
  const d3 = side(p, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}

/**
 * One entry of a `<bk-menu-list>` (and so of a `<bk-menu>`, which shows the list in a popover).
 *
 * A plain item is a `menuitem`. `type="checkbox"` and `type="radio"` make it a
 * `menuitemcheckbox` or `menuitemradio` that shows a check while `checked` (radio items with the
 * same `name` in one menu exclude each other). With `href`, it is a real link, so middle-click and
 * "open in new tab" work. The keyboard skips disabled items, and the user cannot choose them.
 *
 * `disabled-reason` turns the item off and says why ("Not available on this device yet"), as on `<bk-button>`. The reason
 * takes the place of the second line. The keyboard reaches the item, so a screen reader reads the reason with it.
 * Use `disabled` only where the reason is clear without a text.
 *
 * `current` marks the entry for what is open or entered now (the page you are on, the
 * folder typed in a field above the list). The item gets the selected background and `aria-current`.
 * Unlike `checked`, it is not a choice that the item toggles.
 *
 * A click on the item (or Enter/Space while it has the focus) fires a native `click` on the item and a `select`
 * event on the list. The event continues to bubble through a menu that contains the list.
 *
 * `description` (or the `description` slot, for richer content such as a status dot and text) is a
 * second, quieter line under the label. It wraps when the menu is narrower. A filtering `<bk-menu>` also searches it. In a list with
 * `variant="tiles"`, the item is a tile: its `preview` (a small picture of the choice) is above the label,
 * and the label is the caption.
 *
 * A link with `target="_blank"` shows the `external` icon after the label, and a screen reader hears "(opens in a new
 * tab)" (i18n `opensInNewTab`). To hide the icon, set `bk-menu-item::part(new-tab) { display: none }`; the text stays.
 *
 * **Submenu**: a `<bk-menu-list>` in the `submenu` slot makes the item a submenu parent. It shows a chevron at
 * its end and `aria-haspopup="menu"` + `aria-expanded`. →, Enter and Space open the submenu and focus its first item
 * (← in RTL). ← or Esc inside the submenu close it and return to the parent item. When the user hovers the item, the submenu opens after a short
 * delay. A pointer that moves diagonally towards the submenu does not close it (hover intent). Choosing an item of
 * the submenu fires `select` like any item. Choosing the parent only opens the submenu. It works in `<bk-menu>` and in an inline
 * `<bk-menu-list>`. The submenu is an overlay panel beside the item.
 *
 * **Removable**: `removable` adds a remove button at the end of the row, for example for each entry of a history.
 * A click on it, or the Delete key on the focused item, fires `remove` (bubbles, composed). The click does not choose
 * the item. The app removes the item; the list first moves the focus to the next item. The button is a pointer target
 * only (a menu item cannot contain a control): the keyboard uses Delete. The item announces this with
 * `aria-keyshortcuts="Delete"` and the description "Press Delete to remove".
 *
 * @slot - Label.
 * @slot submenu - A `<bk-menu-list>` that opens beside the item.
 * @slot description - Second line under the label instead of `description`.
 * @slot preview - Picture of the choice. It shows in a `variant="tiles"` list.
 * @slot start - Leading content instead of `icon`, centred in the icon column. A status dot aligns with the icons of
 *   other items and with the picture of a `<bk-menu-label>`.
 * @slot end - Trailing content instead of `shortcut`, for example a `<bk-chip>`.
 * @csspart submenu - The overlay panel of the submenu.
 * @csspart chevron - The chevron of an item with a submenu.
 * @csspart item - The focusable row (a `<div>`, or an `<a>` with `href`).
 * @csspart check - The check mark of checkbox and radio items.
 * @csspart shortcut - The shortcut hint (a `<bk-kbd>` for keys).
 * @csspart description - The second line (the `disabled-reason` while the item has one).
 * @csspart preview - The box around the preview of a tile.
 * @csspart remove - The remove button of a `removable` item.
 * @csspart new-tab - The icon after the label of a link with `target="_blank"`.
 * @cssprop --bk-menu-item-height - Minimum height (default --bk-row-height).
 * @cssprop --bk-menu-item-start-size - Minimum width of the `start` column (default --bk-icon-sm, the icon size).
 * @cssprop --bk-menu-item-padding - Padding (default the row padding of the menu, --bk-row-pad-inline inline).
 * @cssprop --bk-menu-item-padding-end - Inline end padding (default --bk-row-pad-inline; for a checkbox or radio item
 *   that value plus the check column, so the end mirrors the start).
 * @cssprop --bk-menu-item-gap - Gap between icon, label and shortcut (default --bk-row-gap).
 * @cssprop --bk-menu-item-radius - Corner radius (default --bk-row-radius).
 * @cssprop --bk-menu-item-font-size - Text size (default --bk-text-md).
 * @cssprop --bk-menu-item-fg - Text colour (default --bk-text).
 * @cssprop --bk-menu-item-icon-color - Icon colour (default --bk-text-muted).
 * @cssprop --bk-menu-item-hover-bg - Background of the hovered or focused (highlighted) item (default --bk-hover).
 * @cssprop --bk-menu-item-pressed-bg - Background while pressed (default --bk-pressed).
 * @cssprop --bk-menu-item-current-bg - Background of the `current` item (default --bk-selected).
 * @cssprop --bk-menu-item-check-color - Check mark colour (default --bk-accent-text).
 * @cssprop --bk-menu-item-shortcut-color - Shortcut text colour (default --bk-text-muted).
 * @cssprop --bk-menu-item-danger-fg - Text colour of `tone="danger"` (default --bk-menu-item-fg).
 * @cssprop --bk-menu-item-danger-icon-color - Icon colour of `tone="danger"` (default --bk-danger-text).
 * @cssprop --bk-menu-item-description-color - Colour of the second line (default --bk-text-muted).
 * @cssprop --bk-menu-item-description-font-size - Size of the second line (default --bk-text-sm).
 * @cssprop --bk-menu-item-tile-padding - Padding of a tile (default --bk-space-1-5).
 * @cssprop --bk-menu-submenu-bg - Background of the submenu panel (default --bk-menu-bg, else --bk-layer-overlay-bg).
 * @cssprop --bk-menu-submenu-border - Border colour of the submenu panel (default --bk-menu-border).
 * @cssprop --bk-menu-submenu-radius - Corner radius of the submenu panel (default --bk-menu-radius).
 * @cssprop --bk-menu-submenu-shadow - Shadow of the submenu panel (default --bk-menu-shadow).
 * @cssprop --bk-menu-submenu-padding - Padding of the submenu panel (default --bk-menu-padding, else --bk-space-1).
 * @cssprop --bk-menu-submenu-offset - Gap between the item and its submenu, read when the submenu opens (default --bk-space-1).
 * @cssprop --bk-menu-submenu-min-width - Minimum width of the submenu panel (default --bk-popup-min-width).
 * @cssprop --bk-menu-submenu-max-height - Maximum height before the submenu scrolls (default --bk-popup-height-md).
 * @cssprop --bk-menu-item-chevron-color - Colour of the submenu chevron (default --bk-text-muted).
 * @cssprop --bk-menu-item-danger-hover-bg - Hovered or focused background of `tone="danger"` (default --bk-menu-item-hover-bg).
 * @cssprop --bk-menu-item-new-tab-size - Size of the icon of a link with `target="_blank"` (default --bk-icon-xs).
 * @cssprop --bk-menu-item-remove-size - Size of the remove button (default --bk-space-6).
 * @cssprop --bk-menu-item-remove-fg - Colour of the remove button (default --bk-text-muted).
 * @cssprop --bk-menu-item-remove-hover-bg - Background of the hovered remove button (default --bk-hover).
 * @fires {MouseEvent} click - Native click. Does not fire while the item is disabled or has a `disabled-reason`.
 * @fires {CustomEvent<MenuItemRemoveDetail>} remove - The user removes a `removable` item (remove button or Delete). Bubbles, composed; `detail` is `{ value, item }`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. The event bubbles, is composed and is cancelable. `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-menu-item
 * @keyboard → - Open the submenu and move to its first item. The arrow follows the writing direction.
 * @keyboard ←, Escape - In the submenu: close the submenu and return to its item.
 * @keyboard Delete - On a `removable` item: fire `remove`.
 */
export class BkMenuItem extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    value: {},
    icon: {},
    tone: { reflect: true, useDefault: true },
    type: { reflect: true, useDefault: true },
    checked: { type: Boolean, reflect: true },
    current: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    disabledReason: { attribute: "disabled-reason", reflect: true },
    name: {},
    href: {},
    target: {},
    rel: {},
    download: {},
    shortcut: {},
    description: {},
    tile: { type: Boolean, reflect: true },
    removable: { type: Boolean, reflect: true },
    removeLabel: { attribute: "remove-label" },
    tabStop: { attribute: false },
    expanded: { state: true },
  };

  /** The menu passes it in the `select` event. It defaults to the label text. */
  declare value: string;
  /** Leading icon name. */
  declare icon: string | undefined;
  /** `danger` for destructive actions: the icon is red. Give the item an `icon`. */
  declare tone: "neutral" | "danger";
  /** `item` (default), `checkbox` or `radio`. */
  declare type: "item" | "checkbox" | "radio";
  /** Check state of checkbox and radio items. */
  declare checked: boolean;
  /** Marks the entry for what is open or entered now. It sets the selected background and `aria-current`. */
  declare current: boolean;
  /** Disables the item: no focus, no activation. */
  declare disabled: boolean;
  /** Turns the item off and says why, in the place of the second line. The keyboard still reaches the item. */
  declare disabledReason: string | undefined;
  /** Radio group: radio items with the same name exclude each other. */
  declare name: string;
  /** Turns the item into a link. */
  declare href: string | undefined;
  /** Link target. The item passes it to the inner `<a>` when `href` is set. */
  declare target: string | undefined;
  /** Link `rel`. The item passes it to the inner `<a>` when `href` is set. */
  declare rel: string | undefined;
  /** File name for a download. The item passes it to the inner `<a>` when `href` is set. */
  declare download: string | undefined;
  /**
   * Keyboard shortcut hint at the end of the row. A key combination such as `Mod+E`, or one named key such as
   * `Delete` or `F2`, renders as platform-aware keycaps (⌘E on a Mac, Ctrl E on other systems) and sets
   * `aria-keyshortcuts`. Any other text (`⌘E`) shows as it is. The hint is for display only. Bind the keys with `onShortcut`.
   */
  declare shortcut: string | undefined;
  /** Second line under the label. */
  declare description: string | undefined;
  /** Shows a remove button; the item fires `remove` on it and on Delete. */
  declare removable: boolean;
  /** Name of the remove button (default "Remove {item}"). */
  declare removeLabel: string | undefined;
  /** Tile look. A `variant="tiles"` list sets it. Do not set it yourself. */
  declare tile: boolean;
  /** The list that contains the item sets it: this item is the Tab stop of the list (roving tabindex). */
  declare tabStop: boolean;

  /** The submenu is open. */
  private declare expanded: boolean;

  private readonly internals: ElementInternals;
  private slots = new SlotController(this);
  private stopAnchor: (() => void) | undefined;
  private openTimer = 0;
  private closeTimer = 0;
  /** The last pointer position over the row, and the near edge of the submenu. They form the hover-intent triangle. */
  private lastPoint: Point | null = null;
  private edge: [Point, Point] | null = null;
  private owner: Element | null = null;

  private links = new LinkController(this);
  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.value = "";
    this.tone = "neutral";
    this.type = "item";
    this.checked = false;
    this.current = false;
    this.disabled = false;
    this.name = "";
    this.tile = false;
    this.removable = false;
    this.tabStop = false;
    this.expanded = false;
    // The inner row carries the menuitem role; the host is only structure.
    this.internals = this.attachInternals();
    this.internals.role = "none";
    this.addEventListener("click", (e) => {
      if (!this.inactive) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    });
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusout", this.onFocusout);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.closeSubmenu();
  }

  /** Whether the user cannot choose the item: `disabled` or `disabled-reason`. */
  get inactive() {
    return this.disabled || !!this.disabledReason;
  }

  /** Whether the item has a submenu. */
  get hasSubmenu() {
    return this.slots.has("submenu");
  }

  /** Whether the submenu is open. */
  get submenuOpen() {
    return this.expanded;
  }

  private get submenuPanel() {
    return this.renderRoot?.querySelector<HTMLElement>(".submenu") ?? null;
  }

  private get submenuList() {
    return this.querySelector<HTMLElement & { focusItem(which: "first" | "last"): boolean }>(":scope > [slot=\"submenu\"]");
  }

  /** Opens the submenu beside the item. `focus` moves the focus into it (`first` or `last` item). `none` leaves the focus where it is. */
  openSubmenu(focus: "first" | "last" | "none" = "first") {
    if (!this.hasSubmenu || this.inactive) return;
    clearTimeout(this.openTimer);
    clearTimeout(this.closeTimer);
    if (!this.expanded) {
      const panel = this.submenuPanel;
      const row = this.control;
      if (!panel || !row) return;
      this.expanded = true;
      this.stopAnchor = showAnchored(panel, row, { placement: "end-start" });
      openSubmenus.add(this);
      document.addEventListener("pointermove", this.onDocumentPointerMove, { passive: true });
      // A menu that closes takes its submenus with it (a manual popover does not close with its ancestor).
      this.owner = this.parentElement?.closest("bk-menu, bk-popover") ?? null;
      this.owner?.addEventListener("close", this.onOwnerClose);
    }
    if (focus !== "none") this.submenuList?.focusItem(focus);
  }

  /** Closes the submenu. `returnFocus` moves the focus back to the item. */
  closeSubmenu(returnFocus = false) {
    clearTimeout(this.openTimer);
    clearTimeout(this.closeTimer);
    this.lastPoint = this.edge = null;
    if (this.expanded) {
      this.expanded = false;
      this.stopAnchor?.();
      this.stopAnchor = undefined;
      const panel = this.submenuPanel;
      if (panel?.matches(":popover-open")) panel.hidePopover();
      openSubmenus.delete(this);
      document.removeEventListener("pointermove", this.onDocumentPointerMove);
      this.owner?.removeEventListener("close", this.onOwnerClose);
      this.owner = null;
      for (const nested of this.querySelectorAll<BkMenuItem>("bk-menu-item")) nested.closeSubmenu();
    }
    if (returnFocus) this.focus();
  }

  private onOwnerClose = () => this.closeSubmenu();

  /** Whether a pointer outside this item moves towards its open submenu (inside the hover-intent triangle). */
  private transit(p: Point) {
    if (!this.lastPoint || !this.expanded) return false;
    if (!this.edge) {
      // Read once, when the pointer leaves: the near edge of the submenu.
      const r = this.submenuPanel!.getBoundingClientRect();
      const x = getComputedStyle(this).direction === "rtl" ? r.right : r.left;
      this.edge = [{ x, y: r.top }, { x, y: r.bottom }];
    }
    return inTriangle(p, this.lastPoint, this.edge[0], this.edge[1]);
  }

  /** A menu asks this before its highlight follows the pointer. It is true while the pointer moves towards an open submenu. */
  static pointerInTransit(e: PointerEvent) {
    for (const item of openSubmenus) if (!e.composedPath().includes(item) && item.transit({ x: e.clientX, y: e.clientY })) return true;
    return false;
  }

  private onDocumentPointerMove = (e: PointerEvent) => {
    const p = { x: e.clientX, y: e.clientY };
    if (e.composedPath().includes(this)) {
      // On the row or in the submenu: stay open. The row records where the pointer leaves from.
      clearTimeout(this.closeTimer);
      this.edge = null;
      if (e.composedPath().includes(this.control!)) this.lastPoint = p;
      return;
    }
    clearTimeout(this.closeTimer);
    this.closeTimer = window.setTimeout(() => this.closeSubmenu(), this.transit(p) ? INTENT_DELAY : HOVER_DELAY / 3);
  };

  private onRowPointerEnter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !this.hasSubmenu || this.inactive || this.expanded) return;
    clearTimeout(this.openTimer);
    this.openTimer = window.setTimeout(() => this.openSubmenu("none"), HOVER_DELAY);
  };

  private onRowPointerLeave = () => clearTimeout(this.openTimer);

  private onKeydown = (e: KeyboardEvent) => {
    if (e.key === "Delete" && this.removable && !this.inactive && !e.defaultPrevented && this.control && e.composedPath()[0] === this.control) {
      e.preventDefault();
      this.requestRemove();
      return;
    }
    if (!this.hasSubmenu || this.inactive || e.defaultPrevented) return;
    const rtl = this.matches(":dir(rtl)");
    const open = rtl ? "ArrowLeft" : "ArrowRight";
    const close = rtl ? "ArrowRight" : "ArrowLeft";
    const fromRow = !!this.control && e.composedPath().includes(this.control);
    if (fromRow) {
      if (e.key === open) {
        e.preventDefault();
        e.stopPropagation();
        this.openSubmenu("first");
      } else if (e.key === close && this.expanded) {
        e.preventDefault();
        e.stopPropagation();
        this.closeSubmenu();
      }
    } else if (this.expanded && (e.key === close || e.key === "Escape")) {
      e.preventDefault(); // the submenu closes; the menu around it sees `defaultPrevented` and stays open
      if (e.key !== "Escape") e.stopPropagation();
      this.closeSubmenu(true);
    }
  };

  private onFocusout = (e: FocusEvent) => {
    const to = e.relatedTarget as Node | null;
    if (!this.expanded || !to || this.contains(to)) return;
    this.closeSubmenu();
  };

  /** The label text for typeahead (without the content of the named slots). */
  get text() {
    return ownText(this).replace(/\s+/g, " ").trim();
  }

  /** The second line as text: `description` or the description slot. */
  get descriptionText() {
    const slotted = lightDom(this)?.querySelector(':scope > [slot="description"]');
    return (this.disabledReason || this.description || slotted?.textContent || "").replace(/\s+/g, " ").trim();
  }

  /** `value`, or the label text when no value is set. */
  get effectiveValue() {
    return this.value || this.text;
  }

  private get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".item") ?? null;
  }

  focus(options?: FocusOptions) {
    const c = this.control;
    if (c) c.focus(options);
    else super.focus(options);
  }

  /** Asks to remove the item: fires `remove`. Does nothing unless the item is `removable` and enabled. */
  requestRemove() {
    if (!this.removable || this.inactive) return;
    emitDetail<MenuItemRemoveDetail>(this, "remove", { value: this.effectiveValue, item: this });
  }

  /** A click on the remove button removes the item and does not choose it. */
  private onRemoveClick = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    this.requestRemove();
  };

  /** Clicks the inner row, so a link item navigates like a real link. */
  click() {
    const c = this.control;
    if (c) c.click();
    else super.click();
  }

  static styles = [base, srOnly, popupSurface, popupMotion, css`
    :host {
      display: block;
      --_bk-menu-item-fg: var(--bk-menu-item-fg, var(--bk-text));
      --_bk-menu-item-icon: var(--bk-menu-item-icon-color, var(--bk-text-muted));
      --_bk-menu-item-highlight: var(--bk-menu-item-hover-bg, var(--bk-hover));
    }
    :host([tone="danger"]) {
      /* Only the icon is red: the label stays as easy to read as the others, also on the hover and the press. */
      --_bk-menu-item-fg: var(--bk-menu-item-danger-fg, var(--bk-menu-item-fg, var(--bk-text)));
      --_bk-menu-item-icon: var(--bk-menu-item-danger-icon-color, var(--bk-danger-text));
      --_bk-menu-item-highlight: var(--bk-menu-item-danger-hover-bg, var(--bk-menu-item-hover-bg, var(--bk-hover)));
    }
    /* A containing block: the text for a screen reader (sr-only) does not escape it and scroll the menu. */
    .item {
      position: relative; display: flex; align-items: center; gap: var(--bk-menu-item-gap, var(--bk-row-gap));
      min-height: var(--bk-menu-item-height, var(--bk-row-height)); padding: var(--bk-menu-item-padding, var(--_bk-menu-row-pad, var(--bk-row-pad)) var(--bk-row-pad-inline));
      padding-inline-end: var(--bk-menu-item-padding-end, var(--bk-row-pad-inline));
      border-radius: var(--bk-menu-item-radius, var(--bk-row-radius));
      font-size: var(--bk-menu-item-font-size, var(--bk-text-md)); line-height: var(--bk-line-height-tight);
      color: var(--_bk-menu-item-fg); text-decoration: none; white-space: nowrap; cursor: pointer; user-select: none;
      -webkit-tap-highlight-color: transparent; outline: none;
      transition: background-color var(--bk-duration-fast);
    }
    :host([current]) .item { background: var(--bk-menu-item-current-bg, var(--bk-selected)); }
    /* Focus follows the pointer in a menu, so the focused item and the hovered one look the same. */
    .item:focus { background: var(--_bk-menu-item-highlight); }
    @media (hover: hover) { :host(:not(:is([disabled], [disabled-reason]:not([disabled-reason=""])))) .item:hover { background: var(--_bk-menu-item-highlight); } }
    :host(:not(:is([disabled], [disabled-reason]:not([disabled-reason=""])))) .item:active { background: var(--bk-menu-item-pressed-bg, var(--bk-pressed)); } /* as specific as hover: a press is always over the item */
    /* Keyboard focus also gets the ring, inside the item because the menu panel clips. */
    .item:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .text { flex: 1; min-width: 0; display: grid; }
    .label, .description { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    /* A description is a sentence or a path: it wraps instead of being cut off, also inside a long word. The label
       stays on one line. */
    .description {
      overflow-wrap: anywhere;
      display: flex; align-items: center; gap: var(--bk-space-1); white-space: normal; text-wrap: pretty;
      font-size: var(--bk-menu-item-description-font-size, var(--bk-text-sm)); color: var(--bk-menu-item-description-color, var(--bk-text-muted));
    }
    .description[hidden], .preview[hidden] { display: none; }
    .new-tab { flex: none; --bk-icon-size: var(--bk-menu-item-new-tab-size, var(--bk-icon-xs)); color: var(--_bk-menu-item-icon); }
    :host(:dir(rtl)) .new-tab { scale: -1 1; }
    /* Tile: the preview above the label as its caption. */
    :host([tile]) .item {
      flex-direction: column; justify-content: start; gap: var(--bk-space-1); padding: var(--bk-menu-item-tile-padding, var(--bk-space-1-5));
      white-space: normal; text-align: center; font-size: var(--bk-menu-item-font-size, var(--bk-text-sm));
    }
    :host([tile]) .text { flex: none; }
    .preview { display: grid; place-items: center; }
    bk-icon, ::slotted(bk-icon) { flex: none; color: var(--_bk-menu-item-icon); --bk-icon-size: var(--bk-icon-sm); }
    /* Start content sits in the icon column: something smaller than an icon (a status dot) is centred in it. */
    /* The start column centres what it holds; the slotted element keeps its own box (a status dot stays a dot). */
    .start {
      flex: none; display: inline-flex; align-items: center; justify-content: center;
      min-inline-size: var(--bk-menu-item-start-size, var(--bk-icon-sm));
    }
    .start[hidden] { display: none; }
    /* A checkbox or radio item reserves its check column at the start, empty while unchecked: the end mirrors it, so
       the text sits as far from the right edge as the first thing in the row from the left. */
    :host([type="checkbox"]) .item, :host([type="radio"]) .item {
      padding-inline-end: var(--bk-menu-item-padding-end,
        calc(var(--bk-row-pad-inline) + var(--bk-icon-sm) + var(--bk-menu-item-gap, var(--bk-row-gap))));
    }
    .check { color: var(--bk-menu-item-check-color, var(--bk-accent-text)); visibility: hidden; }
    :host([checked]) .check { visibility: inherit; }
    :host([tone="danger"]) .check { color: inherit; }
    .shortcut {
      margin-inline-start: var(--bk-space-4); color: var(--bk-menu-item-shortcut-color, var(--bk-text-muted));
      font-size: var(--bk-text-xs);
    }
    /* Keycaps stay inside the text line, so rows with and without a shortcut are equally tall. */
    bk-kbd.shortcut { --bk-kbd-fg: var(--bk-menu-item-shortcut-color, var(--bk-text-muted)); margin-block: calc(-1 * var(--bk-space-0)); }
    .chevron { flex: none; margin-inline-start: var(--bk-space-2); color: var(--bk-menu-item-chevron-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-sm); }
    :host(:dir(rtl)) .chevron { scale: -1 1; }
    /* The remove button: a pointer target at the end of the row. The row keeps its height. */
    .remove {
      flex: none; display: inline-grid; place-items: center; position: relative;
      inline-size: var(--bk-menu-item-remove-size, var(--bk-space-6)); block-size: var(--bk-menu-item-remove-size, var(--bk-space-6));
      margin-block: calc(-1 * var(--bk-space-1)); border-radius: var(--bk-radius-sm);
      color: var(--bk-menu-item-remove-fg, var(--bk-text-muted)); cursor: pointer;
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    .remove bk-icon { color: inherit; --bk-icon-size: var(--bk-icon-xs); }
    .remove::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    @media (hover: hover) { .remove:hover { background: var(--bk-menu-item-remove-hover-bg, var(--bk-hover)); color: var(--bk-text); } }
    .remove:active { background: var(--bk-menu-item-pressed-bg, var(--bk-pressed)); }
    /* The parent of an open submenu keeps its highlight while focus is in the submenu. */
    .item.open { background: var(--_bk-menu-item-highlight); }
    .submenu {
      --_bk-popup-bg: var(--bk-menu-submenu-bg, var(--bk-menu-bg));
      --_bk-popup-fg: var(--bk-menu-fg);
      --_bk-popup-border: var(--bk-menu-submenu-border, var(--bk-menu-border));
      --_bk-popup-radius: var(--bk-menu-submenu-radius, var(--bk-menu-radius, var(--_bk-popup-row-radius)));
      --_bk-popup-shadow: var(--bk-menu-submenu-shadow, var(--bk-menu-shadow));
      --_bk-popup-padding: var(--bk-menu-submenu-padding, var(--bk-menu-padding));
      --_bk-popup-offset: var(--bk-menu-submenu-offset);
      --_bk-popup-max-width: var(--bk-popup-width-md);
      --_bk-popup-max-height: var(--bk-menu-submenu-max-height, var(--bk-popup-height-md));
      min-width: var(--bk-menu-submenu-min-width, var(--bk-popup-min-width));
      /* The items of the submenu are rows of a list: the panel itself takes no focus ring. */
      outline: none;
    }
    :host([disabled]) .item { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host([disabled]) .item:focus, :host([disabled]) .item:active { background: none; }
    /* Off with a reason: the row is quiet, and the reason keeps its contrast. */
    :host([disabled-reason]:not([disabled-reason=""], [disabled])) .item { cursor: not-allowed; }
    :host([disabled-reason]:not([disabled-reason=""], [disabled])) .item > :not(.text),
    :host([disabled-reason]:not([disabled-reason=""], [disabled])) .label { opacity: var(--bk-disabled-opacity); }
    @media (forced-colors: active) {
      .item:focus { outline: 2px solid Highlight; outline-offset: -2px; }
      :host([disabled]) .item { color: GrayText; opacity: 1; }
      :host([disabled-reason]:not([disabled-reason=""], [disabled])) .label { color: GrayText; opacity: 1; }
      :host([current]) .item { outline: var(--bk-border-width) solid Highlight; outline-offset: calc(-1 * var(--bk-border-width)); }
    }
  `];

  private get hasStart() {
    return !!lightDom(this)?.querySelector(':scope > [slot="start"]');
  }

  private get hasDescription() {
    return !!this.disabledReason || !!this.description || !!lightDom(this)?.querySelector(':scope > [slot="description"]');
  }

  private children$ = new ChildrenController(this);
  private onSlot = () => { if (this.children$.changed) this.requestUpdate(); };

  render() {
    const checkable = this.type === "checkbox" || this.type === "radio";
    const role = this.type === "checkbox" ? "menuitemcheckbox" : this.type === "radio" ? "menuitemradio" : "menuitem";
    const combo = isKeys(this.shortcut);
    const removable = this.removable && !this.inactive;
    const keys = [combo ? ariaKeyShortcuts(this.shortcut!) : "", removable ? "Delete" : ""].filter(Boolean).join(" ");
    const keyshortcuts = keys || nothing;
    // The Delete key is on the row, so is the hint. Every render: the locale can change.
    const hint = removable ? this.i18n.t("menuItemRemoveHint") : nothing;
    const remove = removable
      ? html`<span class="remove" part="remove" aria-hidden="true" title=${this.removeLabel || this.i18n.t("menuItemRemove", { item: this.text })}
          @click=${this.onRemoveClick}><bk-icon name="close"></bk-icon></span>`
      : nothing;
    const inner = html`
      ${checkable ? html`<bk-icon class="check" part="check" name="check"></bk-icon>` : nothing}
      <span class="preview" part="preview" ?hidden=${!this.tile}><slot name="preview"></slot></span>
      <span class="start" ?hidden=${!this.icon && !this.hasStart}><slot name="start" @slotchange=${this.onSlot}>${this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</slot></span>
      <span class="text"><span class="label"><slot></slot></span><span class="description" part="description" ?hidden=${!this.hasDescription}>${this.disabledReason
        ? this.disabledReason
        : html`<slot name="description" @slotchange=${this.onSlot}>${this.description}</slot>`}</span></span>
      ${this.href && this.target === "_blank" && !this.inactive
        ? html`<bk-icon class="new-tab" part="new-tab" name="external"></bk-icon><span class="sr-only">${this.i18n.t("opensInNewTab")}</span>`
        : nothing}
      <slot name="end">${!this.shortcut ? nothing : combo
        ? html`<bk-kbd class="shortcut" part="shortcut" size="sm" keys=${this.shortcut} aria-hidden="true"></bk-kbd>`
        : html`<span class="shortcut" part="shortcut">${this.shortcut}</span>`}</slot>`;
    // An item with a reason stays in the keyboard order, so the user can find out why it is off.
    const tabindex = this.tabStop && !this.disabled ? "0" : "-1";
    const sub = this.hasSubmenu;
    const chevron = sub ? html`<bk-icon class="chevron" part="chevron" name="chevron-right"></bk-icon>` : nothing;
    const popup = sub ? "menu" : nothing;
    const expanded = sub ? String(this.expanded) : nothing;
    const cls = `item${this.expanded ? " open" : ""}`;
    const panel = html`<div class="submenu" part="submenu" popover="manual"><slot name="submenu"></slot></div>`;
    if (this.href && !this.inactive) {
      return html`<a class=${cls} part="item" role=${role} tabindex=${tabindex} href=${this.links.href(this.href)} @click=${this.links.click} target=${ifDefined(this.target)}
        rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined))} download=${ifDefined(this.download)}
        aria-checked=${checkable ? String(this.checked) : nothing} aria-current=${this.current ? "true" : nothing} aria-keyshortcuts=${keyshortcuts}
        aria-description=${hint}>${inner}${remove}</a>${panel}`;
    }
    return html`<div class=${cls} part="item" role=${role} tabindex=${tabindex}
      aria-checked=${checkable ? String(this.checked) : nothing} aria-disabled=${this.inactive ? "true" : nothing}
      aria-haspopup=${popup} aria-expanded=${expanded}
      aria-current=${this.current ? "true" : nothing} aria-keyshortcuts=${keyshortcuts} aria-description=${hint}
      @pointerenter=${this.onRowPointerEnter} @pointerleave=${this.onRowPointerLeave}>${inner}${remove}${chevron}</div>${panel}`;
  }
}

define("bk-menu-item", BkMenuItem);

declare global {
  interface HTMLElementTagNameMap { "bk-menu-item": BkMenuItem; }
}
