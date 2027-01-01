import { css, html, nothing, unsafeCSS, type PropertyValues, isServer } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { styleMap } from "../internal/style-map.js";
import { setTriggerAria, type TriggerAria } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { isBreakpointStep, keptLength } from "../internal/resolve-length.js";
import { LinkController } from "../internal/link.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
import { emitDetail, emitLifecycle } from "../internal/events.js";
import { handleMenu, handleMenuStyles, loadHandleMenu, openHandleMenu, type HandleAction } from "../internal/handle-menu.js";
import { StateController } from "../internal/state.js";
import { onShortcut, registerShortcuts } from "../shortcuts.js";
import { base, countBadge, grip, interactive } from "../internal/styles.js";
import { scrollEdgeStyles, scrollEdges } from "../internal/scroll-edges.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-shell-app.js";
import "./bk-icon.js";
import "./bk-button.js";
import "./bk-nav-item.js";
import type { BkNavGroup } from "./bk-nav-group.js";
import { mutationObserver, lightDom, resizeObserver } from "../internal/server.js";
import { revealInside } from "../internal/scroll.js";
import { setHostVars } from "../internal/host-vars.js";
import { LayoutController } from "../internal/layout.js";
import { LoadingController } from "../internal/loading.js";
import { announce } from "../internal/announcer.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-shell-app.js";
import "#bk/i18n/parts/de/components/bk-shell-app.js";
// end of texts

/** The drawers load when the shell is narrow or the aside is an overlay: a wide screen never shows them. */
const drawerParts = new LateLoad(lateParts, "bk-drawer");
import { ownText } from "../internal/own-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/arrows-outward.js";
import "../icons/set/close.js";
import "../icons/set/horizontal-align-center.js";
import "../icons/set/menu.js";
import "../icons/set/restart-alt.js";
import "../icons/set/search.js";
import "../icons/set/sidebar-collapse.js";
import "../icons/set/sidebar-expand.js";
// end of icons

/** An item of the `nav` as the bottom bar shows it. */
interface BottomNavItem {
  el: HTMLElement;
  label: string;
  icon?: string;
  href?: string;
  target?: string;
  rel?: string;
  count?: string | number;
  current: boolean;
  disabled: boolean;
}

type ShellNav = HTMLElement & { collapsed: boolean; drawer: boolean };
type Edge = "aside" | "nav-panel";
type PersistedFlag = "sidebarCollapsed" | "asideOpen" | "navPanelCollapsed";
/** Detail of the `resize` event, the same shape as `<bk-split>` and `<bk-split-grid>`. */
export interface ShellAppResizeDetail {
  /** Which edge moved: the edge of the aside or the edge of the navigation panel. */
  region: Edge;
  /**
   * Aside: `[main, aside]` as fractions of the room the two share (the shell without its sidebar). Navigation panel:
   * `[panel, main]` (the shell without its sidebar and the docked aside). They add up to 1.
   */
  sizes: number[];
}
export interface ShellAppToggleDetail {
  /** Which part changed: the sidebar rail, the aside panel or the navigation panel. */
  region: "sidebar" | "aside" | "nav-panel";
}

/**
 * The `toggle` event of `<bk-shell-app>`: a native `ToggleEvent` (does not bubble) plus `region`.
 * Sidebar: `newState` is "open" when expanded, "closed" when collapsed to the rail. Aside:
 * "open" when shown (docked or overlay), "closed" when hidden. `detail.region` stays for
 * listeners written against the earlier CustomEvent.
 */
// `ToggleEvent` is missing during server rendering; no event fires there.
const ToggleEventBase = (isServer ? Event : ToggleEvent) as typeof ToggleEvent;

export class ShellAppToggleEvent extends ToggleEventBase {
  readonly region: ShellAppToggleDetail["region"];
  constructor(region: ShellAppToggleDetail["region"], open: boolean) {
    super("toggle", { oldState: open ? "closed" : "open", newState: open ? "open" : "closed" });
    this.region = region;
  }
  get detail(): ShellAppToggleDetail {
    return { region: this.region };
  }
}

/** Slots whose content moves into the navigation drawer below the breakpoint, in drawer order. */
const DRAWER_SLOTS = ["sidebar-header", "nav", "sidebar", "sidebar-footer", "drawer"];
/** Slots that make up the sidebar column (and whose `<bk-nav>`s collapse to the rail). */
const SIDEBAR_SLOTS = ["sidebar-header", "sidebar", "sidebar-footer"];
/** Main content that fills the space it is given and scrolls inside: with it the shell fills the viewport. */
const FILLING = new Set(["bk-pane", "bk-split", "bk-columns"]);
/** Bands of a page: they run edge to edge and limit their content to its width. */
const BANDS = new Set(["bk-page-section", "bk-page-hero"]);
/**
 * Elements in the main slot that are not page content: markup without a box, and elements that only show over the
 * page (a toast group, a dialog, a drawer, a palette, a lightbox). A page of sections stays a page of sections with them.
 */
const NOT_CONTENT = new Set(["style", "script", "template", "link", "meta",
  "bk-toast-group", "bk-dialog", "bk-drawer", "bk-command-palette", "bk-lightbox"]);
/** A search field in the header: it gets narrower while the header has no room. */
const SEARCH = `bk-input-search, bk-input-text[type="search"], bk-combobox[type="search"], [data-header-search]`;
/** The fades at the ends of the sidebar, where its content scrolls on. */
const SIDEBAR_EDGES = scrollEdges("block");
/** The height of the header: the optional token, else its default. */
const HEADER = "var(--bk-height-header, calc(var(--bk-control-md) + var(--bk-space-5)))";
/** The height of the nav row of `nav-placement="below"`: the optional knob, else the height of the header. */
const NAV_ROW = `var(--bk-height-header-nav, ${HEADER})`;
/** The slots that can contain the header search. */
const SEARCH_SLOTS = ["header", "header-end"];

/** The space between the edge of a frameless button and its icon or text. Empty for any other element. */
function edgePull(el: Element | undefined): string {
  // A menu or a popover at the end: its trigger is at the edge.
  if (el?.localName === "bk-menu" || el?.localName === "bk-popover") el = el.querySelector(":scope > [slot='trigger']") ?? undefined;
  if (el?.localName !== "bk-button" || el.getAttribute("variant") !== "ghost") return "";
  const size = ["sm", "lg"].includes(el.getAttribute("size") ?? "") ? el.getAttribute("size")! : "md";
  const space = { sm: 3, md: 4, lg: 5 }[size];
  // An icon-only button: half of the space around the icon. A button with text: its inline padding.
  return el.textContent?.trim()
    ? `var(--bk-button-padding-${size}, var(--bk-space-${space}))`
    : `round(calc((var(--bk-button-height-${size}, var(--bk-control-${size})) - var(--bk-button-icon-size, var(--bk-control-icon-${size}))) / 2), 1px)`;
}
/** The fields that the shell focuses inside a search element. */
const FIELDS = "bk-input-search, bk-input-text, bk-combobox, input";
/** The id of the shortcut that focuses the header search (see `search-shortcut`). */
const SEARCH_SHORTCUT = "header-search";
/** Steps of a resize that are less than this apart (ms) continue from the last fit of the header. */
const FIT_MS = 500;

