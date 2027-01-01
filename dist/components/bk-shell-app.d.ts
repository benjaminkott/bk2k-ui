import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "./bk-button.js";
import "./bk-nav-item.js";
import "#bk/i18n/parts/en/components/bk-shell-app.js";
import "#bk/i18n/parts/de/components/bk-shell-app.js";
import "../icons/set/arrows-outward.js";
import "../icons/set/close.js";
import "../icons/set/horizontal-align-center.js";
import "../icons/set/menu.js";
import "../icons/set/restart-alt.js";
import "../icons/set/search.js";
import "../icons/set/sidebar-collapse.js";
import "../icons/set/sidebar-expand.js";
type Edge = "aside" | "nav-panel";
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
declare const ToggleEventBase: typeof ToggleEvent;
export declare class ShellAppToggleEvent extends ToggleEventBase {
    readonly region: ShellAppToggleDetail["region"];
    constructor(region: ShellAppToggleDetail["region"], open: boolean);
    get detail(): ShellAppToggleDetail;
}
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
export declare class BkShellApp extends BkElement {
    static properties: {
        sidebarCollapsed: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        sidebarFixed: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        navPanelCollapsed: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        navPanelLabel: {
            attribute: string;
        };
        navPanelDrawerOpen: {
            state: boolean;
        };
        persistKey: {
            attribute: string;
        };
        breakpoint: {};
        asideBreakpoint: {
            attribute: string;
        };
        asideOpen: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        asideResizable: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        asideWidth: {
            type: NumberConstructor;
            attribute: string;
        };
        navigationOpen: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        narrow: {
            type: BooleanConstructor;
            attribute: boolean;
        };
        workspace: {
            type: BooleanConstructor;
            attribute: boolean;
        };
        asideOverlay: {
            type: BooleanConstructor;
            attribute: boolean;
        };
        skipLabel: {
            attribute: string;
        };
        asideLabel: {
            attribute: string;
        };
        asideResizeLabel: {
            attribute: string;
        };
        navPlacement: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        headerPlacement: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        transitions: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        searchOpen: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        searchShortcut: {
            attribute: string;
        };
        busy: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        busyLabel: {
            attribute: string;
        };
        snapTitle: {
            state: boolean;
        };
        snapCollapsed: {
            state: boolean;
        };
        asideDrawerOpen: {
            state: boolean;
        };
        statusbarHeight: {
            state: boolean;
        };
        navPanelWidth: {
            type: NumberConstructor;
            attribute: string;
        };
        edgeMoves: {
            state: boolean;
        };
        bottomNavHeight: {
            state: boolean;
        };
    };
    /** Sidebar shows as a narrow icon rail. */
    sidebarCollapsed: boolean;
    /** The sidebar never collapses to the rail: the shell shows no collapse button. Below the breakpoint the sidebar is still a drawer. */
    sidebarFixed: boolean;
    /** The column of the `nav-panel` slot is hidden on a wide screen. Below the breakpoint the panel is a drawer that is closed at first. */
    navPanelCollapsed: boolean;
    /** Accessible name of the drawer of the navigation panel on a narrow screen (default: i18n `navPanel`). */
    navPanelLabel: string | undefined;
    private navPanelDrawerOpen;
    /** Width of the navigation panel in px, limited to the range from `--bk-app-nav-panel-min` to `--bk-app-nav-panel-max`. Unset: `--bk-app-nav-panel-width`. */
    navPanelWidth: number | undefined;
    /** Saves `sidebar-collapsed`, `aside-open`, `aside-width` and `nav-panel-collapsed` in the app state (entries `app-shell:<key>`, `app-shell:<key>.aside`, `app-shell:<key>.aside-width`, `app-shell:<key>.nav-panel`, see `<bk-app-state>`). Unset: the shell stores nothing. */
    persistKey: string | undefined;
    /** Shell width below which the navigation becomes a drawer, a step of the breakpoint scale: `sm`, `md`, `lg`, `xl` (`--bk-breakpoint-*`). `none`: only a nav that does not fit makes the shell narrow. Unset: --bk-app-breakpoint (900px). */
    breakpoint: "sm" | "md" | "lg" | "xl" | "none" | undefined;
    /** Shell width below which the aside opens as an overlay drawer, a step of the breakpoint scale or `none`. Unset: --bk-app-aside-breakpoint (1200px). */
    asideBreakpoint: "sm" | "md" | "lg" | "xl" | "none" | undefined;
    /** The aside panel is shown (docked) on wide screens. */
    asideOpen: boolean;
    /** The user can drag the inner edge of the docked aside to change its width. */
    asideResizable: boolean;
    /** Width of the aside in px, limited to the range from `--bk-app-aside-min` to `--bk-app-aside-max`. Unset: `--bk-width-panel`. */
    asideWidth: number | undefined;
    /** The navigation drawer is open (narrow only). Use `showNavigation()` / `hideNavigation()`. */
    navigationOpen: boolean;
    /** True while the shell is narrower than `breakpoint` or its `nav` does not fit the header. CSS selects it with `:state(narrow)`. Read-only. */
    narrow: boolean;
    /** True while the shell is narrower than `aside-breakpoint` (the aside is an overlay). CSS selects it with `:state(aside-overlay)`. Read-only. */
    asideOverlay: boolean;
    /** True while the main content fills the shell (a `<bk-pane>`, `<bk-split>` or `<bk-columns>` that does not flow, directly in it): the shell fills the viewport. CSS selects it with `:state(workspace)`. Read-only. */
    workspace: boolean;
    /** True while the main content is only `<bk-page-section>`s and `<bk-page-hero>`s: the sections are the page, `<main>` adds no padding. CSS selects it with `:state(sections)`. Read-only. */
    get sections(): boolean;
    /** Where the `nav` goes: `top` (default: in the header, on a phone into the navigation drawer), `bottom` (on a phone a bar at the bottom of the screen, see "Bottom navigation") or `below` (a second row of the header, see "Nav below the header"). */
    navPlacement: "top" | "bottom" | "below";
    /** Where the content of `header` and `header-end` goes on a wide screen: `top` (default: the header row) or `sidebar` (the top of the sidebar, no header row; see "Header in the sidebar"). Below the breakpoint it forms the header in both cases; with `sidebar` the open drawer shows it at its top. */
    headerPlacement: "top" | "sidebar";
    /** Text of the skip link (default: i18n `skipToContent`). */
    skipLabel: string | undefined;
    /** Accessible name of the aside panel (default: i18n `sidePanel`). */
    asideLabel: string | undefined;
    /** Accessible name of the aside's drag edge (default: i18n `resizePanel`). */
    asideResizeLabel: string | undefined;
    /** The content region is named for view transitions (`transition()` cross-fades it; the shell does not move). */
    transitions: boolean;
    /** The search of a narrow header is open across the header row (see "Search in the header"). */
    searchOpen: boolean;
    /** The keys that move the focus into the header search (default `Mod+K`; `none` turns the shortcut off). See "Search in the header". */
    searchShortcut: string;
    /** A change of page is in progress: `<main>` is `aria-busy`, and after `--bk-loading-delay` a bar moves along the top edge (see "Loading a page"). */
    busy: boolean;
    /** The text that the shell announces when the bar of `busy` shows (default: i18n `loading`). */
    busyLabel: string | undefined;
    /** Heading of the `<bk-page-header snap>` of the page ("" without one). */
    private snapTitle;
    /** That page header is out of view: its heading shows in the header. */
    private snapCollapsed;
    private asideDrawerOpen;
    /** Measured: the sticky sidebar and aside end above the status bar. */
    private statusbarHeight;
    /** Measured: the bottom navigation bar, which the sticky status bar and the sticky regions stand above. */
    private bottomNavHeight;
    /** Custom states (narrow, aside-overlay, workspace, nav-center, flat-sidebar, sections, flow): the host keeps only the attributes of the app. */
    private internals;
    /** The entries of the aside edge menu, set when it opens. */
    private edgeMoves;
    /** The name of the edge whose menu is open. */
    private edgeMenuLabel;
    /** Where the last press on the aside edge started: a click that moved is the end of a drag. */
    private pressAt;
    /** The scroll padding of the document: a rule in a stylesheet of the document, so `<html>` gets no `style` attribute. */
    private paddingSheet?;
    /** The rule in `paddingSheet`. */
    private paddingRule;
    private i18n;
    /** The bar of `busy`: it waits for --bk-loading-delay and stays --bk-loading-min. */
    private loader;
    private busyShown;
    private links;
    private used;
    /** `sidebar-collapsed` / `aside-open` as the markup sets them: the shell goes back to them when the stored entries go away. */
    private authored?;
    /** Changes that came from the store: not written back. */
    private fromState;
    private persisted;
    /** `aside-width` as the markup sets it (null: unset): the shell goes back to it when the stored entry goes away. */
    private authoredWidth?;
    private storedWidth;
    /** `nav-panel-width` as the markup sets it (null: unset). */
    private authoredNavPanelWidth?;
    private storedNavPanelWidth;
    /** The edge that the user drags. */
    private dragging;
    private resizeObserver?;
    private children$;
    /** The attributes of the direct children: `slot` moves a child to another region; `mode` of a `<bk-columns>` makes the shell a page or a workspace. */
    private childAttrs$;
    /** Elements with `data-aside-toggle` / `data-sidebar-toggle` we put ARIA on. */
    private asideTriggers;
    private sidebarTriggers;
    private navPanelTriggers;
    private persistedFlag;
    constructor();
    private onPageToggle;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The height of the header: below the breakpoint the optional `--bk-height-header-narrow`; a nav below the header adds a row. */
    private headerHeight;
    /**
     * Keeps a focused element clear of the sticky header, the status bar and the bottom bar (WCAG 2.2
     * SC 2.4.11): the document scrolls it into view past them. The shell sets it while it is connected.
     */
    private syncScrollPadding;
    static styles: import("lit").CSSResult[];
    private t;
    private has;
    private get hasSidebar();
    private get hasDrawer();
    /** The bottom bar shows: `nav-placement="bottom"` on a narrow shell with a `nav` or a `sidebar`. */
    private get bottomNav();
    /** The slot whose items the bottom bar shows: the `nav`, else the `sidebar`. */
    private get bottomSource();
    /** The `nav` slot is the bar now, so it does not show in the header or the drawer; a `sidebar` stays in the drawer. */
    private get navMoved();
    /** The `nav` is a second row of the header: `nav-placement="below"` on a wide shell with a `nav`. */
    private get navRow();
    /** Header content was placed; without it wide screens show no header. */
    private get hasHeaderContent();
    private get showHeader();
    /** The slot an element of the shell's light DOM sits in, however deep. */
    private slotOf;
    /** `data-sidebar-toggle` elements the app placed, and whether one sits in the header. */
    private get placedToggles();
    /** The element of the `header` or `header-end` slot (or a descendant of it) marked `data-header-search`. */
    private get searchElement();
    private get hasSearch();
    /** The slot of the header search: `header` (after the brand), `header-end` (before the end controls) or "" without one. */
    private get searchSlot();
    /** The field inside the search element: the element itself or the first field in it. */
    private get searchField();
    private openSearch;
    /** The search shortcut: a narrow header opens its search, a rail expands, a wide header moves the focus into the field. */
    private onSearchShortcut;
    /** `header-placement="sidebar"` on a narrow shell with a sidebar: the drawer shows the header content at its top while it is open. */
    private get headerInDrawer();
    /** The drawer opens for the search: it moves the focus into the field, not to the current nav item. */
    private drawerSearch;
    /** The search of `header-placement="sidebar"` on a narrow screen: the drawer opens with the field at its top. */
    private searchInDrawer;
    /** `header-placement="sidebar"` on a wide shell with a sidebar: the header content is at the top of the sidebar. */
    private get headerInSidebar();
    /** The search at the top of the sidebar: the `data-header-search` element, else a search field in `header` or `header-end`. */
    private get headSearch();
    /** The search button of the rail: the sidebar expands, then the focus moves into the field. */
    private searchFromRail;
    /** The keys of the search shortcut that the shell binds now ("" for none). */
    private boundSearchKeys;
    private unbindSearch?;
    /** Binds `search-shortcut` while the header has a search (once per change of the keys or the search). */
    private bindSearchShortcut;
    /** Closes the search; `clear` empties the field first (the Cancel button and Esc do). Focus goes back to the icon button. */
    private closeSearch;
    private onHeaderKeydown;
    /** Whether the aside is visible right now (docked or as overlay). */
    get asideVisible(): boolean;
    private onResize;
    private sizeFrame;
    private barFrame;
    private fitFrame;
    /** Last measured width of the shell (0 until measured). */
    private width;
    /** Shell width from which the `nav` slot fits the header (0 until it overflowed once). */
    private navFitsFrom;
    /** Shell width from which the centred nav (`--bk-app-nav-align: center`) fits between start and end (0 until it did not fit once). */
    private centerFitsFrom;
    /** The widths of the header items when the shell last found that the header does not fit. */
    private fitSizes;
    /** The light-DOM elements of the `header`, `nav` and `header-end` slots whose content the shell watches. */
    private watched;
    /** Resets of the fit in the last second: content that changes with the layout must not make the header flip. */
    private resets;
    /** Header items that gave way (the shell set `hidden` on them). */
    private gaveWay;
    /**
     * The last fit of the header, for the next steps of the same resize: the same items give way while the width of the
     * header is at least `from` and less than `back` (there, the item that gave way last has room again). `at` is the time
     * of the last step, `-Infinity` when the fit is not valid any more.
     */
    private fit;
    /** The slots that are in the header now. */
    private get headerSlots();
    /** `data-header-priority` items in the header, in the order they give way: lowest priority first, the last of equals first. */
    private get optionalItems();
    /**
     * How far the slotted content of a header region needs more room than the region has (px): the
     * widths of the elements and the gaps between them, less the width of the region.
     */
    private regionOverflow;
    /**
     * How far the first row of the header overflows (px), with a nav in the row. Geometric: boxes, not
     * scroll widths, so an intended bleed (a hover area with negative margins) does not count. Layout
     * read: only when the shell measures the header.
     */
    private headerOverflow;
    /** How far the nav overflows its own row (`nav-placement="below"`), px. */
    private navRowOverflow;
    /** How far the start or the end content of a centred nav would touch the nav (px). */
    private centerOverflow;
    /** Whether mutations in the header slots change the content, not only the shell's own writes. */
    private isContentChange;
    /** The header content changed: forget the widths at which the nav fits, so the shell measures again. */
    private resetFit;
    /** Remembers the widths of the header items when the header does not fit: when one gets smaller, the shell measures again. */
    private recordFit;
    /** Shows the items that gave way; the shell's own `hidden` writes are no content change. */
    private showGaveWay;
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
    private fitHeader;
    /** narrow / aside-overlay from the measured width and the current breakpoints. */
    private applyWidth;
    /** Collapses or expands the sidebar rail (like the toggle button, including the `toggle` event); `force` sets the state. */
    toggleSidebar(force?: boolean): void;
    /** Shows or hides the aside: docked on wide screens, as overlay below `aside-breakpoint`. Fires `toggle`. */
    toggleAside(force?: boolean): void;
    /**
     * Shows or hides the navigation panel (the `nav-panel` slot): the column on a wide screen, the drawer below the
     * breakpoint. Fires `toggle`.
     */
    toggleNavPanel(force?: boolean): void;
    /** Opens the navigation drawer (narrow only). */
    showNavigation(): void;
    /** Closes the navigation drawer. */
    hideNavigation(): void;
    private fireToggle;
    /** The drawers are in use: the shell is narrow, or the aside is an overlay. */
    private get drawers();
    /** `breakpoint` and `aside-breakpoint` in px, resolved from the tokens. */
    private breakpointPx;
    private asidePx;
    private readBreakpoints;
    protected willUpdate(changed: PropertyValues): void;
    /** Turns a custom state on or off. */
    private setState;
    /** Whether the line at the sidebar's end is invisible (a transparent or zero-width border): then the gap counts its padding. */
    private flatSidebar;
    /** The scrollbar of the sidebar and the limits of the dividers, read together before the paint. */
    private regions;
    protected updated(changed: PropertyValues): void;
    /** Placed `<bk-button variant="ghost">`s and `<bk-nav-item>`s follow the state like the shell's own toggle. */
    private syncToggleLook;
    /** `updateComplete` includes the drawers (their load and their own update that opens and closes them) and the load of the handle menu. */
    protected settling(): Promise<void>;
    /**
     * The current item of the sidebar shows inside the scroll area of the sidebar when another item becomes current, and on
     * load. Nothing else moves the list: a new order or a new count leaves it where the user scrolled it.
     */
    private sidebarItems;
    private sidebarParts;
    /** The current item that the list showed last: its address, or the element of an item without one. */
    private shownCurrent;
    private revealFrame;
    private watchSidebar;
    /** The innermost current item or group of the sidebar. */
    private get currentItem();
    private followCurrent;
    private revealCurrent;
    /** The width of the sidebar's kept scroll bar room, which its end padding gives up. */
    private measureScrollbar;
    protected firstUpdated(): void;
    /**
     * Watches the header: the box of the nav and the room for it while it is in the header, the size of
     * the header items, and the content of the `header`, `nav` and `header-end` slots in any state.
     */
    private observeNav;
    private headerContent;
    /** Forgets the widths at which the nav fits and measures in the next frame. */
    private refit;
    private observeStatusbar;
    /** The bottom bar copies its items from the `nav`: when they change, it renders again. */
    private bottomItems;
    private watchBottomItems;
    /** The items of the `nav` slot (else the `sidebar`) for the bottom bar: top-level `bk-nav-item`s with a name, at most five. */
    private bottomNavItems;
    /** A click on a bar item acts as a click on the real item: the link opens or the action runs, and listeners on the nav hear it. */
    private onBottomItem;
    private renderBottomNav;
    /** Rail state for navs and brands in the sidebar; `drawer` for navs that are in the drawer right now. */
    private syncNavs;
    /** ARIA for the elements with `attr`; the method cleans up ones that lost the attribute. Returns the current set. */
    private syncTriggers;
    /** Focus moves to the current nav item in the drawer, if any, otherwise to the close button. */
    private onNavDrawerOpen;
    private focusDrawer;
    private onHostClick;
    private onSkip;
    private onHeaderToggle;
    /** Following a link closes the navigation drawer (modified clicks open elsewhere and keep it open). */
    private onNavDrawerClick;
    private onNavDrawerClose;
    private onAsideDrawerClose;
    /** Icon and label of what toggles the sidebar: the menu button below the breakpoint, else the rail's collapse and expand. */
    private get toggleLook();
    /** Icon and label of what toggles the navigation panel. */
    private get navPanelLook();
    /** The sidebar's brand row goes to the header below the breakpoint, unless the app gave the header its own start. */
    private get brandInHeader();
    /** The class of the rows that have the width of the header: not with a sidebar; a page has the page width by default. */
    private get headerWidth();
    private renderHeader;
    private renderSidebar;
    private renderNavDrawer;
    /** The navigation panel of a narrow screen: a drawer from the start edge, apart from the drawer of the modules. */
    private renderNavPanelDrawer;
    /** Following a link in the navigation panel closes its drawer, as in the drawer of the modules. */
    private onNavPanelDrawerClick;
    private onNavPanelDrawerClose;
    private renderAsideDrawer;
    /** The drag edge of the docked aside (`aside`) or of the navigation panel (`nav-panel`). */
    private renderResize;
    private edgeOf;
    private widthOf;
    private setWidthOf;
    /**
     * The width of a region as a variable on the region itself. On the root of the shell, each step of a drag makes the
     * browser calculate the styles of the full page again: every element inherits the variable.
     */
    private widthVars;
    private storeWidth;
    /** The limits of the width in px, from the computed min-width / max-width of the region. */
    private limitsOf;
    /**
     * Fires `resize`. Aside: `[main, aside]` as fractions of the room both share (the shell minus its sidebar). Navigation
     * panel: `[panel, main]` as fractions of the room both share (the shell minus its sidebar and the docked aside).
     */
    private emitResize;
    /** Sets the width (kept in the limits), shows it, fires `resize`. Returns whether it changed. */
    private setWidth;
    private onResizeStart;
    /** The steps of the width that need no dragging. */
    private stepsOf;
    private openEdgeMenu;
    /** A click on the edge that did not move (one click: a double click resets) opens the menu. Keyboard clicks have `detail` 0. */
    private onResizeClick;
    private onResizeReset;
    private onResizeKey;
    /** Back to the default width: removes the stored entry. */
    private resetWidth;
    /** The separators report the width and its limits (px). */
    private syncResize;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-shell-app": BkShellApp;
    }
}
export {};
//# sourceMappingURL=bk-shell-app.d.ts.map