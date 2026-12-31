import "./tokens-B-dk20vn.js";
import "./directive-CwRgozUW.js";
import "./registry-BWY8tU_Q.js";
import "./slots-C2tjcZWf.js";
import "./../bk-spinner.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./submit-BFiXnMTZ.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./label-DmUQDmlB.js";
import "./description-f66FNSjr.js";
import "./external-Cdc4yXet.js";
import { a as c, d, n as A, u as ee } from "./lit-CE6ENMV5.js";
import { c as i, i as a, o, s, t as e } from "./define-DhPnT8na.js";
import { t as l } from "./if-defined-Jy3ojgpy.js";
import { t as u } from "./style-map-BYZZXTL2.js";
import { c as T } from "./anchor-Dv7Zhfv4.js";
import { i as E, o as p } from "./resolve-length-CwcuUiH_.js";
import { t as m } from "./link--LWXu_Hm.js";
import { c as t, t as g } from "./i18n-CZhU98gG.js";
import { n as w, r as v } from "./events-CslF_ewR.js";
import { i as k, n as b, r as x, t as S } from "./handle-menu-G36-oTdb.js";
import { t as C } from "./state-C-udOcvX.js";
import { _, h } from "./shortcuts-ZyR_YE_q.js";
import { f, o as D, t as O, y } from "./styles-BzahBZEO.js";
import { n, t as j } from "./scroll-edges-Dpcgj097.js";
import { t as r } from "./late-BS7koCCb.js";
import "./bk-icon-B8wE5OBX.js";
import "../bk-button.js";
import "../bk-nav-item.js";
import { r as te } from "./scroll-hck0Kpe9.js";
import { t as M } from "./host-vars-DdccxEVF.js";
import { t as N } from "./layout-C9YVmIWa.js";
import { t as P } from "./loading-DJ3qrupp.js";
import { t as F } from "./announcer-ChnNRclB.js";
import { t as I } from "./own-text-mpZVnMyX.js";
import "./arrows-outward-BqiorN54.js";
import "./close-Bk0WdZF6.js";
import "./horizontal-align-center-BYsMLCES.js";
import "./menu-BZBIsRxP.js";
import "./restart-alt-D7ewODFD.js";
import "./search-JvoKTUkt.js";
import "./sidebar-collapse-C-_NQ5cP.js";
import "./sidebar-expand-oPEZGSfm.js";
// dist/internal/late/bk-shell-app.js
var L = { "bk-drawer": () => import("../bk-drawer.js") };
// dist/i18n/parts/en/components/bk-shell-app.js
t("en", "components/bk-shell-app", {
	cancel: "Cancel",
	close: "Close",
	closeNavigation: "Close navigation",
	closePanel: "Close panel",
	collapseSidebar: "Collapse sidebar",
	content: "Content",
	dialog: "Dialog",
	expandSidebar: "Expand sidebar",
	hideNavPanel: "Hide navigation panel",
	loading: "Loading…",
	mainNavigation: "Main navigation",
	menu: "Menu",
	navPanel: "Navigation panel",
	openNavigation: "Open navigation",
	openSearch: "Search",
	resizeNavPanel: "Resize navigation panel",
	resizePanel: "Resize side panel",
	searchShortcut: "Go to search",
	showNavPanel: "Show navigation panel",
	sidePanel: "Side panel",
	sizeNarrower: "Narrower",
	sizeReset: "Reset size",
	sizeWider: "Wider",
	skipToContent: "Skip to content"
});
// dist/components/bk-shell-app.js
var R = new r(L, "bk-drawer"), z = ToggleEvent, B = class extends z {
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
}, V = [
	"sidebar-header",
	"nav",
	"sidebar",
	"sidebar-footer",
	"drawer"
], H = [
	"sidebar-header",
	"sidebar",
	"sidebar-footer"
], U = /* @__PURE__ */ new Set([
	"bk-pane",
	"bk-split",
	"bk-columns"
]), W = /* @__PURE__ */ new Set(["bk-page-section", "bk-page-hero"]), G = /* @__PURE__ */ new Set([
	"style",
	"script",
	"template",
	"link",
	"meta",
	"bk-toast-group",
	"bk-dialog",
	"bk-drawer",
	"bk-command-palette",
	"bk-lightbox"
]), K = "bk-input-search, bk-input-text[type=\"search\"], bk-combobox[type=\"search\"], [data-header-search]", q = n("block"), J = "var(--bk-height-header, calc(var(--bk-control-md) + var(--bk-space-5)))", Y = `var(--bk-height-header-nav, ${J})`, X = ["header", "header-end"], Z = "bk-input-search, bk-input-text, bk-combobox, input", Q = "header-search", ne = 500, $ = class extends a {
	static properties = {
		sidebarCollapsed: {
			type: Boolean,
			reflect: !0,
			attribute: "sidebar-collapsed"
		},
		sidebarFixed: {
			type: Boolean,
			reflect: !0,
			attribute: "sidebar-fixed"
		},
		navPanelCollapsed: {
			type: Boolean,
			reflect: !0,
			attribute: "nav-panel-collapsed"
		},
		navPanelLabel: { attribute: "nav-panel-label" },
		navPanelDrawerOpen: { state: !0 },
		persistKey: { attribute: "persist-key" },
		breakpoint: {},
		asideBreakpoint: { attribute: "aside-breakpoint" },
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
		busy: {
			type: Boolean,
			reflect: !0
		},
		busyLabel: { attribute: "busy-label" },
		snapTitle: { state: !0 },
		snapCollapsed: { state: !0 },
		asideDrawerOpen: { state: !0 },
		statusbarHeight: { state: !0 },
		navPanelWidth: {
			type: Number,
			attribute: "nav-panel-width"
		},
		edgeMoves: { state: !0 },
		bottomNavHeight: { state: !0 }
	};
	get sections() {
		return this.internals.states.has("sections");
	}
	internals = this.attachInternals();
	edgeMenuLabel = "";
	pressAt = {
		x: 0,
		y: 0
	};
	paddingSheet;
	paddingRule = "";
	i18n = new g(this);
	loader = new P(this);
	busyShown = !1;
	links = new m(this);
	used = /* @__PURE__ */ new Set();
	authored;
	fromState = /* @__PURE__ */ new Set();
	persisted = {
		sidebarCollapsed: this.persistedFlag("sidebarCollapsed", ""),
		asideOpen: this.persistedFlag("asideOpen", ".aside"),
		navPanelCollapsed: this.persistedFlag("navPanelCollapsed", ".nav-panel")
	};
	authoredWidth;
	storedWidth = new C(this, () => this.persistKey && `app-shell:${this.persistKey}.aside-width`, { onChange: (e) => {
		this.authoredWidth ??= this.asideWidth ?? null, this.asideWidth = typeof e == "number" ? e : this.authoredWidth ?? void 0;
	} });
	authoredNavPanelWidth;
	storedNavPanelWidth = new C(this, () => this.persistKey && `app-shell:${this.persistKey}.nav-panel-width`, { onChange: (e) => {
		this.authoredNavPanelWidth ??= this.navPanelWidth ?? null, this.navPanelWidth = typeof e == "number" ? e : this.authoredNavPanelWidth ?? void 0;
	} });
	dragging = null;
	resizeObserver;
	children$ = s(() => this.requestUpdate());
	childAttrs$ = s(() => this.requestUpdate());
	asideTriggers = [];
	sidebarTriggers = [];
	navPanelTriggers = [];
	persistedFlag(e, t) {
		return new C(this, () => this.persistKey && `app-shell:${this.persistKey}${t}`, { onChange: (t) => {
			this.authored ??= {
				sidebarCollapsed: this.sidebarCollapsed,
				asideOpen: this.asideOpen,
				navPanelCollapsed: this.navPanelCollapsed
			};
			let n = typeof t == "boolean" ? t : this.authored[e];
			n !== this[e] && this.fromState.add(e), this[e] = n;
		} });
	}
	constructor() {
		super(), this.sidebarCollapsed = !1, this.sidebarFixed = !1, this.navPanelCollapsed = !1, this.navPanelDrawerOpen = !1, this.asideOpen = !1, this.asideResizable = !1, this.navigationOpen = !1, this.narrow = !1, this.asideOverlay = !1, this.workspace = !1, this.asideDrawerOpen = !1, this.transitions = !1, this.searchOpen = !1, this.searchShortcut = "Mod+K", this.busy = !1, this.snapTitle = "", this.snapCollapsed = !1, this.statusbarHeight = 0, this.bottomNavHeight = 0, this.edgeMoves = [], this.navPlacement = "top", this.headerPlacement = "top", this.addEventListener("click", this.onHostClick), this.addEventListener("toggle", this.onPageToggle, !0);
	}
	onPageToggle = (e) => {
		let t = e.target;
		t?.localName === "bk-page-header" && t.hasAttribute("snap") && (this.snapCollapsed = e.newState === "closed");
	};
	connectedCallback() {
		super.connectedCallback(), this.children$.observe(this, { childList: !0 }), typeof ResizeObserver < "u" && (this.resizeObserver ??= i(this.onResize), this.resizeObserver.observe(this), this.hasUpdated && this.observeStatusbar()), this.hasUpdated && (this.watchSidebar(), this.observeNav(), this.syncScrollPadding(), this.bindSearchShortcut());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.children$.disconnect(), this.childAttrs$.disconnect(), this.headerContent.disconnect(), this.watched = [], this.bottomItems.disconnect(), this.resizeObserver?.disconnect(), this.sidebarItems.disconnect(), this.sidebarParts = [], cancelAnimationFrame(this.revealFrame), cancelAnimationFrame(this.fitFrame), this.bindSearchShortcut(), this.paddingSheet && (document.adoptedStyleSheets = document.adoptedStyleSheets.filter((e) => e !== this.paddingSheet));
	}
	headerHeight() {
		return this.narrow ? `var(--bk-height-header-narrow, ${J})` : this.navRow ? `calc(${J} + ${Y})` : J;
	}
	syncScrollPadding() {
		if (!this.isConnected) return;
		let e = this.paddingSheet ??= new CSSStyleSheet();
		document.adoptedStyleSheets.includes(e) || (document.adoptedStyleSheets = [...document.adoptedStyleSheets, e]);
		let t = this.showHeader ? `scroll-padding-top: calc(${this.headerHeight()} + var(--bk-safe-top));` : "", n = this.statusbarHeight + this.bottomNavHeight, r = `:root { ${t} ${n ? `scroll-padding-bottom: ${n}px;` : ""} }`;
		r !== this.paddingRule && (this.paddingRule = r, e.replaceSync(r));
	}
	static styles = [
		O,
		D,
		f,
		y,
		b,
		j,
		ee`
    :host {
      font-weight: var(--bk-weight-body, var(--bk-weight-regular)); font-feature-settings: var(--bk-features, normal);
      --_bk-shell-app-vh: var(--bk-app-viewport-height); /* the screen the shell fills: the viewport, or a frame that sets the token */
      /* The defaults of the optional app tokens. The shell sets no public token: a value of the app (in :root, on a scope
         root or on the shell) reaches it through inheritance. */
      --_bk-shell-app-header-height: ${d(J)};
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
    .head ::slotted(:is(${d(K)})) { order: 1; flex: 1 1 100%; min-inline-size: 0; }
    .head ::slotted([slot="header-end"]:not(${d(K)})) { flex: none; }
    .head ::slotted([slot="header-end"][overflow="ellipsis"]) { flex: 0 1 auto; min-inline-size: 0; }
    .head-gap { flex: 1 0 0; }
    /* The search icon of the rail is a row under the brand row: it starts where the field starts in the expanded sidebar. */
    .rail-search-row { flex: none; display: flex; padding: 0 var(--_bk-shell-app-pad) var(--_bk-shell-app-band-pad); }
    .rail-search { flex: none; inline-size: var(--_bk-shell-app-rail-box); }
    :host([sidebar-collapsed]:not(:state(narrow))) .head ::slotted(:is(${d(K)})),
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
  `
	];
	t(e) {
		return this.i18n.t(e);
	}
	has(e) {
		return this.used.has(e);
	}
	get hasSidebar() {
		return H.some((e) => this.has(e));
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
		let e = [...o(this)?.querySelectorAll("[data-sidebar-toggle]") ?? []];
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
		return [...o(this)?.querySelectorAll("[data-header-search]") ?? []].find((e) => X.includes(this.slotOf(e))) ?? null;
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
		return e ? e.matches(Z) ? e : e.querySelector(Z) : null;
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
		return this.searchElement ?? [...o(this)?.children ?? []].find((e) => X.includes(e.slot) && e.matches(K)) ?? null;
	}
	searchFromRail = () => {
		this.toggleSidebar(!1), this.updateComplete.then(() => {
			let e = this.headSearch;
			(e?.matches(Z) ? e : e?.querySelector(Z))?.focus();
		});
	};
	boundSearchKeys = "";
	unbindSearch;
	bindSearchShortcut() {
		let e = this.isConnected && this.hasSearch && this.searchShortcut !== "none" ? this.searchShortcut.trim() : "";
		if (e === this.boundSearchKeys || (this.unbindSearch?.(), this.unbindSearch = void 0, this.boundSearchKeys = e, !e)) return;
		let t = _([{
			id: Q,
			keys: e,
			label: this.t("searchShortcut"),
			global: !0
		}]), n = h(Q, this.onSearchShortcut);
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
				e !== void 0 && n < e - 1 && !this.gaveWay.has(t.target) && this.resetFit(), t.target.parentElement === this && !this.gaveWay.has(t.target) && !t.target.matches(K) && (this.fit.at = -1e400), cancelAnimationFrame(this.fitFrame), this.fitFrame = requestAnimationFrame(() => this.applyWidth());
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
	fit = {
		from: 1e400,
		back: 0,
		at: -1e400
	};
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
		return [...o(this)?.querySelectorAll("[data-header-priority]") ?? []].filter((t) => e.includes(this.slotOf(t))).map((e, t) => ({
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
		this.fit.at = -1e400, e - this.resets.since > 1e3 && (this.resets = {
			count: 0,
			since: e
		}), ++this.resets.count > 8 || (this.navFitsFrom = 0, this.centerFitsFrom = 0, this.fitSizes = /* @__PURE__ */ new WeakMap());
	}
	recordFit() {
		let e = this.searchElement;
		for (let t of this.children) ["header", "header-end"].includes(t.getAttribute("slot") ?? "") && t !== e && !t.matches(K) && this.fitSizes.set(t, t.getBoundingClientRect().width);
	}
	showGaveWay() {
		for (let e of this.gaveWay) e.hidden = !1;
		this.gaveWay.clear(), this.fit = {
			from: 1e400,
			back: 1e400,
			at: -1e400
		}, this.headerContent.takeRecords();
	}
	fitHeader() {
		this.isContentChange(this.headerContent.takeRecords()) && this.resetFit();
		let e = this.renderRoot.querySelector(".header-inner")?.clientWidth ?? 0, t = performance.now();
		if ((t - this.fit.at > ne || e >= this.fit.back) && this.showGaveWay(), this.fit.at = t, e >= this.fit.from) return;
		let n = !!this.renderRoot.querySelector(".nav-row"), r = this.optionalItems.filter((e) => !e.hidden), i = this.renderRoot.querySelector(".header-inner");
		r.length && i?.classList.add("fit");
		for (let t of r) {
			let r = n && this.slotOf(t) === "nav" ? this.navRowOverflow() : this.headerOverflow();
			r <= 1 || (t.hidden = !0, this.gaveWay.add(t), this.fit.back = Math.min(this.fit.back, e + r - 1));
		}
		this.fit.from = e, i?.classList.remove("fit"), this.headerContent.takeRecords();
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
		t && a > 1 && (this.navFitsFrom = r ? 1e400 : Math.ceil(this.width + a), this.recordFit()), this.readBreakpoints();
		let o = this.width < Math.max(this.breakpointPx, this.navFitsFrom), s = this.width < this.asidePx;
		o !== this.narrow && (this.narrow = o), s !== this.asideOverlay && (this.asideOverlay = s);
	}
	toggleSidebar(e) {
		let t = e ?? !this.sidebarCollapsed;
		this.sidebarFixed || t === this.sidebarCollapsed || (this.sidebarCollapsed = t, this.fireToggle("sidebar"));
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
	toggleNavPanel(e) {
		if (this.narrow) {
			let t = e ?? !this.navPanelDrawerOpen;
			if (t === this.navPanelDrawerOpen) return;
			this.navPanelDrawerOpen = t;
		} else {
			let t = !(e ?? this.navPanelCollapsed);
			if (t === this.navPanelCollapsed) return;
			this.navPanelCollapsed = t;
		}
		this.fireToggle("nav-panel");
	}
	showNavigation() {
		this.narrow && (this.navigationOpen = !0);
	}
	hideNavigation() {
		this.navigationOpen = !1;
	}
	fireToggle(e) {
		let t = e === "sidebar" ? !this.sidebarCollapsed : e === "nav-panel" ? this.narrow ? this.navPanelDrawerOpen : !this.navPanelCollapsed : this.asideVisible;
		this.dispatchEvent(new B(e, t));
	}
	get drawers() {
		return this.narrow || this.asideOverlay;
	}
	breakpointPx = 900;
	asidePx = 1200;
	readBreakpoints() {
		let e = (e, t, n) => e === "none" ? 0 : p(this, E(e) ? `--bk-breakpoint-${e}` : `var(${t}, ${n}px)`, n);
		this.breakpointPx = e(this.breakpoint, "--bk-app-breakpoint", 900), this.asidePx = e(this.asideBreakpoint, "--bk-app-aside-breakpoint", 1200);
	}
	willUpdate(e) {
		if (super.willUpdate(e), this.sidebarFixed && this.sidebarCollapsed && (this.sidebarCollapsed = !1), !this.hasUpdated && this.isConnected) {
			let e = this.clientWidth;
			e > 0 && (this.width = e, this.readBreakpoints(), this.narrow = e < this.breakpointPx, this.asideOverlay = e < this.asidePx);
		}
		this.loader.set(this.busy), this.loader.visible && !this.busyShown && F(this.busyLabel || this.t("loading")), this.busyShown = this.loader.visible, this.drawers && R.start();
		let t = /* @__PURE__ */ new Set(), n = !1, r = !1, i = 0, a = !1, s;
		for (let e of o(this)?.childNodes ?? []) if (e instanceof Element) {
			this.childAttrs$.observe(e, {
				attributes: !0,
				attributeFilter: [
					"slot",
					"mode",
					"variant",
					"size"
				]
			});
			let o = e.getAttribute("slot") || "default";
			if (t.add(o), o === "header-end" && !e.hasAttribute("hidden") && (s = e), o !== "default" || G.has(e.localName)) continue;
			e.localName === "bk-columns" && !["split", "stack"].includes(e.getAttribute("mode") ?? "") ? r = !0 : U.has(e.localName) && (n = !0), W.has(e.localName) ? i++ : a = !0;
		} else e.nodeType === Node.TEXT_NODE && e.textContent?.trim() && (t.add("default"), a = !0);
		this.used = t, M(this, { "--_bk-shell-app-end-pull": function(e) {
			if ((e?.localName === "bk-menu" || e?.localName === "bk-popover") && (e = e.querySelector(":scope > [slot='trigger']") ?? void 0), e?.localName !== "bk-button" || e.getAttribute("variant") !== "ghost") return "";
			let t = ["sm", "lg"].includes(e.getAttribute("size") ?? "") ? e.getAttribute("size") : "md", n = {
				sm: 3,
				md: 4,
				lg: 5
			}[t];
			return e.textContent?.trim() ? `var(--bk-button-padding-${t}, var(--bk-space-${n}))` : `round(calc((var(--bk-button-height-${t}, var(--bk-control-${t})) - var(--bk-button-icon-size, var(--bk-control-icon-${t}))) / 2), 1px)`;
		}(s) }), n !== this.workspace && (this.workspace = n), this.setState("sections", !n && !a && i > 0), this.setState("flow", !n && r), (e.has("breakpoint") || e.has("asideBreakpoint")) && this.applyWidth(), !this.narrow && this.navigationOpen && (this.navigationOpen = !1), this.narrow && this.hasSearch || !this.searchOpen || (this.searchOpen = !1);
		let c = o(this)?.querySelector("bk-page-header[snap]"), l = c?.headingText ?? "";
		l !== this.snapTitle && (this.snapTitle = l);
		let u = !!c?.collapsed;
		u !== this.snapCollapsed && (this.snapCollapsed = u), !this.asideOverlay && this.asideDrawerOpen && (this.asideDrawerOpen = !1), !this.narrow && this.navPanelDrawerOpen && (this.navPanelDrawerOpen = !1), this.setState("narrow", this.narrow), this.setState("aside-overlay", this.asideOverlay), this.setState("workspace", this.workspace);
	}
	setState(e, t) {
		t ? this.internals.states.add(e) : this.internals.states.delete(e);
	}
	flatSidebar = new N(this, () => {
		let e = this.renderRoot.querySelector(".sidebar");
		if (!e) return () => {};
		let t = getComputedStyle(e), n = parseFloat(t.borderInlineEndWidth) || 0, r = t.borderInlineEndColor, i = n === 0 || r === "transparent" || /\/\s*0\)$|,\s*0\)$/.test(r);
		return () => this.setState("flat-sidebar", i);
	});
	regions = new N(this, () => {
		let e = [this.measureScrollbar(), this.syncResize()];
		return () => {
			for (let t of e) t();
		};
	});
	updated(e) {
		this.flatSidebar.request(), super.updated(e), this.regions.request();
		for (let t of [
			"sidebarCollapsed",
			"asideOpen",
			"navPanelCollapsed"
		]) e.has(t) && e.get(t) !== void 0 && !this.fromState.has(t) && this.persisted[t].set(this[t]);
		this.fromState.clear(), this.syncNavs(), this.watchSidebar(), this.bindSearchShortcut(), e.has("narrow") && e.get("narrow") !== void 0 && (this.fit.at = -1e400, this.fitHeader(), requestAnimationFrame(() => this.applyWidth())), e.has("navPlacement") && e.get("navPlacement") !== void 0 && this.refit(), e.has("headerPlacement") && e.get("headerPlacement") !== void 0 && this.refit(), this.observeNav(), this.watchBottomItems(), this.observeStatusbar();
		let t = this.renderRoot.querySelector(".header .toggle");
		t && T(t, this.narrow ? {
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
		}), this.navPanelTriggers = this.syncTriggers("data-nav-panel-toggle", this.navPanelTriggers, this.has("nav-panel") ? this.narrow ? {
			expanded: this.navPanelDrawerOpen,
			haspopup: "dialog"
		} : {
			expanded: !this.navPanelCollapsed,
			haspopup: null
		} : void 0), this.syncToggleLook(), this.syncScrollPadding();
	}
	syncToggleLook() {
		let e = this.navPanelLook;
		for (let t of this.navPanelTriggers) t.localName === "bk-button" && Object.assign(t, e), t.hidden = !this.has("nav-panel");
		let { icon: t, label: n } = this.toggleLook;
		for (let e of this.sidebarTriggers) e.localName === "bk-button" && Object.assign(e, {
			icon: t,
			label: n
		}), e.localName === "bk-nav-item" && (e.icon = t, e.textContent !== n && (e.textContent = n)), e.hidden = this.narrow && this.slotOf(e) === "sidebar-footer";
	}
	async settling() {
		this.drawers && await R.start(), this.edgeMoves.length && await x(), await Promise.all([...this.renderRoot.querySelectorAll("bk-drawer")].map((e) => e.updateComplete));
	}
	sidebarItems = s(() => this.followCurrent());
	sidebarParts = [];
	shownCurrent = null;
	revealFrame = 0;
	watchSidebar() {
		let e = [...this.children].filter((e) => e.getAttribute("slot") === "sidebar");
		if (!(e.length === this.sidebarParts.length && e.every((e, t) => e === this.sidebarParts[t]))) {
			this.sidebarItems.disconnect(), this.sidebarParts = e;
			for (let t of e) this.sidebarItems.observe(t, {
				subtree: !0,
				childList: !0,
				attributes: !0,
				attributeFilter: ["current"]
			});
			this.followCurrent();
		}
	}
	get currentItem() {
		return this.sidebarParts.flatMap((e) => [...e.querySelectorAll("bk-nav-item[current], bk-nav-group[current]")]).find((e) => !e.querySelector("bk-nav-item[current], bk-nav-group[current]"));
	}
	followCurrent() {
		let e = this.currentItem, t = e ? e.href ?? e : null;
		t !== this.shownCurrent && (this.shownCurrent = t, cancelAnimationFrame(this.revealFrame), e && (this.revealFrame = requestAnimationFrame(() => this.revealCurrent())));
	}
	revealCurrent() {
		let e = this.currentItem;
		if (!e || this.narrow) return;
		let t = e.localName === "bk-nav-group" ? e.ownRow : e;
		for (let n = e.parentElement?.closest("bk-nav-group"); n; n = n.parentElement?.closest("bk-nav-group")) t = n.standIn ?? t;
		te(t, this);
	}
	measureScrollbar() {
		let e = this.renderRoot.querySelector(".sidebar-scroll");
		if (!e || this.sidebarCollapsed && !this.narrow) return () => {};
		let t = e.offsetWidth - e.clientWidth;
		return () => {
			t >= 0 && `${t}px` !== e.style.getPropertyValue("--_bk-shell-app-sbw") && e.style.setProperty("--_bk-shell-app-sbw", `${t}px`);
		};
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
	headerContent = s((e) => {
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
	bottomItems = s(() => this.requestUpdate());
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
				let n = I(t).replace(/\s+/g, " ").trim();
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
		let e = this.bottomNavItems();
		return c`<nav class="bottom-nav" part="bottom-nav" aria-label=${this.t("mainNavigation")}>
      <ul class="bottom-list">${e.map((e) => {
			let t = c`<span class="bn-icon">${e.icon ? c`<bk-icon name=${e.icon}></bk-icon>` : A}${e.count !== void 0 && e.count !== "" && e.count !== 0 ? c`<span class="count bn-count" part="bottom-nav-count">${e.count}</span>` : A}</span><span class="bn-label">${e.label}</span>`, n = e.current ? "page" : void 0;
			return c`<li>${e.href === void 0 ? c`<button type="button" class="bn-item interactive" part="bottom-nav-item" ?disabled=${e.disabled} aria-current=${l(n)} @click=${(t) => this.onBottomItem(t, e)}>${t}</button>` : c`<a class="bn-item interactive" part="bottom-nav-item" href=${l(e.disabled ? void 0 : this.links.href(e.href))} target=${l(e.target)}
              rel=${l(e.rel ?? (e.target === "_blank" ? "noopener noreferrer" : void 0))} aria-disabled=${l(e.disabled ? "true" : void 0)}
              aria-current=${l(n)} @click=${(t) => this.onBottomItem(t, e)}>${t}</a>`}</li>`;
		})}</ul>
    </nav>`;
	}
	syncNavs() {
		let e = this.sidebarCollapsed && !this.narrow, t = this.renderRoot.querySelector(".sidebar-toggle-button");
		t && (t.collapsed = e, T(t, { expanded: !this.sidebarCollapsed }));
		let n = this.renderRoot.querySelector(".rail-search");
		n && (n.collapsed = !0);
		let r = this.headerPlacement === "sidebar";
		for (let t of this.children) {
			let n = t.getAttribute("slot") ?? "", i = r && n === "header";
			if (!V.includes(n) && !i) continue;
			let a = [...t.matches("bk-nav, bk-brand") ? [t] : [], ...t.querySelectorAll("bk-nav, bk-brand")];
			for (let t of a) i ? t.localName === "bk-brand" && (t.collapsed = e && this.headerInSidebar) : (t.localName === "bk-nav" && (t.drawer = this.narrow), t.collapsed = e && H.includes(n));
		}
		for (let e of this.children) e.localName === "bk-columns" && !e.slot && (e.narrow = this.narrow);
	}
	syncTriggers(e, t, n) {
		let r = [...o(this)?.querySelectorAll(`[${e}]`) ?? []];
		for (let e of t) r.includes(e) || T(e, {
			expanded: null,
			haspopup: null
		});
		if (n) for (let e of r) T(e, n);
		return r;
	}
	onNavDrawerOpen(e) {
		this.focusDrawer(e.currentTarget, () => {
			if (this.drawerSearch) return this.drawerSearch = !1, this.searchField;
			for (let e of this.children) {
				if (!V.includes(e.getAttribute("slot") ?? "")) continue;
				let t = e.matches("[current]") ? e : e.querySelector("[current]");
				if (t instanceof HTMLElement) return t;
			}
			return null;
		}), v(this, "open");
	}
	focusDrawer(e, t = () => null) {
		(t() ?? e.querySelector(".drawer-head bk-button"))?.focus();
	}
	onHostClick = (e) => {
		let t = e.composedPath(), n = t.find((e) => e instanceof Element && e.hasAttribute?.("data-aside-toggle"));
		n && this.contains(n) && this.toggleAside();
		let r = t.find((e) => e instanceof Element && e.hasAttribute?.("data-nav-panel-toggle"));
		r && this.contains(r) && this.toggleNavPanel();
		let i = t.find((e) => e instanceof Element && e.hasAttribute?.("data-sidebar-toggle"));
		i && this.contains(i) && (this.narrow ? this.navigationOpen ? this.hideNavigation() : this.showNavigation() : this.toggleSidebar());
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
		this.drawerSearch = !1, this.navigationOpen &&= !1, v(this, "close");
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
	get navPanelLook() {
		return (this.narrow ? this.navPanelDrawerOpen : !this.navPanelCollapsed) ? {
			icon: "sidebar-collapse",
			label: this.t("hideNavPanel")
		} : {
			icon: "sidebar-expand",
			label: this.t("showNavPanel")
		};
	}
	get brandInHeader() {
		return this.narrow && !this.has("header") && this.has("sidebar-header");
	}
	get headerWidth() {
		return this.hasSidebar ? "" : this.workspace ? "page-width" : "page-width page";
	}
	renderHeader() {
		let e = this.placedToggles, t = this.narrow ? this.hasDrawer && !e.inHeader : this.hasSidebar && !this.sidebarFixed && !e.all.length, { icon: n, label: r } = this.toggleLook, i = !this.narrow && this.has("nav"), a = this.navRow, s = this.narrow && this.hasSearch, l = this.headerInDrawer, u = !this.headerInSidebar && !(l && this.navigationOpen), T = u ? this.searchSlot : "", E = u && this.has("header-end"), p = E && [...o(this)?.children ?? []].some((e) => e.matches("[slot=\"header-end\"][overflow=\"ellipsis\"]:not([data-header-priority])")), m = this.headerWidth, d = c`<div class="nav"><slot name="nav"></slot></div>`, g = s && !this.searchOpen ? c`<bk-button variant="ghost" class="search-toggle" part="search-toggle" icon="search" label=${this.t("openSearch")}
      aria-expanded="false" @click=${l ? this.searchInDrawer : this.openSearch}></bk-button>` : A, w = s && this.searchOpen ? c`<bk-button variant="ghost" class="search-cancel" part="search-cancel" @click=${() => this.closeSearch(!0)}>${this.t("cancel")}</bk-button>` : A, v = T !== "header-end";
		return c`<header class="header ${i && !a ? "has-nav" : ""} ${a ? "has-row" : ""} ${T === "header-end" ? "end-search" : ""} ${p ? "end-text" : ""}" part="header" role="banner" @keydown=${this.onHeaderKeydown}>
      <div class="header-inner ${m} ${E ? "" : "no-end"} ${t ? "has-toggle" : ""}">
        ${t ? c`<bk-button variant="ghost" class="toggle" part="toggle" icon=${n} label=${r} @click=${this.onHeaderToggle}></bk-button>` : A}
        <div class="header-start ${T === "header" ? "search" : ""}">${this.brandInHeader ? c`<slot name="sidebar-header"></slot>` : u ? c`<slot name="header"></slot>` : A}${this.snapTitle ? c`<span class="title ${this.snapCollapsed ? "shown" : ""}" part="title" aria-hidden="true">${this.snapTitle}</span>` : A}</div>
        ${v ? g : A}
        ${v ? w : A}
        ${i && !a ? d : A}
        <div class="header-end ${T === "header-end" ? "search" : ""}" ?hidden=${!E}>${v ? A : g}${u ? c`<slot name="header-end"></slot>` : A}${v ? A : w}</div>
      </div>
      ${a ? c`<div class="nav-row ${m}">${d}</div>` : A}
      <div class="search-scopes" part="search-scopes" ?hidden=${!(s && this.searchOpen && this.has("search-scopes"))}><slot name="search-scopes"></slot></div>
    </header>`;
	}
	renderSidebar() {
		let e = !this.sidebarFixed && !this.hasHeaderContent && !this.placedToggles.all.length, { icon: t, label: n } = this.toggleLook, r = this.headerInSidebar, i = this.has("sidebar-header") || r && (this.has("header") || this.has("header-end")), a = r && this.sidebarCollapsed && !!this.headSearch;
		return c`<div class="sidebar" part="sidebar">
      <div class="sidebar-header ${r ? "head" : ""}" role=${l(r && !this.showHeader ? "banner" : void 0)} ?hidden=${!i}><slot name="sidebar-header"></slot>${r ? c`<slot name="header"></slot>${this.has("header-end") ? c`<span class="head-gap"></span>` : A}<slot name="header-end"></slot>` : A}</div>
      ${a ? c`<div class="rail-search-row"><bk-nav-item class="rail-search" part="search-toggle" role="none" icon="search" @click=${this.searchFromRail}>${this.t("openSearch")}</bk-nav-item></div>` : A}
      <div class="sidebar-frame bk-edges"><div class="sidebar-scroll bk-edges-viewport"><slot name="sidebar"></slot></div>${q}</div>
      <div class="sidebar-footer ${e ? "joined" : ""}" ?hidden=${!this.has("sidebar-footer")}><slot name="sidebar-footer"></slot></div>
      ${e ? c`<div class="sidebar-toggle"><bk-nav-item class="sidebar-toggle-button" part="sidebar-toggle" role="none" icon=${t} @click=${() => this.toggleSidebar()}>${n}</bk-nav-item></div>` : A}
    </div>`;
	}
	renderNavDrawer() {
		let e = this.narrow, t = this.headerInDrawer && this.navigationOpen;
		return c`<bk-drawer class="start" placement="start" bare exportparts="dialog:drawer" heading=${this.t("mainNavigation")} .open=${this.navigationOpen}
        @click=${this.onNavDrawerClick} @open=${this.onNavDrawerOpen} @close=${this.onNavDrawerClose}>
      <div class="drawer-content">
        ${t ? c`<div class="drawer-head head"><slot name="sidebar-header"></slot><slot name="header"></slot><span class="head-gap"></span><slot name="header-end"></slot>
          <bk-button variant="ghost" icon="close" label=${this.t("closeNavigation")} @click=${() => this.hideNavigation()}></bk-button>
        </div>` : c`<div class="drawer-head">
          <div class="grow">${e && !this.brandInHeader ? c`<slot name="sidebar-header"></slot>` : A}</div>
          <bk-button variant="ghost" icon="close" label=${this.t("closeNavigation")} @click=${() => this.hideNavigation()}></bk-button>
        </div>`}
        <div class="drawer-body">${e ? c`${this.navMoved ? A : c`<slot name="nav"></slot>`}<slot name="sidebar"></slot><slot name="drawer"></slot>` : A}</div>
        <div class="drawer-footer" ?hidden=${!this.has("sidebar-footer")}>${e ? c`<slot name="sidebar-footer"></slot>` : A}</div>
      </div>
    </bk-drawer>`;
	}
	renderNavPanelDrawer() {
		return c`<bk-drawer class="start nav-panel-drawer" placement="start" bare exportparts="dialog:nav-panel-drawer" heading=${this.navPanelLabel || this.t("navPanel")}
        .open=${this.navPanelDrawerOpen} @click=${this.onNavPanelDrawerClick}
        @open=${(e) => this.focusDrawer(e.currentTarget)} @close=${this.onNavPanelDrawerClose}>
      <div class="drawer-content">
        <div class="drawer-head"><div class="grow"></div>
          <bk-button variant="ghost" icon="close" label=${this.t("closePanel")} @click=${() => this.toggleNavPanel(!1)}></bk-button>
        </div>
        <div class="drawer-body nav-panel-body">${this.narrow ? c`<slot name="nav-panel"></slot>` : A}</div>
      </div>
    </bk-drawer>`;
	}
	onNavPanelDrawerClick(e) {
		e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || e.composedPath().some((e) => e instanceof HTMLAnchorElement && e.hasAttribute("href")) && this.toggleNavPanel(!1);
	}
	onNavPanelDrawerClose() {
		this.navPanelDrawerOpen && (this.navPanelDrawerOpen = !1, this.fireToggle("nav-panel"));
	}
	renderAsideDrawer(e) {
		return c`<bk-drawer class="end" style=${u(this.widthVars("aside"))} placement="end" bare exportparts="dialog:aside-drawer" heading=${e} .open=${this.asideDrawerOpen}
        @open=${(e) => this.focusDrawer(e.currentTarget)} @close=${this.onAsideDrawerClose}>
      <div class="drawer-content">
        <div class="drawer-head"><div class="grow"></div>
          <bk-button variant="ghost" icon="close" label=${this.t("closePanel")} @click=${() => this.toggleAside(!1)}></bk-button>
        </div>
        <div class="drawer-body">${this.asideOverlay ? c`<slot name="aside"></slot>` : A}</div>
      </div>
    </bk-drawer>`;
	}
	renderResize(e) {
		let t = e === "aside" ? this.asideResizeLabel || this.t("resizePanel") : this.t("resizeNavPanel");
		return c`<div class="resize ${e}-resize" part="${e}-resize" data-edge=${e} role="separator" tabindex="0" aria-orientation="vertical"
        aria-controls=${e} aria-label=${t}
        @pointerdown=${this.onResizeStart} @keydown=${this.onResizeKey} @click=${this.onResizeClick} @dblclick=${this.onResizeReset}><span class="bk-grip" aria-hidden="true"></span></div>`;
	}
	edgeOf(e) {
		return e.dataset.edge === "nav-panel" ? "nav-panel" : "aside";
	}
	widthOf(e) {
		return e === "aside" ? this.asideWidth : this.navPanelWidth;
	}
	setWidthOf(e, t) {
		e === "aside" ? this.asideWidth = t : this.navPanelWidth = t;
	}
	widthVars(e) {
		let t = this.widthOf(e);
		return e === "aside" ? { "--_bk-shell-app-aw": t ? `${t}px` : "var(--bk-width-panel)" } : { "--_bk-shell-app-npw": t ? `${t}px` : "var(--bk-app-nav-panel-width, var(--bk-width-sidebar))" };
	}
	storeWidth(e) {
		(e === "aside" ? this.storedWidth : this.storedNavPanelWidth).set(this.widthOf(e));
	}
	limitsOf(e) {
		let t = this.renderRoot.querySelector(e === "aside" ? ".aside" : ".nav-panel");
		if (!t) return null;
		let n = getComputedStyle(t), r = parseFloat(n.minWidth) || 0;
		return {
			min: r,
			max: Math.max(r, parseFloat(n.maxWidth) || 1e400),
			now: t.getBoundingClientRect().width
		};
	}
	emitResize(e, t) {
		let n = (e) => this.renderRoot.querySelector(e)?.getBoundingClientRect().width ?? 0, r = this.getBoundingClientRect().width - n(".sidebar") - (e === "nav-panel" ? n(".aside") : 0), i = Math.min(Math.max(t / Math.max(r, t, 1), 0), 1);
		w(this, "resize", {
			region: e,
			sizes: e === "aside" ? [1 - i, i] : [i, 1 - i]
		});
	}
	setWidth(e, t, n) {
		let r = Math.round(Math.min(n.max, Math.max(n.min, t)));
		return r !== this.widthOf(e) && (this.setWidthOf(e, r), this.emitResize(e, r), !0);
	}
	onResizeStart(e) {
		if (e.button !== 0 || this.dragging) return;
		let t = e.currentTarget, n = this.edgeOf(t), r = this.limitsOf(n);
		if (!r) return;
		e.preventDefault(), this.pressAt = {
			x: e.clientX,
			y: e.clientY
		};
		let i = this.matches(":dir(rtl)"), a = (n === "aside" ? -1 : 1) * (i ? -1 : 1), o = this.widthOf(n), s = r.now, c = !0;
		try {
			t.setPointerCapture(e.pointerId);
		} catch {
			c = !1;
		}
		let l = c ? t : window;
		this.dragging = n, this.toggleAttribute("resizing", !0);
		let u = null, T = 0, E = !1, p = () => {
			T = 0, u === null || E || (this.setWidth(n, s + a * (u - e.clientX), r), u = null);
		}, m = (t) => {
			t.pointerId === e.pointerId && (u = t.clientX, T ||= requestAnimationFrame(p));
		}, d = () => {
			this.dragging && (l.removeEventListener("pointermove", m), l.removeEventListener("pointerup", d), l.removeEventListener("pointercancel", d), t.removeEventListener("lostpointercapture", d), window.removeEventListener("keydown", g, !0), T && cancelAnimationFrame(T), E || p(), this.dragging = null, this.toggleAttribute("resizing", !1), !E && this.widthOf(n) !== o && this.storeWidth(n));
		}, g = (r) => {
			r.key === "Escape" && (r.preventDefault(), r.stopPropagation(), E = !0, this.setWidthOf(n, o), this.emitResize(n, o ?? s), d(), c && t.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId));
		};
		l.addEventListener("pointermove", m, { passive: !0 }), l.addEventListener("pointerup", d, { passive: !0 }), l.addEventListener("pointercancel", d, { passive: !0 }), c && t.addEventListener("lostpointercapture", d, { once: !0 }), window.addEventListener("keydown", g, !0);
	}
	stepsOf(e) {
		let t = this.limitsOf(e), n = (t) => () => {
			let n = this.limitsOf(e);
			n && this.setWidth(e, n.now + t * 64, n) && this.storeWidth(e);
		};
		return [
			{
				key: "wider",
				icon: "arrows-outward",
				label: this.t("sizeWider"),
				disabled: !t || t.now >= t.max - .5,
				run: n(1)
			},
			{
				key: "narrower",
				icon: "horizontal-align-center",
				label: this.t("sizeNarrower"),
				disabled: !t || t.now <= t.min + .5,
				run: n(-1)
			},
			{
				key: "reset",
				icon: "restart-alt",
				label: this.t("sizeReset"),
				divider: !0,
				disabled: this.widthOf(e) === void 0,
				run: () => this.resetWidth(e)
			}
		];
	}
	openEdgeMenu(e, t) {
		this.dragging || (this.edgeMenuLabel = e.getAttribute("aria-label") ?? "", this.edgeMoves = this.stepsOf(this.edgeOf(e)), k(this, e, t));
	}
	onResizeClick(e) {
		e.detail !== 1 || e.button !== 0 || this.dragging || Math.hypot(e.clientX - this.pressAt.x, e.clientY - this.pressAt.y) > 4 || this.openEdgeMenu(e.currentTarget, {
			x: e.clientX,
			y: e.clientY
		});
	}
	onResizeReset(e) {
		this.resetWidth(this.edgeOf(e.currentTarget));
	}
	onResizeKey(e) {
		if (this.dragging) return;
		let t = e.currentTarget, n = this.edgeOf(t);
		if (e.key === "ContextMenu" || e.key === "F10" && e.shiftKey) {
			e.preventDefault(), this.openEdgeMenu(t);
			return;
		}
		if (e.key === "Enter") {
			e.preventDefault(), this.resetWidth(n);
			return;
		}
		let r = this.limitsOf(n);
		if (!r) return;
		let i = this.matches(":dir(rtl)") ? "ArrowRight" : "ArrowLeft", a = i === "ArrowLeft" ? "ArrowRight" : "ArrowLeft", o = n === "aside" ? i : a, s = n === "aside" ? a : i, c = e.shiftKey ? 64 : 16, l;
		switch (e.key) {
			case o:
				l = r.now + c;
				break;
			case s:
				l = r.now - c;
				break;
			case "Home":
				l = r.min;
				break;
			case "End":
				l = r.max;
				break;
			default: return;
		}
		e.preventDefault(), this.setWidth(n, l, r) && this.storeWidth(n);
	}
	resetWidth(e) {
		this.widthOf(e) !== void 0 && (this.setWidthOf(e, void 0), this.storeWidth(e), this.updateComplete.then(() => {
			let t = this.limitsOf(e)?.now;
			t && this.emitResize(e, Math.round(t));
		}));
	}
	syncResize() {
		let e = [];
		for (let t of this.renderRoot.querySelectorAll(".resize")) {
			let n = this.edgeOf(t), r = this.widthOf(n);
			if (this.dragging === n && r) {
				e.push(() => t.setAttribute("aria-valuenow", String(r)));
				continue;
			}
			let i = this.limitsOf(n);
			i && e.push(() => {
				t.setAttribute("aria-valuenow", String(Math.round(i.now))), t.setAttribute("aria-valuemin", String(Math.round(i.min))), t.setAttribute("aria-valuemax", String(Math.round(Math.min(i.max, 1e6))));
			});
		}
		return () => {
			for (let t of e) t();
		};
	}
	render() {
		let e = !this.narrow && this.hasSidebar, t = this.showHeader, n = this.asideLabel || this.t("sidePanel"), r = this.has("aside") && !this.asideOverlay && this.asideOpen, i = this.has("nav-panel") && !this.narrow && !this.navPanelCollapsed, a = t && this.navRow ? Y : "0px", o = t ? "calc(var(--_bk-shell-app-hh) + var(--_bk-shell-app-nav-row) + var(--bk-safe-top))" : "var(--bk-safe-top)", s = this.bottomNav ? "" : this.has("statusbar") ? "statusbar" : this.has("footer") ? "footer" : "content", l = c`<footer class="footer ${s === "footer" ? "edge" : ""}" part="footer" role="contentinfo" ?hidden=${!this.has("footer")}><div class="footer-inner"><slot name="footer"></slot></div></footer>`, T = {
			"--_bk-shell-app-nav-row": a,
			"--_bk-shell-app-top": o,
			"--_bk-shell-app-bottom": `${this.statusbarHeight + this.bottomNavHeight}px`,
			"--_bk-shell-app-bottom-nav": `${this.bottomNavHeight}px`,
			"--bk-shell-app-sticky-top": o,
			"--bk-shell-app-sticky-bottom": `${this.statusbarHeight + this.bottomNavHeight}px`
		};
		return c`<div class="shell" style=${u(T)}>
      <a class="skip" part="skip-link" href="#main" @click=${this.onSkip}>${this.skipLabel || this.t("skipToContent")}</a>
      ${this.loader.visible ? c`<div class="busy" part="busy" aria-hidden="true"></div>` : A}
      <div class="banner ${this.headerWidth}" part="banner" ?hidden=${!this.has("banner")}><slot name="banner"></slot></div>
      ${t ? this.renderHeader() : A}
      <div class="body ${e ? "" : "no-sidebar"} ${i ? "has-nav-panel" : ""} ${r ? "has-aside" : ""} ${t || this.has("banner") ? "" : "no-header"}">
        ${e ? this.renderSidebar() : A}
        ${i ? c`<div class="nav-panel" part="nav-panel" id="nav-panel" style=${u(this.widthVars("nav-panel"))}><slot name="nav-panel"></slot></div>${this.renderResize("nav-panel")}` : A}
        <div class="content ${s === "content" ? "edge" : ""}" part="content">
          <main id="main" part="main" tabindex="-1" aria-busy=${this.busy ? "true" : A}><div class="main-inner"><slot></slot></div></main>
          ${l}
        </div>
        ${r ? c`<aside class="aside" part="aside" id="aside" aria-label=${n} style=${u(this.widthVars("aside"))}><slot name="aside"></slot></aside>` : A}
        ${r && this.asideResizable ? this.renderResize("aside") : A}
      </div>
      <div class="statusbar ${s === "statusbar" ? "edge" : ""}" part="statusbar" ?hidden=${!this.has("statusbar")}><slot name="statusbar"></slot></div>
      ${this.bottomNav ? this.renderBottomNav() : A}
      ${this.renderNavDrawer()}
      ${this.has("aside") ? this.renderAsideDrawer(n) : A}
      ${this.has("nav-panel") ? this.renderNavPanelDrawer() : A}
      ${this.edgeMoves.length ? S(this.edgeMenuLabel, this.edgeMoves) : A}
    </div>`;
	}
};
e("bk-shell-app", $);
export { B as n, $ as t };