/**
 * The frame of an app page: header, navigation, main content, side panel, status bar.
 *
 * ```html
 * <bk-shell-app persist-key="app.shell">
 *   <bk-brand slot="header" href="/">Brand</bk-brand>
 *   <bk-nav slot="sidebar">…</bk-nav>
 *   …page content…
 * </bk-shell-app>
 * ```
 *
 * **Page or workspace: the content decides.** With ordinary content the document scrolls as a
 * whole (browser find, scroll restoration and anchor links keep working); header, sub-header and
 * sidebar stay in place with `position: sticky`. A `<bk-stack>` directly in the main content is the
 * page: the shell spaces its parts by `--bk-space-components`, not per page.
 * **A page of sections.** When the main content is only `<bk-page-section>`s and `<bk-page-hero>`s (the custom state `:state(sections)`),
 * the sections are the page. Each runs edge to edge and limits its content to its width, with the
 * page padding beside it (`--bk-app-page-padding-inline`, below the breakpoint
 * `--bk-app-page-padding-narrow`), like the footer. `<main>` adds no padding, no page width and no gap.
 * When the main content fills the space it is given (a `<bk-pane>`, `<bk-split>` or `<bk-columns>`
 * directly in it), the shell is a workspace (the custom state `:state(workspace)`): it fills the viewport
 * (`--bk-app-viewport-height`, 100dvh). Nothing scrolls the document. `<main>` has no padding or maximum width, and the content
 * scrolls inside. A `<bk-pane>` there is the page. It has the page padding and gap and keeps its header and content
 * in the page width (`--bk-width-page`, in the middle; a split or columns in it fill the pane). Its `header`
 * (page header, breadcrumbs) stays in view. Its content scrolls or fills the rest (a
 * `<bk-tabs>` with a preview in its panel, a `<bk-split>`). A split and columns fill the pane edge to edge.
 * **Columns that flow.** A `<bk-columns>` directly in the shell flows in the document while the shell is narrow, or
 * while the element is narrower than its `stack-above`. Then the shell is a page and not a workspace (the custom
 * state `:state(flow)`): the document scrolls, the header stays in view, and `scroll-key` restores the position of the
 * document. `<main>` adds no padding and no page width, because the columns have their own padding.
 *
 * **Navigation.** Put a vertical `<bk-nav>` in `sidebar` (with an optional `sidebar-header` brand row, a search before
 * the nav in `sidebar`, and `sidebar-footer` items at the bottom), or a horizontal one in `nav` (top-nav apps), or both.
 * - `sidebar-collapsed` turns the sidebar into an icon rail; every `<bk-nav>` and `<bk-brand>` in it has `collapsed`.
 *   `persist-key` saves the state in the app state (see `<bk-app-state>`).
 * - **The toggle is placed, not configured.** Any element in the shell with `data-sidebar-toggle`
 *   collapses or expands the rail on wide screens and opens the drawer on narrow ones (the shell sets
 *   `aria-expanded` on it). The shell also sets the icon and the text of a `<bk-button variant="ghost">` or `<bk-nav-item>`, so they follow the state.
 *   Without such an element the shell adds its own: an icon at the start of the
 *   header, or an entry like the nav items at the bottom of the sidebar when there is no header. To
 *   show it there with a header, place a `<bk-nav-item data-sidebar-toggle>` in the `sidebar-footer` nav
 *   (not shown in the drawer, which has its own close button).
 * - **A sidebar that never collapses** has `sidebar-fixed`: the shell shows no collapse button, and the nav items need no icon.
 * - **The footer row.** A `<bk-nav>` in `sidebar-footer` contains the items at the bottom (Settings, an account). The own
 *   toggle of the shell is one more row of it, with the gap of the items. A `<bk-nav-item slot="trigger">` opens a
 *   `<bk-menu>` in the same row (an appearance menu); in the rail it shows its icon, and its label as a tooltip.
 * - Below `breakpoint` (the own width of the shell, default `--bk-app-breakpoint`, 900px), or when the `nav` does not fit beside the rest of the header, a menu button in the header opens a
 *   modal drawer. The drawer contains `sidebar-header`, `nav`, `sidebar`, `sidebar-footer` and `drawer` (content that
 *   only the drawer shows). Navs in the drawer have `drawer` (vertical, full labels). The focus moves to the
 *   current nav item. Esc, the scrim or a followed link closes the drawer. The shell has the custom state `:state(narrow)` meanwhile.
 * - **Bottom navigation.** `nav-placement="bottom"` shows a bar at the bottom of the screen on a phone (below
 *   `breakpoint`, or when the `nav` does not fit the header). Each top-level `<bk-nav-item>` of the `nav` (else of the
 *   `sidebar`) becomes an entry with its icon above its label, all of the same width. The `nav` moves into the bar and
 *   leaves the header and the drawer. A `sidebar` stays in the drawer, so the bar is the quick way to its first items.
 *   Use three to five items with an `icon` and a short label. The bar shows the first five, so put the rest in the
 *   `drawer` slot (or the `sidebar`), which the menu button still opens. The bar reads the items (label, `icon`, `href`, `count`, `current`, `disabled`) and
 *   follows their changes. A click acts on the real item. The bar stays at the bottom edge (below the status bar, above
 *   the home bar of a phone) and moves nothing in the header or the page: nothing overlaps at any width. Wide screens
 *   show the `nav` in the header as before.
 * - **Nav below the header.** `nav-placement="below"` puts the `nav` in a second row of the header, under the brand, the
 *   search and `header-end`, across the whole width of the header. Use it for the nav of an app with many entries. The row
 *   is as high as the optional knob `--bk-height-header-nav` (unset: the header band, `--bk-height-header`). The sticky header contains both rows:
 *   `--bk-shell-app-sticky-top` and the scroll padding include the row. Groups and their panels open from the row as in
 *   the header. When the `nav` does not fit the row, it moves into the drawer, and the header has one row again.
 * - **Centred nav.** The global knob `--bk-app-nav-align: center` (unset: `start`) puts a horizontal `nav` in the middle
 *   of the header, for a top nav without a sidebar. The header then has three columns: the `header` slot at the start,
 *   the `nav` in the middle, `header-end` at the end. The outer columns have the same width, so the nav is in the
 *   middle of the shell, not in the middle of the space that is left. When the start or the end content would touch
 *   the nav, the header goes back to the normal row (the nav after the brand). With `nav-placement="below"` the
 *   knob centres the nav in its row. The shell reads the knob when it measures the header (a resize, a change of the
 *   content), not on each change of the property.
 * - **No header content, no header.** Leave `header`, `nav` and `header-end` empty (brand in
 *   `sidebar-header`) and wide screens show no header. Below the breakpoint a header with the menu
 *   button appears anyway, and without a `header` slot it shows the `sidebar-header` brand.
 *
 * **Title bar.** In an installed app with the window controls overlay (a PWA with
 * `display_override: ["window-controls-overlay"]`, Electron's `titleBarOverlay`) the header is the
 * title bar. Its empty space drags the window. It is as high as the title bar area and leaves
 * room for the window controls (`env(titlebar-area-*)`). Its content stays clickable.
 * An overlay of the library above the header (a dialog, a menu, a toast) stays clickable too. An app that puts its own
 * element above the header sets `app-region: no-drag` on it.
 *
 * **Header priority.** Nothing in the header overlaps. While the header content does not fit,
 *   elements in it with `data-header-priority` hide. The shell sets `hidden` on them, the
 *   lowest number first (no value counts as 1; among equals the last one first). It removes `hidden`
 *   when the header has room again. The attribute works at any depth (a subtitle in a
 *   `<bk-brand>`, a chip in a cluster). A search field gets narrower first (see "Search in the header"), then the
 *   items hide, and only then the `nav` moves into the drawer. The shell does not move an item that it hid:
 *   the item keeps its place, its state and its listeners, and the drawer does not show it. If the user needs the
 *   item on a narrow screen, put a second copy of it into the `drawer` slot (only the drawer shows it), or make it reachable
 *   another way (a menu). The shell measures again when the content of the `header`,
 *   `nav` or `header-end` slot changes (an element is added, removed, gets `hidden` or changes its text) or gets smaller.
 *
 * **Long text at the end of the header.** A `<bk-text overflow="ellipsis">` in `header-end` (a host name, a state) gets
 *   shorter before anything else in the header gives way. With `data-header-priority` the text hides as a whole instead.
 *   The header is a size container: a `<bk-button collapse>` in it shows only its icon while the header is narrow.
 *
 * **A frame in its own scheme.** `--bk-app-frame-scheme: dark` shows the header, the sidebar, the drawer of the modules and
 * the ground around the content in the dark scheme, while the content follows the theme of the page (`light` does the
 * opposite). Every token in these regions follows the scheme of the region: the nav, the brand, the fields and the
 * menus of the header. With `--bk-app-content-bg` and `--bk-app-content-radius` the content is a raised area on that ground.
 *
 * **Navigation panel.** The `nav-panel` slot is a second level of navigation: a column between the sidebar and the
 * content. The sidebar contains the modules of the app. The panel contains the navigation of the current module, for
 * example a `<bk-panel>` with the page tree or the folder tree. The app changes the content of the slot with the module.
 * Without content the column is not there. The content fills the column, and its own body scrolls.
 * - Any element in the shell with `data-nav-panel-toggle` shows or hides the panel (`nav-panel-collapsed`), or call
 *   `toggleNavPanel()`. Put the toggle where the user looks for it, for example at the start of the page header. The shell
 *   sets `aria-expanded`, and on a `<bk-button variant="ghost">` also the icon and the label. Without a panel the shell
 *   hides the toggle.
 * - The rail of the sidebar does not change the panel, and the panel does not change the rail.
 * - Below `breakpoint` the panel is a drawer from the start edge, apart from the drawer of the modules. The toggle opens
 *   it. Esc, the scrim, the close button or a followed link closes it.
 * - The user drags the edge after the panel to change its width, between `--bk-app-nav-panel-min` and
 *   `--bk-app-nav-panel-max` (unset: 200px, 480px). The edge works as the edge of the aside: a `separator` with
 *   arrow keys, Home/End, Enter to reset, and a menu on a click without a drag. `nav-panel-width` is the width in px.
 * - `persist-key` saves `nav-panel-collapsed` and `nav-panel-width`. `--bk-app-nav-panel-width` (unset:
 *   `--bk-width-sidebar`), `--bk-app-nav-panel-bg` and `--bk-app-nav-panel-border` set its look.
 *
 * **Aside.** The `aside` slot is a complementary panel on the right, shown while `aside-open` is
 * set. Any element in the shell with a `data-aside-toggle` attribute toggles it (the shell sets
 * `aria-expanded` on it), or call `toggleAside()`. Below `aside-breakpoint` (default `--bk-app-aside-breakpoint`, 1200px) it opens as
 * an overlay drawer from the right instead of using a column. `persist-key` saves its state too.
 *
 * With `aside-resizable` the user drags the inner edge of the docked aside to change its width,
 * between `--bk-app-aside-min` and `--bk-app-aside-max`. The edge is a `role="separator"`: ←/→
 * move it (Shift: larger steps), Home/End go to the limits, Escape cancels a drag, a double click
 * or Enter resets the width to the default (`--bk-width-panel`). `aside-width` is the width in px.
 * A click or tap on the edge (no movement), or the ContextMenu key on it, opens a menu: Wider, Narrower, Reset size.
 * The user needs no drag. The edge has `aria-controls` for the aside.
 *
 * **Focus stays visible.** While the shell is connected it sets `scroll-padding-top` (the header) and
 * `scroll-padding-bottom` (status bar and bottom bar) on the document, so the sticky bars do not hide a focused element
 * (WCAG 2.2 SC 2.4.11). The shell writes them in a stylesheet of the document, not in the
 * `style` attribute of `<html>`. When the shell disconnects, it removes the stylesheet.
 *
 * **State.** With `persist-key` the shell saves `sidebar-collapsed`, `aside-open`, `aside-width` and `nav-panel-collapsed`
 * in the app state, entries `app-shell:<key>`, `app-shell:<key>.aside`, `app-shell:<key>.aside-width`, `app-shell:<key>.nav-panel` and `app-shell:<key>.nav-panel-width` (see `<bk-app-state>`; localStorage by
 * default). A change of those entries elsewhere (the app, another tab) applies at once.
 *
 * **Search in the header.** A search field in the `header` or `header-end` slot (`<bk-input-search>`,
 * `<bk-input-text type="search">`, `<bk-combobox type="search">` or an element with `data-header-search`) has the width
 * of a panel (`--bk-width-panel`). While the header has no room, it gets narrower down to `--bk-measure-min`. The slot
 * chooses the place: in `header` the field is after the brand, in `header-end` before the end controls. Mark the
 * search field (or the element that contains it) with `data-header-search`. Below `breakpoint` (the `narrow` state) the field
 * leaves the header and the shell shows an icon button in its place: after the brand, or first in the end region. A click
 * opens the field across the whole header row, with focus in it and a "Cancel" button. Cancel clears the field (it
 * fires `input`), closes it and returns the focus to the icon button. Esc does the same. Elements in the `search-scopes` slot
 * (a `<bk-chip-group>` of "All", "Mine") show in a row under the header while the search is open. `search-open` is
 * reflected and can be set from code. Nothing in the header overlaps.
 *
 * **Search shortcut.** While the header has a `data-header-search` element, the shell binds `search-shortcut` (default
 * `Mod+K`: ⌘K on a Mac, Ctrl+K on other systems). The keys move the focus into the field. On a narrow screen they open the
 * search first. The shell registers the shortcut with the id `header-search` (label: i18n `searchShortcut`), so
 * `<bk-kbd-shortcuts>` lists it. Show the keys in the field with `<bk-kbd slot="end" shortcut="header-search">`: the
 * hint shows nothing while the shortcut is off. `search-shortcut="none"` turns it off, for example when a
 * `<bk-command-palette>` uses `Mod+K`.
 *
 * **The current item of the sidebar.** When another item becomes `current`, and on load, a sidebar that scrolls shows its row,
 * by the shortest way. A folded group stands in for an item in it. The page does not scroll, and no other change moves the list.
 *
 * **Header in the sidebar.** `header-placement="sidebar"` puts the content of `header` and `header-end` at the top of the
 * sidebar on a wide screen, for an app that has only a brand and a search. There is no header row (a `nav` still has one).
 * The brand and the `header-end` content form the first row, at the height of the header band. The search field is a row
 * of its own under it, in the full width of the sidebar. The shell moves its own slots: the elements keep their `slot`.
 * In the rail (`sidebar-collapsed`) the brand collapses, the shell hides the field and the `header-end` content, and it
 * shows a search icon like the nav items (part `search-toggle`, i18n `openSearch`). A click on it, or the search shortcut,
 * expands the sidebar and moves the focus into the field. Put actions that the rail must show into `sidebar-footer`.
 * Below the breakpoint the same elements form the header as with `top`, with the search as an icon. A click on the icon, or
 * the search shortcut, opens the navigation drawer. While the drawer is open, it shows the header content at its top, as the
 * sidebar does. The focus moves into the field, so the user sees the filtered navigation under it. Without sidebar content
 * the shell uses `top`.
 *
 * **Large title that collapses.** A `<bk-page-header snap>` in the page tells the shell when it scrolls out of view:
 * the shell then shows its heading in the header, after the brand, with a fade (no fade with reduced motion).
 * The shell reserves space for it, so nothing moves. Part `title`.
 *
 * **Page transitions.** Set `transitions` and call `transition(() => …)` (exported by the package) around the change of
 * page: the content cross-fades and the shell does not move. With `{ from, to }` one element, for example a picture,
 * moves from its place on the old page to its place on the new one. It stays below the regions of the shell. The shell
 * is in the document, not in a shadow root. Without the View Transitions API, or with reduced motion, the change is immediate.
 *
 * **Safe areas.** The header, sidebar, aside, status bar, footer and bottom bar avoid the notch, the rounded
 * corners and the home bar of a phone through `--bk-safe-top|bottom|start|end` (set `viewport-fit=cover` in the viewport
 * meta tag; without it they are 0). A region draws its background under the unsafe zone and pads its content.
 *
 * **Loading a page.** `busy` marks a change of page that takes time: the app sets it when the navigation starts
 * and removes it when the new content is in place. A thin bar that moves runs along the top edge of the shell, and it
 * stays at the top of the screen while the page scrolls.
 * `<main>` gets `aria-busy` at once. The bar waits for `--bk-loading-delay` and stays at least `--bk-loading-min`,
 * so a fast navigation shows nothing. When the bar shows, the shell announces `busy-label` (default: i18n `loading`)
 * once. The content stays usable. With reduced motion the bar does not move: it fades in and out.
 * The bar is the colour of the accent (`--bk-accent-solid`) and as high as the small `<bk-progress>`
 * (`--bk-progress-height` of the app, else `--bk-space-1`). For a region that reloads, use `busy` on its `<bk-card>`, `<bk-panel>` or `<bk-pane>`.
 *
 * **Other regions.** `banner` above everything is for an element that has its own look; the
 * shell only places it. That is a notice (`<bk-alert banner>`) or a row of links to the other sites
 * of an organisation (`<bk-shell-sites>`). `footer` is the end of the main content, `statusbar`
 * runs along the bottom (sticky in a page, fixed in a workspace). Breadcrumbs or a tab row belong
 * to the page: the `header` of a `<bk-pane>` or the top of the page stack.
 *
 * **Surfaces.** One flat surface: every region is on the app background (`--bk-app-bg`), with a
 * line between regions (`--bk-app-header-border`, `--bk-app-sidebar-border`, `--bk-app-aside-border`,
 * `--bk-app-statusbar-border`, `--bk-app-footer-border`). The shell draws no card around the page: a
 * surface inside it is a `<bk-card>` or `<bk-surface>` of the page. The drawers are `<bk-drawer>`s on
 * the modal layer. Recipes: a centred frame is `--bk-app-frame-width: 1440px`; a translucent header is
 * `--bk-app-header-bg: var(--bk-surface-glass); --bk-app-header-backdrop: var(--bk-glass)`; the frame
 * of a public site is a `nav` and no sidebar.
 *
 * **Sticky offset.** `--bk-shell-app-sticky-top` is the height of the header, for page-level sticky
 * elements (`top: var(--bk-shell-app-sticky-top)`) and `scroll-margin-top`. `--bk-shell-app-sticky-bottom` is the
 * height of the status bar and the bottom bar together (`0px` without them), for an element that sticks above them:
 * `bottom: calc(var(--bk-shell-app-sticky-bottom, 0px) + var(--bk-keyboard-inset))`. In a workspace the content scrolls
 * above the bars, so it is `0px` there. `<bk-bar sticky>` and `<bk-action-bar sticky>` use it.
 *
 * Landmarks: header = banner, `<main>`, aside = complementary, footer = contentinfo; navigation
 * landmarks come from `<bk-nav>`. A "Skip to content" link is the first focusable element.
 *
 * Print shows the page only. The banner, the header, the sidebar, the aside, the status bar and the bottom navigation
 * show on screen only. The shell also sets the page base of the tokens on its page (no body margin, the background of the app).
 *
 * i18n keys: `collapseSidebar`, `expandSidebar`, `openNavigation`, `closeNavigation`,
 * `skipToContent`, `mainNavigation` (drawer name), `sidePanel` (aside name), `closePanel`, `navPanel` (the drawer of the navigation panel), `showNavPanel`, `hideNavPanel`, `resizeNavPanel`,
 * `resizePanel` (the aside edge), `openSearch` and `cancel` (the search of a narrow header), `searchShortcut` (the label of
 * the search shortcut). `skip-label`, `aside-label` and `aside-resize-label` override them.
 *
 * @slot - Main content, rendered inside `<main>`.
 * @slot banner - Full-width row above the header, an element with its own look: a notice (`<bk-alert banner>`) or the links to other sites (`<bk-shell-sites>`).
 * @slot header - Start of the header: `<bk-brand>`, search. Grows unless there is a `nav`. With `header-placement="sidebar"` the top of the sidebar on a wide screen.
 * @slot nav - Horizontal navigation in the header (for example `<bk-nav orientation="horizontal">`); moves into the drawer below the breakpoint.
 * @slot header-end - End of the header: actions, account.
 * @slot sidebar-header - Top of the sidebar: one brand row (a `<bk-brand>`, or a `<bk-bar>` with the brand and a button). Below the breakpoint, a shell without `header` content shows this row in the header. Put a search under it in `sidebar`, before the `<bk-nav>`, not in this slot. The row of control height (`--bk-control-md`) is centred in the header band.
 * @slot sidebar - Sidebar navigation, usually a `<bk-nav>`. Scrolls on its own.
 * @slot sidebar-footer - Bottom of the sidebar (fixed items such as Settings, account).
 * @slot drawer - Extra content only shown in the narrow-screen drawer.
 * @slot nav-panel - The navigation of the current module (a `<bk-panel>` with a tree): a column between the sidebar and the content, a drawer below the breakpoint. See "Navigation panel".
 * @slot aside - Right panel (complementary), shown while `aside-open`.
 * @slot footer - Footer under the main content; without a sidebar it runs across the window. Put a `<bk-page-footer>` (the footer of a site) or `<bk-page-section>`s in it, one per band (links, a legal row): each has the footer line and spacing and limits its content to its width.
 * @slot search-scopes - Chips that narrow the search (All, Mine); shown under the header while the search is open on a narrow shell.
 * @slot statusbar - Full-width bar along the bottom (player, editor status).
 * @csspart skip-link - The skip link.
 * @csspart busy - The bar of `busy` along the top edge of the screen.
 * @csspart title - The heading of a collapsed `<bk-page-header snap>`, shown in the header.
 * @csspart search-toggle - The icon button that opens the search of a narrow header, or that expands the rail to the search (`header-placement="sidebar"`).
 * @csspart search-cancel - The Cancel button of the open search.
 * @csspart search-scopes - The row under the header with the `search-scopes` slot.
 * @csspart banner - The banner row.
 * @csspart header - The header.
 * @csspart toggle - The header button: collapse toggle (wide) or menu button (narrow).
 * @csspart sidebar-toggle - The shell's own collapse entry at the bottom of the sidebar (no header, no `data-sidebar-toggle`).
 * @csspart sidebar - The sidebar column.
 * @csspart content - The column that contains `<main>` and the footer.
 * @csspart main - The `<main>` element.
 * @csspart aside - The docked right column.
 * @csspart aside-resize - The drag edge of a resizable aside (the separator).
 * @csspart footer - The footer.
 * @csspart statusbar - The status bar.
 * @csspart bottom-nav - The bottom navigation bar (`nav-placement="bottom"`, narrow).
 * @csspart bottom-nav-item - An entry of the bottom bar.
 * @csspart bottom-nav-count - The count badge of an entry.
 * @csspart drawer - The navigation drawer (`<dialog>`).
 * @csspart aside-drawer - The aside overlay drawer (`<dialog>`).
 * @csspart nav-panel - The column of the navigation panel.
 * @csspart nav-panel-resize - The drag edge of the navigation panel (the separator).
 * @csspart nav-panel-drawer - The drawer of the navigation panel below the breakpoint (`<dialog>`).
 * @cssprop --bk-shell-app-sticky-top - Output, read-only: height of the header, for sticky content.
 * @cssprop --bk-shell-app-sticky-bottom - Output, read-only: height of the status bar and the bottom bar together, for sticky content. `0px` without them and in a workspace.
 *
 * Styling: the frame reads the global app tokens from tokens.ts (`--bk-app-bg`,
 * `--bk-app-header-*`, `--bk-app-nav-offset`, `--bk-app-sidebar-*`, `--bk-app-aside-*`,
 * `--bk-app-page-*`, `--bk-app-footer-*`, `--bk-app-statusbar-*`, `--bk-app-bar-*`, `--bk-app-drawer-*`,
 * `--bk-app-region-padding`, `--bk-app-frame-width`, `--bk-app-header-width`, `--bk-app-viewport-height`, `--bk-app-rail-width`,
 * the optional knob `--bk-app-nav-align`: `start` or `center`, see "Centred nav")
 * and the layout sizes `--bk-width-sidebar`, `--bk-width-panel`, `--bk-width-page`, `--bk-height-header`.
 * Below the breakpoint the header uses the optional `--bk-height-header-narrow`. A site can then set a larger header height on wide screens than on a phone. The nav row of `nav-placement="below"` uses the optional
 * `--bk-height-header-nav`. The shell sets no public token on its host: an app sets these tokens in `:root` of its
 * bridge file, or on any element around the shell.
 * The shell has no tokens of its own: the frame exists once per app. The bottom bar reads the `--bk-app-bottom-nav-*`
 * names with a fallback to the status bar and nav tokens: `-bg`, `-border`, `-fg`, `-current-fg`, `-hover`, `-pressed`, `-height`,
 * `-icon-size`, `-font-size`, `-gap`.
 * @fires {ShellAppToggleEvent} toggle - A `ToggleEvent` (`oldState`/`newState`) after the user collapses or expands the sidebar, opens or closes the aside, or shows or hides the navigation panel. `event.region` is `sidebar`, `aside` or `nav-panel`. Does not bubble, like the native `toggle`.
 * @fires {CustomEvent<ShellAppResizeDetail>} resize - While the user drags the edge of the aside or of the navigation panel (once per frame) or moves it by keyboard. `detail.region` is `aside` or `nav-panel`. `detail.sizes` is `[main, aside]` or `[panel, main]` as fractions of the room the two share (adding up to 1), like `<bk-split>`. Bubbles, composed.
 * @fires {Event} open - After the navigation drawer opens. Does not bubble.
 * @fires {Event} close - After the navigation drawer closes. Does not bubble.
 *
 * @tag bk-shell-app
 * @keyboard ←, → - On the divider of the aside or the navigation panel: change its width (with Shift: larger steps); the arrows follow the writing direction.
 * @keyboard Home, End - On a divider: the smallest or the largest width.
 * @keyboard Enter - On a divider: reset the width.
 * @keyboard ContextMenu, Shift + F10 - On a divider: open the menu of widths.
 * @keyboard Mod + K - Move the focus into the header search; on a narrow screen open it first, in the rail of `header-placement="sidebar"` expand the sidebar first, on its narrow screen open the drawer with the field at the top (`search-shortcut` changes the keys, `none` turns them off).
 * @keyboard Escape - Close the open search; during a drag of the divider: cancel it.
 * @a11y Landmarks: the header is a `banner`, the content is `main`, the aside is `complementary` (`aside-label`, i18n `sidePanel`), the footer is `contentinfo`. The skip link is the first focusable element and moves the focus to `main`. The dividers of the aside and of the navigation panel are focusable `separator`s (i18n `resizePanel`, `resizeNavPanel`).
 */
export class BkShellApp extends BkElement {
  static properties = {
    sidebarCollapsed: { type: Boolean, reflect: true, attribute: "sidebar-collapsed" },
    sidebarFixed: { type: Boolean, reflect: true, attribute: "sidebar-fixed" },
    navPanelCollapsed: { type: Boolean, reflect: true, attribute: "nav-panel-collapsed" },
    navPanelLabel: { attribute: "nav-panel-label" },
    navPanelDrawerOpen: { state: true },
    persistKey: { attribute: "persist-key" },
    breakpoint: {},
    asideBreakpoint: { attribute: "aside-breakpoint" },
    asideOpen: { type: Boolean, reflect: true, attribute: "aside-open" },
    asideResizable: { type: Boolean, reflect: true, attribute: "aside-resizable" },
    asideWidth: { type: Number, attribute: "aside-width" },
    navigationOpen: { type: Boolean, reflect: true, attribute: "navigation-open" },
    narrow: { type: Boolean, attribute: false },
    workspace: { type: Boolean, attribute: false },
    asideOverlay: { type: Boolean, attribute: false },
    skipLabel: { attribute: "skip-label" },
    asideLabel: { attribute: "aside-label" },
    asideResizeLabel: { attribute: "aside-resize-label" },
    navPlacement: { attribute: "nav-placement", reflect: true, useDefault: true },
    headerPlacement: { attribute: "header-placement", reflect: true, useDefault: true },
    transitions: { type: Boolean, reflect: true },
    searchOpen: { type: Boolean, reflect: true, attribute: "search-open" },
    searchShortcut: { attribute: "search-shortcut" },
    busy: { type: Boolean, reflect: true },
    busyLabel: { attribute: "busy-label" },
    snapTitle: { state: true },
    snapCollapsed: { state: true },
    asideDrawerOpen: { state: true },
    statusbarHeight: { state: true },
    navPanelWidth: { type: Number, attribute: "nav-panel-width" },
    edgeMoves: { state: true },
    bottomNavHeight: { state: true },
  };

  /** Sidebar shows as a narrow icon rail. */
  declare sidebarCollapsed: boolean;
  /** The sidebar never collapses to the rail: the shell shows no collapse button. Below the breakpoint the sidebar is still a drawer. */
  declare sidebarFixed: boolean;
  /** The column of the `nav-panel` slot is hidden on a wide screen. Below the breakpoint the panel is a drawer that is closed at first. */
  declare navPanelCollapsed: boolean;
  /** Accessible name of the drawer of the navigation panel on a narrow screen (default: i18n `navPanel`). */
  declare navPanelLabel: string | undefined;
  private declare navPanelDrawerOpen: boolean;
  /** Width of the navigation panel in px, limited to the range from `--bk-app-nav-panel-min` to `--bk-app-nav-panel-max`. Unset: `--bk-app-nav-panel-width`. */
  declare navPanelWidth: number | undefined;
  /** Saves `sidebar-collapsed`, `aside-open`, `aside-width` and `nav-panel-collapsed` in the app state (entries `app-shell:<key>`, `app-shell:<key>.aside`, `app-shell:<key>.aside-width`, `app-shell:<key>.nav-panel`, see `<bk-app-state>`). Unset: the shell stores nothing. */
  declare persistKey: string | undefined;
  /** Shell width below which the navigation becomes a drawer, a step of the breakpoint scale: `sm`, `md`, `lg`, `xl` (`--bk-breakpoint-*`). `none`: only a nav that does not fit makes the shell narrow. Unset: --bk-app-breakpoint (900px). */
  declare breakpoint: "sm" | "md" | "lg" | "xl" | "none" | undefined;
  /** Shell width below which the aside opens as an overlay drawer, a step of the breakpoint scale or `none`. Unset: --bk-app-aside-breakpoint (1200px). */
  declare asideBreakpoint: "sm" | "md" | "lg" | "xl" | "none" | undefined;
  /** The aside panel is shown (docked) on wide screens. */
  declare asideOpen: boolean;
  /** The user can drag the inner edge of the docked aside to change its width. */
  declare asideResizable: boolean;
  /** Width of the aside in px, limited to the range from `--bk-app-aside-min` to `--bk-app-aside-max`. Unset: `--bk-width-panel`. */
  declare asideWidth: number | undefined;
  /** The navigation drawer is open (narrow only). Use `showNavigation()` / `hideNavigation()`. */
  declare navigationOpen: boolean;
  /** True while the shell is narrower than `breakpoint` or its `nav` does not fit the header. CSS selects it with `:state(narrow)`. Read-only. */
  declare narrow: boolean;
  /** True while the shell is narrower than `aside-breakpoint` (the aside is an overlay). CSS selects it with `:state(aside-overlay)`. Read-only. */
  declare asideOverlay: boolean;
  /** True while the main content fills the shell (a `<bk-pane>`, `<bk-split>` or `<bk-columns>` that does not flow, directly in it): the shell fills the viewport. CSS selects it with `:state(workspace)`. Read-only. */
  declare workspace: boolean;
  /** True while the main content is only `<bk-page-section>`s and `<bk-page-hero>`s: the sections are the page, `<main>` adds no padding. CSS selects it with `:state(sections)`. Read-only. */
  get sections(): boolean {
    return this.internals.states.has("sections");
  }
  /** Where the `nav` goes: `top` (default: in the header, on a phone into the navigation drawer), `bottom` (on a phone a bar at the bottom of the screen, see "Bottom navigation") or `below` (a second row of the header, see "Nav below the header"). */
  declare navPlacement: "top" | "bottom" | "below";
  /** Where the content of `header` and `header-end` goes on a wide screen: `top` (default: the header row) or `sidebar` (the top of the sidebar, no header row; see "Header in the sidebar"). Below the breakpoint it forms the header in both cases; with `sidebar` the open drawer shows it at its top. */
  declare headerPlacement: "top" | "sidebar";
  /** Text of the skip link (default: i18n `skipToContent`). */
  declare skipLabel: string | undefined;
  /** Accessible name of the aside panel (default: i18n `sidePanel`). */
  declare asideLabel: string | undefined;
  /** Accessible name of the aside's drag edge (default: i18n `resizePanel`). */
  declare asideResizeLabel: string | undefined;
  /** The content region is named for view transitions (`transition()` cross-fades it; the shell does not move). */
  declare transitions: boolean;
  /** The search of a narrow header is open across the header row (see "Search in the header"). */
  declare searchOpen: boolean;
  /** The keys that move the focus into the header search (default `Mod+K`; `none` turns the shortcut off). See "Search in the header". */
  declare searchShortcut: string;
  /** A change of page is in progress: `<main>` is `aria-busy`, and after `--bk-loading-delay` a bar moves along the top edge (see "Loading a page"). */
  declare busy: boolean;
  /** The text that the shell announces when the bar of `busy` shows (default: i18n `loading`). */
  declare busyLabel: string | undefined;
  /** Heading of the `<bk-page-header snap>` of the page ("" without one). */
  private declare snapTitle: string;
  /** That page header is out of view: its heading shows in the header. */
  private declare snapCollapsed: boolean;
  private declare asideDrawerOpen: boolean;
  /** Measured: the sticky sidebar and aside end above the status bar. */
  private declare statusbarHeight: number;
  /** Measured: the bottom navigation bar, which the sticky status bar and the sticky regions stand above. */
  private declare bottomNavHeight: number;
  /** Custom states (narrow, aside-overlay, workspace, nav-center, flat-sidebar, sections, flow): the host keeps only the attributes of the app. */
  private internals = this.attachInternals();
  /** The entries of the aside edge menu, set when it opens. */
  private declare edgeMoves: HandleAction[];
  /** The name of the edge whose menu is open. */
  private edgeMenuLabel = "";
  /** Where the last press on the aside edge started: a click that moved is the end of a drag. */
  private pressAt = { x: 0, y: 0 };
  /** The scroll padding of the document: a rule in a stylesheet of the document, so `<html>` gets no `style` attribute. */
  private paddingSheet?: CSSStyleSheet;
  /** The rule in `paddingSheet`. */
  private paddingRule = "";

