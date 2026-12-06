import { a as e, d as t, n, t as r, u as i } from "./lit-D8x-qXgH.js";
import { t as a } from "./if-defined-z_20pBRr.js";
import { t as o } from "./style-map-BMvn17E7.js";
import { c as s } from "./anchor-CNX3nt2F.js";
import { a as c, i as l, t as u } from "./define-BM8h1JiS.js";
import { t as d } from "./link-B4wBIz9J.js";
import { c as f, l as p, t as m } from "./i18n-BpRq73k0.js";
import { n as h, r as g } from "./events-CslF_ewR.js";
import { i as _, n as v, r as y, t as b } from "./handle-menu-C1bBxe-t.js";
import { t as x } from "./state-D6tbJjnn.js";
import { f as S, m as C } from "./shortcuts-Ckx-x15p.js";
import { a as w, d as T, t as E, v as D } from "./styles-DasXxGNe.js";
import { t as O } from "./late-C2si41oO.js";
import "./bk-icon-DDjn7bcX.js";
import "../bk-button.js";
import "../bk-nav-item.js";
import { t as k } from "./host-vars-DTKbhBPu.js";
import { t as A } from "./own-text-mpZVnMyX.js";
import "./close-CcDDKPf9.js";
import "./menu-BTWBQt5u.js";
import "./search-Cm9mOqRy.js";
import "./sidebar-collapse-uvu3jE3r.js";
import "./sidebar-expand-QkDkPjTV.js";
// dist/internal/late/bk-shell-app.js
var j = { "bk-drawer": () => import("../bk-drawer.js") };
// dist/i18n/parts/load/components/bk-shell-app.js
p("en", "components/bk-shell-app", {
	cancel: "Cancel",
	close: "Close",
	closeNavigation: "Close navigation",
	closePanel: "Close panel",
	collapseSidebar: "Collapse sidebar",
	content: "Content",
	dialog: "Dialog",
	expandSidebar: "Expand sidebar",
	mainNavigation: "Main navigation",
	menu: "Menu",
	openNavigation: "Open navigation",
	openSearch: "Search",
	resizePanel: "Resize side panel",
	searchShortcut: "Go to search",
	sidePanel: "Side panel",
	sizeNarrower: "Narrower",
	sizeReset: "Reset size",
	sizeWider: "Wider",
	skipToContent: "Skip to content"
}), f("components/bk-shell-app", { de: () => import("./bk-shell-app-npcPYI5F.js") });
// dist/components/bk-shell-app.js
var M = new O(j, "bk-drawer"), N = ToggleEvent, P = class extends N {
	region;
	constructor(e, t) {
		super("toggle", {
			oldState: t ? "closed" : "open",
			newState: t ? "open" : "closed"
		}), this.region = e;
	}
	get detail() {
		return { region: this.region };
	}
}, F = [
	"sidebar-header",
	"nav",
	"sidebar",
	"sidebar-footer",
	"drawer"
], I = [
	"sidebar-header",
	"sidebar",
	"sidebar-footer"
], L = /* @__PURE__ */ new Set([
	"bk-pane",
	"bk-split",
	"bk-columns"
]), R = /* @__PURE__ */ new Set(["bk-page-section", "bk-page-hero"]), z = /* @__PURE__ */ new Set([
	"style",
	"script",
	"template",
	"link",
	"meta"
]), B = "bk-input-search, bk-input-text[type=\"search\"], bk-combobox[type=\"search\"], [data-header-search]", V = "var(--bk-height-header, calc(var(--bk-control-md) + var(--bk-space-5)))", H = `var(--bk-height-header-nav, ${V})`, U = ["header", "header-end"];
function W(e) {
	if ((e?.localName === "bk-menu" || e?.localName === "bk-popover") && (e = e.querySelector(":scope > [slot='trigger']") ?? void 0), e?.localName !== "bk-button" || e.getAttribute("variant") !== "ghost") return "";
	let t = ["sm", "lg"].includes(e.getAttribute("size") ?? "") ? e.getAttribute("size") : "md", n = {
		sm: 3,
		md: 4,
		lg: 5
	}[t];
	return e.textContent?.trim() ? `var(--bk-button-padding-${t}, var(--bk-space-${n}))` : `round(calc((var(--bk-button-height-${t}, var(--bk-control-${t})) - var(--bk-button-icon-size, var(--bk-control-icon-${t}))) / 2), 1px)`;
}
var G = "bk-input-search, bk-input-text, bk-combobox, input", K = "header-search", q = class extends r {
	static properties = {
		sidebarCollapsed: {
			type: Boolean,
			reflect: !0,
			attribute: "sidebar-collapsed"
		},
		persistKey: { attribute: "persist-key" },
		breakpoint: { type: Number },
		asideBreakpoint: {
			type: Number,
			attribute: "aside-breakpoint"
		},
		asideOpen: {
			type: Boolean,
			reflect: !0,
			attribute: "aside-open"
		},
		asideResizable: {
			type: Boolean,
			reflect: !0,
			attribute: "aside-resizable"
		},
		asideWidth: {
			type: Number,
			attribute: "aside-width"
		},
		navigationOpen: {
			type: Boolean,
			reflect: !0,
			attribute: "navigation-open"
		},
		narrow: {
			type: Boolean,
			attribute: !1
		},
		workspace: {
			type: Boolean,
			attribute: !1
		},
		asideOverlay: {
			type: Boolean,
			attribute: !1
		},
		skipLabel: { attribute: "skip-label" },
		asideLabel: { attribute: "aside-label" },
		asideResizeLabel: { attribute: "aside-resize-label" },
		navPlacement: {
			attribute: "nav-placement",
			reflect: !0,
			useDefault: !0
		},
		headerPlacement: {
			attribute: "header-placement",
			reflect: !0,
			useDefault: !0
		},
		transitions: {
			type: Boolean,
			reflect: !0
		},
		searchOpen: {
			type: Boolean,
			reflect: !0,
			attribute: "search-open"
		},
		searchShortcut: { attribute: "search-shortcut" },
		snapTitle: { state: !0 },
		snapCollapsed: { state: !0 },
		asideDrawerOpen: { state: !0 },
		statusbarHeight: { state: !0 },
		asideMoves: { state: !0 },
		bottomNavHeight: { state: !0 }
	};
	get sections() {
		return this.internals.states.has("sections");
	}
	internals = this.attachInternals();
	pressAt = {
		x: 0,
		y: 0
	};
	paddingSheet;
	i18n = new m(this);
	links = new d(this);
	used = /* @__PURE__ */ new Set();
	authored;
	fromState = /* @__PURE__ */ new Set();
	persisted = {
		sidebarCollapsed: this.persistedFlag("sidebarCollapsed", ""),
		asideOpen: this.persistedFlag("asideOpen", ".aside")
	};
	authoredWidth;
	storedWidth = new x(this, () => this.persistKey && `app-shell:${this.persistKey}.aside-width`, { onChange: (e) => {
		this.authoredWidth ??= this.asideWidth ?? null, this.asideWidth = typeof e == "number" ? e : this.authoredWidth ?? void 0;
	} });
	draggingAside = !1;
	resizeObserver;
	children$ = c(() => this.requestUpdate());
	childAttrs$ = c(() => this.requestUpdate());
	asideTriggers = [];
	sidebarTriggers = [];
	persistedFlag(e, t) {
		return new x(this, () => this.persistKey && `app-shell:${this.persistKey}${t}`, { onChange: (t) => {
			this.authored ??= {
				sidebarCollapsed: this.sidebarCollapsed,
				asideOpen: this.asideOpen
			};
			let n = typeof t == "boolean" ? t : this.authored[e];
			n !== this[e] && this.fromState.add(e), this[e] = n;
		} });
	}
	constructor() {
		super(), this.sidebarCollapsed = !1, this.breakpoint = 900, this.asideBreakpoint = 1200, this.asideOpen = !1, this.asideResizable = !1, this.navigationOpen = !1, this.narrow = !1, this.asideOverlay = !1, this.workspace = !1, this.asideDrawerOpen = !1, this.transitions = !1, this.searchOpen = !1, this.searchShortcut = "Mod+K", this.snapTitle = "", this.snapCollapsed = !1, this.statusbarHeight = 0, this.bottomNavHeight = 0, this.asideMoves = [], this.navPlacement = "top", this.headerPlacement = "top", this.addEventListener("click", this.onHostClick), this.addEventListener("toggle", this.onPageToggle, !0);
	}
	onPageToggle = (e) => {
		let t = e.target;
		t?.localName === "bk-page-header" && t.hasAttribute("snap") && (this.snapCollapsed = e.newState === "closed");
	};
	connectedCallback() {
		super.connectedCallback(), this.children$.observe(this, { childList: !0 }), typeof ResizeObserver < "u" && (this.resizeObserver ??= new ResizeObserver(this.onResize), this.resizeObserver.observe(this), this.hasUpdated && this.observeStatusbar()), this.hasUpdated && (this.observeNav(), this.syncScrollPadding(), this.bindSearchShortcut());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.children$.disconnect(), this.childAttrs$.disconnect(), this.headerContent.disconnect(), this.watched = [], this.bottomItems.disconnect(), this.resizeObserver?.disconnect(), cancelAnimationFrame(this.fitFrame), this.bindSearchShortcut(), this.paddingSheet && (document.adoptedStyleSheets = document.adoptedStyleSheets.filter((e) => e !== this.paddingSheet));
	}
	headerHeight() {
		return this.narrow ? `var(--bk-height-header-narrow, ${V})` : this.navRow ? `calc(${V} + ${H})` : V;
	}
	syncScrollPadding() {
		if (!this.isConnected) return;
		let e = this.paddingSheet ??= new CSSStyleSheet();
		document.adoptedStyleSheets.includes(e) || (document.adoptedStyleSheets = [...document.adoptedStyleSheets, e]);
		let t = this.showHeader ? `scroll-padding-top: calc(${this.headerHeight()} + var(--bk-safe-top));` : "", n = this.statusbarHeight + this.bottomNavHeight;
		e.replaceSync(`:root { ${t} ${n ? `scroll-padding-bottom: ${n}px;` : ""} }`);
	}
	static styles = [
		E,
		w,
		T,
		D,
		v,
		i`
    :host {
      font-weight: var(--bk-weight-body, var(--bk-weight-regular)); font-feature-settings: var(--bk-features, normal);
      --_bk-shell-app-vh: var(--bk-app-viewport-height); /* the screen the shell fills: the viewport, or a frame that sets the token */
      /* The defaults of the optional app tokens. The shell sets no public token: a value of the app (in :root, on a scope
         root or on the shell) reaches it through inheritance. */
      --_bk-shell-app-header-height: ${t(V)};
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
      --_bk-shell-app-main-inline-start: var(--_bk-shell-app-main-inline);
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
    }
    .header-inner {
      display: flex; align-items: center; gap: var(--_bk-shell-app-header-gap); height: 100%;
      max-width: var(--bk-app-frame-width); margin-inline: auto;
      --_bk-shell-header-pad: var(--_bk-shell-app-pad);
    }
    /* --bk-app-header-width: the content keeps that width in the middle, in line with the page sections.
       Not with a sidebar: there the header lines up with the sidebar at the start. */
    .header-inner.page-width { --_bk-shell-header-pad: max(var(--_bk-shell-app-pad), calc((100% - var(--bk-app-header-width, 100%)) / 2)); }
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
    .nav-row.page-width { --_bk-shell-header-pad: max(var(--_bk-shell-app-pad), calc((100% - var(--bk-app-header-width, 100%)) / 2)); }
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
    }
    /* Without a sidebar the body runs edge to edge: sections and the page width hold the content. */
    .body.no-sidebar { grid-template-columns: minmax(0, 1fr) auto; max-width: none; --_bk-shell-app-main-inline-start: var(--_bk-shell-app-main-inline); }

    .sidebar, .aside, .aside-resize {
      position: sticky; top: var(--_bk-shell-app-top); height: var(--_bk-shell-app-area);
      overflow-x: hidden; overscroll-behavior: contain;
    }
    /* A brand lines up with the nav below it: the mark sits over the icons. */
    .sidebar, bk-drawer.start {
      --bk-nav-rail-size: var(--_bk-shell-app-rail-box);
      --bk-brand-mark-box: var(--_bk-shell-app-rail-box);
    }
    .sidebar {
      display: flex; flex-direction: column; background: var(--bk-app-sidebar-bg); padding-inline-start: var(--bk-safe-start);
      border-inline-end: var(--bk-border-width) solid var(--_bk-shell-app-sidebar-border);
    }
    .sidebar-header { flex: none; display: flex; align-items: center; min-height: var(--_bk-shell-app-hh); padding: var(--_bk-shell-app-band-pad) var(--_bk-shell-app-pad); }
    /* header-placement="sidebar": the header content at the top of the sidebar. The brand and header-end form the first row,
       the search a row of its own in the full width. The rail hides the field and header-end and shows a search icon. */
    .drawer-head.head { flex-wrap: wrap; column-gap: var(--_bk-shell-app-header-gap); row-gap: var(--_bk-shell-app-band-pad); }
    .sidebar-header.head { flex-wrap: wrap; column-gap: var(--_bk-shell-app-header-gap); row-gap: var(--_bk-shell-app-band-pad); }
    .head ::slotted(:is(${t(B)})) { order: 1; flex: 1 1 100%; min-inline-size: 0; }
    .head ::slotted([slot="header-end"]:not(${t(B)})) { flex: none; }
    .head-gap { flex: 1 0 0; }
    /* The search icon of the rail is a row under the brand row: it starts where the field starts in the expanded sidebar. */
    .rail-search-row { flex: none; display: flex; padding: 0 var(--_bk-shell-app-pad) var(--_bk-shell-app-band-pad); }
    .rail-search { flex: none; inline-size: var(--_bk-shell-app-rail-box); }
    :host([sidebar-collapsed]:not(:state(narrow))) .head ::slotted(:is(${t(B)})),
    :host([sidebar-collapsed]:not(:state(narrow))) .head :is(slot[name="header-end"], .head-gap) { display: none; }
    .sidebar-scroll { position: relative; flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: thin; padding: var(--_bk-shell-app-pad); display: flex; flex-direction: column; }
    /* Expanded, the scroll bar's room is always kept and taken from the end padding: the items don't move when the list
       starts to scroll, and stand as far from the sidebar's end as from its start. (--_bk-shell-app-sbw is measured.) */
    :host(:not([sidebar-collapsed])) .sidebar-scroll, :host(:state(narrow)) .sidebar-scroll {
      scrollbar-gutter: stable; padding-inline-end: max(0px, calc(var(--_bk-shell-app-pad) - var(--_bk-shell-app-sbw, 0px)));
    }
    /* It stands in the gutter beside the page, so it shows while the pointer or the focus is in the sidebar. */
    @media (hover: hover) {
      :host(:not([sidebar-collapsed])) .sidebar-scroll:not(:hover):not(:focus-within) { scrollbar-color: transparent transparent; }
    }
    .sidebar-header:not([hidden]) + .sidebar-scroll, .rail-search-row + .sidebar-scroll { padding-top: 0; }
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
    .aside-resize {
      z-index: 1; justify-self: start; width: var(--bk-space-2); translate: -50% 0;
      overflow: visible; cursor: col-resize; touch-action: none; outline: none;
    }
    .aside-resize:dir(rtl) { translate: 50% 0; }
    /* The line lights up over the aside's border: after a short delay on hover, at once while dragging or focused. */
    .aside-resize::after {
      content: ""; position: absolute; inset-block: 0; left: 50%; width: var(--bk-border-width); translate: -50% 0;
      transition: background-color var(--bk-duration-fast) var(--bk-ease), width var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) {
      .aside-resize:hover::after { transition-delay: 150ms; background: var(--bk-accent-solid); width: calc(3 * var(--bk-border-width)); }
    }
    .aside-resize:focus-visible::after, :host([resizing]) .aside-resize::after { background: var(--bk-accent-solid); width: calc(3 * var(--bk-border-width)); }
    :host([resizing]) { cursor: col-resize; user-select: none; -webkit-user-select: none; }
    :host([resizing]) ::slotted(*) { pointer-events: none; }

    /* Flat by default; an app that sets its work area apart (the backend of a CMS) gives it a background and a corner. */
    .content {
      min-width: 0; min-height: var(--_bk-shell-app-area); display: flex; flex-direction: column;
      background: var(--bk-app-content-bg, transparent); border-start-start-radius: var(--bk-app-content-radius, 0px);
    }
    main { flex: 1; padding: var(--_bk-shell-app-main-start) var(--_bk-shell-app-main-inline) var(--_bk-shell-app-main-end); padding-inline-start: var(--_bk-shell-app-main-inline-start); scroll-margin-top: var(--bk-shell-app-sticky-top); outline: none; min-width: 0; }
    .main-inner { max-width: var(--bk-width-page); margin-inline: auto; }
    /* Where the page touches a screen edge it keeps clear of the notch (landscape) and the home bar. */
    .body:not(.has-aside) main { padding-inline-end: max(var(--_bk-shell-app-main-inline), var(--bk-safe-end)); }
    .body.no-header { padding-block-start: var(--bk-safe-top); }
    .body.no-sidebar main { padding-inline-start: max(var(--_bk-shell-app-main-inline-start), var(--bk-safe-start)); }
    .content.edge { padding-block-end: var(--bk-safe-bottom); }
    :host([transitions]) main { view-transition-name: bk-content; }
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
      min-block-size: var(--bk-app-bottom-nav-height, calc(var(--bk-icon-lg) + 1.4 * var(--bk-text-xs) + 2 * var(--bk-space-2)));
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
    :host(:state(workspace)) .sidebar, :host(:state(workspace)) .aside, :host(:state(workspace)) .aside-resize { position: relative; top: 0; height: auto; min-height: 0; }
    :host(:state(workspace)) .content { min-height: 0; overflow: hidden; }
    /* Scroll containers are also containing blocks: absolute content (sr-only text) must not escape them and scroll the page. */
    :host(:state(workspace)) main { position: relative; padding: 0; min-height: 0; display: flex; flex-direction: column; overflow: auto; }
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
    @media (forced-colors: active) {
      .header, .sidebar, .sidebar-footer, .aside, .statusbar, .footer-inner ::slotted(:not(bk-page-section, bk-page-footer)) { border-color: CanvasText; }
      .skip { border: var(--bk-border-width) solid CanvasText; }
    }

    /* Print: only the page itself. The frame (banner, header, sidebar, aside, status bar, bottom navigation) stays on screen. */
    @media print {
      :is([part="skip-link"], [part="banner"], [part="header"], [part="sidebar"], [part="aside"], [part="aside-resize"], [part="statusbar"], [part="bottom-nav"]) { display: none; }
      .shell, .body, .content, main { display: block; block-size: auto; min-block-size: 0; max-block-size: none; overflow: visible; }
    }
  `
	];
	t(e) {
		return this.i18n.t(e);
	}
	has(e) {
		return this.used.has(e);
	}
	get hasSidebar() {
		return I.some((e) => this.has(e));
	}
	get hasDrawer() {
		return [
			"nav",
			"sidebar",
			"sidebar-footer",
			"drawer"
		].some((e) => this.has(e) && !(e === "nav" && this.navMoved));
	}
	get bottomNav() {
		return this.navPlacement === "bottom" && this.narrow && (this.has("nav") || this.has("sidebar"));
	}
	get bottomSource() {
		return this.has("nav") ? "nav" : "sidebar";
	}
	get navMoved() {
		return this.bottomNav && this.has("nav");
	}
	get navRow() {
		return this.navPlacement === "below" && !this.narrow && this.has("nav");
	}
	get hasHeaderContent() {
		return (this.headerInSidebar ? ["nav"] : [
			"header",
			"nav",
			"header-end"
		]).some((e) => this.has(e) && !(e === "nav" && this.navMoved));
	}
	get showHeader() {
		return this.hasHeaderContent || this.narrow && this.hasDrawer;
	}
	slotOf(e) {
		return [...this.children].find((t) => t.contains(e))?.getAttribute("slot") ?? "";
	}
	get placedToggles() {
		let e = [...l(this)?.querySelectorAll("[data-sidebar-toggle]") ?? []];
		return {
			all: e,
			inHeader: e.some((e) => [
				"header",
				"nav",
				"header-end"
			].includes(this.slotOf(e)))
		};
	}
	get searchElement() {
		return [...l(this)?.querySelectorAll("[data-header-search]") ?? []].find((e) => U.includes(this.slotOf(e))) ?? null;
	}
	get hasSearch() {
		return !!this.searchElement;
	}
	get searchSlot() {
		let e = this.searchElement;
		return e ? this.slotOf(e) : "";
	}
	get searchField() {
		let e = this.searchElement;
		return e ? e.matches(G) ? e : e.querySelector(G) : null;
	}
	openSearch() {
		this.searchOpen = !0, this.updateComplete.then(() => this.searchField?.focus());
	}
	onSearchShortcut = () => {
		let e = this.searchField;
		if (!e || !this.isConnected) return !1;
		this.headerInSidebar && this.sidebarCollapsed ? this.searchFromRail() : this.headerInDrawer ? this.searchInDrawer() : this.narrow ? this.searchOpen ? e.focus() : this.openSearch() : e.focus();
	};
	get headerInDrawer() {
		return this.headerPlacement === "sidebar" && this.narrow && this.hasSidebar;
	}
	drawerSearch = !1;
	searchInDrawer = () => {
		this.navigationOpen ? this.searchField?.focus() : (this.drawerSearch = !0, this.showNavigation());
	};
	get headerInSidebar() {
		return this.headerPlacement === "sidebar" && !this.narrow && this.hasSidebar;
	}
	get headSearch() {
		return this.searchElement ?? [...l(this)?.children ?? []].find((e) => U.includes(e.slot) && e.matches(B)) ?? null;
	}
	searchFromRail = () => {
		this.toggleSidebar(!1), this.updateComplete.then(() => {
			let e = this.headSearch;
			(e?.matches(G) ? e : e?.querySelector(G))?.focus();
		});
	};
	boundSearchKeys = "";
	unbindSearch;
	bindSearchShortcut() {
		let e = this.isConnected && this.hasSearch && this.searchShortcut !== "none" ? this.searchShortcut.trim() : "";
		if (e === this.boundSearchKeys || (this.unbindSearch?.(), this.unbindSearch = void 0, this.boundSearchKeys = e, !e)) return;
		let t = C([{
			id: K,
			keys: e,
			label: this.t("searchShortcut"),
			global: !0
		}]), n = S(K, this.onSearchShortcut);
		this.unbindSearch = () => {
			n(), t();
		};
	}
	closeSearch(e) {
		let t = this.searchField;
		e && t && t.value && (t.value = "", t.dispatchEvent(new Event("input", {
			bubbles: !0,
			composed: !0
		}))), this.searchOpen = !1, this.updateComplete.then(() => this.renderRoot.querySelector(".search-toggle")?.focus());
	}
	onHeaderKeydown = (e) => {
		e.key === "Escape" && !e.defaultPrevented && this.searchOpen && (e.preventDefault(), this.closeSearch(!0));
	};
	get asideVisible() {
		return this.asideOverlay ? this.asideDrawerOpen : this.asideOpen;
	}
	onResize = (e) => {
		for (let t of e) {
			if (t.target === this) {
				let e = t.contentBoxSize?.[0]?.inlineSize ?? t.contentRect.width;
				if (e <= 0) continue;
				this.width = e, this.applyWidth();
				continue;
			}
			if (t.target.classList.contains("bottom-nav")) {
				let e = Math.round(t.borderBoxSize?.[0]?.blockSize ?? t.contentRect.height);
				cancelAnimationFrame(this.barFrame), this.barFrame = requestAnimationFrame(() => this.bottomNavHeight = e);
				continue;
			}
			if (!t.target.classList.contains("statusbar")) {
				let e = this.fitSizes.get(t.target), n = t.borderBoxSize?.[0]?.inlineSize ?? t.contentRect.width;
				e !== void 0 && n < e - 1 && !this.gaveWay.has(t.target) && this.resetFit(), cancelAnimationFrame(this.fitFrame), this.fitFrame = requestAnimationFrame(() => this.applyWidth());
				continue;
			}
			let e = Math.round(t.borderBoxSize?.[0]?.blockSize ?? t.contentRect.height);
			cancelAnimationFrame(this.sizeFrame), this.sizeFrame = requestAnimationFrame(() => this.statusbarHeight = e);
		}
	};
	sizeFrame = 0;
	barFrame = 0;
	fitFrame = 0;
	width = 0;
	navFitsFrom = 0;
	centerFitsFrom = 0;
	fitSizes = /* @__PURE__ */ new WeakMap();
	watched = [];
	resets = {
		count: 0,
		since: 0
	};
	gaveWay = /* @__PURE__ */ new Set();
	get headerSlots() {
		return this.headerInSidebar ? ["nav"] : this.brandInHeader ? [
			"sidebar-header",
			"nav",
			"header-end"
		] : [
			"header",
			"nav",
			"header-end"
		];
	}
	get optionalItems() {
		let e = this.headerSlots;
		return [...l(this)?.querySelectorAll("[data-header-priority]") ?? []].filter((t) => e.includes(this.slotOf(t))).map((e, t) => ({
			el: e,
			i: t,
			p: Number(e.dataset.headerPriority) || 1
		})).sort((e, t) => e.p - t.p || t.i - e.i).map((e) => e.el);
	}
	regionOverflow(e) {
		if (!e || e.hidden) return 0;
		let t = [...e.querySelectorAll("slot")].flatMap((e) => e.assignedElements()), n = t.map((e) => e.getBoundingClientRect().width).filter((e) => e > 0), r = parseFloat(getComputedStyle(e).columnGap) || 0, i = n.reduce((e, t) => e + t, 0) + r * Math.max(0, n.length - 1) - e.clientWidth;
		return t.some((e) => e.truncated === !0) && (i = Math.max(i, 2)), i;
	}
	headerOverflow() {
		let e = this.renderRoot.querySelector(".header-inner");
		if (!e) return 0;
		let t = this.regionOverflow(e.querySelector(".header-start")), n = e.querySelector(".nav"), r = n ? n.scrollWidth - n.clientWidth : 0, i = [...e.children].filter((e) => !e.hidden).at(-1)?.getBoundingClientRect(), a = e.getBoundingClientRect(), o = getComputedStyle(e), s = parseFloat(o.paddingInlineEnd) || 0, c = i ? o.direction === "rtl" ? a.left + s - i.left : i.right - (a.right - s) : 0, l = e.querySelector(".header-end.search"), u = l && !this.narrow ? this.regionOverflow(l) : 0;
		return Math.max(c, Math.max(0, t) + Math.max(0, r) + Math.max(0, u));
	}
	navRowOverflow() {
		let e = this.renderRoot.querySelector(".nav-row .nav");
		return e ? e.scrollWidth - e.clientWidth : 0;
	}
	centerOverflow() {
		let e = this.renderRoot.querySelector(".header-inner");
		return e ? Math.max(this.regionOverflow(e.querySelector(".header-start")), this.regionOverflow(e.querySelector(".header-end"))) : 0;
	}
	isContentChange(e) {
		return e.some((e) => !(e.target instanceof Element ? e.target : e.target.parentElement)?.closest("[data-sidebar-toggle]"));
	}
	resetFit() {
		let e = performance.now();
		e - this.resets.since > 1e3 && (this.resets = {
			count: 0,
			since: e
		}), ++this.resets.count > 8 || (this.navFitsFrom = 0, this.centerFitsFrom = 0, this.fitSizes = /* @__PURE__ */ new WeakMap());
	}
	recordFit() {
		let e = this.searchElement;
		for (let t of this.children) ["header", "header-end"].includes(t.getAttribute("slot") ?? "") && t !== e && !t.matches(B) && this.fitSizes.set(t, t.getBoundingClientRect().width);
	}
	showGaveWay() {
		for (let e of this.gaveWay) e.hidden = !1;
		this.gaveWay.clear(), this.headerContent.takeRecords();
	}
	fitHeader() {
		this.isContentChange(this.headerContent.takeRecords()) && this.resetFit(), this.showGaveWay();
		let e = !!this.renderRoot.querySelector(".nav-row"), t = this.optionalItems.filter((e) => !e.hidden), n = this.renderRoot.querySelector(".header-inner");
		t.length && n?.classList.add("fit");
		for (let n of t) (e && this.slotOf(n) === "nav" ? this.navRowOverflow() : this.headerOverflow()) <= 1 || (n.hidden = !0, this.gaveWay.add(n));
		n?.classList.remove("fit"), this.headerContent.takeRecords();
	}
	applyWidth() {
		if (!this.width) return;
		this.isContentChange(this.headerContent.takeRecords()) && this.resetFit();
		let e = this.renderRoot.querySelector(".header-inner"), t = this.renderRoot.querySelector(".header .nav"), n = !!this.renderRoot.querySelector(".nav-row"), r = !!e && e.getBoundingClientRect().width < this.width - 1, i = (this.has("nav") ? getComputedStyle(this).getPropertyValue("--bk-app-nav-align").trim() : "") === "center" && (n || this.width >= this.centerFitsFrom);
		if (this.setState("nav-center", i), i && t && !n) {
			this.showGaveWay();
			let e = this.centerOverflow();
			e > 1 && (this.centerFitsFrom = r ? 1e400 : Math.ceil(this.width + 2 * e), this.recordFit(), i = !1, this.setState("nav-center", !1));
		}
		i && t && !n || this.fitHeader();
		let a = t ? n ? this.navRowOverflow() : this.headerOverflow() : 0;
		t && a > 1 && (this.navFitsFrom = r ? 1e400 : Math.ceil(this.width + a), this.recordFit());
		let o = this.width < Math.max(this.breakpoint, this.navFitsFrom), s = this.width < this.asideBreakpoint;
		o !== this.narrow && (this.narrow = o), s !== this.asideOverlay && (this.asideOverlay = s);
	}
	toggleSidebar(e) {
		let t = e ?? !this.sidebarCollapsed;
		t !== this.sidebarCollapsed && (this.sidebarCollapsed = t, this.fireToggle("sidebar"));
	}
	toggleAside(e) {
		if (this.asideOverlay) {
			let t = e ?? !this.asideDrawerOpen;
			if (t === this.asideDrawerOpen) return;
			this.asideDrawerOpen = t;
		} else {
			let t = e ?? !this.asideOpen;
			if (t === this.asideOpen) return;
			this.asideOpen = t;
		}
		this.fireToggle("aside");
	}
	showNavigation() {
		this.narrow && (this.navigationOpen = !0);
	}
	hideNavigation() {
		this.navigationOpen = !1;
	}
	fireToggle(e) {
		let t = e === "sidebar" ? !this.sidebarCollapsed : this.asideVisible;
		this.dispatchEvent(new P(e, t));
	}
	get drawers() {
		return this.narrow || this.asideOverlay;
	}
	willUpdate(e) {
		super.willUpdate(e), this.drawers && M.start();
		let t = /* @__PURE__ */ new Set(), n = !1, r = !1, i = 0, a = !1, o;
		for (let e of l(this)?.childNodes ?? []) if (e instanceof Element) {
			this.childAttrs$.observe(e, {
				attributes: !0,
				attributeFilter: [
					"slot",
					"mode",
					"variant",
					"size"
				]
			});
			let s = e.getAttribute("slot") || "default";
			if (t.add(s), s === "header-end" && !e.hasAttribute("hidden") && (o = e), s !== "default" || z.has(e.localName)) continue;
			e.localName === "bk-columns" && !["split", "stack"].includes(e.getAttribute("mode") ?? "") ? r = !0 : L.has(e.localName) && (n = !0), R.has(e.localName) ? i++ : a = !0;
		} else e.nodeType === Node.TEXT_NODE && e.textContent?.trim() && (t.add("default"), a = !0);
		this.used = t, k(this, { "--_bk-shell-app-end-pull": W(o) }), n !== this.workspace && (this.workspace = n), this.setState("sections", !n && !a && i > 0), this.setState("flow", !n && r), (e.has("breakpoint") || e.has("asideBreakpoint")) && this.applyWidth(), !this.narrow && this.navigationOpen && (this.navigationOpen = !1), this.narrow && this.hasSearch || !this.searchOpen || (this.searchOpen = !1);
		let s = l(this)?.querySelector("bk-page-header[snap]"), c = s?.headingText ?? "";
		c !== this.snapTitle && (this.snapTitle = c);
		let u = !!s?.collapsed;
		u !== this.snapCollapsed && (this.snapCollapsed = u), !this.asideOverlay && this.asideDrawerOpen && (this.asideDrawerOpen = !1), this.setState("narrow", this.narrow), this.setState("aside-overlay", this.asideOverlay), this.setState("workspace", this.workspace);
	}
	setState(e, t) {
		t ? this.internals.states.add(e) : this.internals.states.delete(e);
	}
	checkFlatSidebar() {
		let e = this.renderRoot.querySelector(".sidebar");
		if (!e) return;
		let t = getComputedStyle(e), n = parseFloat(t.borderInlineEndWidth) || 0, r = t.borderInlineEndColor, i = n === 0 || r === "transparent" || /\/\s*0\)$|,\s*0\)$/.test(r);
		this.setState("flat-sidebar", i);
	}
	updated(e) {
		this.checkFlatSidebar(), super.updated(e), this.measureScrollbar();
		for (let t of ["sidebarCollapsed", "asideOpen"]) e.has(t) && e.get(t) !== void 0 && !this.fromState.has(t) && this.persisted[t].set(this[t]);
		this.fromState.clear(), this.syncNavs(), this.bindSearchShortcut(), e.has("narrow") && e.get("narrow") !== void 0 && (this.fitHeader(), requestAnimationFrame(() => this.applyWidth())), e.has("navPlacement") && e.get("navPlacement") !== void 0 && this.refit(), e.has("headerPlacement") && e.get("headerPlacement") !== void 0 && this.refit(), this.observeNav(), this.watchBottomItems(), this.observeStatusbar();
		let t = this.renderRoot.querySelector(".header .toggle");
		t && s(t, this.narrow ? {
			haspopup: "dialog",
			expanded: this.navigationOpen
		} : {
			haspopup: null,
			expanded: null
		}), this.asideTriggers = this.syncTriggers("data-aside-toggle", this.asideTriggers, this.has("aside") ? {
			expanded: this.asideVisible,
			haspopup: this.asideOverlay ? "dialog" : null
		} : void 0), this.sidebarTriggers = this.syncTriggers("data-sidebar-toggle", this.sidebarTriggers, this.narrow ? {
			expanded: this.navigationOpen,
			haspopup: "dialog"
		} : {
			expanded: !this.sidebarCollapsed,
			haspopup: null
		}), this.syncToggleLook(), this.syncScrollPadding(), this.asideResizable && this.syncAsideResize();
	}
	syncToggleLook() {
		let { icon: e, label: t } = this.toggleLook;
		for (let n of this.sidebarTriggers) n.localName === "bk-button" && Object.assign(n, {
			icon: e,
			label: t
		}), n.localName === "bk-nav-item" && (n.icon = e, n.textContent !== t && (n.textContent = t)), n.hidden = this.narrow && this.slotOf(n) === "sidebar-footer";
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return this.drawers && await M.start(), this.asideMoves.length && await y(), await Promise.all([...this.renderRoot.querySelectorAll("bk-drawer")].map((e) => e.updateComplete)), e;
	}
	measureScrollbar() {
		let e = this.renderRoot.querySelector(".sidebar-scroll");
		if (!e || this.sidebarCollapsed && !this.narrow) return;
		let t = e.offsetWidth - e.clientWidth;
		t >= 0 && `${t}px` !== e.style.getPropertyValue("--_bk-shell-app-sbw") && e.style.setProperty("--_bk-shell-app-sbw", `${t}px`);
	}
	firstUpdated() {
		this.observeStatusbar();
	}
	observeNav() {
		let e = this.renderRoot.querySelector(".header .nav");
		e && this.resizeObserver?.observe(e);
		let t = this.headerSlots, n = [];
		for (let r of this.children) {
			let i = r.getAttribute("slot") ?? "";
			i === "nav" ? e ? this.resizeObserver?.observe(r) : this.resizeObserver?.unobserve(r) : t.includes(i) ? this.resizeObserver?.observe(r) : this.resizeObserver?.unobserve(r), [
				"header",
				"nav",
				"header-end"
			].includes(i) && n.push(r);
		}
		if (n.length === this.watched.length && n.every((e, t) => e === this.watched[t])) return;
		let r = this.headerContent.takeRecords();
		this.headerContent.disconnect();
		for (let e of n) this.headerContent.observe(e, {
			subtree: !0,
			childList: !0,
			characterData: !0,
			attributes: !0,
			attributeFilter: ["hidden"]
		});
		(this.watched.length || r.length) && this.refit(), this.watched = n;
	}
	headerContent = c((e) => {
		this.isContentChange(e) && this.refit();
	});
	refit() {
		this.resetFit(), cancelAnimationFrame(this.fitFrame), this.fitFrame = requestAnimationFrame(() => this.applyWidth());
	}
	observeStatusbar() {
		let e = this.renderRoot.querySelector(".statusbar");
		e && this.resizeObserver?.observe(e);
		let t = this.renderRoot.querySelector(".bottom-nav");
		t ? this.resizeObserver?.observe(t) : this.bottomNavHeight &&= 0;
	}
	bottomItems = c(() => this.requestUpdate());
	watchBottomItems() {
		if (this.bottomItems.disconnect(), this.bottomNav) for (let e of this.children) e.getAttribute("slot") === this.bottomSource && this.bottomItems.observe(e, {
			subtree: !0,
			attributes: !0,
			childList: !0,
			characterData: !0
		});
	}
	bottomNavItems() {
		let e = [];
		for (let t of this.children) {
			if (t.getAttribute("slot") !== this.bottomSource) continue;
			let n = t.matches("bk-nav-item") ? [t] : [...t.querySelectorAll("bk-nav-item:not(bk-nav-group bk-nav-item)")];
			for (let t of n) {
				let n = A(t).replace(/\s+/g, " ").trim();
				n && e.push({
					el: t,
					label: n,
					icon: t.icon,
					href: t.href,
					target: t.target,
					rel: t.rel,
					count: t.count,
					current: t.current,
					disabled: t.disabled
				});
			}
		}
		return e.slice(0, 5);
	}
	onBottomItem(e, t) {
		t.href !== void 0 && (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || t.target === "_blank") || (e.preventDefault(), t.el.shadowRoot?.querySelector("[part=link]")?.click());
	}
	renderBottomNav() {
		let t = this.bottomNavItems();
		return e`<nav class="bottom-nav" part="bottom-nav" aria-label=${this.t("mainNavigation")}>
      <ul class="bottom-list">${t.map((t) => {
			let r = e`<span class="bn-icon">${t.icon ? e`<bk-icon name=${t.icon}></bk-icon>` : n}${t.count !== void 0 && t.count !== "" && t.count !== 0 ? e`<span class="count bn-count" part="bottom-nav-count">${t.count}</span>` : n}</span><span class="bn-label">${t.label}</span>`, i = t.current ? "page" : void 0;
			return e`<li>${t.href === void 0 ? e`<button type="button" class="bn-item interactive" part="bottom-nav-item" ?disabled=${t.disabled} aria-current=${a(i)} @click=${(e) => this.onBottomItem(e, t)}>${r}</button>` : e`<a class="bn-item interactive" part="bottom-nav-item" href=${a(t.disabled ? void 0 : this.links.href(t.href))} target=${a(t.target)}
              rel=${a(t.rel ?? (t.target === "_blank" ? "noopener noreferrer" : void 0))} aria-disabled=${a(t.disabled ? "true" : void 0)}
              aria-current=${a(i)} @click=${(e) => this.onBottomItem(e, t)}>${r}</a>`}</li>`;
		})}</ul>
    </nav>`;
	}
	syncNavs() {
		let e = this.sidebarCollapsed && !this.narrow, t = this.renderRoot.querySelector(".sidebar-toggle-button");
		t && (t.collapsed = e, s(t, { expanded: !this.sidebarCollapsed }));
		let n = this.renderRoot.querySelector(".rail-search");
		n && (n.collapsed = !0);
		let r = this.headerPlacement === "sidebar";
		for (let t of this.children) {
			let n = t.getAttribute("slot") ?? "", i = r && n === "header";
			if (!F.includes(n) && !i) continue;
			let a = [...t.matches("bk-nav, bk-brand") ? [t] : [], ...t.querySelectorAll("bk-nav, bk-brand")];
			for (let t of a) i ? t.localName === "bk-brand" && (t.collapsed = e && this.headerInSidebar) : (t.localName === "bk-nav" && (t.drawer = this.narrow), t.collapsed = e && I.includes(n));
		}
		for (let e of this.children) e.localName === "bk-columns" && !e.slot && (e.narrow = this.narrow);
	}
	syncTriggers(e, t, n) {
		let r = [...l(this)?.querySelectorAll(`[${e}]`) ?? []];
		for (let e of t) r.includes(e) || s(e, {
			expanded: null,
			haspopup: null
		});
		if (n) for (let e of r) s(e, n);
		return r;
	}
	onNavDrawerOpen(e) {
		this.focusDrawer(e.currentTarget, () => {
			if (this.drawerSearch) return this.drawerSearch = !1, this.searchField;
			for (let e of this.children) {
				if (!F.includes(e.getAttribute("slot") ?? "")) continue;
				let t = e.matches("[current]") ? e : e.querySelector("[current]");
				if (t instanceof HTMLElement) return t;
			}
			return null;
		}), g(this, "open");
	}
	focusDrawer(e, t = () => null) {
		(t() ?? e.querySelector(".drawer-head bk-button"))?.focus();
	}
	onHostClick = (e) => {
		let t = e.composedPath(), n = t.find((e) => e instanceof Element && e.hasAttribute?.("data-aside-toggle"));
		n && this.contains(n) && this.toggleAside();
		let r = t.find((e) => e instanceof Element && e.hasAttribute?.("data-sidebar-toggle"));
		r && this.contains(r) && (this.narrow ? this.navigationOpen ? this.hideNavigation() : this.showNavigation() : this.toggleSidebar());
	};
	onSkip(e) {
		e.preventDefault(), this.renderRoot.querySelector("main")?.focus();
	}
	onHeaderToggle() {
		this.narrow ? this.showNavigation() : this.toggleSidebar();
	}
	onNavDrawerClick(e) {
		e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || e.composedPath().some((e) => e instanceof HTMLAnchorElement && e.hasAttribute("href")) && this.hideNavigation();
	}
	onNavDrawerClose() {
		this.drawerSearch = !1, this.navigationOpen &&= !1, g(this, "close");
	}
	onAsideDrawerClose() {
		this.asideDrawerOpen && (this.asideDrawerOpen = !1, this.fireToggle("aside"));
	}
	get toggleLook() {
		return this.narrow ? {
			icon: "menu",
			label: this.t("openNavigation")
		} : this.sidebarCollapsed ? {
			icon: "sidebar-expand",
			label: this.t("expandSidebar")
		} : {
			icon: "sidebar-collapse",
			label: this.t("collapseSidebar")
		};
	}
	get brandInHeader() {
		return this.narrow && !this.has("header") && this.has("sidebar-header");
	}
	renderHeader() {
		let t = this.placedToggles, r = this.narrow ? this.hasDrawer && !t.inHeader : this.hasSidebar && !t.all.length, { icon: i, label: a } = this.toggleLook, o = !this.narrow && this.has("nav"), s = this.navRow, c = this.narrow && this.hasSearch, l = this.headerInDrawer, u = !this.headerInSidebar && !(l && this.navigationOpen), d = u ? this.searchSlot : "", f = u && this.has("header-end"), p = this.hasSidebar ? "" : "page-width", m = e`<div class="nav"><slot name="nav"></slot></div>`, h = c && !this.searchOpen ? e`<bk-button variant="ghost" class="search-toggle" part="search-toggle" icon="search" label=${this.t("openSearch")}
      aria-expanded="false" @click=${l ? this.searchInDrawer : this.openSearch}></bk-button>` : n, g = c && this.searchOpen ? e`<bk-button variant="ghost" class="search-cancel" part="search-cancel" @click=${() => this.closeSearch(!0)}>${this.t("cancel")}</bk-button>` : n, _ = d !== "header-end";
		return e`<header class="header ${o && !s ? "has-nav" : ""} ${s ? "has-row" : ""} ${d === "header-end" ? "end-search" : ""}" part="header" role="banner" @keydown=${this.onHeaderKeydown}>
      <div class="header-inner ${p} ${f ? "" : "no-end"} ${r ? "has-toggle" : ""}">
        ${r ? e`<bk-button variant="ghost" class="toggle" part="toggle" icon=${i} label=${a} @click=${this.onHeaderToggle}></bk-button>` : n}
        <div class="header-start ${d === "header" ? "search" : ""}">${this.brandInHeader ? e`<slot name="sidebar-header"></slot>` : u ? e`<slot name="header"></slot>` : n}${this.snapTitle ? e`<span class="title ${this.snapCollapsed ? "shown" : ""}" part="title" aria-hidden="true">${this.snapTitle}</span>` : n}</div>
        ${_ ? h : n}
        ${_ ? g : n}
        ${o && !s ? m : n}
        <div class="header-end ${d === "header-end" ? "search" : ""}" ?hidden=${!f}>${_ ? n : h}${u ? e`<slot name="header-end"></slot>` : n}${_ ? n : g}</div>
      </div>
      ${s ? e`<div class="nav-row ${p}">${m}</div>` : n}
      <div class="search-scopes" part="search-scopes" ?hidden=${!(c && this.searchOpen && this.has("search-scopes"))}><slot name="search-scopes"></slot></div>
    </header>`;
	}
	renderSidebar() {
		let t = !this.hasHeaderContent && !this.placedToggles.all.length, { icon: r, label: i } = this.toggleLook, o = this.headerInSidebar, s = this.has("sidebar-header") || o && (this.has("header") || this.has("header-end")), c = o && this.sidebarCollapsed && !!this.headSearch;
		return e`<div class="sidebar" part="sidebar">
      <div class="sidebar-header ${o ? "head" : ""}" role=${a(o && !this.showHeader ? "banner" : void 0)} ?hidden=${!s}><slot name="sidebar-header"></slot>${o ? e`<slot name="header"></slot>${this.has("header-end") ? e`<span class="head-gap"></span>` : n}<slot name="header-end"></slot>` : n}</div>
      ${c ? e`<div class="rail-search-row"><bk-nav-item class="rail-search" part="search-toggle" role="none" icon="search" @click=${this.searchFromRail}>${this.t("openSearch")}</bk-nav-item></div>` : n}
      <div class="sidebar-scroll"><slot name="sidebar"></slot></div>
      <div class="sidebar-footer ${t ? "joined" : ""}" ?hidden=${!this.has("sidebar-footer")}><slot name="sidebar-footer"></slot></div>
      ${t ? e`<div class="sidebar-toggle"><bk-nav-item class="sidebar-toggle-button" part="sidebar-toggle" role="none" icon=${r} @click=${() => this.toggleSidebar()}>${i}</bk-nav-item></div>` : n}
    </div>`;
	}
	renderNavDrawer() {
		let t = this.narrow, r = this.headerInDrawer && this.navigationOpen;
		return e`<bk-drawer class="start" placement="start" bare exportparts="dialog:drawer" heading=${this.t("mainNavigation")} .open=${this.navigationOpen}
        @click=${this.onNavDrawerClick} @open=${this.onNavDrawerOpen} @close=${this.onNavDrawerClose}>
      <div class="drawer-content">
        ${r ? e`<div class="drawer-head head"><slot name="sidebar-header"></slot><slot name="header"></slot><span class="head-gap"></span><slot name="header-end"></slot>
          <bk-button variant="ghost" icon="close" label=${this.t("closeNavigation")} @click=${() => this.hideNavigation()}></bk-button>
        </div>` : e`<div class="drawer-head">
          <div class="grow">${t && !this.brandInHeader ? e`<slot name="sidebar-header"></slot>` : n}</div>
          <bk-button variant="ghost" icon="close" label=${this.t("closeNavigation")} @click=${() => this.hideNavigation()}></bk-button>
        </div>`}
        <div class="drawer-body">${t ? e`${this.navMoved ? n : e`<slot name="nav"></slot>`}<slot name="sidebar"></slot><slot name="drawer"></slot>` : n}</div>
        <div class="drawer-footer" ?hidden=${!this.has("sidebar-footer")}>${t ? e`<slot name="sidebar-footer"></slot>` : n}</div>
      </div>
    </bk-drawer>`;
	}
	renderAsideDrawer(t) {
		return e`<bk-drawer class="end" placement="end" bare exportparts="dialog:aside-drawer" heading=${t} .open=${this.asideDrawerOpen}
        @open=${(e) => this.focusDrawer(e.currentTarget)} @close=${this.onAsideDrawerClose}>
      <div class="drawer-content">
        <div class="drawer-head"><div class="grow"></div>
          <bk-button variant="ghost" icon="close" label=${this.t("closePanel")} @click=${() => this.toggleAside(!1)}></bk-button>
        </div>
        <div class="drawer-body">${this.asideOverlay ? e`<slot name="aside"></slot>` : n}</div>
      </div>
    </bk-drawer>`;
	}
	renderAsideResize() {
		return e`<div class="aside-resize" part="aside-resize" role="separator" tabindex="0" aria-orientation="vertical"
        aria-controls="aside" aria-label=${this.asideResizeLabel || this.t("resizePanel")}
        @pointerdown=${this.onResizeStart} @keydown=${this.onResizeKey} @click=${this.onResizeClick} @dblclick=${this.resetAsideWidth}><span class="bk-grip" aria-hidden="true"></span></div>`;
	}
	asideLimits() {
		let e = this.renderRoot.querySelector(".aside");
		if (!e) return null;
		let t = getComputedStyle(e), n = parseFloat(t.minWidth) || 0;
		return {
			min: n,
			max: Math.max(n, parseFloat(t.maxWidth) || 1e400),
			now: e.getBoundingClientRect().width
		};
	}
	emitAsideResize(e) {
		let t = this.renderRoot.querySelector(".sidebar")?.getBoundingClientRect().width ?? 0, n = Math.max(this.getBoundingClientRect().width - t, e, 1), r = Math.min(Math.max(e / n, 0), 1);
		h(this, "resize", { sizes: [1 - r, r] });
	}
	setAsideWidth(e, t) {
		let n = Math.round(Math.min(t.max, Math.max(t.min, e)));
		return n !== this.asideWidth && (this.asideWidth = n, this.emitAsideResize(n), !0);
	}
	onResizeStart(e) {
		if (e.button !== 0 || this.draggingAside) return;
		let t = this.asideLimits();
		if (!t) return;
		e.preventDefault(), this.pressAt = {
			x: e.clientX,
			y: e.clientY
		};
		let n = e.currentTarget, r = this.matches(":dir(rtl)") ? 1 : -1, i = this.asideWidth, a = t.now, o = !0;
		try {
			n.setPointerCapture(e.pointerId);
		} catch {
			o = !1;
		}
		let s = o ? n : window;
		this.draggingAside = !0, this.toggleAttribute("resizing", !0);
		let c = null, l = 0, u = !1, d = () => {
			l = 0, c === null || u || (this.setAsideWidth(a + r * (c - e.clientX), t), c = null);
		}, f = (t) => {
			let n = t;
			n.pointerId === e.pointerId && (c = n.clientX, l ||= requestAnimationFrame(d));
		}, p = () => {
			this.draggingAside && (s.removeEventListener("pointermove", f), s.removeEventListener("pointerup", p), s.removeEventListener("pointercancel", p), n.removeEventListener("lostpointercapture", p), window.removeEventListener("keydown", m, !0), l && cancelAnimationFrame(l), u || d(), this.draggingAside = !1, this.toggleAttribute("resizing", !1), !u && this.asideWidth !== i && this.storedWidth.set(this.asideWidth));
		}, m = (t) => {
			t.key === "Escape" && (t.preventDefault(), t.stopPropagation(), u = !0, this.asideWidth = i, this.emitAsideResize(i ?? a), p(), o && n.hasPointerCapture(e.pointerId) && n.releasePointerCapture(e.pointerId));
		};
		s.addEventListener("pointermove", f, { passive: !0 }), s.addEventListener("pointerup", p, { passive: !0 }), s.addEventListener("pointercancel", p, { passive: !0 }), o && n.addEventListener("lostpointercapture", p, { once: !0 }), window.addEventListener("keydown", m, !0);
	}
	asideStepsOf() {
		let e = this.asideLimits(), t = (e) => () => {
			let t = this.asideLimits();
			t && this.setAsideWidth(t.now + e * 64, t) && this.storedWidth.set(this.asideWidth);
		};
		return [
			{
				key: "wider",
				label: this.t("sizeWider"),
				disabled: !e || e.now >= e.max - .5,
				run: t(1)
			},
			{
				key: "narrower",
				label: this.t("sizeNarrower"),
				disabled: !e || e.now <= e.min + .5,
				run: t(-1)
			},
			{
				key: "reset",
				label: this.t("sizeReset"),
				divider: !0,
				disabled: this.asideWidth === void 0,
				run: () => this.resetAsideWidth()
			}
		];
	}
	openAsideMenu(e, t) {
		this.draggingAside || (this.asideMoves = this.asideStepsOf(), _(this, e, t));
	}
	onResizeClick(e) {
		e.detail !== 1 || e.button !== 0 || this.draggingAside || Math.hypot(e.clientX - this.pressAt.x, e.clientY - this.pressAt.y) > 4 || this.openAsideMenu(e.currentTarget, {
			x: e.clientX,
			y: e.clientY
		});
	}
	onResizeKey(e) {
		if (this.draggingAside) return;
		if (e.key === "ContextMenu" || e.key === "F10" && e.shiftKey) {
			e.preventDefault(), this.openAsideMenu(e.currentTarget);
			return;
		}
		if (e.key === "Enter") {
			e.preventDefault(), this.resetAsideWidth();
			return;
		}
		let t = this.asideLimits();
		if (!t) return;
		let n = this.matches(":dir(rtl)"), r = e.shiftKey ? 64 : 16, i = n ? "ArrowRight" : "ArrowLeft", a = n ? "ArrowLeft" : "ArrowRight", o;
		switch (e.key) {
			case i:
				o = t.now + r;
				break;
			case a:
				o = t.now - r;
				break;
			case "Home":
				o = t.min;
				break;
			case "End":
				o = t.max;
				break;
			default: return;
		}
		e.preventDefault(), this.setAsideWidth(o, t) && this.storedWidth.set(this.asideWidth);
	}
	resetAsideWidth = () => {
		this.asideWidth !== void 0 && (this.asideWidth = void 0, this.storedWidth.set(void 0), this.updateComplete.then(() => {
			let e = this.asideLimits()?.now;
			e && this.emitAsideResize(Math.round(e));
		}));
	};
	syncAsideResize() {
		let e = this.renderRoot.querySelector(".aside-resize");
		if (!e) return;
		if (this.draggingAside && this.asideWidth) {
			e.setAttribute("aria-valuenow", String(this.asideWidth));
			return;
		}
		let t = this.asideLimits();
		t && (e.setAttribute("aria-valuenow", String(Math.round(t.now))), e.setAttribute("aria-valuemin", String(Math.round(t.min))), e.setAttribute("aria-valuemax", String(Math.round(Math.min(t.max, 1e6)))));
	}
	render() {
		let t = !this.narrow && this.hasSidebar, r = this.showHeader, i = this.asideLabel || this.t("sidePanel"), a = this.has("aside") && !this.asideOverlay && this.asideOpen, s = r && this.navRow ? H : "0px", c = r ? "calc(var(--_bk-shell-app-hh) + var(--_bk-shell-app-nav-row) + var(--bk-safe-top))" : "var(--bk-safe-top)", l = this.bottomNav ? "" : this.has("statusbar") ? "statusbar" : this.has("footer") ? "footer" : "content", u = e`<footer class="footer ${l === "footer" ? "edge" : ""}" part="footer" role="contentinfo" ?hidden=${!this.has("footer")}><div class="footer-inner"><slot name="footer"></slot></div></footer>`, d = {
			"--_bk-shell-app-nav-row": s,
			"--_bk-shell-app-top": c,
			"--_bk-shell-app-bottom": `${this.statusbarHeight + this.bottomNavHeight}px`,
			"--_bk-shell-app-bottom-nav": `${this.bottomNavHeight}px`,
			"--bk-shell-app-sticky-top": c,
			"--_bk-shell-app-aw": this.asideWidth ? `${this.asideWidth}px` : "var(--bk-width-panel)"
		};
		return e`<div class="shell" style=${o(d)}>
      <a class="skip" part="skip-link" href="#main" @click=${this.onSkip}>${this.skipLabel || this.t("skipToContent")}</a>
      <div class="banner" part="banner" ?hidden=${!this.has("banner")}><slot name="banner"></slot></div>
      ${r ? this.renderHeader() : n}
      <div class="body ${t ? "" : "no-sidebar"} ${a ? "has-aside" : ""} ${r || this.has("banner") ? "" : "no-header"}">
        ${t ? this.renderSidebar() : n}
        <div class="content ${l === "content" ? "edge" : ""}" part="content">
          <main id="main" part="main" tabindex="-1"><div class="main-inner"><slot></slot></div></main>
          ${u}
        </div>
        ${a ? e`<aside class="aside" part="aside" id="aside" aria-label=${i}><slot name="aside"></slot></aside>` : n}
        ${a && this.asideResizable ? this.renderAsideResize() : n}
      </div>
      <div class="statusbar ${l === "statusbar" ? "edge" : ""}" part="statusbar" ?hidden=${!this.has("statusbar")}><slot name="statusbar"></slot></div>
      ${this.bottomNav ? this.renderBottomNav() : n}
      ${this.renderNavDrawer()}
      ${this.has("aside") ? this.renderAsideDrawer(i) : n}
      ${this.asideMoves.length ? b(this.asideResizeLabel || this.t("resizePanel"), this.asideMoves) : n}
    </div>`;
	}
};
u("bk-shell-app", q);
export { P as n, q as t };
