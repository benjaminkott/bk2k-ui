import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LayoutController } from "../internal/layout.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { resizeObserver } from "../internal/server.js";
import { revealInside } from "../internal/scroll.js";
import { scrollEdgeStyles, scrollEdges } from "../internal/scroll-edges.js";
import { navLook } from "./bk-nav-item.js";
import "./bk-nav-group.js";
import "./bk-nav-divider.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-nav.js";
import "#bk/i18n/parts/de/components/bk-nav.js";
import "#bk/i18n/parts/load/components/bk-nav.js";
// end of texts

/**
 * Vertical app navigation, usually in the `sidebar` slot of a `<bk-shell-app>`.
 *
 * ```html
 * <bk-nav>
 *   <bk-nav-item href="/" icon="home" current>Home</bk-nav-item>
 *   <bk-nav-item href="/inbox" icon="inbox" count="3">Inbox</bk-nav-item>
 *   <bk-nav-group label="Projects" collapsible>
 *     <bk-nav-item href="/p/alpha" icon="folder">Alpha</bk-nav-item>
 *   </bk-nav-group>
 * </bk-nav>
 * ```
 *
 * The element renders a `<nav>` landmark that contains a list of links. In the APG, a site navigation is a
 * list of links, not a menu: Tab moves from link to link, and there is no arrow-key model.
 * Put `<bk-nav-item>` and `<bk-nav-group>` elements directly inside (they become the list items).
 * A `<bk-nav-divider>` draws a hairline between zones. It is decoration and is not part of the list.
 *
 * `orientation="horizontal"` makes it a tab row (for example in the `nav` slot of `<bk-shell-app>`): each
 * `<bk-nav-group>` becomes a dropdown (a disclosure button with a panel of links, the APG "disclosure
 * navigation" pattern, not a menu). `variant` sets the mark of the current item in that row:
 *
 * - `underline` (default): a bar at the bottom edge of the header.
 * - `pills`: a soft accent fill with round ends.
 * - `solid`: a solid accent fill.
 * - `text`: the accent colour on the text, no bar and no fill.
 *
 * A horizontal nav that is wider than its container scrolls sideways (a swipe on a touch screen, no visible
 * scroll bar). The items fade out on each side that hides more items, and the current item is in view on load.
 * Tab moves through all items: the row scrolls each focused link into view.
 *
 * Inside a collapsed `<bk-shell-app>` the shell sets `collapsed`: items show only their icons,
 * labels turn into tooltips, group headings into dividers and counts into dots. An item without an icon
 * shows the first letter of its label. A nav that can collapse (it is collapsed, or it is in the sidebar of
 * a `<bk-shell-app>`) warns once in the console when items have no icon.
 *
 * **Stacked.** With `stacked`, each item shows its label below its icon. A vertical nav is then a narrow rail for the sections of an app or an editor, as wide as
 * `--bk-nav-stacked-width`. A horizontal one is a bar with items of the same width, for example at the bottom of a phone. An item with `panel` opens and closes a panel
 * beside the rail (story "Stacked"). Use short labels. Put no groups in it.
 *
 * i18n keys: `mainNavigation` (landmark name when `label` is not set).
 *
 * Landmarks need different names: with two or more navs on a page, set a different `label` on each nav
 * ("Main navigation", "Account", "Footer"). The nav warns in the console when another `<bk-nav>`
 * of the document has the same name.
 *
 * @slot - `<bk-nav-item>`, `<bk-nav-group>` and `<bk-nav-divider>` elements.
 * @csspart nav - The `<nav>` element.
 * @csspart list - The list wrapper.
 * @cssprop --bk-nav-gap - Space between items (default --bk-row-spacing).
 * @cssprop --bk-nav-drop-color - Colour of the drop outline and line (`drop` on items and groups; default --bk-accent-solid).
 * @cssprop --bk-nav-drop-width - Width of the drop outline and line (default --bk-indicator-width).
 * @cssprop --bk-nav-item-height - Item height (default --bk-icon-md + 1.5 × --bk-row-pad, 32px); also the rail button size.
 * @cssprop --bk-nav-item-padding - Inline padding of an item (default --bk-row-pad-inline).
 * @cssprop --bk-nav-rail-item-width - Width of an item in the rail (default --bk-nav-item-height: a square).
 * @cssprop --bk-nav-item-gap - Space between icon, label and count (default --bk-row-gap).
 * @cssprop --bk-nav-item-radius - Item corner radius (default --bk-row-radius).
 * @cssprop --bk-nav-item-font-size - Item text size (default --bk-text-sm).
 * @cssprop --bk-nav-item-description-font-size - Size of an item's second line (default --bk-text-sm).
 * @cssprop --bk-nav-item-description-color - Colour of an item's second line (default --bk-text-muted).
 * @cssprop --bk-nav-item-font-weight - Item text weight (default --bk-weight-medium).
 * @cssprop --bk-nav-item-fg - Item text colour (default --bk-text-muted).
 * @cssprop --bk-nav-item-hover-fg - Item text colour on hover (default --bk-text).
 * @cssprop --bk-nav-item-icon-size - Icon size (default --bk-icon-sm).
 * @cssprop --bk-nav-item-icon-color - Icon colour (default --bk-text-muted).
 * @cssprop --bk-nav-item-initial-font-size - Size of the first letter that an item without an icon shows in the rail (default --bk-text-md).
 * @cssprop --bk-nav-item-hover-bg - Item hover background (default --bk-hover).
 * @cssprop --bk-nav-item-pressed-bg - Item background while pressed (default --bk-pressed).
 * @cssprop --bk-nav-item-current-bg - Current item background (default --bk-current-bg: --bk-surface-3, tinted by --bk-current-tint).
 * @cssprop --bk-nav-item-current-shadow - Current item shadow or ring (default none).
 * @cssprop --bk-nav-item-current-fg - Current item text colour (default --bk-current-fg: --bk-text, accent text with --bk-current-tint).
 * @cssprop --bk-nav-item-current-icon-color - Current item icon colour (default --bk-accent-text).
 * @cssprop --bk-nav-item-current-indicator - Colour of a bar at the start edge of the current item (default transparent, for example set --bk-accent-solid).
 * @cssprop --bk-nav-item-current-indicator-width - Width of that bar (default --bk-indicator-width).
 * @cssprop --bk-nav-group-gap - Space above a group (default --bk-space-4).
 * @cssprop --bk-nav-group-label-height - Minimum height of a group heading without an icon (default --bk-control-sm).
 * @cssprop --bk-nav-group-label-color - Group heading colour (default --bk-text-muted).
 * @cssprop --bk-nav-group-label-font-size - Group heading text size (default --bk-text-xs).
 * @cssprop --bk-nav-group-label-font-weight - Group heading weight (default --bk-weight-medium).
 * @cssprop --bk-nav-group-label-transform - Group heading text transform (default none).
 * @cssprop --bk-nav-group-label-letter-spacing - Group heading letter spacing (default normal).
 * @cssprop --bk-nav-group-indent - Indent of items under a group with an icon (default icon size + gap).
 * @cssprop --bk-nav-group-guide - Tree guide line and rail divider colour (default --bk-line).
 * @cssprop --bk-nav-group-bg - Surface of a nested collapsible group (default transparent: a plain menu group).
 * @cssprop --bk-nav-group-shadow - Shadow of a nested collapsible group (default none).
 * @cssprop --bk-nav-group-padding - Padding around the rows of a nested collapsible group (default 0px). The value reduces the indent of its rows.
 * @cssprop --bk-nav-group-inset - Inset of a nested collapsible group from the start of the nav (default 0px). The value reduces the indent of its rows.
 * @cssprop --bk-nav-group-spacing - Space below an open nested collapsible group (default 0px).
 * @cssprop --bk-nav-count-bg - Count badge background (default --bk-count-bg).
 * @cssprop --bk-nav-count-fg - Count badge text colour (default --bk-count-fg).
 * @cssprop --bk-nav-count-current-bg - Count badge background on the current item (default --bk-surface).
 * @cssprop --bk-nav-count-current-fg - Count badge text colour on the current item (default --bk-text).
 * @cssprop --bk-nav-count-dot - Colour of the count dot in the rail (default --bk-accent-solid).
 * @cssprop --bk-nav-rail-count-bg - Background of the number in the rail (`rail-count`; default --bk-nav-count-dot, else --bk-accent-solid).
 * @cssprop --bk-nav-rail-count-fg - Text colour of that number (default --bk-on-accent).
 * @cssprop --bk-nav-count-dot-size - Diameter of the count dot in the rail (default --bk-space-2).
 * @cssprop --bk-nav-count-dot-ring - Ring colour around the count dot (default --bk-app-sidebar-bg, else the --bk-ring-separator ring).
 * @cssprop --bk-nav-total-fg - Colour of the `total` number of an item (default --bk-text-muted).
 * @cssprop --bk-nav-total-font-size - Font size of the `total` number of an item (default --bk-text-sm).
 * @cssprop --bk-nav-tooltip-count-bg - Count badge background inside a rail tooltip (default --bk-surface).
 * @cssprop --bk-nav-tooltip-count-fg - Count badge text colour inside a rail tooltip (default --bk-text).
 * @cssprop --bk-nav-rail-size - Width of the box that centres the items while collapsed (default 100%; `<bk-shell-app>` sets it so that they do not move during the transition).
 * @cssprop --bk-nav-scroll-fade-size - Width of the fade on a side of a horizontal nav that hides items (default --bk-space-8).
 * @cssprop --bk-nav-horizontal-gap - Space between items in a horizontal nav (default --bk-space-2).
 * @cssprop --bk-nav-horizontal-item-height - Height of an item and a group button in a horizontal nav (default --bk-control-md).
 * @cssprop --bk-nav-horizontal-item-padding - Inline padding of an item and a group button in a horizontal nav (default --bk-space-3).
 * @cssprop --bk-nav-horizontal-indicator - Underline colour of the current item in a horizontal nav (default --bk-accent-solid).
 * @cssprop --bk-nav-horizontal-indicator-width - Underline thickness (default --bk-indicator-width).
 * @cssprop --bk-nav-horizontal-indicator-offset - Distance of the underline below the item (default --bk-space-3, the bottom edge of the header).
 * @cssprop --bk-nav-horizontal-current-bg - Current item background in a horizontal nav with the underline variant (default transparent).
 * @cssprop --bk-nav-pill-bg - Current item background in the pills variant (default --bk-accent-soft).
 * @cssprop --bk-nav-pill-fg - Current item text colour in the pills variant (default --bk-accent-text).
 * @cssprop --bk-nav-pill-radius - Item corner radius in the pills variant (default --bk-radius-full).
 * @cssprop --bk-nav-solid-bg - Current item background in the solid variant (default --bk-accent-solid).
 * @cssprop --bk-nav-solid-fg - Current item text colour in the solid variant (default --bk-on-accent).
 * @cssprop --bk-nav-text-fg - Current item text colour in the text variant (default --bk-accent-text).
 * @cssprop --bk-nav-stacked-width - Width of a vertical nav with `stacked` (default --bk-space-16 + --bk-space-2; it grows with the root font size).
 * @cssprop --bk-nav-stacked-font-size - Text size of an item with `stacked` (default --bk-text-xs).
 * @cssprop --bk-nav-stacked-icon-size - Icon size of an item with `stacked` (default --bk-icon-md).
 * @cssprop --bk-nav-flyout-width - Min width of a group's flyout (rail) or dropdown (horizontal) (default --bk-popup-min-width).
 * @cssprop --bk-nav-flyout-bg - Flyout background (default --bk-layer-overlay-bg).
 * @cssprop --bk-nav-flyout-border - Flyout border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-nav-flyout-radius - Flyout corner radius (default --bk-row-radius + the padding + the border: concentric with the rows).
 * @cssprop --bk-nav-flyout-shadow - Flyout shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-nav-flyout-padding - Flyout inner padding (default --bk-space-1).
 * @cssprop --bk-nav-panel-width - Width of the dropdown of a group with a `panel` slot, a mega menu (default --bk-width-narrow).
 * @cssprop --bk-nav-panel-padding - Padding around the content of that panel (default --bk-space-4).
 * @cssprop --bk-nav-flyout-offset - Gap between button and flyout, read on open (default --bk-space-2 in the rail, --bk-space-1-5 in a horizontal nav).
 *
 * @tag bk-nav
 * @a11y A `<nav>` landmark with a name (`label`, else "Main navigation") that contains a list. The item of the current page has `aria-current="page"`. Each item is a link or a button in the tab order; a collapsed nav names its items with their label.
 */