  private i18n = new LocalizeController(this);
  /** The bar of `busy`: it waits for --bk-loading-delay and stays --bk-loading-min. */
  private loader = new LoadingController(this);
  private busyShown = false;
  private links = new LinkController(this);
  private used = new Set<string>();
  /** `sidebar-collapsed` / `aside-open` as the markup sets them: the shell goes back to them when the stored entries go away. */
  private authored?: Record<PersistedFlag, boolean>;
  /** Changes that came from the store: not written back. */
  private fromState = new Set<PersistedFlag>();
  private persisted = {
    sidebarCollapsed: this.persistedFlag("sidebarCollapsed", ""),
    asideOpen: this.persistedFlag("asideOpen", ".aside"),
    navPanelCollapsed: this.persistedFlag("navPanelCollapsed", ".nav-panel"),
  };
  /** `aside-width` as the markup sets it (null: unset): the shell goes back to it when the stored entry goes away. */
  private authoredWidth?: number | null;
  private storedWidth = new StateController<number>(this, () => this.persistKey && `app-shell:${this.persistKey}.aside-width`, {
    onChange: (v) => {
      this.authoredWidth ??= this.asideWidth ?? null;
      this.asideWidth = typeof v === "number" ? v : (this.authoredWidth ?? undefined);
    },
  });
  /** `nav-panel-width` as the markup sets it (null: unset). */
  private authoredNavPanelWidth?: number | null;
  private storedNavPanelWidth = new StateController<number>(this, () => this.persistKey && `app-shell:${this.persistKey}.nav-panel-width`, {
    onChange: (v) => {
      this.authoredNavPanelWidth ??= this.navPanelWidth ?? null;
      this.navPanelWidth = typeof v === "number" ? v : (this.authoredNavPanelWidth ?? undefined);
    },
  });
  /** The edge that the user drags. */
  private dragging: Edge | null = null;
  private resizeObserver?: ResizeObserver;
  private children$ = mutationObserver(() => this.requestUpdate());
  /** The attributes of the direct children: `slot` moves a child to another region; `mode` of a `<bk-columns>` makes the shell a page or a workspace. */
  private childAttrs$ = mutationObserver(() => this.requestUpdate());
  /** Elements with `data-aside-toggle` / `data-sidebar-toggle` we put ARIA on. */
  private asideTriggers: Element[] = [];
  private sidebarTriggers: Element[] = [];
  private navPanelTriggers: Element[] = [];

  private persistedFlag(flag: PersistedFlag, suffix: string) {
    return new StateController<boolean>(this, () => this.persistKey && `app-shell:${this.persistKey}${suffix}`, {
      onChange: (v) => {
        this.authored ??= { sidebarCollapsed: this.sidebarCollapsed, asideOpen: this.asideOpen, navPanelCollapsed: this.navPanelCollapsed };
        const next = typeof v === "boolean" ? v : this.authored[flag];
        if (next !== this[flag]) this.fromState.add(flag);
        this[flag] = next;
      },
    });
  }

  constructor() {
    super();
    this.sidebarCollapsed = false;
    this.sidebarFixed = false;
    this.navPanelCollapsed = false;
    this.navPanelDrawerOpen = false;
    this.asideOpen = false;
    this.asideResizable = false;
    this.navigationOpen = false;
    this.narrow = false;
    this.asideOverlay = false;
    this.workspace = false;
    this.asideDrawerOpen = false;
    this.transitions = false;
    this.searchOpen = false;
    this.searchShortcut = "Mod+K";
    this.busy = false;
    this.snapTitle = "";
    this.snapCollapsed = false;
    this.statusbarHeight = 0;
    this.bottomNavHeight = 0;
    this.edgeMoves = [];
    this.navPlacement = "top";
    this.headerPlacement = "top";
    this.addEventListener("click", this.onHostClick);
    // `toggle` does not bubble, but it passes the capture phase: a page header with `snap` reports through it.
    this.addEventListener("toggle", this.onPageToggle, true);
  }

  private onPageToggle = (e: Event) => {
    const header = e.target as HTMLElement | null;
    if (header?.localName !== "bk-page-header" || !header.hasAttribute("snap")) return;
    this.snapCollapsed = (e as ToggleEvent).newState === "closed";
  };

