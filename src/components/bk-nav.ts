import { LitElement, css, html, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { navLook } from "./bk-nav-item.js";
import "./bk-nav-group.js";
import "./bk-nav-divider.js";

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
 * Renders a `<nav>` landmark holding a list of links. Following the APG, a site navigation is a
 * list of links, not a menu: Tab moves from link to link, there is no arrow-key model.
 * Put `<bk-nav-item>` and `<bk-nav-group>` elements directly inside (they become the list items).
 * A `<bk-nav-divider>` draws a hairline between zones; it is decoration and stays out of the list.
 *
 * `orientation="horizontal"` makes it a tab row (e.g. in the `nav` slot of `<bk-shell-app>`): the
 * current item gets an underline and each `<bk-nav-group>` becomes a dropdown (a disclosure button
 * with a panel of links, the APG "disclosure navigation" pattern, not a menu).
 *
 * `density="compact|default|comfortable"` sets the item height from `--bk-row-pad-*`
 * (icon size + 1.5 × row padding: 26, 32 or 38px by default).
 *
 * Inside a collapsed `<bk-shell-app>` the shell sets `collapsed`: items show only their icons,
 * labels turn into tooltips, group headings into dividers and counts into dots.
 *
 * i18n keys: `mainNavigation` (landmark name when `label` is not set).
 *
 * Landmarks need different names: with two or more navs on a page, give each its own `label`
 * ("Main navigation", "Account", "Footer"). The nav warns in the console when another `<bk-nav>`
 * of the document has the same name.
 *
 * @slot - `<bk-nav-item>`, `<bk-nav-group>` and `<bk-nav-divider>` elements.
 * @csspart nav - The `<nav>` element.
 * @csspart list - The list wrapper.
 * @cssprop --bk-nav-gap - Space between items (default --bk-row-spacing).
 * @cssprop --bk-nav-drop-color - Colour of the drop outline and line (`drop` on items and groups; default --bk-accent-solid).
 * @cssprop --bk-nav-drop-width - Width of the drop outline and line (default --bk-indicator-width).
 * @cssprop --bk-nav-item-height - Item height (default --bk-icon-md + 1.5 × --bk-row-pad-{density}, 32px); also the rail button size.
 * @cssprop --bk-nav-item-padding - Inline padding of an item (default --bk-row-pad-inline).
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
 * @cssprop --bk-nav-item-hover-bg - Item hover background (default --bk-hover).
 * @cssprop --bk-nav-item-pressed-bg - Item background while pressed (default --bk-pressed).
 * @cssprop --bk-nav-item-current-bg - Current item background (default --bk-current-bg: --bk-surface-3, tinted by --bk-current-tint).
 * @cssprop --bk-nav-item-current-shadow - Current item shadow or ring (default none).
 * @cssprop --bk-nav-item-current-fg - Current item text colour (default --bk-current-fg: --bk-text, accent text with --bk-current-tint).
 * @cssprop --bk-nav-item-current-icon-color - Current item icon colour (default --bk-accent-text).
 * @cssprop --bk-nav-item-current-indicator - Colour of a bar at the start edge of the current item (default transparent, e.g. set --bk-accent-solid).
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
 * @cssprop --bk-nav-count-bg - Count badge background (default --bk-count-bg).
 * @cssprop --bk-nav-count-fg - Count badge text colour (default --bk-count-fg).
 * @cssprop --bk-nav-count-current-bg - Count badge background on the current item (default --bk-surface).
 * @cssprop --bk-nav-count-current-fg - Count badge text colour on the current item (default --bk-text).
 * @cssprop --bk-nav-count-dot - Colour of the count dot in the rail (default --bk-accent-solid).
 * @cssprop --bk-nav-count-dot-size - Diameter of the count dot in the rail (default --bk-space-2).
 * @cssprop --bk-nav-count-dot-ring - Ring colour around the count dot (default --bk-app-sidebar-bg, else the --bk-ring-separator ring).
 * @cssprop --bk-nav-tooltip-count-bg - Count badge background inside a rail tooltip (default --bk-surface).
 * @cssprop --bk-nav-tooltip-count-fg - Count badge text colour inside a rail tooltip (default --bk-text).
 * @cssprop --bk-nav-rail-size - Width of the box the items are centred in while collapsed (default 100%; `<bk-shell-app>` sets it so they don't move during the transition).
 * @cssprop --bk-nav-horizontal-gap - Space between items in a horizontal nav (default --bk-space-1).
 * @cssprop --bk-nav-horizontal-indicator - Underline colour of the current item in a horizontal nav (default --bk-accent-solid).
 * @cssprop --bk-nav-horizontal-indicator-width - Underline thickness (default --bk-indicator-width).
 * @cssprop --bk-nav-horizontal-indicator-offset - Distance of the underline below the item (default --bk-space-3, the header's bottom edge).
 * @cssprop --bk-nav-horizontal-current-bg - Current item background in a horizontal nav (default transparent).
 * @cssprop --bk-nav-flyout-width - Min width of a group's flyout (rail) or dropdown (horizontal) (default --bk-popup-min-width).
 * @cssprop --bk-nav-flyout-bg - Flyout background (default --bk-layer-overlay-bg).
 * @cssprop --bk-nav-flyout-border - Flyout border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-nav-flyout-radius - Flyout corner radius (default --bk-radius-md).
 * @cssprop --bk-nav-flyout-shadow - Flyout shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-nav-flyout-padding - Flyout inner padding (default --bk-space-1).
 * @cssprop --bk-nav-panel-width - Width of the dropdown of a group with a `panel` slot, a mega menu (default --bk-width-narrow).
 * @cssprop --bk-nav-panel-padding - Padding around the content of that panel (default --bk-space-4).
 * @cssprop --bk-nav-flyout-offset - Gap between button and flyout, read on open (default --bk-space-2 in the rail, --bk-space-1-5 in a horizontal nav).
 *
 * @tag bk-nav
 */
export class BkNav extends LitElement {
  static properties = {
    label: {},
    orientation: { reflect: true },
    collapsed: { type: Boolean, reflect: true },
    drawer: { type: Boolean, reflect: true },
    density: { reflect: true },
  };

  /** Accessible name of the navigation landmark (default: i18n `mainNavigation`). Needed when a page has several navs. */
  declare label: string;
  /** Icon-only rail. Set by `<bk-shell-app sidebar-collapsed>`; set it yourself when using the nav elsewhere. */
  declare collapsed: boolean;
  /** `vertical` (default, sidebar) or `horizontal` (a tab row, e.g. in the header; groups become dropdowns). */
  declare orientation: "vertical" | "horizontal";
  /** Set by `<bk-shell-app>` while the nav sits in its drawer: always vertical with full labels. */
  declare drawer: boolean;
  /** Item height: `compact`, `default` or `comfortable` (from --bk-row-pad-*). */
  declare density: "compact" | "default" | "comfortable";

  /** Effective tab-row layout: horizontal and not in a drawer. */
  get horizontal() {
    return this.orientation === "horizontal" && !this.drawer;
  }

  /** Effective rail: collapsed, vertical and not in a drawer. */
  get rail() {
    return this.collapsed && !this.horizontal && !this.drawer;
  }

  private i18n = new LocalizeController(this);
  private checkTimer: ReturnType<typeof setTimeout> | undefined;

  /** The accessible name of the landmark. */
  private get landmarkName() {
    return this.label || this.i18n.t("mainNavigation");
  }

  constructor() {
    super();
    this.label = "";
    this.collapsed = false;
    this.orientation = "vertical";
    this.drawer = false;
    this.density = "default";
  }

  static styles = [base, css`
    :host { display: block; --_nav-row-pad: var(--bk-row-pad-default); }
    :host([density="compact"]) { --_nav-row-pad: var(--bk-row-pad-compact); }
    :host([density="comfortable"]) { --_nav-row-pad: var(--bk-row-pad-comfortable); }
    .list { display: flex; flex-direction: column; gap: var(--bk-nav-gap, var(--bk-row-spacing)); margin: 0; padding: 0; }
    /* A fixed box (from bk-shell-app): the items are centred in it from the first frame, so they stay put while the rail animates. */
    :host([collapsed]:not([orientation="horizontal"]):not([drawer])) .list { align-items: center; inline-size: var(--bk-nav-rail-size, 100%); }
    :host([orientation="horizontal"]:not([drawer])) .list {
      flex-direction: row; align-items: center; gap: var(--bk-nav-horizontal-gap, var(--bk-space-1));
    }
  `];

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("collapsed") || changed.has("orientation") || changed.has("drawer")) this.syncLook();
    if (changed.has("label")) this.checkName();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.checkTimer);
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

  /** Hands rail / horizontal state to every item, group and divider (also ones nested in groups, see navLook). */
  private syncLook() {
    for (const el of this.querySelectorAll<HTMLElement & { collapsed: boolean; horizontal: boolean }>("bk-nav-item, bk-nav-group, bk-nav-divider")) {
      if (el.localName === "bk-nav-divider") Object.assign(el, { horizontal: this.horizontal });
      else Object.assign(el, navLook(el));
    }
  }

  render() {
    return html`<nav part="nav" aria-label=${this.label || this.i18n.t("mainNavigation")}>
      <div class="list" part="list" role="list"><slot @slotchange=${this.syncLook}></slot></div>
    </nav>`;
  }
}

/** Names that were reported already: one warning per name and page. */
const warned = new Set<string>();

define("bk-nav", BkNav);

declare global {
  interface HTMLElementTagNameMap { "bk-nav": BkNav; }
}