export class BkNav extends BkElement {
  static properties = {
    label: {},
    orientation: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    collapsed: { type: Boolean },
    stacked: { type: Boolean, reflect: true },
    drawer: { type: Boolean, attribute: false },
  };

  /** Accessible name of the navigation landmark (default: i18n `mainNavigation`). Needed when a page has several navs. */
  declare label: string;
  /** Icon-only rail. Set by `<bk-shell-app sidebar-collapsed>`; set it yourself when using the nav elsewhere. The nav does not reflect it: CSS selects it with `:state(collapsed)`. */
  declare collapsed: boolean;
  /** The label of each item is below its icon: a narrow rail, or a bar at the bottom of a phone. */
  declare stacked: boolean;
  /** `vertical` (default, sidebar) or `horizontal` (a tab row, for example in the header; groups become dropdowns). */
  declare orientation: "vertical" | "horizontal";
  /** Mark of the current item in a horizontal nav: `underline` (default), `pills`, `solid` or `text`. A vertical nav ignores it. */
  declare variant: NavVariant;
  /** Set by `<bk-shell-app>` while the nav is in its drawer: always vertical with full labels. CSS selects it with `:state(drawer)`. */
  declare drawer: boolean;

  /** Effective tab-row layout: horizontal and not in a drawer. */
  get horizontal() {
    return this.orientation === "horizontal" && !this.drawer;
  }

