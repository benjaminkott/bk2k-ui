import { LitElement, type PropertyValues } from "lit";
import "./bk-drawer.js";
import "./bk-icon.js";
import "./bk-icon-button.js";
import "./bk-nav-item.js";
/** Detail of the `resize` event: the new width of the aside in px. */
export interface AppShellResizeDetail {
    width: number;
}
export interface AppShellToggleDetail {
    /** Which part changed: the sidebar rail or the aside panel. */
    region: "sidebar" | "aside";
}
/**
 * The `toggle` event of `<bk-app-shell>`: a native `ToggleEvent` (does not bubble) plus `region`.
 * Sidebar: `newState` is "open" when expanded, "closed" when collapsed to the rail. Aside:
 * "open" when shown (docked or overlay), "closed" when hidden. `detail.region` stays for
 * listeners written against the earlier CustomEvent.
 */
export declare class AppShellToggleEvent extends ToggleEvent {
    readonly region: AppShellToggleDetail["region"];
    constructor(region: AppShellToggleDetail["region"], open: boolean);
    get detail(): AppShellToggleDetail;
}
/**
 * The frame of an app page: header, navigation, main content, side panel, status bar.
 *
 * ```html
 * <bk-app-shell persist-key="app.shell">
 *   <bk-brand slot="header" href="/">Brand</bk-brand>
 *   <bk-nav slot="sidebar">…</bk-nav>
 *   …page content…
 * </bk-app-shell>
 * ```
 *
 * **Page or workspace: the content decides.** With ordinary content the document scrolls as a
 * whole (browser find, scroll restoration and anchor links keep working); header, sub-header and
 * sidebar stay in place with `position: sticky`. A `<bk-stack>` directly in the main content is the
 * page: its parts are spaced by `--bk-space-components`, not per page.
 * **A page of sections.** When the main content is only `<bk-section>`s and `<bk-hero>`s (`sections` is reflected),
 * the sections are the page: each runs edge to edge and holds its content in its width, with the
 * page padding beside it (`--bk-app-page-padding-inline`, below the breakpoint
 * `--bk-app-page-padding-narrow`), like the footer. `<main>` adds no padding, no page width and no gap.
 * When the main content fills the space it is given (a `<bk-pane>`, `<bk-split>` or `<bk-columns>`
 * directly in it), the shell is a workspace (`workspace` is reflected): it fills the viewport
 * (`--bk-app-viewport-height`, 100dvh), nothing scrolls the document, `<main>` has no padding or max width and the content
 * scrolls inside. A `<bk-pane>` there is the page: it gets the page padding and gap, holds its header and content in the page width (`--bk-width-page`, in the middle; a split or columns in it fill), its `header`
 * (page header, breadcrumbs) stays in view and its content scrolls or fills the rest (a
 * `<bk-tabs>` whose panel holds a preview, a `<bk-split>`). Split and columns fill edge to edge.
 *
 * **Navigation.** Put a vertical `<bk-nav>` in `sidebar` (with optional `sidebar-header` brand row and
 * `sidebar-footer` items pinned to the bottom), or a horizontal one in `nav` (top-nav apps), or both.
 * - `sidebar-collapsed` turns the sidebar into an icon rail; every `<bk-nav>` and `<bk-brand>` in it gets `collapsed`.
 *   `persist-key` remembers the state in the app state (see `<bk-app>`).
 * - **The toggle is placed, not configured.** Any element in the shell with `data-sidebar-toggle`
 *   collapses/expands the rail on wide screens and opens the drawer on narrow ones (it gets
 *   `aria-expanded`). A `<bk-icon-button>` or `<bk-nav-item>` also gets its icon and text from the
 *   shell, so they follow the state. Without one the shell adds its own: an icon at the start of the
 *   header, or an entry like the nav items at the bottom of the sidebar when there is no header. To
 *   have it there with a header, place a `<bk-nav-item data-sidebar-toggle>` in the `sidebar-footer` nav
 *   (not shown in the drawer, which has its own close button).
 * - Below `breakpoint` (the shell's own width, default 900px), or when the `nav` doesn't fit beside the rest of the header, a menu button in the header opens a
 *   modal drawer holding `sidebar-header`, `nav`, `sidebar`, `sidebar-footer` and `drawer` (content
 *   only shown there). Navs in the drawer get `drawer` (vertical, full labels). Focus moves to the
 *   current nav item; Esc, the scrim or following a link closes it. `narrow` is reflected meanwhile.
 * - **No header content, no header.** Leave `header`, `nav` and `header-end` empty (brand in
 *   `sidebar-header`) and wide screens show none; below the breakpoint a header with the menu
 *   button appears anyway, and without a `header` slot it shows the `sidebar-header` brand.
 *
 * **Title bar.** In an installed app with the window controls overlay (a PWA with
 * `display_override: ["window-controls-overlay"]`, Electron's `titleBarOverlay`) the header is the
 * title bar: its empty space drags the window, it is as tall as the title bar area and it leaves
 * the window controls their room (`env(titlebar-area-*)`). Its content stays clickable.
 *
 * **Header priority.** Nothing in the header overlaps. While the header content does not fit,
 *   elements in it with `data-header-priority` give way: the shell sets `hidden` on them, the
 *   lowest number first (no value counts as 1; among equals the last one first), and removes it
 *   when the header has room again. The attribute works at any depth (a subtitle in a
 *   `<bk-brand>`, a chip in a cluster). Items give way before the `nav` moves into the drawer. Show
 *   what gave way in the drawer through the `drawer` slot, or reach it another way (a menu).
 *
 * **Aside.** The `aside` slot is a complementary panel on the right, shown while `aside-open` is
 * set. Any element in the shell with a `data-aside-toggle` attribute toggles it (and gets
 * `aria-expanded`); or call `toggleAside()`. Below `aside-breakpoint` (default 1200px) it opens as
 * an overlay drawer from the right instead of taking a column. `persist-key` remembers it too.
 *
 * With `aside-resizable` the user drags the inner edge of the docked aside to change its width,
 * between `--bk-app-aside-min` and `--bk-app-aside-max`. The edge is a `role="separator"`: ←/→
 * move it (Shift: larger steps), Home/End go to the limits, Escape cancels a drag, a double click
 * or Enter goes back to the default width (`--bk-width-panel`). `aside-width` holds the width in px.
 *
 * **State.** With `persist-key` the shell keeps `sidebar-collapsed`, `aside-open` and `aside-width`
 * in the app state, entries `app-shell:<key>`, `app-shell:<key>.aside` and `app-shell:<key>.aside-width` (see `<bk-app>`; localStorage by
 * default). Changing those entries elsewhere (the app, another tab) applies right away.
 *
 * **Other regions.** `banner` above everything takes an element that brings its own look
 * (`<bk-alert banner>`); the shell only places it. `footer` closes the main content, `statusbar`
 * runs along the bottom (sticky in a page, fixed in a workspace). Breadcrumbs or a tab row belong
 * to the page: the `header` of a `<bk-pane>` or the top of the page stack.
 *
 * **Surfaces.** One flat surface: every region sits on the app background (`--bk-app-bg`), with a
 * line between regions (`--bk-app-header-border`, `--bk-app-sidebar-border`, `--bk-app-aside-border`,
 * `--bk-app-statusbar-border`, `--bk-app-footer-border`). The shell draws no card around the page: a
 * surface inside it is a `<bk-card>` or `<bk-surface>` of the page. The drawers are `<bk-drawer>`s on
 * the modal layer. Recipes: a centred frame is `--bk-app-frame-width: 1440px`; a translucent header is
 * `--bk-app-header-bg: var(--bk-surface-glass); --bk-app-header-backdrop: var(--bk-glass)`; the frame
 * of a public site is a `nav` and no sidebar.
 *
 * **Sticky offset.** `--bk-app-shell-sticky-top` is the height of the header, for page-level sticky
 * elements (`top: var(--bk-app-shell-sticky-top)`) and `scroll-margin-top`.
 *
 * Landmarks: header = banner, `<main>`, aside = complementary, footer = contentinfo; navigation
 * landmarks come from `<bk-nav>`. A "Skip to content" link is the first focusable element.
 *
 * i18n keys: `collapseSidebar`, `expandSidebar`, `openNavigation`, `closeNavigation`,
 * `skipToContent`, `mainNavigation` (drawer name), `sidePanel` (aside name), `closePanel`,
 * `resizePanel` (the aside edge). `skip-label`, `aside-label` and `aside-resize-label` win.
 *
 * @slot - Main content, rendered inside `<main>`.
 * @slot banner - Full-width notice above the header, an element with its own look: `<bk-alert banner>`.
 * @slot header - Start of the header: `<bk-brand>`, search. Grows unless there is a `nav`.
 * @slot nav - Horizontal navigation in the header (e.g. `<bk-nav orientation="horizontal">`); moves into the drawer below the breakpoint.
 * @slot header-end - End of the header: actions, account.
 * @slot sidebar-header - Top of the sidebar (`<bk-brand>` or a brand row, optionally more rows such as a search under it); also the top of the drawer. A first row of control height (`--bk-control-md`) sits centred in the header band.
 * @slot sidebar - Sidebar navigation, usually a `<bk-nav>`. Scrolls on its own.
 * @slot sidebar-footer - Bottom of the sidebar (pinned items such as Settings, account).
 * @slot drawer - Extra content only shown in the narrow-screen drawer.
 * @slot aside - Right panel (complementary), shown while `aside-open`.
 * @slot footer - Footer under the main content; without a sidebar it runs across the window. Put `<bk-section>`s in it, one per band (links, a legal row): each gets the footer line and spacing and holds its content in its width.
 * @slot statusbar - Full-width bar along the bottom (player, editor status).
 * @csspart skip-link - The skip link.
 * @csspart banner - The banner row.
 * @csspart header - The header.
 * @csspart toggle - The header button: collapse toggle (wide) or menu button (narrow).
 * @csspart sidebar-toggle - The shell's own collapse entry at the bottom of the sidebar (no header, no `data-sidebar-toggle`).
 * @csspart sidebar - The sidebar column.
 * @csspart content - The column holding `<main>` and the footer.
 * @csspart main - The `<main>` element.
 * @csspart aside - The docked right column.
 * @csspart aside-resize - The drag edge of a resizable aside (the separator).
 * @csspart footer - The footer.
 * @csspart statusbar - The status bar.
 * @csspart drawer - The navigation drawer (`<dialog>`).
 * @csspart aside-drawer - The aside overlay drawer (`<dialog>`).
 * @cssprop --bk-app-shell-sticky-top - Output, read-only: height of the header, for sticky content.
 *
 * Styling: the frame reads the global app tokens from tokens.ts (`--bk-app-bg`,
 * `--bk-app-header-*`, `--bk-app-nav-offset`, `--bk-app-sidebar-*`, `--bk-app-aside-*`,
 * `--bk-app-page-*`, `--bk-app-footer-*`, `--bk-app-statusbar-*`, `--bk-app-bar-*`, `--bk-app-drawer-*`,
 * `--bk-app-region-padding`, `--bk-app-frame-width`, `--bk-app-viewport-height`, `--bk-app-rail-width`)
 * and the layout sizes `--bk-width-sidebar`, `--bk-width-panel`, `--bk-width-page`, `--bk-height-header`.
 * It has no tokens of its own: the frame exists once per app.
 * @fires toggle - An `AppShellToggleEvent` (a `ToggleEvent`, `oldState`/`newState`) after the sidebar was collapsed/expanded or the aside opened/closed; `event.region` is `sidebar` or `aside`. Does not bubble, like the native `toggle`.
 * @fires resize - An `AppShellResizeDetail` while the user drags the aside edge (once per frame) or moves it by keyboard; `detail.width` in px. Bubbles.
 * @fires open - After the navigation drawer opened. Does not bubble.
 * @fires close - After the navigation drawer closed. Does not bubble.
 *
 * @tag bk-app-shell
 */