  connectedCallback() {
    super.connectedCallback();
    // Direct children only: deep content changes must not re-render the shell. `willUpdate` watches the attributes of each child.
    this.children$.observe(this, { childList: true });
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver ??= resizeObserver(this.onResize);
      this.resizeObserver.observe(this);
      if (this.hasUpdated) this.observeStatusbar();
    }
    if (this.hasUpdated) {
      this.watchSidebar();
      this.observeNav();
      this.syncScrollPadding();
      this.bindSearchShortcut();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.children$.disconnect();
    this.childAttrs$.disconnect();
    this.headerContent.disconnect();
    this.watched = [];
    this.bottomItems.disconnect();
    this.resizeObserver?.disconnect();
    this.sidebarItems.disconnect();
    this.sidebarParts = [];
    cancelAnimationFrame(this.revealFrame);
    cancelAnimationFrame(this.fitFrame);
    this.bindSearchShortcut();
    if (this.paddingSheet) document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== this.paddingSheet);
  }

  /** The height of the header: below the breakpoint the optional `--bk-height-header-narrow`; a nav below the header adds a row. */
  private headerHeight() {
    if (this.narrow) return `var(--bk-height-header-narrow, ${HEADER})`;
    return this.navRow ? `calc(${HEADER} + ${NAV_ROW})` : HEADER;
  }

  /**
   * Keeps a focused element clear of the sticky header, the status bar and the bottom bar (WCAG 2.2
   * SC 2.4.11): the document scrolls it into view past them. The shell sets it while it is connected.
   */
  private syncScrollPadding() {
    if (!this.isConnected) return;
    const sheet = (this.paddingSheet ??= new CSSStyleSheet());
    if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    // Without a bar the rule sets nothing, and the scroll padding of the app applies.
    const top = this.showHeader ? `scroll-padding-top: calc(${this.headerHeight()} + var(--bk-safe-top));` : "";
    const bottom = this.statusbarHeight + this.bottomNavHeight;
    const rule = `:root { ${top} ${bottom ? `scroll-padding-bottom: ${bottom}px;` : ""} }`;
    // A new rule on the root makes the browser calculate the styles of the full page again.
    if (rule === this.paddingRule) return;
    this.paddingRule = rule;
    sheet.replaceSync(rule);
  }

  static styles = [base, countBadge, grip, interactive, handleMenuStyles, scrollEdgeStyles, css`
    :host {
      font-weight: var(--bk-weight-body, var(--bk-weight-regular)); font-feature-settings: var(--bk-features, normal);
      --_bk-shell-app-vh: var(--bk-app-viewport-height); /* the screen the shell fills: the viewport, or a frame that sets the token */
      /* The defaults of the optional app tokens. The shell sets no public token: a value of the app (in :root, on a scope
         root or on the shell) reaches it through inheritance. */
      --_bk-shell-app-header-height: ${unsafeCSS(HEADER)};
      --_bk-shell-app-bar-font-size: var(--bk-app-bar-font-size, var(--bk-type-small));
      --_bk-shell-app-region-padding: var(--bk-app-region-padding, var(--bk-space-4));
      --_bk-shell-app-header-gap: var(--bk-app-header-gap, var(--bk-space-3));
      --_bk-shell-app-header-end-gap: var(--bk-app-header-end-gap, var(--bk-space-cluster));
      --_bk-shell-app-nav-offset: var(--bk-app-nav-offset, var(--bk-space-4));
      --_bk-shell-app-bar-padding-block: var(--bk-app-bar-padding-block, var(--bk-space-2));
      --_bk-shell-app-statusbar-padding-inline: var(--bk-app-statusbar-padding-inline, var(--_bk-shell-app-region-padding));
      --_bk-shell-app-statusbar-gap: var(--bk-app-statusbar-gap, var(--bk-space-4));
      --_bk-shell-app-footer-padding-block: var(--bk-app-footer-padding-block, var(--bk-space-4));
      --_bk-shell-app-drawer-width: var(--bk-app-drawer-width, calc(var(--bk-width-sidebar) + var(--bk-space-8)));
      --_bk-shell-app-drawer-gap: var(--bk-app-drawer-gap, var(--bk-space-4));
      --_bk-shell-app-aside-padding: var(--bk-app-aside-padding, var(--bk-space-5));
      --_bk-shell-app-aside-min: var(--bk-app-aside-min, 240px);
      --_bk-shell-app-aside-max: var(--bk-app-aside-max, 640px);
      --_bk-shell-app-page-padding-block-start: var(--bk-app-page-padding-block-start, var(--bk-space-8));
      --_bk-shell-app-page-padding-block-end: var(--bk-app-page-padding-block-end, var(--bk-space-8));
      --_bk-shell-app-page-padding-inline: var(--bk-app-page-padding-inline, var(--bk-space-8));
      --_bk-shell-app-page-padding-narrow: var(--bk-app-page-padding-narrow, var(--bk-space-4));
      --_bk-shell-app-page-gap: var(--bk-app-page-gap, var(--bk-space-components));
      --_bk-shell-app-bg: var(--bk-app-bg, var(--bk-layer-base-bg));
      --_bk-shell-app-header-border: var(--bk-app-header-border, var(--bk-line));
      --_bk-shell-app-sidebar-border: var(--bk-app-sidebar-border, var(--bk-line));
      --_bk-shell-app-statusbar-border: var(--bk-app-statusbar-border, var(--bk-line));
      --_bk-shell-app-hh: var(--_bk-shell-app-header-height);
      --_bk-shell-app-pad: var(--_bk-shell-app-region-padding);
      --_bk-shell-app-main-start: var(--_bk-shell-app-page-padding-block-start);
      --_bk-shell-app-main-end: var(--_bk-shell-app-page-padding-block-end);
      --_bk-shell-app-main-inline: var(--_bk-shell-app-page-padding-inline);
      /* Beside a sidebar with a line, the page padding starts at the line, as on the other side at the window edge. */
      --_bk-shell-app-main-inline-start: var(--bk-app-page-padding-inline-start, var(--_bk-shell-app-main-inline));
      /* Block padding of the brand rows: a control-high first row sits centred in the header band, however many rows follow. */
      --_bk-shell-app-band-pad: max(0px, calc((var(--_bk-shell-app-hh) - var(--bk-control-md)) / 2));
      /* Rail icons sit exactly where they sit in the expanded nav, under the toggle button */
      --_bk-shell-app-sw-rail: var(--bk-app-rail-width,
        calc(2 * (var(--_bk-shell-app-pad) + var(--bk-nav-item-padding, var(--bk-row-pad-inline))) + var(--bk-nav-item-icon-size, var(--bk-icon-sm))));
      /* The box in the rail that icons and marks are centred in. It is fixed, so they don't move while the sidebar changes width. */
      --_bk-shell-app-rail-box: calc(var(--_bk-shell-app-sw-rail) - 2 * var(--_bk-shell-app-pad));
      --_bk-shell-app-sw: calc(var(--bk-width-sidebar) + var(--bk-safe-start));
      display: block; min-height: var(--_bk-shell-app-vh);
      background: var(--_bk-shell-app-bg); color: var(--bk-text);
    }
    :host([sidebar-collapsed]:not(:state(narrow))) { --_bk-shell-app-sw: calc(var(--_bk-shell-app-sw-rail) + var(--bk-safe-start)); }
    :host(:state(narrow)) {
      --_bk-shell-app-main-start: var(--_bk-shell-app-page-padding-narrow); --_bk-shell-app-main-end: var(--_bk-shell-app-page-padding-narrow); --_bk-shell-app-main-inline: var(--_bk-shell-app-page-padding-narrow);
      --_bk-shell-app-main-inline-start: var(--_bk-shell-app-main-inline);
      --_bk-shell-app-pad: var(--bk-app-region-padding-narrow, var(--_bk-shell-app-region-padding));
      --_bk-shell-app-hh: var(--bk-height-header-narrow, var(--_bk-shell-app-header-height));
    }
    .shell { display: contents; }

    .skip {
      position: absolute; z-index: calc(var(--bk-z-sticky) + 1); inset-inline-start: var(--bk-space-2); top: var(--bk-space-2);
      padding: var(--bk-space-2) var(--bk-space-3); border-radius: var(--bk-radius-md);
      background: var(--bk-accent-solid); color: var(--bk-on-accent); box-shadow: var(--bk-layer-overlay-shadow);
      font-size: var(--bk-text-sm); font-weight: var(--bk-weight-medium); text-decoration: none;
      opacity: 0; pointer-events: none; translate: 0 calc(-100% - var(--bk-space-4));
      transition: translate var(--bk-duration-fast) var(--bk-ease), opacity var(--bk-duration-fast);
    }
    .skip:focus { opacity: 1; pointer-events: auto; translate: 0 0; outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

    /* The banner element brings its own look (bk-alert banner); the shell only places it. */
    .banner { display: block; }

    /* Regions: all on the app background, a line between neighbours. */
    .header {
      position: sticky; top: 0; z-index: var(--bk-z-sticky); height: calc(var(--_bk-shell-app-hh) + var(--bk-safe-top));
      /* The header draws its background under the notch and pads its content clear of it. */
      padding-block-start: var(--bk-safe-top);
      background: var(--bk-app-header-bg, var(--_bk-shell-app-bg));
      backdrop-filter: var(--bk-app-header-backdrop, none); -webkit-backdrop-filter: var(--bk-app-header-backdrop, none);
      border-block-end: var(--bk-border-width) solid var(--_bk-shell-app-header-border);
      box-shadow: var(--bk-app-header-shadow, none);
      /* The size container of the header content: a button with collapse follows the width of the header. */
      container-type: inline-size;
    }
    .header-inner {
      display: flex; align-items: center; gap: var(--_bk-shell-app-header-gap); height: 100%;
      max-width: var(--bk-app-frame-width); margin-inline: auto;
      --_bk-shell-header-pad: var(--_bk-shell-app-pad);
    }
    /* --bk-app-header-width: the content keeps that width in the middle, in line with the page sections.
       Not with a sidebar: there the header lines up with the sidebar at the start.
       A page without a sidebar has the page width by default: the header ends where the content ends.
       A workspace fills the window, and so does its header. */
    .page-width { --_bk-shell-header-width: var(--bk-app-header-width, 100%); }
    .page-width.page { --_bk-shell-header-width: var(--bk-app-header-width, var(--bk-width-page)); }
    .header-inner.page-width { --_bk-shell-header-pad: max(var(--_bk-shell-app-pad), calc((100% - var(--_bk-shell-header-width)) / 2)); }
    /* In an installed app whose window controls sit over the page (window controls overlay: a PWA,
       Electron's titleBarOverlay) the header is the title bar: it drags the window, is as tall as the
       title bar area at least, and keeps clear of the controls. Elsewhere the env() values are unset,
       so nothing changes. What sits in the header stays clickable. */
    .header {
      -webkit-app-region: drag; app-region: drag;
      height: calc(max(var(--_bk-shell-app-hh), env(titlebar-area-height, 0px)) + var(--_bk-shell-app-nav-row, 0px) + var(--bk-safe-top));
    }
    .header-inner, .nav-row {
      padding-inline-start: max(calc(var(--_bk-shell-header-pad) - var(--_bk-shell-app-pull-start, 0px)), env(titlebar-area-x, 0px), var(--bk-safe-start));
      padding-inline-end: max(calc(var(--_bk-shell-header-pad) - var(--_bk-shell-app-pull-end, 0px)), calc(100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw)), var(--bk-safe-end));
    }
    /* nav-placement="below": the nav is a second row of the header (--bk-height-header-nav, unset as high as the header band), in the width of the first row.
       The line of the header is under the second row: the nav and the underline of its current item sit as in a header of one row. */
    .header.has-row .header-inner { height: calc(100% - var(--_bk-shell-app-nav-row) + var(--bk-border-width)); }
    .nav-row {
      display: flex; align-items: center; height: calc(var(--_bk-shell-app-nav-row) - var(--bk-border-width));
      max-width: var(--bk-app-frame-width); margin-inline: auto;
      --_bk-shell-header-pad: var(--_bk-shell-app-pad);
    }
    .nav-row.page-width { --_bk-shell-header-pad: max(var(--_bk-shell-app-pad), calc((100% - var(--_bk-shell-header-width)) / 2)); }
    .nav-row ::slotted(*) { -webkit-app-region: no-drag; app-region: no-drag; }
    /* The heading of a collapsed page header (snap): the shell keeps its room, so nothing moves when it fades in. It gives way first. */
    .title {
      flex: 0 100 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; pointer-events: none; user-select: none;
      font-size: var(--bk-type-body); font-weight: var(--bk-weight-semibold); color: var(--bk-text);
      opacity: 0; transition: opacity var(--bk-duration) var(--bk-ease);
    }
    .title.shown { opacity: 1; }
    /* A search field in the header takes the width of a panel and gives way down to the minimum measure. */
    :is(.header-start, .header-end) ::slotted(:is(bk-input-search, bk-input-text[type="search"], bk-combobox[type="search"], [data-header-search])) { flex: 0 1 var(--bk-width-panel); min-inline-size: var(--bk-measure-min); }
    /* A search at the end of the header: on a wide screen the end region gives way first (the field gets narrower),
       and the start region keeps its content. */
    :host(:not(:state(narrow))) .header-end.search { flex: 1 1 auto; min-width: 0; justify-content: flex-end; }
    :host(:not(:state(narrow))) .header-end.search ::slotted(:not(bk-input-search, bk-input-text[type="search"], bk-combobox[type="search"], [data-header-search])) { flex-shrink: 0; }
    :host(:not(:state(narrow))) .header.end-search .header-start { flex: 0 0 auto; }
    /* While the shell measures the header (class fit), the content of the start region keeps its width: a brand is cut
       only when no item can give way any more. */
    .header-inner.fit .header-start ::slotted(:not(bk-input-search, bk-input-text[type="search"], bk-combobox[type="search"], [data-header-search])) { flex-shrink: 0; }
    /* Search in the header: a narrow header swaps the field for an icon; the open search takes the whole row. */
    :host(:state(narrow)) .search ::slotted([data-header-search]) { display: none; }
    :host(:state(narrow)[search-open]) .search ::slotted([data-header-search]) { display: block; flex: 1 1 auto; min-inline-size: 0; }
    :host(:state(narrow)[search-open]) .search ::slotted(:not([data-header-search])), :host([search-open]) .title,
    :host([search-open]) .toggle, :host([search-open]) .nav, :host([search-open]) :is(.header-start, .header-end):not(.search) { display: none; }
    :host([search-open]) .header-end.search { flex: 1 1 auto; min-width: 0; }
    .search-toggle, .search-cancel { flex: none; }
    .search-scopes {
      position: absolute; inset-inline: 0; inset-block-start: 100%; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster);
      padding: var(--bk-space-2) max(var(--_bk-shell-app-pad), var(--bk-safe-start)) var(--bk-space-2) max(var(--_bk-shell-app-pad), var(--bk-safe-end));
      background: var(--bk-app-header-bg, var(--_bk-shell-app-bg)); border-block-end: var(--bk-border-width) solid var(--_bk-shell-app-header-border);
    }
    .header-inner ::slotted(*), .header-inner button { -webkit-app-region: no-drag; app-region: no-drag; }
    .header-start { display: flex; align-items: center; gap: var(--_bk-shell-app-header-gap); min-width: 0; flex: 1; }
    /* Beside a nav the start region keeps its content, but a search field gives way down to its minimum. The nav keeps
       its width: the header measures what does not fit and moves the nav into the drawer, before a brand is cut. */
    .header.has-nav .header-start { flex: 0 1 auto; }
    .header.has-nav .header-start ::slotted(:not(bk-input-search, bk-input-text[type="search"], bk-combobox[type="search"], [data-header-search])) { flex-shrink: 0; }
    .nav {
      display: flex; align-items: center; flex: 1 0 auto; min-width: 0; margin-inline-start: var(--_bk-shell-app-nav-offset);
      /* In the header row: the line under the current item ends on the bottom edge of the header. */
      --_bk-nav-indicator-offset: calc((var(--_bk-shell-app-hh) - var(--bk-border-width) - var(--bk-nav-horizontal-item-height, var(--bk-control-md))) / 2 + var(--bk-border-width));
    }
    /* The first label of the row stands on the edge of the brand: the row gives back the inner padding of the items. */
    .nav-row .nav {
      flex: 1 1 auto; margin-inline-start: calc(-1 * var(--bk-nav-horizontal-item-padding, var(--bk-space-3)));
      /* The line under the current item ends on the bottom edge of the header: half the free room of the row
         (without the border) below the item, plus the border. */
      --_bk-nav-indicator-offset: calc((var(--_bk-shell-app-nav-row) - var(--bk-border-width) - var(--bk-nav-horizontal-item-height, var(--bk-control-md))) / 2 + var(--bk-border-width));
    }
    /* --bk-app-nav-align: center (the state nav-center): the outer regions have the same width, so the nav stands in the middle. */
    :host(:state(nav-center)) .header.has-nav .header-start, :host(:state(nav-center)) .header.has-nav .header-end { flex: 1 1 0; min-width: 0; }
    :host(:state(nav-center)) .header.has-nav .header-end { justify-content: flex-end; }
    :host(:state(nav-center)) .header.has-nav .header-end ::slotted(*) { flex-shrink: 0; }
    :host(:state(nav-center)) .header.has-nav .nav { flex: none; margin-inline-start: 0; }
    /* Without header-end content an empty track of the same width keeps the nav in the middle. */
    :host(:state(nav-center)) .header.has-nav .header-inner.no-end::after { content: ""; flex: 1 1 0; }
    :host(:state(nav-center)) .nav-row .nav { justify-content: safe center; }
    .header-end { display: flex; align-items: center; gap: var(--_bk-shell-app-header-end-gap); flex: none; }
    /* A text with an ellipsis in the end region takes the free room, at most its own width. The region never gets
       narrower than its other items. So the text gives way first, and then the start region. */
    .header.end-text .header-end { flex: 1 1 auto; justify-content: flex-end; }
    .header.end-text .header-end ::slotted(*) { flex-shrink: 0; }
    .header.end-text .header-end ::slotted([overflow="ellipsis"]:not([data-header-priority])) { flex: 1 1 0; inline-size: 0; max-inline-size: max-content; }
    .header.end-text .header-start { flex: 0 1 auto; }
    .header.end-text .nav { flex-grow: 0; }
    /* Frameless buttons at the edges of the header: their icon or text lines up with the content of the page, not their
       box. The header has less padding on that side (not a negative margin: the header then does not overflow). */
    .header-inner { --_bk-shell-app-pull-end: var(--_bk-shell-app-end-pull, 0px); --_bk-shell-app-pull-start: 0px; }
    :host([search-open]) .header-inner { --_bk-shell-app-pull-end: var(--bk-button-padding-md, var(--bk-space-4)); }
    :host(:state(narrow)) .header-inner.has-toggle {
      --_bk-shell-app-pull-start: round(calc((var(--bk-button-height-md, var(--bk-control-md)) - var(--bk-control-icon-md)) / 2), 1px);
    }
    .toggle { flex: none; }

    .body {
      display: grid; grid-template-columns: var(--_bk-shell-app-sw) minmax(0, 1fr) auto; align-items: start;
      max-width: var(--bk-app-frame-width); width: 100%; margin-inline: auto;
      /* The screen without header and status bar: what sidebar and aside fill, and the least the content takes. */
      --_bk-shell-app-area: calc(var(--_bk-shell-app-vh) - var(--_bk-shell-app-top) - var(--_bk-shell-app-bottom));
      transition: grid-template-columns var(--bk-duration) var(--bk-ease);
      position: relative; isolation: isolate;
    }
    /*
     * The frame (header, sidebar and the ground under the content) in its own colour scheme: --bk-app-frame-scheme
     * (dark or light; unset: the scheme of the page). The tokens resolve light-dark() where an element uses them, so
     * the regions and everything in their slots follow the scheme of the region. The regions set the text colour again,
     * because an inherited colour is already resolved. The ground lies under the corner of a raised content region.
     */
    .header, .sidebar, .body::before, bk-drawer.start:not(.nav-panel-drawer) { color-scheme: var(--bk-app-frame-scheme, inherit); }
    .header, .sidebar { color: var(--bk-text); }
    .body::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; background: var(--_bk-shell-app-bg); }
    /* Without a sidebar the body runs edge to edge: sections and the page width hold the content. */
    .body.no-sidebar { grid-template-columns: minmax(0, 1fr) auto; max-width: none; --_bk-shell-app-main-inline-start: var(--_bk-shell-app-main-inline); }
    /* The navigation panel is one more column between the sidebar and the content. */
    .body.has-nav-panel { grid-template-columns: var(--_bk-shell-app-sw) auto minmax(0, 1fr) auto; }
    .body.no-sidebar.has-nav-panel { grid-template-columns: auto minmax(0, 1fr) auto; }
    .nav-panel {
      position: sticky; top: var(--_bk-shell-app-top); height: var(--_bk-shell-app-area); overflow: hidden;
      display: flex; flex-direction: column; width: var(--_bk-shell-app-npw);
      min-width: var(--bk-app-nav-panel-min, 200px); max-width: var(--bk-app-nav-panel-max, 480px);
      background: var(--bk-app-nav-panel-bg, var(--bk-app-content-bg, var(--_bk-shell-app-bg)));
      border-start-start-radius: var(--bk-app-content-radius, 0px);
      /* The line after the panel is its drag edge: it stays visible, also where the sidebar has no line. */
      border-inline-end: var(--bk-border-width) solid var(--bk-app-nav-panel-border, var(--bk-line));
    }
    /* The panel is a part of the work area: the corner of the content moves to the panel. */
    .body.has-nav-panel .content { border-start-start-radius: 0; }
    /* The panel in it (a bk-panel with a tree) fills the column and scrolls its own body. */
    .nav-panel ::slotted(*), .nav-panel-body ::slotted(*) { flex: 1; min-height: 0; }
    .nav-panel-body { display: flex; flex-direction: column; }
    /* The drawer is the surface: the panel fills it from edge to edge, as it fills its column on a wide screen, and is no box in a box. */
    .drawer-body.nav-panel-body { padding: 0; --bk-panel-bg: var(--bk-ground); --bk-panel-border: none; --bk-panel-radius: 0px; --bk-panel-shadow: none; }

    .sidebar, .aside, .resize {
      position: sticky; top: var(--_bk-shell-app-top); height: var(--_bk-shell-app-area);
      overflow-x: hidden; overscroll-behavior: contain;
    }
    /* A brand lines up with the nav below it: the mark sits over the icons. */
    .sidebar, bk-drawer.start {
      --bk-nav-rail-size: var(--_bk-shell-app-rail-box);
      --bk-brand-mark-box: var(--_bk-shell-app-rail-box);
    }
    .sidebar {
      display: flex; flex-direction: column; padding-inline-start: var(--bk-safe-start);
      /* The ground of the frame under the background of the sidebar: it follows the scheme of the frame. */
      background: linear-gradient(var(--bk-app-sidebar-bg), var(--bk-app-sidebar-bg)), var(--_bk-shell-app-bg);
      border-inline-end: var(--bk-app-sidebar-border-width, var(--bk-border-width)) solid var(--_bk-shell-app-sidebar-border);
    }
    .sidebar-header { flex: none; display: flex; align-items: center; min-height: var(--_bk-shell-app-hh); padding: var(--_bk-shell-app-band-pad) var(--_bk-shell-app-pad); }
    /* header-placement="sidebar": the header content at the top of the sidebar. The brand and header-end form the first row,
       the search a row of its own in the full width. The rail hides the field and header-end and shows a search icon. */
    .drawer-head.head { flex-wrap: wrap; column-gap: var(--_bk-shell-app-header-gap); row-gap: var(--_bk-shell-app-band-pad); }
    .sidebar-header.head { flex-wrap: wrap; column-gap: var(--_bk-shell-app-header-gap); row-gap: var(--_bk-shell-app-band-pad); }
    .head ::slotted(:is(${unsafeCSS(SEARCH)})) { order: 1; flex: 1 1 100%; min-inline-size: 0; }
    .head ::slotted([slot="header-end"]:not(${unsafeCSS(SEARCH)})) { flex: none; }
    .head ::slotted([slot="header-end"][overflow="ellipsis"]) { flex: 0 1 auto; min-inline-size: 0; }
    .head-gap { flex: 1 0 0; }
    /* The search icon of the rail is a row under the brand row: it starts where the field starts in the expanded sidebar. */
    .rail-search-row { flex: none; display: flex; padding: 0 var(--_bk-shell-app-pad) var(--_bk-shell-app-band-pad); }
    .rail-search { flex: none; inline-size: var(--_bk-shell-app-rail-box); }
    :host([sidebar-collapsed]:not(:state(narrow))) .head ::slotted(:is(${unsafeCSS(SEARCH)})),
    :host([sidebar-collapsed]:not(:state(narrow))) .head :is(slot[name="header-end"], .head-gap) { display: none; }
    /* A list longer than the sidebar fades out at the edge that hides more of it. */
    .sidebar-frame { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; --_bk-scroll-edges-size: var(--bk-app-sidebar-fade-size, var(--bk-space-8)); }
    .sidebar-scroll { --_bk-scroll-edges-inline: 0; --_bk-scroll-edges-block: 1; position: relative; flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: thin; padding: var(--_bk-shell-app-pad); display: flex; flex-direction: column; }
    /* Expanded, the scroll bar's room is always kept and taken from the end padding: the items don't move when the list
       starts to scroll, and stand as far from the sidebar's end as from its start. (--_bk-shell-app-sbw is measured.) */
    :host(:not([sidebar-collapsed])) .sidebar-scroll, :host(:state(narrow)) .sidebar-scroll {
      scrollbar-gutter: stable; padding-inline-end: max(0px, calc(var(--_bk-shell-app-pad) - var(--_bk-shell-app-sbw, 0px)));
    }
    /* It stands in the gutter beside the page, so it shows while the pointer or the focus is in the sidebar. */
    @media (hover: hover) {
      :host(:not([sidebar-collapsed])) .sidebar-scroll:not(:hover):not(:focus-within) { scrollbar-color: transparent transparent; }
    }
    .sidebar-header:not([hidden]) + .sidebar-frame .sidebar-scroll, .rail-search-row + .sidebar-frame .sidebar-scroll { padding-top: 0; }
    .sidebar-footer { flex: none; padding: var(--_bk-shell-app-bar-padding-block) var(--_bk-shell-app-pad); border-block-start: var(--bk-border-width) solid var(--_bk-shell-app-sidebar-border); }
    .sidebar-toggle { flex: none; display: flex; padding: var(--_bk-shell-app-bar-padding-block) var(--_bk-shell-app-pad); }
    /* The own toggle is one more row of the footer: the gap of the nav items above it, no pad between them. */
    .sidebar-footer.joined { padding-block-end: 0; }
    .sidebar-footer:not([hidden]) + .sidebar-toggle { padding-block-start: var(--bk-nav-gap, var(--bk-row-spacing)); }
    .sidebar-footer ::slotted(bk-button[data-sidebar-toggle]) { margin-block-start: var(--_bk-shell-app-bar-padding-block); }
    .sidebar-toggle-button { flex: 1; min-width: 0; }
    :host([sidebar-collapsed]) .sidebar-toggle-button { flex: none; inline-size: var(--_bk-shell-app-rail-box); }

    .aside {
      width: calc(var(--_bk-shell-app-aw) + var(--bk-safe-end)); overflow-y: auto; padding: var(--_bk-shell-app-aside-padding); padding-inline-end: calc(var(--_bk-shell-app-aside-padding) + var(--bk-safe-end));
      background: var(--bk-app-aside-bg, var(--_bk-shell-app-bg));
      border-inline-start: var(--bk-border-width) solid var(--bk-app-aside-border, var(--bk-line));
    }
    :host([aside-resizable]) .aside { min-width: var(--_bk-shell-app-aside-min); max-width: var(--_bk-shell-app-aside-max); }
    /* The aside and its drag edge share the last column; the edge sits on the line, over the aside. */
    .aside, .aside-resize { grid-row: 1; grid-column: -2 / -1; }
    /* The navigation panel and its drag edge share the column after the sidebar; the edge sits on the line after the panel. */
    .nav-panel, .nav-panel-resize { grid-row: 1; grid-column: 2; }
    .no-sidebar :is(.nav-panel, .nav-panel-resize) { grid-column: 1; }
    /* Over the sticky parts of the content, which can touch the edge (the header of a pane, a band). The body is a
       stacking context, so the edge stays below the header of the app. */
    .resize {
      z-index: calc(var(--bk-z-sticky) + 1); width: var(--bk-space-2);
      overflow: visible; cursor: col-resize; touch-action: none; outline: none;
    }
    .aside-resize { justify-self: start; translate: -50% 0; }
    .aside-resize:dir(rtl) { translate: 50% 0; }
    .nav-panel-resize { justify-self: end; translate: 50% 0; }
    .nav-panel-resize:dir(rtl) { translate: -50% 0; }
    /* The line lights up over the aside's border: after a short delay on hover, at once while dragging or focused. */
    .resize::after {
      content: ""; position: absolute; inset-block: 0; left: 50%; width: var(--bk-border-width); translate: -50% 0;
      transition: background-color var(--bk-duration-fast) var(--bk-ease), width var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) {
      .resize:hover::after { transition-delay: 150ms; background: var(--bk-accent-solid); width: calc(3 * var(--bk-border-width)); }
    }
    .resize:focus-visible::after, :host([resizing]) .resize::after { background: var(--bk-accent-solid); width: calc(3 * var(--bk-border-width)); }
    :host([resizing]) { cursor: col-resize; user-select: none; -webkit-user-select: none; }
    :host([resizing]) ::slotted(*) { pointer-events: none; }

    /* Flat by default; an app that sets its work area apart (the backend of a CMS) gives it a background and a corner. */
    .content {
      min-width: 0; min-height: var(--_bk-shell-app-area); display: flex; flex-direction: column;
      --bk-ground: var(--bk-app-content-bg, var(--_bk-shell-app-bg));
      background: var(--bk-app-content-bg, var(--_bk-shell-app-bg)); border-start-start-radius: var(--bk-app-content-radius, 0px);
    }
    main { flex: 1; padding: var(--_bk-shell-app-main-start) var(--_bk-shell-app-main-inline) var(--_bk-shell-app-main-end); padding-inline-start: var(--_bk-shell-app-main-inline-start); scroll-margin-top: var(--bk-shell-app-sticky-top); outline: none; min-width: 0; }
    .main-inner { max-width: var(--bk-width-page); margin-inline: auto; }
    /* Where the page touches a screen edge it keeps clear of the notch (landscape) and the home bar. */
    .body:not(.has-aside) main { padding-inline-end: max(var(--_bk-shell-app-main-inline), var(--bk-safe-end)); }
    .body.no-header { padding-block-start: var(--bk-safe-top); }
    .body.no-sidebar main { padding-inline-start: max(var(--_bk-shell-app-main-inline-start), var(--bk-safe-start)); }
    .content.edge { padding-block-end: var(--bk-safe-bottom); }
    /* transition() gives the regions their names: the browser takes no name from the styles of a shadow root. */
    :host([transitions]) main { isolation: isolate; }
    /* The page's own stack separates page parts (header, toolbar, cards) as components; stacks inside it keep the flow. */
    :host(:not(:state(workspace))) .main-inner ::slotted(bk-stack) { gap: var(--_bk-shell-app-page-gap); }
    /* A page of sections: each section runs edge to edge and holds its content in its width, with the
       page padding beside it (like the footer). <main> adds no padding and no page width. */
    :host(:state(sections)) main { padding: 0; }
    /* Columns that flow in the document have their own padding: <main> adds no padding and no page width. */
    :host(:state(flow)) main { padding: 0; }
    :host(:state(flow)) .main-inner { max-width: none; }
    :host(:state(sections)) .main-inner { max-width: none; }
    :host(:state(sections)) .main-inner ::slotted(bk-page-section) { --bk-page-section-padding-inline: max(var(--_bk-shell-app-main-inline), var(--bk-safe-start), var(--bk-safe-end)); }
    :host(:state(sections)) .main-inner ::slotted(bk-page-hero) { --bk-page-hero-padding-inline: max(var(--_bk-shell-app-main-inline), var(--bk-safe-start), var(--bk-safe-end)); }
    /* The footer is a bk-page-footer or sections (bk-page-section), each a band of its own with the footer's line and spacing.
       Other content gets the same as one band in the page padding. */
    .footer-inner {
      display: flex; flex-direction: column;
      --bk-page-section-border: var(--bk-border-width) solid var(--bk-app-footer-border, var(--bk-line));
      --bk-page-section-padding-inline: max(var(--bk-app-footer-padding-inline, var(--_bk-shell-app-main-inline)), var(--bk-safe-start), var(--bk-safe-end));
    }
    .footer-inner ::slotted(:not(bk-page-section, bk-page-footer)) {
      padding: var(--_bk-shell-app-footer-padding-block) max(var(--bk-app-footer-padding-inline, var(--_bk-shell-app-main-inline)), var(--bk-safe-end)) var(--_bk-shell-app-footer-padding-block) max(var(--bk-app-footer-padding-inline, var(--_bk-shell-app-main-inline)), var(--bk-safe-start));
      border-block-start: var(--bk-page-section-border);
    }
    :host(:state(workspace)) .footer { flex: none; }
    .footer.edge { padding-block-end: var(--bk-safe-bottom); }
    .footer {
      background: var(--bk-app-footer-bg, transparent);
      font-size: var(--_bk-shell-app-bar-font-size); color: var(--bk-app-bar-fg, var(--bk-text-muted));
    }
    .statusbar {
      position: sticky; bottom: calc(var(--_bk-shell-app-bottom-nav, 0px) + var(--bk-keyboard-inset)); z-index: var(--bk-z-sticky); display: flex; align-items: center; gap: var(--_bk-shell-app-statusbar-gap);
      padding: var(--_bk-shell-app-bar-padding-block) max(var(--_bk-shell-app-statusbar-padding-inline), var(--bk-safe-end)) var(--_bk-shell-app-bar-padding-block) max(var(--_bk-shell-app-statusbar-padding-inline), var(--bk-safe-start));
      background: var(--bk-app-statusbar-bg, var(--_bk-shell-app-bg)); border-block-start: var(--bk-border-width) solid var(--_bk-shell-app-statusbar-border);
      font-size: var(--_bk-shell-app-bar-font-size); color: var(--bk-app-bar-fg, var(--bk-text-muted));
      /* A bk-bar in the status bar keeps its facts as far apart as the bar keeps its items. */
      --bk-bar-gap: var(--_bk-shell-app-statusbar-gap);
    }

    /* Bottom navigation: the items of the nav as a bar at the foot of the screen, icon over label, as wide as each other. It sits below
       the status bar, which stands above it while both stick to the viewport. It keeps clear of the home bar of a phone. */
    .bottom-nav {
      position: sticky; bottom: var(--bk-keyboard-inset); z-index: var(--bk-z-sticky);
      padding-block-end: var(--bk-safe-bottom); padding-inline: var(--bk-safe-start) var(--bk-safe-end);
      background: var(--bk-app-bottom-nav-bg, var(--bk-app-statusbar-bg, var(--_bk-shell-app-bg)));
      border-block-start: var(--bk-border-width) solid var(--bk-app-bottom-nav-border, var(--_bk-shell-app-statusbar-border));
    }
    .statusbar.edge { padding-block-end: calc(var(--_bk-shell-app-bar-padding-block) + var(--bk-safe-bottom)); }
    .bottom-list { display: flex; margin: 0; padding: 0; list-style: none; }
    .bottom-list li { flex: 1 1 0; min-width: 0; display: flex; }
    .bn-item {
      --_bk-interactive-hover: var(--bk-app-bottom-nav-hover, var(--bk-hover)); --_bk-interactive-pressed: var(--bk-app-bottom-nav-pressed, var(--bk-pressed)); --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
      flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--bk-app-bottom-nav-gap, var(--bk-space-0));
      /* Whole pixels: a bar that sticks above this one (--bk-shell-app-sticky-bottom) then has no gap to it. */
      min-block-size: round(up, var(--bk-app-bottom-nav-height, calc(var(--bk-icon-lg) + 1.4 * var(--bk-text-xs) + 2 * var(--bk-space-2))), 1px);
      padding: var(--bk-space-1) var(--bk-space-1); border: 0; border-radius: 0; background: transparent; font: inherit; text-decoration: none;
      color: var(--bk-app-bottom-nav-fg, var(--bk-nav-item-fg, var(--bk-text-muted)));
    }
    .bn-icon { position: relative; display: inline-flex; --bk-icon-size: var(--bk-app-bottom-nav-icon-size, var(--bk-icon-md)); }
    .bn-label {
      max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.4;
      font-size: var(--bk-app-bottom-nav-font-size, var(--bk-text-xs)); font-weight: var(--bk-weight-medium);
    }
    .bn-count { position: absolute; inset-block-start: calc(-1 * var(--bk-space-1)); inset-inline-start: 60%; }
    .bn-item[aria-current="page"] { color: var(--bk-app-bottom-nav-current-fg, var(--bk-nav-item-current-icon-color, var(--bk-accent-text))); }
    .bn-item[aria-current="page"] .bn-label { font-weight: var(--bk-weight-semibold); }
    .bn-item:disabled, .bn-item[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); }
    @media (forced-colors: active) { .bottom-nav { border-color: CanvasText; } .bn-item[aria-current="page"] { color: Highlight; } }

    /* Workspace: the shell is the viewport, content scrolls inside */
    :host(:state(workspace)) { display: flex; flex-direction: column; height: var(--_bk-shell-app-vh); min-height: 0; overflow: hidden; }
    :host(:state(workspace)) .banner, :host(:state(workspace)) .header, :host(:state(workspace)) .statusbar, :host(:state(workspace)) .bottom-nav { flex: none; position: relative; }
    :host(:state(workspace)) .body { flex: 1; min-height: 0; align-items: stretch; grid-template-rows: minmax(0, 1fr); }
    :host(:state(workspace)) .sidebar, :host(:state(workspace)) .nav-panel, :host(:state(workspace)) .aside, :host(:state(workspace)) .resize { position: relative; top: 0; height: auto; min-height: 0; }
    :host(:state(workspace)) .content { min-height: 0; overflow: hidden; }
    /* Scroll containers are also containing blocks: absolute content (sr-only text) must not escape them and scroll the page. */
    :host(:state(workspace)) main { --bk-shell-app-sticky-bottom: 0px; position: relative; padding: 0; min-height: 0; display: flex; flex-direction: column; overflow: auto; }
    :host(:state(workspace)) .main-inner { max-width: none; margin: 0; flex: 1; min-height: 0; display: flex; flex-direction: column; }
    /* A bk-pane directly in the main content is the page: it fills <main> with the page padding and gap, its content scrolls inside. */
    /* Through the pane's tokens, so a pane may still set its own (a tool view edge to edge: --bk-pane-padding: 0). */
    :host(:state(workspace)) .main-inner ::slotted(bk-pane) { flex: 1; min-height: 0; --bk-pane-padding: var(--_bk-shell-app-main-start) var(--_bk-shell-app-main-inline) var(--_bk-shell-app-main-end) var(--_bk-shell-app-main-inline-start); --bk-pane-gap: var(--_bk-shell-app-page-gap); --bk-pane-content-width: var(--bk-width-page); --bk-pane-stack-gap: var(--_bk-shell-app-page-gap); }
    /* Split and columns fill <main> edge to edge. */
    :host(:state(workspace)) .main-inner ::slotted(bk-split), :host(:state(workspace)) .main-inner ::slotted(bk-columns) { flex: 1; min-height: 0; }
    /* A workspace is one flat surface: <main> has no page padding (also without a sidebar or an aside), and the panels
       of its split lie on the content ground, divided by the lines of the split. --bk-app-content-bg raises the whole
       content region; a panel of the app can still set its own --bk-panel-bg. */
    :host(:state(workspace)) .body main { padding: 0; }
    :host(:state(workspace)) .main-inner ::slotted(bk-split), :host(:state(workspace)) .main-inner ::slotted(bk-columns) {
      --bk-panel-bg: var(--bk-app-content-bg, var(--_bk-shell-app-bg));
    }

    /* Drawers: bk-drawer gives surface, motion and modality; here they have square corners and a line only towards the page. */
    /* A drawer loads late (narrow shell, aside overlay): until then its content stays out of view. */
    bk-drawer:not(:defined) { display: none; }
    bk-drawer { --bk-drawer-radius: 0px; --bk-drawer-size: min(var(--_bk-shell-app-drawer-width), calc(100vw - var(--bk-space-12))); }
    bk-drawer.end { --bk-drawer-size: min(var(--_bk-shell-app-aw), calc(100vw - var(--bk-space-12))); }
    bk-drawer::part(dialog) { border-width: 0; }
    bk-drawer.start::part(dialog) { border-inline-end-width: var(--bk-border-width); }
    bk-drawer.end::part(dialog) { border-inline-start-width: var(--bk-border-width); }
    .drawer-content { flex: 1; min-height: 0; display: flex; flex-direction: column; }
    .drawer-head { display: flex; align-items: center; gap: var(--bk-space-2); flex: none; min-height: var(--_bk-shell-app-hh); padding: var(--_bk-shell-app-band-pad) var(--_bk-shell-app-pad); }
    .drawer-head .grow { flex: 1; min-width: 0; display: flex; align-items: center; }
    .drawer-body { position: relative; flex: 1; overflow-y: auto; padding: 0 var(--_bk-shell-app-pad) var(--_bk-shell-app-pad); display: flex; flex-direction: column; gap: var(--_bk-shell-app-drawer-gap); }
    bk-drawer.end .drawer-head { padding-inline: var(--_bk-shell-app-aside-padding); }
    bk-drawer.end .drawer-body { padding: 0 var(--_bk-shell-app-aside-padding) var(--_bk-shell-app-aside-padding); }
    .drawer-footer { flex: none; padding: var(--_bk-shell-app-bar-padding-block) var(--_bk-shell-app-pad); border-block-start: var(--bk-border-width) solid var(--bk-layer-modal-border); }
    /* The rail and drawers clip: keyboard rings of their own buttons go inside */
    .sidebar bk-button, bk-drawer bk-button { --bk-button-focus-offset: var(--bk-focus-offset-inset); }
    /* busy: a bar along the top edge of the screen, above the header. It sticks like the header and takes no space
       (the negative margin). A stripe moves across it. */
    .busy {
      --_bk-shell-app-busy-h: var(--bk-progress-height, var(--bk-space-1));
      position: sticky; top: var(--bk-safe-top); z-index: calc(var(--bk-z-sticky) + 2);
      block-size: var(--_bk-shell-app-busy-h); margin-block-end: calc(-1 * var(--_bk-shell-app-busy-h));
      overflow: hidden; pointer-events: none;
    }
    .busy::before {
      content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: 40%;
      background: var(--bk-accent-solid); animation: bk-shell-app-busy 1.4s var(--bk-ease) infinite;
    }
    :host(:dir(rtl)) .busy::before { animation-name: bk-shell-app-busy-rtl; }
    @keyframes bk-shell-app-busy { from { translate: -100% 0; } to { translate: 250% 0; } }
    @keyframes bk-shell-app-busy-rtl { from { translate: 100% 0; } to { translate: -250% 0; } }
    @keyframes bk-shell-app-busy-fade { from { opacity: 0.35; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) {
      .busy::before, :host(:dir(rtl)) .busy::before { inline-size: 100%; translate: none; animation: bk-shell-app-busy-fade 1.2s var(--bk-ease) infinite alternate; }
    }
    @media (forced-colors: active) {
      .header, .sidebar, .sidebar-footer, .nav-panel, .aside, .statusbar, .footer-inner ::slotted(:not(bk-page-section, bk-page-footer)) { border-color: CanvasText; }
      .skip { border: var(--bk-border-width) solid CanvasText; }
      .busy::before { background: Highlight; }
    }

    /* Print: only the page itself. The frame (banner, header, sidebar, aside, status bar, bottom navigation) stays on screen. */
    @media print {
      :is([part="skip-link"], [part="busy"], [part="banner"], [part="header"], [part="sidebar"], [part="nav-panel"], [part="aside"], [part="aside-resize"], [part="nav-panel-resize"], [part="statusbar"], [part="bottom-nav"]) { display: none; }
      .shell, .body, .content, main { display: block; block-size: auto; min-block-size: 0; max-block-size: none; overflow: visible; }
    }
  `];

  private t(key: MessageKey) {
    return this.i18n.t(key);
  }

  private has(slot: string) {
    return this.used.has(slot);
  }

  private get hasSidebar() {
    return SIDEBAR_SLOTS.some((s) => this.has(s));
  }

  private get hasDrawer() {
    return ["nav", "sidebar", "sidebar-footer", "drawer"].some((s) => this.has(s) && !(s === "nav" && this.navMoved));
  }

  /** The bottom bar shows: `nav-placement="bottom"` on a narrow shell with a `nav` or a `sidebar`. */
  private get bottomNav() {
    return this.navPlacement === "bottom" && this.narrow && (this.has("nav") || this.has("sidebar"));
  }

  /** The slot whose items the bottom bar shows: the `nav`, else the `sidebar`. */
  private get bottomSource() {
    return this.has("nav") ? "nav" : "sidebar";
  }

  /** The `nav` slot is the bar now, so it does not show in the header or the drawer; a `sidebar` stays in the drawer. */
  private get navMoved() {
    return this.bottomNav && this.has("nav");
  }

  /** The `nav` is a second row of the header: `nav-placement="below"` on a wide shell with a `nav`. */
  private get navRow() {
    return this.navPlacement === "below" && !this.narrow && this.has("nav");
  }

  /** Header content was placed; without it wide screens show no header. */
  private get hasHeaderContent() {
    return (this.headerInSidebar ? ["nav"] : ["header", "nav", "header-end"]).some((s) => this.has(s) && !(s === "nav" && this.navMoved));
  }

  private get showHeader() {
    return this.hasHeaderContent || (this.narrow && this.hasDrawer);
  }

  /** The slot an element of the shell's light DOM sits in, however deep. */
  private slotOf(el: Element) {
    return [...this.children].find((c) => c.contains(el))?.getAttribute("slot") ?? "";
  }

  /** `data-sidebar-toggle` elements the app placed, and whether one sits in the header. */
  private get placedToggles() {
    const all = [...(lightDom(this)?.querySelectorAll("[data-sidebar-toggle]") ?? [])];
    return { all, inHeader: all.some((el) => ["header", "nav", "header-end"].includes(this.slotOf(el))) };
  }

  /** The element of the `header` or `header-end` slot (or a descendant of it) marked `data-header-search`. */
  private get searchElement() {
    return [...(lightDom(this)?.querySelectorAll<HTMLElement>("[data-header-search]") ?? [])].find((el) => SEARCH_SLOTS.includes(this.slotOf(el))) ?? null;
  }

  private get hasSearch() {
    return !!this.searchElement;
  }

  /** The slot of the header search: `header` (after the brand), `header-end` (before the end controls) or "" without one. */
  private get searchSlot() {
    const el = this.searchElement;
    return el ? this.slotOf(el) : "";
  }

  /** The field inside the search element: the element itself or the first field in it. */
  private get searchField() {
    const el = this.searchElement;
    if (!el) return null;
    return el.matches(FIELDS) ? el : el.querySelector<HTMLElement>(FIELDS);
  }

  private openSearch() {
    this.searchOpen = true;
    this.updateComplete.then(() => this.searchField?.focus());
  }

  /** The search shortcut: a narrow header opens its search, a rail expands, a wide header moves the focus into the field. */
  private onSearchShortcut = () => {
    const field = this.searchField;
    if (!field || !this.isConnected) return false;
    if (this.headerInSidebar && this.sidebarCollapsed) this.searchFromRail();
    else if (this.headerInDrawer) this.searchInDrawer();
    else if (this.narrow) {
      if (this.searchOpen) field.focus();
      else this.openSearch();
    } else field.focus();
    return undefined;
  };

  /** `header-placement="sidebar"` on a narrow shell with a sidebar: the drawer shows the header content at its top while it is open. */
  private get headerInDrawer() {
    return this.headerPlacement === "sidebar" && this.narrow && this.hasSidebar;
  }

  /** The drawer opens for the search: it moves the focus into the field, not to the current nav item. */
  private drawerSearch = false;

  /** The search of `header-placement="sidebar"` on a narrow screen: the drawer opens with the field at its top. */
  private searchInDrawer = () => {
    if (this.navigationOpen) {
      this.searchField?.focus();
      return;
    }
    this.drawerSearch = true;
    this.showNavigation();
  };

  /** `header-placement="sidebar"` on a wide shell with a sidebar: the header content is at the top of the sidebar. */
  private get headerInSidebar() {
    return this.headerPlacement === "sidebar" && !this.narrow && this.hasSidebar;
  }

  /** The search at the top of the sidebar: the `data-header-search` element, else a search field in `header` or `header-end`. */
  private get headSearch() {
    return this.searchElement ?? [...(lightDom(this)?.children ?? [])].find((el): el is HTMLElement => SEARCH_SLOTS.includes(el.slot) && el.matches(SEARCH)) ?? null;
  }

  /** The search button of the rail: the sidebar expands, then the focus moves into the field. */
  private searchFromRail = () => {
    this.toggleSidebar(false);
    this.updateComplete.then(() => {
      const el = this.headSearch;
      (el?.matches(FIELDS) ? el : el?.querySelector<HTMLElement>(FIELDS))?.focus();
    });
  };

  /** The keys of the search shortcut that the shell binds now ("" for none). */
  private boundSearchKeys = "";
  private unbindSearch?: () => void;

  /** Binds `search-shortcut` while the header has a search (once per change of the keys or the search). */
  private bindSearchShortcut() {
    const keys = this.isConnected && this.hasSearch && this.searchShortcut !== "none" ? this.searchShortcut.trim() : "";
    if (keys === this.boundSearchKeys) return;
    this.unbindSearch?.();
    this.unbindSearch = undefined;
    this.boundSearchKeys = keys;
    if (!keys) return;
    const unregister = registerShortcuts([{ id: SEARCH_SHORTCUT, keys, label: this.t("searchShortcut"), global: true }]);
    const stop = onShortcut(SEARCH_SHORTCUT, this.onSearchShortcut);
    this.unbindSearch = () => {
      stop();
      unregister();
    };
  }

  /** Closes the search; `clear` empties the field first (the Cancel button and Esc do). Focus goes back to the icon button. */
  private closeSearch(clear: boolean) {
    const field = this.searchField as (HTMLElement & { value?: string }) | null;
    if (clear && field && field.value) {
      field.value = "";
      field.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    }
    this.searchOpen = false;
    this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(".search-toggle")?.focus());
  }

  private onHeaderKeydown = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented || !this.searchOpen) return;
    e.preventDefault();
    this.closeSearch(true);
  };

  /** Whether the aside is visible right now (docked or as overlay). */
  get asideVisible() {
    return this.asideOverlay ? this.asideDrawerOpen : this.asideOpen;
  }

  private onResize = (entries: ResizeObserverEntry[]) => {
    for (const entry of entries) {
      if (entry.target === this) {
        const width = entry.contentBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
        if (width <= 0) continue;
        this.width = width;
        this.applyWidth();
        continue;
      }
      if ((entry.target as Element).classList.contains("bottom-nav")) {
        const bar = Math.round(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height);
        cancelAnimationFrame(this.barFrame);
        this.barFrame = requestAnimationFrame(() => (this.bottomNavHeight = bar));
        continue;
      }
      if (!(entry.target as Element).classList.contains("statusbar")) {
        // A header item got smaller than when the shell found that the header does not fit: measure again.
        const was = this.fitSizes.get(entry.target);
        const now = entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
        if (was !== undefined && now < was - 1 && !this.gaveWay.has(entry.target as HTMLElement)) this.resetFit();
        // Another size of an item is another content. A search and the box of the nav follow the width of the header.
        if (entry.target.parentElement === this && !this.gaveWay.has(entry.target as HTMLElement) && !entry.target.matches(SEARCH)) this.fit.at = -Infinity;
        // The nav, a header item or the room for them changed (items, locale, a late font). Next frame:
        // giving way resizes observed elements, which must not happen inside this observer callback.
        cancelAnimationFrame(this.fitFrame);
        this.fitFrame = requestAnimationFrame(() => this.applyWidth());
        continue;
      }
      const height = Math.round(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height);
      // Next frame: applying the offset resizes the shell, which must not happen inside this observer callback.
      cancelAnimationFrame(this.sizeFrame);
      this.sizeFrame = requestAnimationFrame(() => (this.statusbarHeight = height));
    }
  };
  private sizeFrame = 0;
  private barFrame = 0;
  private fitFrame = 0;
  /** Last measured width of the shell (0 until measured). */
  private width = 0;
  /** Shell width from which the `nav` slot fits the header (0 until it overflowed once). */
  private navFitsFrom = 0;
  /** Shell width from which the centred nav (`--bk-app-nav-align: center`) fits between start and end (0 until it did not fit once). */
  private centerFitsFrom = 0;
  /** The widths of the header items when the shell last found that the header does not fit. */
  private fitSizes = new WeakMap<Element, number>();
  /** The light-DOM elements of the `header`, `nav` and `header-end` slots whose content the shell watches. */
  private watched: Element[] = [];
  /** Resets of the fit in the last second: content that changes with the layout must not make the header flip. */
  private resets = { count: 0, since: 0 };

  /** Header items that gave way (the shell set `hidden` on them). */
  private gaveWay = new Set<HTMLElement>();
  /**
   * The last fit of the header, for the next steps of the same resize: the same items give way while the width of the
   * header is at least `from` and less than `back` (there, the item that gave way last has room again). `at` is the time
   * of the last step, `-Infinity` when the fit is not valid any more.
   */
  private fit = { from: Infinity, back: 0, at: -Infinity };

  /** The slots that are in the header now. */
  private get headerSlots() {
    if (this.headerInSidebar) return ["nav"];
    return this.brandInHeader ? ["sidebar-header", "nav", "header-end"] : ["header", "nav", "header-end"];
  }

  /** `data-header-priority` items in the header, in the order they give way: lowest priority first, the last of equals first. */
  private get optionalItems() {
    const slots = this.headerSlots;
    return [...(lightDom(this)?.querySelectorAll<HTMLElement>("[data-header-priority]") ?? [])]
      .filter((el) => slots.includes(this.slotOf(el)))
      .map((el, i) => ({ el, i, p: Number(el.dataset.headerPriority) || 1 }))
      .sort((a, b) => a.p - b.p || b.i - a.i)
      .map((x) => x.el);
  }

  /**
   * How far the slotted content of a header region needs more room than the region has (px): the
   * widths of the elements and the gaps between them, less the width of the region.
   */
  private regionOverflow(region: HTMLElement | null) {
    if (!region || region.hidden) return 0;
    const els = [...region.querySelectorAll("slot")].flatMap((slot) => slot.assignedElements());
    const widths = els.map((el) => el.getBoundingClientRect().width).filter((w) => w > 0);
    const gap = parseFloat(getComputedStyle(region).columnGap) || 0;
    let over = widths.reduce((sum, w) => sum + w, 0) + gap * Math.max(0, widths.length - 1) - region.clientWidth;
    // A name that ends with an ellipsis (a `bk-brand`, `truncated`) does not fit either, though its box does.
    if (els.some((el) => (el as HTMLElement & { truncated?: boolean }).truncated === true)) over = Math.max(over, 2);
    return over;
  }

  /**
   * How far the first row of the header overflows (px), with a nav in the row. Geometric: boxes, not
   * scroll widths, so an intended bleed (a hover area with negative margins) does not count. Layout
   * read: only when the shell measures the header.
   */
  private headerOverflow() {
    const inner = this.renderRoot.querySelector<HTMLElement>(".header-inner");
    if (!inner) return 0;
    // The start region shrinks: its content overflows when the slotted elements need more than its box.
    const startOver = this.regionOverflow(inner.querySelector<HTMLElement>(".header-start"));
    const nav = inner.querySelector(".nav");
    const navOver = nav ? nav.scrollWidth - nav.clientWidth : 0;
    // The nav and the end region do not shrink: they overflow the row past the inner padding edge.
    const last = [...inner.children].filter((el) => !(el as HTMLElement).hidden).at(-1)?.getBoundingClientRect();
    const box = inner.getBoundingClientRect();
    const style = getComputedStyle(inner);
    const pad = parseFloat(style.paddingInlineEnd) || 0;
    const rowOver = !last ? 0 : style.direction === "rtl" ? box.left + pad - last.left : last.right - (box.right - pad);
    // An end region with a search shrinks on a wide screen: its content overflows when it needs more than its box.
    const end = inner.querySelector<HTMLElement>(".header-end.search");
    const endOver = end && !this.narrow ? this.regionOverflow(end) : 0;
    return Math.max(rowOver, Math.max(0, startOver) + Math.max(0, navOver) + Math.max(0, endOver));
  }

  /** How far the nav overflows its own row (`nav-placement="below"`), px. */
  private navRowOverflow() {
    const nav = this.renderRoot.querySelector(".nav-row .nav");
    return nav ? nav.scrollWidth - nav.clientWidth : 0;
  }

  /** How far the start or the end content of a centred nav would touch the nav (px). */
  private centerOverflow() {
    const inner = this.renderRoot.querySelector<HTMLElement>(".header-inner");
    if (!inner) return 0;
    return Math.max(this.regionOverflow(inner.querySelector<HTMLElement>(".header-start")), this.regionOverflow(inner.querySelector<HTMLElement>(".header-end")));
  }

  /** Whether mutations in the header slots change the content, not only the shell's own writes. */
  private isContentChange(records: MutationRecord[]) {
    return records.some((r) => {
      const el = r.target instanceof Element ? r.target : r.target.parentElement;
      // The shell writes the icon and the text of a placed sidebar toggle.
      return !el?.closest("[data-sidebar-toggle]");
    });
  }

  /** The header content changed: forget the widths at which the nav fits, so the shell measures again. */
  private resetFit() {
    const now = performance.now();
    this.fit.at = -Infinity;
    if (now - this.resets.since > 1000) this.resets = { count: 0, since: now };
    // Content that changes with the layout (a wide and a narrow form) would make the header flip; stop after a few.
    if (++this.resets.count > 8) return;
    this.navFitsFrom = 0;
    this.centerFitsFrom = 0;
    this.fitSizes = new WeakMap();
  }

  /** Remembers the widths of the header items when the header does not fit: when one gets smaller, the shell measures again. */
  private recordFit() {
    const search = this.searchElement;
    for (const child of this.children) {
      if (!["header", "header-end"].includes(child.getAttribute("slot") ?? "") || child === search || child.matches(SEARCH)) continue;
      this.fitSizes.set(child, child.getBoundingClientRect().width);
    }
  }

  /** Shows the items that gave way; the shell's own `hidden` writes are no content change. */
  private showGaveWay() {
    for (const el of this.gaveWay) el.hidden = false;
    this.gaveWay.clear();
    this.fit = { from: Infinity, back: Infinity, at: -Infinity };
    this.headerContent.takeRecords();
  }

  /**
   * Header priority: while the header content does not fit, `data-header-priority` items give way
   * (get `hidden`), lowest priority first. A fit starts with all items shown, so an item comes
   * back as soon as there is room; it all happens before the next paint. Items give way before the
   * nav moves to the drawer. An item in a nav below the header gives way for the nav row, the others
   * for the first row.
   *
   * Each write of `hidden` makes the browser calculate the styles of the full page again. So the next steps of the same
   * resize continue from the last fit: they show the items only when the last one has room again.
   */
  private fitHeader() {
    if (this.isContentChange(this.headerContent.takeRecords())) this.resetFit();
    const room = this.renderRoot.querySelector(".header-inner")?.clientWidth ?? 0;
    const now = performance.now();
    if (now - this.fit.at > FIT_MS || room >= this.fit.back) this.showGaveWay();
    this.fit.at = now;
    if (room >= this.fit.from) return;
    const row = !!this.renderRoot.querySelector(".nav-row");
    // An item the app hid itself stays as it is.
    const items = this.optionalItems.filter((el) => !el.hidden);
    // The shell measures with the start content at its full width: the items give way before a brand is cut.
    const inner = this.renderRoot.querySelector(".header-inner");
    if (items.length) inner?.classList.add("fit");
    for (const el of items) {
      const over = row && this.slotOf(el) === "nav" ? this.navRowOverflow() : this.headerOverflow();
      if (over <= 1) continue;
      el.hidden = true;
      this.gaveWay.add(el);
      this.fit.back = Math.min(this.fit.back, room + over - 1);
    }
    this.fit.from = room;
    inner?.classList.remove("fit");
    this.headerContent.takeRecords();
  }

  /** narrow / aside-overlay from the measured width and the current breakpoints. */
  private applyWidth() {
    if (!this.width) return;
    if (this.isContentChange(this.headerContent.takeRecords())) this.resetFit();
    const inner = this.renderRoot.querySelector<HTMLElement>(".header-inner");
    const nav = this.renderRoot.querySelector<HTMLElement>(".header .nav");
    const row = !!this.renderRoot.querySelector(".nav-row");
    // A header in a centred frame gets no wider with the window: a nav fits only when the content changes.
    const framed = !!inner && inner.getBoundingClientRect().width < this.width - 1;
    // The knob is a keyword: read it as one, only where the shell measures the header anyway.
    const align = this.has("nav") ? getComputedStyle(this).getPropertyValue("--bk-app-nav-align").trim() : "";
    let center = align === "center" && (row || this.width >= this.centerFitsFrom);
    this.setState("nav-center", center);
    // A centred nav needs room in both outer columns. Without it the header goes back to the row (nav after the brand).
    if (center && nav && !row) {
      this.showGaveWay();
      const over = this.centerOverflow();
      if (over > 1) {
        // Each column gets half of the width the shell gains.
        this.centerFitsFrom = framed ? Infinity : Math.ceil(this.width + 2 * over);
        this.recordFit();
        center = false;
        this.setState("nav-center", false);
      }
    }
    if (!(center && nav && !row)) this.fitHeader();
    // A nav that doesn't fit beside the rest of the header (or in its row) counts as narrow. The width at which
    // it fits is the current width plus the overflow, so the shell does not go wide again only to measure.
    const over = !nav ? 0 : row ? this.navRowOverflow() : this.headerOverflow();
    if (nav && over > 1) {
      this.navFitsFrom = framed ? Infinity : Math.ceil(this.width + over);
      this.recordFit();
    }
    this.readBreakpoints();
    const narrow = this.width < Math.max(this.breakpointPx, this.navFitsFrom);
    const overlay = this.width < this.asidePx;
    if (narrow !== this.narrow) this.narrow = narrow;
    if (overlay !== this.asideOverlay) this.asideOverlay = overlay;
  }

  /** Collapses or expands the sidebar rail (like the toggle button, including the `toggle` event); `force` sets the state. */
  toggleSidebar(force?: boolean) {
    const next = force ?? !this.sidebarCollapsed;
    if (this.sidebarFixed || next === this.sidebarCollapsed) return;
    this.sidebarCollapsed = next;
    this.fireToggle("sidebar");
  }

  /** Shows or hides the aside: docked on wide screens, as overlay below `aside-breakpoint`. Fires `toggle`. */
  toggleAside(force?: boolean) {
    if (this.asideOverlay) {
      const next = force ?? !this.asideDrawerOpen;
      if (next === this.asideDrawerOpen) return;
      this.asideDrawerOpen = next;
    } else {
      const next = force ?? !this.asideOpen;
      if (next === this.asideOpen) return;
      this.asideOpen = next;
    }
    this.fireToggle("aside");
  }

  /**
   * Shows or hides the navigation panel (the `nav-panel` slot): the column on a wide screen, the drawer below the
   * breakpoint. Fires `toggle`.
   */
  toggleNavPanel(force?: boolean) {
    if (this.narrow) {
      const next = force ?? !this.navPanelDrawerOpen;
      if (next === this.navPanelDrawerOpen) return;
      this.navPanelDrawerOpen = next;
    } else {
      const next = !(force ?? this.navPanelCollapsed);
      if (next === this.navPanelCollapsed) return;
      this.navPanelCollapsed = next;
    }
    this.fireToggle("nav-panel");
  }

  /** Opens the navigation drawer (narrow only). */
  showNavigation() {
    if (this.narrow) this.navigationOpen = true;
  }

  /** Closes the navigation drawer. */
  hideNavigation() {
    this.navigationOpen = false;
  }

  private fireToggle(region: ShellAppToggleDetail["region"]) {
    const open = region === "sidebar" ? !this.sidebarCollapsed
      : region === "nav-panel" ? (this.narrow ? this.navPanelDrawerOpen : !this.navPanelCollapsed) : this.asideVisible;
    this.dispatchEvent(new ShellAppToggleEvent(region, open));
  }

  /** The drawers are in use: the shell is narrow, or the aside is an overlay. */
  private get drawers() {
    return this.narrow || this.asideOverlay;
  }

  /** `breakpoint` and `aside-breakpoint` in px, resolved from the tokens. */
  private breakpointPx = 900;
  private asidePx = 1200;

  private readBreakpoints() {
    const bp = (step: string | undefined, token: string, fallback: number) => step === "none" ? 0
      : keptLength(this, isBreakpointStep(step) ? `--bk-breakpoint-${step}` : `var(${token}, ${fallback}px)`, fallback);
    this.breakpointPx = bp(this.breakpoint, "--bk-app-breakpoint", 900);
    this.asidePx = bp(this.asideBreakpoint, "--bk-app-aside-breakpoint", 1200);
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // A stored or an authored rail does not apply to a fixed sidebar.
    if (this.sidebarFixed && this.sidebarCollapsed) this.sidebarCollapsed = false;
    // Choose the responsive frame before its first paint. ResizeObserver runs
    // after layout; starting wide would move the entire page on a phone.
    if (!this.hasUpdated && !isServer && this.isConnected) {
      const width = this.clientWidth; // structure-ok: one frame of the app, once
      if (width > 0) {
        this.width = width;
        this.readBreakpoints();
        this.narrow = width < this.breakpointPx;
        this.asideOverlay = width < this.asidePx;
      }
    }
    this.loader.set(this.busy);
    if (this.loader.visible && !this.busyShown) announce(this.busyLabel || this.t("loading"));
    this.busyShown = this.loader.visible;
    if (this.drawers) void drawerParts.start();
    // Which slots have content: read from the light DOM (slots that aren't rendered can't tell).
    const used = new Set<string>();
    let workspace = false;
    let flow = false;
    let sectionCount = 0;
    let other = false;
    let lastEnd: Element | undefined;
    for (const node of lightDom(this)?.childNodes ?? []) {
      if (node instanceof Element) {
        this.childAttrs$.observe(node, { attributes: true, attributeFilter: ["slot", "mode", "variant", "size"] });
        const slot = node.getAttribute("slot") || "default";
        used.add(slot);
        if (slot === "header-end" && !node.hasAttribute("hidden")) lastEnd = node;
        if (slot !== "default" || NOT_CONTENT.has(node.localName)) continue;
        // Columns that flow in the document (a narrow shell, a narrow element) make the shell a page: the document scrolls.
        if (node.localName === "bk-columns" && !["split", "stack"].includes(node.getAttribute("mode") ?? "")) flow = true;
        else if (FILLING.has(node.localName)) workspace = true;
        if (BANDS.has(node.localName)) sectionCount++;
        else other = true;
      } else if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
        used.add("default");
        other = true;
      }
    }
    this.used = used;
    setHostVars(this, { "--_bk-shell-app-end-pull": edgePull(lastEnd) });
    if (workspace !== this.workspace) this.workspace = workspace;
    this.setState("sections", !workspace && !other && sectionCount > 0);
    this.setState("flow", !workspace && flow);
    // New breakpoints apply right away, not only on the next resize.
    // structure-ok: the app sets another breakpoint.
    if (changed.has("breakpoint") || changed.has("asideBreakpoint")) this.applyWidth();
    if (!this.narrow && this.navigationOpen) this.navigationOpen = false;
    if ((!this.narrow || !this.hasSearch) && this.searchOpen) this.searchOpen = false;
    const snap = lightDom(this)?.querySelector<HTMLElement & { headingText?: string; collapsed?: boolean }>("bk-page-header[snap]");
    const title = snap?.headingText ?? "";
    if (title !== this.snapTitle) this.snapTitle = title;
    const collapsed = !!snap?.collapsed;
    if (collapsed !== this.snapCollapsed) this.snapCollapsed = collapsed;
    if (!this.asideOverlay && this.asideDrawerOpen) this.asideDrawerOpen = false;
    if (!this.narrow && this.navPanelDrawerOpen) this.navPanelDrawerOpen = false;
    this.setState("narrow", this.narrow);
    this.setState("aside-overlay", this.asideOverlay);
    this.setState("workspace", this.workspace);
  }

  /** Turns a custom state on or off. */
  private setState(name: string, on: boolean) {
    if (on) this.internals.states.add(name);
    else this.internals.states.delete(name);
  }

  /** Whether the line at the sidebar's end is invisible (a transparent or zero-width border): then the gap counts its padding. */
  private flatSidebar = new LayoutController(this, () => {
    const sidebar = this.renderRoot.querySelector<HTMLElement>(".sidebar");
    if (!sidebar) return () => {};
    const st = getComputedStyle(sidebar);
    const width = parseFloat(st.borderInlineEndWidth) || 0;
    const color = st.borderInlineEndColor;
    const invisible = width === 0 || color === "transparent" || /\/\s*0\)$|,\s*0\)$/.test(color);
    return () => this.setState("flat-sidebar", invisible);
  });

  /** The scrollbar of the sidebar and the limits of the dividers, read together before the paint. */
  private regions = new LayoutController(this, () => {
    const writes = [this.measureScrollbar(), this.syncResize()];
    return () => { for (const write of writes) write(); };
  });

  protected updated(changed: PropertyValues) {
    this.flatSidebar.request();
    super.updated(changed);
    this.regions.request();
    // Any change after the first render is the user's (or the app's): keep it.
    for (const flag of ["sidebarCollapsed", "asideOpen", "navPanelCollapsed"] as const) {
      if (changed.has(flag) && changed.get(flag) !== undefined && !this.fromState.has(flag)) this.persisted[flag].set(this[flag]);
    }
    this.fromState.clear();
    this.syncNavs();
    this.watchSidebar();
    this.bindSearchShortcut();
    // The nav left or came back: the room in the header changed, so every item gets a new chance.
    // Back from narrow, the shell renders the nav again, and only now can the shell tell whether it fits.
    if (changed.has("narrow") && changed.get("narrow") !== undefined) {
      this.fit.at = -Infinity;
      this.fitHeader(); // structure-ok: the header came back, before it shows
      requestAnimationFrame(() => this.applyWidth());
    }
    // The nav changed its place: it needs other room.
    if (changed.has("navPlacement") && changed.get("navPlacement") !== undefined) this.refit();
    if (changed.has("headerPlacement") && changed.get("headerPlacement") !== undefined) this.refit();
    this.observeNav();
    this.watchBottomItems();
    this.observeStatusbar();
    const toggle = this.renderRoot.querySelector<HTMLElement>(".header .toggle");
    if (toggle) setTriggerAria(toggle, this.narrow ? { haspopup: "dialog", expanded: this.navigationOpen } : { haspopup: null, expanded: null });
    this.asideTriggers = this.syncTriggers("data-aside-toggle", this.asideTriggers,
      this.has("aside") ? { expanded: this.asideVisible, haspopup: this.asideOverlay ? "dialog" : null } : undefined);
    // Expanded = sidebar expanded (wide) or drawer open (narrow).
    this.sidebarTriggers = this.syncTriggers("data-sidebar-toggle", this.sidebarTriggers,
      this.narrow ? { expanded: this.navigationOpen, haspopup: "dialog" } : { expanded: !this.sidebarCollapsed, haspopup: null });
    this.navPanelTriggers = this.syncTriggers("data-nav-panel-toggle", this.navPanelTriggers,
      this.has("nav-panel") ? (this.narrow ? { expanded: this.navPanelDrawerOpen, haspopup: "dialog" } : { expanded: !this.navPanelCollapsed, haspopup: null }) : undefined);
    this.syncToggleLook();
    this.syncScrollPadding();
  }

  /** Placed `<bk-button variant="ghost">`s and `<bk-nav-item>`s follow the state like the shell's own toggle. */
  private syncToggleLook() {
    const panel = this.navPanelLook;
    for (const el of this.navPanelTriggers as (HTMLElement & { icon: string; label: string })[]) {
      if (el.localName === "bk-button") Object.assign(el, panel);
      // Without a navigation panel there is nothing to show or hide.
      el.hidden = !this.has("nav-panel");
    }
    const { icon, label } = this.toggleLook;
    for (const el of this.sidebarTriggers as (HTMLElement & { icon: string; label: string })[]) {
      if (el.localName === "bk-button") Object.assign(el, { icon, label });
      if (el.localName === "bk-nav-item") {
        el.icon = icon;
        if (el.textContent !== label) el.textContent = label;
      }
      // At the bottom of the sidebar it would only repeat the drawer's close button.
      el.hidden = this.narrow && this.slotOf(el) === "sidebar-footer";
    }
  }

  /** `updateComplete` includes the drawers (their load and their own update that opens and closes them) and the load of the handle menu. */
  protected override async settling() {
    if (this.drawers) await drawerParts.start();
    if (this.edgeMoves.length) await loadHandleMenu();
    await Promise.all([...this.renderRoot.querySelectorAll("bk-drawer")].map((d) => d.updateComplete));
  }

  /**
   * The current item of the sidebar shows inside the scroll area of the sidebar when another item becomes current, and on
   * load. Nothing else moves the list: a new order or a new count leaves it where the user scrolled it.
   */
  private sidebarItems = mutationObserver(() => this.followCurrent());
  private sidebarParts: Element[] = [];
  /** The current item that the list showed last: its address, or the element of an item without one. */
  private shownCurrent: unknown = null;
  private revealFrame = 0;

  private watchSidebar() {
    const parts = [...this.children].filter((child) => child.getAttribute("slot") === "sidebar");
    if (parts.length === this.sidebarParts.length && parts.every((part, i) => part === this.sidebarParts[i])) return;
    this.sidebarItems.disconnect();
    this.sidebarParts = parts;
    for (const part of parts) this.sidebarItems.observe(part, { subtree: true, childList: true, attributes: true, attributeFilter: ["current"] });
    this.followCurrent();
  }

  /** The innermost current item or group of the sidebar. */
  private get currentItem() {
    const all = this.sidebarParts.flatMap((part) => [...part.querySelectorAll<HTMLElement & { href?: string }>("bk-nav-item[current], bk-nav-group[current]")]);
    return all.find((el) => !el.querySelector("bk-nav-item[current], bk-nav-group[current]"));
  }

  private followCurrent() {
    const current = this.currentItem;
    const key = current ? current.href ?? current : null;
    if (key === this.shownCurrent) return;
    this.shownCurrent = key;
    cancelAnimationFrame(this.revealFrame);
    // In the next frame the items are rendered.
    if (current) this.revealFrame = requestAnimationFrame(() => this.revealCurrent());
  }

  private revealCurrent() {
    const current = this.currentItem;
    // The drawer of a narrow screen moves the focus to the current item when it opens.
    if (!current || this.narrow) return;
    let row: HTMLElement | null = current.localName === "bk-nav-group" ? (current as BkNavGroup).ownRow : current;
    // A folded group around the item stands in for it, the outermost one last.
    for (let group = current.parentElement?.closest("bk-nav-group"); group; group = group.parentElement?.closest("bk-nav-group")) row = group.standIn ?? row;
    revealInside(row, this);
  }

  /** The width of the sidebar's kept scroll bar room, which its end padding gives up. */
  private measureScrollbar(): () => void {
    const scroll = this.renderRoot.querySelector<HTMLElement>(".sidebar-scroll");
    if (!scroll || (this.sidebarCollapsed && !this.narrow)) return () => {};
    const width = scroll.offsetWidth - scroll.clientWidth;
    return () => { if (width >= 0 && `${width}px` !== scroll.style.getPropertyValue("--_bk-shell-app-sbw")) scroll.style.setProperty("--_bk-shell-app-sbw", `${width}px`); };
  }

  protected firstUpdated() {
    this.observeStatusbar();
  }

  /**
   * Watches the header: the box of the nav and the room for it while it is in the header, the size of
   * the header items, and the content of the `header`, `nav` and `header-end` slots in any state.
   */
  private observeNav() {
    const box = this.renderRoot.querySelector(".header .nav");
    if (box) this.resizeObserver?.observe(box);
    // Header items: a change of their size can make the header overflow or give room back.
    const slots = this.headerSlots;
    const watched: Element[] = [];
    for (const child of this.children) {
      const slot = child.getAttribute("slot") ?? "";
      if (slot === "nav") {
        if (box) this.resizeObserver?.observe(child);
        else this.resizeObserver?.unobserve(child);
      } else if (slots.includes(slot)) this.resizeObserver?.observe(child);
      else this.resizeObserver?.unobserve(child);
      if (["header", "nav", "header-end"].includes(slot)) watched.push(child);
    }
    // The content can change while the nav is in the drawer, where the shell cannot measure it: then it measures again in the header.
    if (watched.length === this.watched.length && watched.every((el, i) => el === this.watched[i])) return;
    const pending = this.headerContent.takeRecords();
    this.headerContent.disconnect();
    for (const el of watched) this.headerContent.observe(el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["hidden"] });
    // An element came or went: that is a change of the content too.
    if (this.watched.length || pending.length) this.refit();
    this.watched = watched;
  }
  private headerContent = mutationObserver((records) => {
    if (this.isContentChange(records)) this.refit();
  });

  /** Forgets the widths at which the nav fits and measures in the next frame. */
  private refit() {
    this.resetFit();
    cancelAnimationFrame(this.fitFrame);
    this.fitFrame = requestAnimationFrame(() => this.applyWidth());
  }

  private observeStatusbar() {
    const bar = this.renderRoot.querySelector(".statusbar");
    if (bar) this.resizeObserver?.observe(bar);
    const nav = this.renderRoot.querySelector(".bottom-nav");
    if (nav) this.resizeObserver?.observe(nav);
    else if (this.bottomNavHeight) this.bottomNavHeight = 0;
  }

  /** The bottom bar copies its items from the `nav`: when they change, it renders again. */
  private bottomItems = mutationObserver(() => this.requestUpdate());

  private watchBottomItems() {
    this.bottomItems.disconnect();
    if (!this.bottomNav) return;
    for (const child of this.children) {
      if (child.getAttribute("slot") === this.bottomSource) this.bottomItems.observe(child, { subtree: true, attributes: true, childList: true, characterData: true });
    }
  }

  /** The items of the `nav` slot (else the `sidebar`) for the bottom bar: top-level `bk-nav-item`s with a name, at most five. */
  private bottomNavItems(): BottomNavItem[] {
    const out: BottomNavItem[] = [];
    for (const child of this.children) {
      if (child.getAttribute("slot") !== this.bottomSource) continue;
      const items = child.matches("bk-nav-item") ? [child] : [...child.querySelectorAll("bk-nav-item:not(bk-nav-group bk-nav-item)")];
      for (const el of items as (HTMLElement & Omit<BottomNavItem, "el" | "label">)[]) {
        const label = ownText(el).replace(/\s+/g, " ").trim();
        if (label) out.push({ el, label, icon: el.icon, href: el.href, target: el.target, rel: el.rel, count: el.count, current: el.current, disabled: el.disabled });
      }
    }
    return out.slice(0, 5);
  }

  /** A click on a bar item acts as a click on the real item: the link opens or the action runs, and listeners on the nav hear it. */
  private onBottomItem(e: MouseEvent, item: BottomNavItem) {
    if (item.href !== undefined && (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || item.target === "_blank")) return;
    e.preventDefault();
    item.el.shadowRoot?.querySelector<HTMLElement>("[part=link]")?.click();
  }

  private renderBottomNav() {
    const items = this.bottomNavItems();
    return html`<nav class="bottom-nav" part="bottom-nav" aria-label=${this.t("mainNavigation")}>
      <ul class="bottom-list">${items.map((item) => {
        const body = html`<span class="bn-icon">${item.icon ? html`<bk-icon name=${item.icon}></bk-icon>` : nothing}${item.count !== undefined && item.count !== "" && item.count !== 0
          ? html`<span class="count bn-count" part="bottom-nav-count">${item.count}</span>` : nothing}</span><span class="bn-label">${item.label}</span>`;
        const cur = item.current ? "page" : undefined;
        return html`<li>${item.href === undefined
          ? html`<button type="button" class="bn-item interactive" part="bottom-nav-item" ?disabled=${item.disabled} aria-current=${ifDefined(cur)} @click=${(e: MouseEvent) => this.onBottomItem(e, item)}>${body}</button>`
          : html`<a class="bn-item interactive" part="bottom-nav-item" href=${ifDefined(item.disabled ? undefined : this.links.href(item.href))} target=${ifDefined(item.target)}
              rel=${ifDefined(item.rel ?? (item.target === "_blank" ? "noopener noreferrer" : undefined))} aria-disabled=${ifDefined(item.disabled ? "true" : undefined)}
              aria-current=${ifDefined(cur)} @click=${(e: MouseEvent) => this.onBottomItem(e, item)}>${body}</a>`}</li>`;
      })}</ul>
    </nav>`;
  }

  /** Rail state for navs and brands in the sidebar; `drawer` for navs that are in the drawer right now. */
  private syncNavs() {
    const rail = this.sidebarCollapsed && !this.narrow;
    const own = this.renderRoot.querySelector<ShellNav>(".sidebar-toggle-button");
    if (own) {
      own.collapsed = rail;
      setTriggerAria(own, { expanded: !this.sidebarCollapsed });
    }
    const railSearch = this.renderRoot.querySelector<ShellNav>(".rail-search");
    if (railSearch) railSearch.collapsed = true;
    // header-placement="sidebar": a brand in `header` is in the sidebar on a wide screen, so it collapses with the rail.
    const head = this.headerPlacement === "sidebar";
    for (const child of this.children) {
      const slot = child.getAttribute("slot") ?? "";
      const inHead = head && slot === "header";
      if (!DRAWER_SLOTS.includes(slot) && !inHead) continue;
      const parts = [...(child.matches("bk-nav, bk-brand") ? [child] : []), ...child.querySelectorAll("bk-nav, bk-brand")] as ShellNav[];
      for (const part of parts) {
        if (inHead) {
          if (part.localName === "bk-brand") part.collapsed = rail && this.headerInSidebar;
          continue;
        }
        if (part.localName === "bk-nav") part.drawer = this.narrow;
        part.collapsed = rail && SIDEBAR_SLOTS.includes(slot);
      }
    }
    // Columns directly in the shell flow while the shell is narrow: they change at the width of the drawer.
    for (const child of this.children) if (child.localName === "bk-columns" && !child.slot) (child as HTMLElement & { narrow: boolean }).narrow = this.narrow;
  }

  /** ARIA for the elements with `attr`; the method cleans up ones that lost the attribute. Returns the current set. */
  private syncTriggers(attr: string, known: Element[], aria?: TriggerAria) {
    const now = [...(lightDom(this)?.querySelectorAll(`[${attr}]`) ?? [])];
    for (const el of known) if (!now.includes(el)) setTriggerAria(el, { expanded: null, haspopup: null });
    if (aria) for (const el of now) setTriggerAria(el, aria);
    return now;
  }

  /** Focus moves to the current nav item in the drawer, if any, otherwise to the close button. */
  private onNavDrawerOpen(e: Event) {
    this.focusDrawer(e.currentTarget as HTMLElement, () => {
      if (this.drawerSearch) {
        this.drawerSearch = false;
        return this.searchField;
      }
      for (const child of this.children) {
        if (!DRAWER_SLOTS.includes(child.getAttribute("slot") ?? "")) continue;
        const current = child.matches("[current]") ? child : child.querySelector("[current]");
        if (current instanceof HTMLElement) return current;
      }
      return null;
    });
    emitLifecycle(this, "open");
  }

  private focusDrawer(drawer: HTMLElement, first: () => HTMLElement | null = () => null) {
    (first() ?? drawer.querySelector<HTMLElement>(".drawer-head bk-button"))?.focus();
  }

  private onHostClick = (e: MouseEvent) => {
    const path = e.composedPath() as Element[];
    const aside = path.find((n) => n instanceof Element && n.hasAttribute?.("data-aside-toggle"));
    if (aside && this.contains(aside)) this.toggleAside();
    const panel = path.find((n) => n instanceof Element && n.hasAttribute?.("data-nav-panel-toggle"));
    if (panel && this.contains(panel)) this.toggleNavPanel();
    const sidebar = path.find((n) => n instanceof Element && n.hasAttribute?.("data-sidebar-toggle"));
    if (!sidebar || !this.contains(sidebar)) return;
    if (this.narrow) this.navigationOpen ? this.hideNavigation() : this.showNavigation();
    else this.toggleSidebar();
  };

  private onSkip(e: MouseEvent) {
    // The fragment can't reach into the shadow root, so move focus ourselves.
    e.preventDefault();
    this.renderRoot.querySelector<HTMLElement>("main")?.focus();
  }

  private onHeaderToggle() {
    if (this.narrow) this.showNavigation();
    else this.toggleSidebar();
  }

  /** Following a link closes the navigation drawer (modified clicks open elsewhere and keep it open). */
  private onNavDrawerClick(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (e.composedPath().some((n) => n instanceof HTMLAnchorElement && n.hasAttribute("href"))) this.hideNavigation();
  }

  private onNavDrawerClose() {
    this.drawerSearch = false;
    if (this.navigationOpen) this.navigationOpen = false;
    emitLifecycle(this, "close");
  }

  private onAsideDrawerClose() {
    if (!this.asideDrawerOpen) return;
    this.asideDrawerOpen = false;
    this.fireToggle("aside");
  }

  /** Icon and label of what toggles the sidebar: the menu button below the breakpoint, else the rail's collapse and expand. */
  private get toggleLook() {
    if (this.narrow) return { icon: "menu", label: this.t("openNavigation") };
    return this.sidebarCollapsed
      ? { icon: "sidebar-expand", label: this.t("expandSidebar") }
      : { icon: "sidebar-collapse", label: this.t("collapseSidebar") };
  }

  /** Icon and label of what toggles the navigation panel. */
  private get navPanelLook() {
    const open = this.narrow ? this.navPanelDrawerOpen : !this.navPanelCollapsed;
    return open ? { icon: "sidebar-collapse", label: this.t("hideNavPanel") } : { icon: "sidebar-expand", label: this.t("showNavPanel") };
  }

  /** The sidebar's brand row goes to the header below the breakpoint, unless the app gave the header its own start. */
  private get brandInHeader() {
    return this.narrow && !this.has("header") && this.has("sidebar-header");
  }

  /** The class of the rows that have the width of the header: not with a sidebar; a page has the page width by default. */
  private get headerWidth() {
    return this.hasSidebar ? "" : this.workspace ? "page-width" : "page-width page";
  }

  private renderHeader() {
    const placed = this.placedToggles;
    const toggle = this.narrow ? this.hasDrawer && !placed.inHeader : this.hasSidebar && !this.sidebarFixed && !placed.all.length;
    const { icon, label } = this.toggleLook;
    const nav = !this.narrow && this.has("nav");
    const row = this.navRow;
    const search = this.narrow && this.hasSearch;
    // header-placement="sidebar": the `header` and `header-end` content is in the sidebar; the header has only the nav.
    // With header-placement="sidebar" on a narrow screen, the open drawer shows it.
    const inDrawer = this.headerInDrawer;
    const own = !this.headerInSidebar && !(inDrawer && this.navigationOpen);
    const at = own ? this.searchSlot : "";
    const end = own && this.has("header-end");
    // A text that can be cut takes the free room of the header. With data-header-priority it hides as a whole.
    const endText = end && [...(lightDom(this)?.children ?? [])].some((el) => el.matches('[slot="header-end"][overflow="ellipsis"]:not([data-header-priority])'));
    const width = this.headerWidth;
    const navBox = html`<div class="nav"><slot name="nav"></slot></div>`;
    // Below the breakpoint the icon button stands where the field was: after the start content, or first in the end region.
    const searchToggle = search && !this.searchOpen ? html`<bk-button variant="ghost" class="search-toggle" part="search-toggle" icon="search" label=${this.t("openSearch")}
      aria-expanded="false" @click=${inDrawer ? this.searchInDrawer : this.openSearch}></bk-button>` : nothing;
    const searchCancel = search && this.searchOpen ? html`<bk-button variant="ghost" class="search-cancel" part="search-cancel" @click=${() => this.closeSearch(true)}>${this.t("cancel")}</bk-button>` : nothing;
    const inStart = at !== "header-end";
    return html`<header class="header ${nav && !row ? "has-nav" : ""} ${row ? "has-row" : ""} ${at === "header-end" ? "end-search" : ""} ${endText ? "end-text" : ""}" part="header" role="banner" @keydown=${this.onHeaderKeydown}>
      <div class="header-inner ${width} ${end ? "" : "no-end"} ${toggle ? "has-toggle" : ""}">
        ${toggle ? html`<bk-button variant="ghost" class="toggle" part="toggle" icon=${icon} label=${label} @click=${this.onHeaderToggle}></bk-button>` : nothing}
        <div class="header-start ${at === "header" ? "search" : ""}">${this.brandInHeader ? html`<slot name="sidebar-header"></slot>` : own ? html`<slot name="header"></slot>` : nothing}${this.snapTitle
          ? html`<span class="title ${this.snapCollapsed ? "shown" : ""}" part="title" aria-hidden="true">${this.snapTitle}</span>` : nothing}</div>
        ${inStart ? searchToggle : nothing}
        ${inStart ? searchCancel : nothing}
        ${nav && !row ? navBox : nothing}
        <div class="header-end ${at === "header-end" ? "search" : ""}" ?hidden=${!end}>${inStart ? nothing : searchToggle}${own ? html`<slot name="header-end"></slot>` : nothing}${inStart ? nothing : searchCancel}</div>
      </div>
      ${row ? html`<div class="nav-row ${width}">${navBox}</div>` : nothing}
      <div class="search-scopes" part="search-scopes" ?hidden=${!(search && this.searchOpen && this.has("search-scopes"))}><slot name="search-scopes"></slot></div>
    </header>`;
  }

  private renderSidebar() {
    // The shell's own toggle at the bottom of the sidebar: an entry like the nav items around it.
    const own = !this.sidebarFixed && !this.hasHeaderContent && !this.placedToggles.all.length;
    const { icon, label } = this.toggleLook;
    // header-placement="sidebar": the header content is the top of the sidebar. The rail shows the search as an icon.
    const head = this.headerInSidebar;
    const shown = this.has("sidebar-header") || (head && (this.has("header") || this.has("header-end")));
    const railSearch = head && this.sidebarCollapsed && !!this.headSearch;
    return html`<div class="sidebar" part="sidebar">
      <div class="sidebar-header ${head ? "head" : ""}" role=${ifDefined(head && !this.showHeader ? "banner" : undefined)} ?hidden=${!shown}><slot name="sidebar-header"></slot>${head
        ? html`<slot name="header"></slot>${this.has("header-end") ? html`<span class="head-gap"></span>` : nothing}<slot name="header-end"></slot>` : nothing}</div>
      ${railSearch ? html`<div class="rail-search-row"><bk-nav-item class="rail-search" part="search-toggle" role="none" icon="search" @click=${this.searchFromRail}>${this.t("openSearch")}</bk-nav-item></div>` : nothing}
      <div class="sidebar-frame bk-edges"><div class="sidebar-scroll bk-edges-viewport"><slot name="sidebar"></slot></div>${SIDEBAR_EDGES}</div>
      <div class="sidebar-footer ${own ? "joined" : ""}" ?hidden=${!this.has("sidebar-footer")}><slot name="sidebar-footer"></slot></div>
      ${own ? html`<div class="sidebar-toggle"><bk-nav-item class="sidebar-toggle-button" part="sidebar-toggle" role="none" icon=${icon} @click=${() => this.toggleSidebar()}>${label}</bk-nav-item></div>` : nothing}
    </div>`;
  }

  private renderNavDrawer() {
    const narrow = this.narrow;
    // header-placement="sidebar": the open drawer is the sidebar of a narrow screen, with the header content at its top.
    const head = this.headerInDrawer && this.navigationOpen;
    return html`<bk-drawer class="start" placement="start" bare exportparts="dialog:drawer" heading=${this.t("mainNavigation")} .open=${this.navigationOpen}
        @click=${this.onNavDrawerClick} @open=${this.onNavDrawerOpen} @close=${this.onNavDrawerClose}>
      <div class="drawer-content">
        ${head ? html`<div class="drawer-head head"><slot name="sidebar-header"></slot><slot name="header"></slot><span class="head-gap"></span><slot name="header-end"></slot>
          <bk-button variant="ghost" icon="close" label=${this.t("closeNavigation")} @click=${() => this.hideNavigation()}></bk-button>
        </div>` : html`<div class="drawer-head">
          <div class="grow">${narrow && !this.brandInHeader ? html`<slot name="sidebar-header"></slot>` : nothing}</div>
          <bk-button variant="ghost" icon="close" label=${this.t("closeNavigation")} @click=${() => this.hideNavigation()}></bk-button>
        </div>`}
        <div class="drawer-body">${narrow ? html`${this.navMoved ? nothing : html`<slot name="nav"></slot>`}<slot name="sidebar"></slot><slot name="drawer"></slot>` : nothing}</div>
        <div class="drawer-footer" ?hidden=${!this.has("sidebar-footer")}>${narrow ? html`<slot name="sidebar-footer"></slot>` : nothing}</div>
      </div>
    </bk-drawer>`;
  }

  /** The navigation panel of a narrow screen: a drawer from the start edge, apart from the drawer of the modules. */
  private renderNavPanelDrawer() {
    return html`<bk-drawer class="start nav-panel-drawer" placement="start" bare exportparts="dialog:nav-panel-drawer" heading=${this.navPanelLabel || this.t("navPanel")}
        .open=${this.navPanelDrawerOpen} @click=${this.onNavPanelDrawerClick}
        @open=${(e: Event) => this.focusDrawer(e.currentTarget as HTMLElement)} @close=${this.onNavPanelDrawerClose}>
      <div class="drawer-content">
        <div class="drawer-head"><div class="grow"></div>
          <bk-button variant="ghost" flush="end" icon="close" label=${this.t("closePanel")} @click=${() => this.toggleNavPanel(false)}></bk-button>
        </div>
        <div class="drawer-body nav-panel-body">${this.narrow ? html`<slot name="nav-panel"></slot>` : nothing}</div>
      </div>
    </bk-drawer>`;
  }

  /** Following a link in the navigation panel closes its drawer, as in the drawer of the modules. */
  private onNavPanelDrawerClick(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (e.composedPath().some((n) => n instanceof HTMLAnchorElement && n.hasAttribute("href"))) this.toggleNavPanel(false);
  }

  private onNavPanelDrawerClose() {
    if (!this.navPanelDrawerOpen) return;
    this.navPanelDrawerOpen = false;
    this.fireToggle("nav-panel");
  }

  private renderAsideDrawer(label: string) {
    return html`<bk-drawer class="end" style=${styleMap(this.widthVars("aside"))} placement="end" bare exportparts="dialog:aside-drawer" heading=${label} .open=${this.asideDrawerOpen}
        @open=${(e: Event) => this.focusDrawer(e.currentTarget as HTMLElement)} @close=${this.onAsideDrawerClose}>
      <div class="drawer-content">
        <div class="drawer-head"><div class="grow"></div>
          <bk-button variant="ghost" icon="close" label=${this.t("closePanel")} @click=${() => this.toggleAside(false)}></bk-button>
        </div>
        <div class="drawer-body">${this.asideOverlay ? html`<slot name="aside"></slot>` : nothing}</div>
      </div>
    </bk-drawer>`;
  }

  /** The drag edge of the docked aside (`aside`) or of the navigation panel (`nav-panel`). */
  private renderResize(edge: Edge) {
    const label = edge === "aside" ? this.asideResizeLabel || this.t("resizePanel") : this.t("resizeNavPanel");
    return html`<div class="resize ${edge}-resize" part="${edge}-resize" data-edge=${edge} role="separator" tabindex="0" aria-orientation="vertical"
        aria-controls=${edge} aria-label=${label}
        @pointerdown=${this.onResizeStart} @keydown=${this.onResizeKey} @click=${this.onResizeClick} @dblclick=${this.onResizeReset}><span class="bk-grip" aria-hidden="true"></span></div>`;
  }

  // --- widths of the aside and the navigation panel ---------------------------------------------

  private edgeOf(handle: Element): Edge {
    return (handle as HTMLElement).dataset.edge === "nav-panel" ? "nav-panel" : "aside";
  }

  private widthOf(edge: Edge) {
    return edge === "aside" ? this.asideWidth : this.navPanelWidth;
  }

  private setWidthOf(edge: Edge, width: number | undefined) {
    if (edge === "aside") this.asideWidth = width;
    else this.navPanelWidth = width;
  }

  /**
   * The width of a region as a variable on the region itself. On the root of the shell, each step of a drag makes the
   * browser calculate the styles of the full page again: every element inherits the variable.
   */
  private widthVars(edge: Edge): Record<string, string> {
    const width = this.widthOf(edge);
    return edge === "aside" ? { "--_bk-shell-app-aw": width ? `${width}px` : "var(--bk-width-panel)" }
      : { "--_bk-shell-app-npw": width ? `${width}px` : "var(--bk-app-nav-panel-width, var(--bk-width-sidebar))" };
  }

  private storeWidth(edge: Edge) {
    (edge === "aside" ? this.storedWidth : this.storedNavPanelWidth).set(this.widthOf(edge));
  }

  /** The limits of the width in px, from the computed min-width / max-width of the region. */
  private limitsOf(edge: Edge) {
    const region = this.renderRoot.querySelector<HTMLElement>(edge === "aside" ? ".aside" : ".nav-panel");
    if (!region) return null;
    const cs = getComputedStyle(region);
    const min = parseFloat(cs.minWidth) || 0;
    const max = Math.max(min, parseFloat(cs.maxWidth) || Infinity);
    return { min, max, now: region.getBoundingClientRect().width };
  }

  /**
   * Fires `resize`. Aside: `[main, aside]` as fractions of the room both share (the shell minus its sidebar). Navigation
   * panel: `[panel, main]` as fractions of the room both share (the shell minus its sidebar and the docked aside).
   */
  private emitResize(edge: Edge, width: number) {
    const w = (sel: string) => this.renderRoot.querySelector<HTMLElement>(sel)?.getBoundingClientRect().width ?? 0;
    const rest = this.getBoundingClientRect().width - w(".sidebar") - (edge === "nav-panel" ? w(".aside") : 0);
    const room = Math.max(rest, width, 1);
    const part = Math.min(Math.max(width / room, 0), 1);
    emitDetail<ShellAppResizeDetail>(this, "resize", { region: edge, sizes: edge === "aside" ? [1 - part, part] : [part, 1 - part] });
  }

  /** Sets the width (kept in the limits), shows it, fires `resize`. Returns whether it changed. */
  private setWidth(edge: Edge, width: number, limits: { min: number; max: number }) {
    const next = Math.round(Math.min(limits.max, Math.max(limits.min, width)));
    if (next === this.widthOf(edge)) return false;
    this.setWidthOf(edge, next);
    this.emitResize(edge, next);
    return true;
  }

  private onResizeStart(e: PointerEvent) {
    if (e.button !== 0 || this.dragging) return;
    const handle = e.currentTarget as HTMLElement;
    const edge = this.edgeOf(handle);
    const limits = this.limitsOf(edge);
    if (!limits) return;
    e.preventDefault(); // no text selection, no focus ring for a mouse drag
    this.pressAt = { x: e.clientX, y: e.clientY };
    // The aside is at the inline end: dragging towards the start makes it wider. The navigation panel is at the start.
    const rtl = this.matches(":dir(rtl)");
    const sign = (edge === "aside" ? -1 : 1) * (rtl ? -1 : 1);
    const before = this.widthOf(edge);
    const start = limits.now;
    let captured = true;
    try {
      handle.setPointerCapture(e.pointerId);
    } catch {
      captured = false; // synthetic pointer (tests): follow it on the window instead
    }
    const target: EventTarget = captured ? handle : window;
    this.dragging = edge;
    this.toggleAttribute("resizing", true);
    let pending: number | null = null;
    let frame = 0;
    let cancelled = false;
    const flush = () => {
      frame = 0;
      if (pending === null || cancelled) return;
      this.setWidth(edge, start + sign * (pending - e.clientX), limits);
      pending = null;
    };
    const move = (ev: Event) => {
      const pe = ev as PointerEvent;
      if (pe.pointerId !== e.pointerId) return;
      pending = pe.clientX;
      if (!frame) frame = requestAnimationFrame(flush);
    };
    const end = () => {
      if (!this.dragging) return;
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", end);
      target.removeEventListener("pointercancel", end);
      handle.removeEventListener("lostpointercapture", end);
      window.removeEventListener("keydown", key, true);
      if (frame) cancelAnimationFrame(frame);
      if (!cancelled) flush();
      this.dragging = null;
      this.toggleAttribute("resizing", false);
      if (!cancelled && this.widthOf(edge) !== before) this.storeWidth(edge);
    };
    const key = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape") return;
      ev.preventDefault();
      ev.stopPropagation();
      cancelled = true;
      this.setWidthOf(edge, before);
      this.emitResize(edge, before ?? start);
      end(); // lostpointercapture would only follow with the next pointer event
      if (captured && handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId);
    };
    target.addEventListener("pointermove", move, { passive: true });
    target.addEventListener("pointerup", end, { passive: true });
    target.addEventListener("pointercancel", end, { passive: true });
    if (captured) handle.addEventListener("lostpointercapture", end, { once: true });
    window.addEventListener("keydown", key, true);
  }

  /** The steps of the width that need no dragging. */
  private stepsOf(edge: Edge): HandleAction[] {
    const limits = this.limitsOf(edge);
    const step = (dir: 1 | -1) => () => {
      const l = this.limitsOf(edge);
      if (l && this.setWidth(edge, l.now + dir * 64, l)) this.storeWidth(edge);
    };
    return [
      { key: "wider", icon: "arrows-outward", label: this.t("sizeWider"), disabled: !limits || limits.now >= limits.max - 0.5, run: step(1) },
      { key: "narrower", icon: "horizontal-align-center", label: this.t("sizeNarrower"), disabled: !limits || limits.now <= limits.min + 0.5, run: step(-1) },
      { key: "reset", icon: "restart-alt", label: this.t("sizeReset"), divider: true, disabled: this.widthOf(edge) === undefined, run: () => this.resetWidth(edge) },
    ];
  }

  private openEdgeMenu(handle: HTMLElement, point?: { x: number; y: number }) {
    if (this.dragging) return;
    this.edgeMenuLabel = handle.getAttribute("aria-label") ?? "";
    this.edgeMoves = this.stepsOf(this.edgeOf(handle));
    void openHandleMenu(this, handle, point);
  }

  /** A click on the edge that did not move (one click: a double click resets) opens the menu. Keyboard clicks have `detail` 0. */
  private onResizeClick(e: MouseEvent) {
    if (e.detail !== 1 || e.button !== 0 || this.dragging) return;
    if (Math.hypot(e.clientX - this.pressAt.x, e.clientY - this.pressAt.y) > 4) return;
    this.openEdgeMenu(e.currentTarget as HTMLElement, { x: e.clientX, y: e.clientY });
  }

  private onResizeReset(e: MouseEvent) {
    this.resetWidth(this.edgeOf(e.currentTarget as Element));
  }

  private onResizeKey(e: KeyboardEvent) {
    if (this.dragging) return;
    const handle = e.currentTarget as HTMLElement;
    const edge = this.edgeOf(handle);
    if (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey)) {
      e.preventDefault();
      this.openEdgeMenu(handle);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      this.resetWidth(edge);
      return;
    }
    const limits = this.limitsOf(edge);
    if (!limits) return;
    // The arrow that points away from the region makes it wider.
    const towardsStart = this.matches(":dir(rtl)") ? "ArrowRight" : "ArrowLeft";
    const towardsEnd = towardsStart === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
    const wider = edge === "aside" ? towardsStart : towardsEnd;
    const narrower = edge === "aside" ? towardsEnd : towardsStart;
    const step = e.shiftKey ? 64 : 16;
    let next: number;
    switch (e.key) {
      case wider: next = limits.now + step; break;
      case narrower: next = limits.now - step; break;
      case "Home": next = limits.min; break;
      case "End": next = limits.max; break;
      default: return;
    }
    e.preventDefault();
    if (this.setWidth(edge, next, limits)) this.storeWidth(edge);
  }

  /** Back to the default width: removes the stored entry. */
  private resetWidth(edge: Edge) {
    if (this.widthOf(edge) === undefined) return;
    this.setWidthOf(edge, undefined);
    this.storeWidth(edge);
    this.updateComplete.then(() => {
      const now = this.limitsOf(edge)?.now;
      if (now) this.emitResize(edge, Math.round(now));
    });
  }

  /** The separators report the width and its limits (px). */
  private syncResize(): () => void {
    const writes: (() => void)[] = [];
    for (const handle of this.renderRoot.querySelectorAll<HTMLElement>(".resize")) {
      const edge = this.edgeOf(handle);
      const width = this.widthOf(edge);
      // While dragging only the width changes: no style or layout reads in the frame loop.
      if (this.dragging === edge && width) {
        writes.push(() => handle.setAttribute("aria-valuenow", String(width)));
        continue;
      }
      const limits = this.limitsOf(edge);
      if (!limits) continue;
      writes.push(() => {
        handle.setAttribute("aria-valuenow", String(Math.round(limits.now)));
        handle.setAttribute("aria-valuemin", String(Math.round(limits.min)));
        handle.setAttribute("aria-valuemax", String(Math.round(Math.min(limits.max, 1e6))));
      });
    }
    return () => { for (const write of writes) write(); };
  }

  render() {
    const sidebar = !this.narrow && this.hasSidebar;
    const header = this.showHeader;
    const asideLabel = this.asideLabel || this.t("sidePanel");
    const docked = this.has("aside") && !this.asideOverlay && this.asideOpen;
    const panel = this.has("nav-panel") && !this.narrow && !this.navPanelCollapsed;
    // A nav below the header is a second row: --bk-height-header-nav, unset as high as the header band.
    const row = header && this.navRow ? NAV_ROW : "0px";
    const top = header ? "calc(var(--_bk-shell-app-hh) + var(--_bk-shell-app-nav-row) + var(--bk-safe-top))" : "var(--bk-safe-top)";
    // The region at the bottom edge of the screen keeps clear of the home bar.
    const edge = this.bottomNav ? "" : this.has("statusbar") ? "statusbar" : this.has("footer") ? "footer" : "content";
    const footer = html`<footer class="footer ${edge === "footer" ? "edge" : ""}" part="footer" role="contentinfo" ?hidden=${!this.has("footer")}><div class="footer-inner"><slot name="footer"></slot></div></footer>`;
    const vars = {
      "--_bk-shell-app-nav-row": row, "--_bk-shell-app-top": top, "--_bk-shell-app-bottom": `${this.statusbarHeight + this.bottomNavHeight}px`, "--_bk-shell-app-bottom-nav": `${this.bottomNavHeight}px`, "--bk-shell-app-sticky-top": top,
      "--bk-shell-app-sticky-bottom": `${this.statusbarHeight + this.bottomNavHeight}px`,
    };
    return html`<div class="shell" style=${styleMap(vars)}>
      <a class="skip" part="skip-link" href="#main" @click=${this.onSkip}>${this.skipLabel || this.t("skipToContent")}</a>
      ${this.loader.visible ? html`<div class="busy" part="busy" aria-hidden="true"></div>` : nothing}
      <div class="banner ${this.headerWidth}" part="banner" ?hidden=${!this.has("banner")}><slot name="banner"></slot></div>
      ${header ? this.renderHeader() : nothing}
      <div class="body ${sidebar ? "" : "no-sidebar"} ${panel ? "has-nav-panel" : ""} ${docked ? "has-aside" : ""} ${header || this.has("banner") ? "" : "no-header"}">
        ${sidebar ? this.renderSidebar() : nothing}
        ${panel ? html`<div class="nav-panel" part="nav-panel" id="nav-panel" style=${styleMap(this.widthVars("nav-panel"))}><slot name="nav-panel"></slot></div>${this.renderResize("nav-panel")}` : nothing}
        <div class="content ${edge === "content" ? "edge" : ""}" part="content">
          <main id="main" part="main" tabindex="-1" aria-busy=${this.busy ? "true" : nothing}><div class="main-inner"><slot></slot></div></main>
          ${footer}
        </div>
        ${docked ? html`<aside class="aside" part="aside" id="aside" aria-label=${asideLabel} style=${styleMap(this.widthVars("aside"))}><slot name="aside"></slot></aside>` : nothing}
        ${docked && this.asideResizable ? this.renderResize("aside") : nothing}
      </div>
      <div class="statusbar ${edge === "statusbar" ? "edge" : ""}" part="statusbar" ?hidden=${!this.has("statusbar")}><slot name="statusbar"></slot></div>
      ${this.bottomNav ? this.renderBottomNav() : nothing}
      ${this.renderNavDrawer()}
      ${this.has("aside") ? this.renderAsideDrawer(asideLabel) : nothing}
      ${this.has("nav-panel") ? this.renderNavPanelDrawer() : nothing}
      ${this.edgeMoves.length ? handleMenu(this.edgeMenuLabel, this.edgeMoves) : nothing}
    </div>`;
  }
}

define("bk-shell-app", BkShellApp);

declare global {
  interface HTMLElementTagNameMap { "bk-shell-app": BkShellApp; }
}