  /** Effective rail: collapsed, vertical and not in a drawer. */
  get rail() {
    return this.collapsed && !this.stackedLook && !this.horizontal && !this.drawer;
  }

  /** Effective stacked look: in a drawer, the items have their full labels. */
  get stackedLook() {
    return this.stacked && !this.drawer;
  }

  private i18n = new LocalizeController(this);
  /** The states `collapsed` and `drawer`: the host has only the attributes of the app. */
  private internals = this.attachInternals();
  private checkTimer: ReturnType<typeof setTimeout> | undefined;
  private iconTimer: ReturnType<typeof setTimeout> | undefined;
  /** The nav reported its items without an icon: one warning per nav. */
  private iconsWarned = false;
  private sizes = resizeObserver(() => this.measure()());
  private layout = new LayoutController(this, () => this.measure());
  /** The row scrolls sideways (horizontal and wider than its container). */
  private scrolls = false;

  /** The accessible name of the landmark. */
  private get landmarkName() {
    return this.label || this.i18n.t("mainNavigation");
  }

  constructor() {
    super();
    this.label = "";
    this.collapsed = false;
    this.stacked = false;
    this.orientation = "vertical";
    this.variant = "underline";
    this.drawer = false;
  }

  static styles = [base, scrollEdgeStyles, css`
    :host {
      display: block;
      --_bk-scroll-edges-size: var(--bk-nav-scroll-fade-size, var(--bk-space-8));
    }
    nav { position: relative; }
    .list { display: flex; flex-direction: column; gap: var(--bk-nav-gap, var(--bk-row-spacing)); margin: 0; padding: 0; }
    /* A menu among the items (an appearance menu) is one row: its bk-nav-item trigger fills the row like the items. */
    ::slotted(bk-menu) { display: block; --_bk-popover-anchor-display: grid; }
    /* A fixed box (from bk-shell-app): the nav centres the items in it from the first frame, so they stay put while the rail animates. */
    :host(:state(collapsed):not([orientation="horizontal"]):not(:state(drawer))) .list { align-items: center; inline-size: var(--bk-nav-rail-size, 100%); }
    :host([orientation="horizontal"]:not(:state(drawer))) .list {
      flex-direction: row; align-items: center; gap: var(--bk-nav-horizontal-gap, var(--bk-space-2));
    }
    :host([stacked]:not(:state(drawer))) { --_bk-nav-mark-bar: none; --_bk-nav-mark-bg: var(--bk-nav-item-current-bg, var(--bk-current-bg)); }
    :host([stacked]:not([orientation="horizontal"]):not(:state(drawer))) { inline-size: var(--bk-nav-stacked-width, calc(var(--bk-space-16) + var(--bk-space-2) + 48 * (var(--bk-text-px) - 1px))); }
    :host([stacked]) .list { gap: var(--bk-nav-gap, var(--bk-space-1)); }
    :host([stacked][orientation="horizontal"]:not(:state(drawer))) .list { align-items: stretch; }
    :host([stacked][orientation="horizontal"]:not(:state(drawer))) ::slotted(bk-nav-item) { flex: 1 1 0; min-inline-size: min-content; }
    /* A row wider than its container scrolls sideways. The padding below keeps the underline of the current item in the
       scroll box; the negative margin keeps the height of the row. */
    :host(:state(scrolls)) .list {
      --_bk-nav-room: calc(var(--bk-nav-horizontal-indicator-offset, var(--_bk-nav-indicator-offset, var(--bk-space-3))) + var(--bk-nav-horizontal-indicator-width, var(--bk-indicator-width)));
      overflow-x: auto; overflow-y: hidden; scrollbar-width: none; overscroll-behavior-inline: contain;
      padding-block-end: var(--_bk-nav-room); margin-block-end: calc(-1 * var(--_bk-nav-room));
    }
    :host(:state(scrolls)) .list::-webkit-scrollbar { display: none; }
    /* A row that does not scroll has no fade: the mask would clip the focus ring of an item at the edge. */
    :host(:not(:state(scrolls))) .list { mask-image: none; }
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

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    for (const state of ["collapsed", "drawer"] as const) {
      if (this[state]) this.internals.states.add(state);
      else this.internals.states.delete(state);
    }
  }

  protected firstUpdated() {
    const list = this.renderRoot.querySelector(".list");
    if (list) this.sizes.observe(list);
  }

  connectedCallback() {
    super.connectedCallback();
    // A reconnected nav observes again (disconnect dropped the observation).
    const list = this.renderRoot?.querySelector(".list");
    if (list) this.sizes.observe(list);
  }

  /** A horizontal row that is wider than its container scrolls; on the first overflow it shows the current item. */
  private measure(): () => void {
    const list = this.renderRoot.querySelector<HTMLElement>(".list");
    const scrolls = !!list && this.horizontal && list.scrollWidth > list.clientWidth + 1;
    if (scrolls === this.scrolls) return () => {};
    return () => this.setScrolls(scrolls);
  }

  private setScrolls(scrolls: boolean) {
    this.scrolls = scrolls;
    if (scrolls) this.internals.states.add("scrolls");
    else this.internals.states.delete("scrolls");
    const current = scrolls ? this.querySelector<HTMLElement>(":scope > [current], :scope > bk-nav-group:has([current])") : null;
    if (current) revealInside(current, this);
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("orientation") || changed.has("drawer")) this.layout.request();
    if (changed.has("collapsed") || changed.has("stacked") || changed.has("orientation") || changed.has("drawer")) this.syncLook();
    if (changed.has("label")) this.checkName();
    if (changed.has("collapsed")) this.checkIcons();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.checkTimer);
    clearTimeout(this.iconTimer);
    this.sizes.disconnect();
  }

  /** Warns once when a nav that can collapse to a rail has items without an icon (after the page settled). */
  private checkIcons() {
    if (this.iconsWarned) return;
    clearTimeout(this.iconTimer);
    this.iconTimer = setTimeout(() => {
      if (!this.isConnected || this.iconsWarned || this.horizontal) return;
      const slot = this.closest("bk-shell-app > [slot]")?.getAttribute("slot") ?? "";
      if (this.closest("bk-shell-app[sidebar-fixed]")) return;
      if (!this.collapsed && !["sidebar-header", "sidebar", "sidebar-footer"].includes(slot)) return;
      // An item in a group with an icon stands in the flyout of the group, with its label: it needs no icon.
      const bare = [...this.querySelectorAll<HTMLElement & { icon?: string }>("bk-nav-item")].filter((el) =>
        !el.icon && !el.querySelector(':scope > [slot="start"]') && !el.parentElement?.closest("bk-nav-group[icon]"));
      if (!bare.length) return;
      this.iconsWarned = true;
      const [has, show, its] = bare.length === 1 ? ["item has", "it shows", "its"] : ["items have", "they show", "their"];
      console.warn(`<bk-nav>: ${bare.length} ${has} no icon; in the rail ${show} the first letter of ${its} label. Give each item an icon.`, bare);
    }, 100);
  }

  /** Warns once per name when another nav of the document has the same name (after the page settled). */
  private checkName() {
    clearTimeout(this.checkTimer);
    this.checkTimer = setTimeout(() => {
      if (!this.isConnected) return;
      const name = this.landmarkName;
      const same = [...document.querySelectorAll("bk-nav")].filter((n) => n.landmarkName === name);
      if (same.length < 2 || same[0] !== this || warned.has(name)) return;
      warned.add(name);
      console.warn(`bk-nav: ${same.length} navigation landmarks are named "${name}". Give each <bk-nav> its own label.`, same);
    }, 100);
  }

  /** Sets the rail and horizontal state on every item, group and divider (also ones nested in groups, see navLook). */
  private syncLook() {
    for (const el of this.querySelectorAll<HTMLElement & { collapsed: boolean; horizontal: boolean; stacked: boolean }>("bk-nav-item, bk-nav-group, bk-nav-divider")) {
      if (el.localName === "bk-nav-divider") Object.assign(el, { horizontal: this.horizontal });
      else if (el.localName === "bk-nav-item") Object.assign(el, navLook(el));
      else { const { collapsed, horizontal } = navLook(el); Object.assign(el, { collapsed, horizontal }); }
    }
  }

  private onSlot = () => {
    this.syncLook();
    this.checkIcons();
    this.measure();
  };

  render() {
    return html`<nav part="nav" class="bk-edges" aria-label=${this.label || this.i18n.t("mainNavigation")}>
      <div class="list bk-edges-viewport" part="list" role="list"><slot @slotchange=${this.onSlot}></slot></div>
      ${this.horizontal ? scrollEdges("inline") : nothing}
    </nav>`;
  }
}

/** Mark of the current item in a horizontal nav. */
export type NavVariant = "underline" | "pills" | "solid" | "text";

/** Names that the component already reported: one warning per name and page. */
const warned = new Set<string>();

define("bk-nav", BkNav);

declare global {
  interface HTMLElementTagNameMap { "bk-nav": BkNav; }
}