export declare class BkAppShell extends LitElement {
    static properties: {
        sidebarCollapsed: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        persistKey: {
            attribute: string;
        };
        breakpoint: {
            type: NumberConstructor;
        };
        asideBreakpoint: {
            type: NumberConstructor;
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
            reflect: boolean;
        };
        workspace: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        sections: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        asideOverlay: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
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
        asideDrawerOpen: {
            state: boolean;
        };
        statusbarHeight: {
            state: boolean;
        };
    };
    /** Sidebar shows as a narrow icon rail. */
    sidebarCollapsed: boolean;
    /** Keeps `sidebar-collapsed`, `aside-open` and `aside-width` in the app state (entries `app-shell:<key>`, `app-shell:<key>.aside`, `app-shell:<key>.aside-width`, see `<bk-app>`). Unset: nothing is stored. */
    persistKey: string | undefined;
    /** Shell width in px below which the navigation becomes a drawer (default 900). */
    breakpoint: number;
    /** Shell width in px below which the aside opens as an overlay drawer (default 1200). */
    asideBreakpoint: number;
    /** The aside panel is shown (docked) on wide screens. */
    asideOpen: boolean;
    /** The user can drag the inner edge of the docked aside to change its width. */
    asideResizable: boolean;
    /** Width of the aside in px, kept between `--bk-app-aside-min` and `--bk-app-aside-max`. Unset: `--bk-width-panel`. */
    asideWidth: number | undefined;
    /** The navigation drawer is open (narrow only). Use `showNavigation()` / `hideNavigation()`. */
    navigationOpen: boolean;
    /** Reflected while the shell is narrower than `breakpoint` or its `nav` doesn't fit the header. Read-only. */
    narrow: boolean;
    /** Reflected while the shell is narrower than `aside-breakpoint` (aside as overlay). Read-only. */
    asideOverlay: boolean;
    /** Reflected while the main content fills the shell (a `<bk-pane>`, `<bk-split>` or `<bk-columns>` directly in it): the shell fills the viewport. Read-only. */
    workspace: boolean;
    /** Reflected while the main content is only `<bk-section>`s and `<bk-hero>`s: the sections hold the page, `<main>` adds no padding. Read-only. */
    sections: boolean;
    /** Text of the skip link (default: i18n `skipToContent`). */
    skipLabel: string | undefined;
    /** Accessible name of the aside panel (default: i18n `sidePanel`). */
    asideLabel: string | undefined;
    /** Accessible name of the aside's drag edge (default: i18n `resizePanel`). */
    asideResizeLabel: string | undefined;
    private asideDrawerOpen;
    /** Measured: the sticky sidebar and aside end above the status bar. */
    private statusbarHeight;
    private i18n;
    private used;
    /** `sidebar-collapsed` / `aside-open` as the markup set them: back to them when the stored entries are removed. */
    private authored?;
    /** Changes that came from the store: not written back. */
    private fromState;
    private persisted;
    /** `aside-width` as the markup set it (null: unset): back to it when the stored entry is removed. */
    private authoredWidth?;
    private storedWidth;
    /** True while the user drags the aside edge. */
    private draggingAside;
    private resizeObserver?;
    private children$;
    /** Elements with `data-aside-toggle` / `data-sidebar-toggle` we put ARIA on. */
    private asideTriggers;
    private sidebarTriggers;
    private persistedFlag;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    private t;
    private has;
    private get hasSidebar();
    private get hasDrawer();
    /** Header content was placed; without it wide screens show no header. */
    private get hasHeaderContent();
    private get showHeader();
    /** The slot an element of the shell's light DOM sits in, however deep. */
    private slotOf;
    /** `data-sidebar-toggle` elements the app placed, and whether one sits in the header. */
    private get placedToggles();
    /** Whether the aside is visible right now (docked or as overlay). */
    get asideVisible(): boolean;
    private onResize;
    private sizeFrame;
    private fitFrame;
    /** Last measured width of the shell (0 until measured). */
    private width;
    /** Shell width from which the `nav` slot fits the header (0 until it overflowed once). */
    private navFitsFrom;
    /** Header items that gave way (the shell set `hidden` on them). */
    private gaveWay;
    /** The slots that are in the header now. */
    private get headerSlots();
    /** `data-header-priority` items in the header, in the order they give way: lowest priority first, the last of equals first. */
    private get optionalItems();
    /**
     * How far the header content overflows its row (px). Geometric: boxes, not scroll widths, so an
     * intended bleed (a hover area with negative margins) does not count. Layout read: only on resize.
     */
    private headerOverflow;
    /**
     * Header priority: while the header content does not fit, `data-header-priority` items give way
     * (get `hidden`), lowest priority first. Each fit starts with all items shown, so an item comes
     * back as soon as there is room; it all happens before the next paint. Items give way before the
     * nav moves to the drawer.
     */
    private fitHeader;
    /** narrow / aside-overlay from the measured width and the current breakpoints. */
    private applyWidth;
    /** Collapses or expands the sidebar rail (like the toggle button, incl. the `toggle` event); `force` sets the state. */
    toggleSidebar(force?: boolean): void;
    /** Shows or hides the aside: docked on wide screens, as overlay below `aside-breakpoint`. Fires `toggle`. */
    toggleAside(force?: boolean): void;
    /** Opens the navigation drawer (narrow only). */
    showNavigation(): void;
    /** Closes the navigation drawer. */
    hideNavigation(): void;
    private fireToggle;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** Placed `<bk-icon-button>`s and `<bk-nav-item>`s follow the state like the shell's own toggle. */
    private syncToggleLook;
    /** `updateComplete` includes the drawers: they open and close in their own update. */
    protected getUpdateComplete(): Promise<boolean>;
    protected firstUpdated(): void;
    /** Watches the nav: its box and the room for it while it is in the header, its content while it is in the drawer. */
    private observeNav;
    private navContent;
    private observeStatusbar;
    /** Rail state for navs and brands in the sidebar; `drawer` for navs that are in the drawer right now. */
    private syncNavs;
    /** ARIA for the elements with `attr`; ones that lost the attribute are cleaned up. Returns the current set. */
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
    /** The sidebar's brand row goes to the header below the breakpoint, unless the app gave the header its own start. */
    private get brandInHeader();
    private renderHeader;
    private renderSidebar;
    private renderNavDrawer;
    private renderAsideDrawer;
    private renderAsideResize;
    /** The limits of the aside width in px, from the computed min-width / max-width of the aside. */
    private asideLimits;
    /** Sets the width (kept in the limits), shows it, fires `resize`. Returns whether it changed. */
    private setAsideWidth;
    private onResizeStart;
    private onResizeKey;
    /** Back to the default width (`--bk-width-panel`): removes the stored entry. */
    private resetAsideWidth;
    /** The separator reports the width and its limits (px). */
    private syncAsideResize;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-app-shell": BkAppShell;
    }
}
//# sourceMappingURL=bk-app-shell.d.ts.map