import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/style-map-DHxavLGf.js";
import { s as o } from "./chunks/anchor-C9wLKZen.js";
import { t as s } from "./chunks/i18n-1ETkcsDi.js";
import { n as c, r as l } from "./chunks/events-DQ4e9cPN.js";
import { t as u } from "./chunks/state-AHewhyNZ.js";
import { t as d } from "./chunks/styles-DGcyDZbc.js";
import "./bk-drawer.js";
import "./chunks/bk-icon-BAW6f1lK.js";
import "./bk-icon-button.js";
import "./bk-nav-item.js";
// dist/components/bk-app-shell.js
var f = class extends ToggleEvent {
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
}, p = [
	"sidebar-header",
	"nav",
	"sidebar",
	"sidebar-footer",
	"drawer"
], m = [
	"sidebar-header",
	"sidebar",
	"sidebar-footer"
], h = /* @__PURE__ */ new Set([
	"bk-pane",
	"bk-split",
	"bk-columns"
]), g = /* @__PURE__ */ new Set(["bk-section", "bk-hero"]), _ = /* @__PURE__ */ new Set([
	"style",
	"script",
	"template",
	"link",
	"meta"
]), v = class extends e {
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
			reflect: !0
		},
		workspace: {
			type: Boolean,
			reflect: !0
		},
		sections: {
			type: Boolean,
			reflect: !0
		},
		asideOverlay: {
			type: Boolean,
			reflect: !0,
			attribute: "aside-overlay"
		},
		skipLabel: { attribute: "skip-label" },
		asideLabel: { attribute: "aside-label" },
		asideResizeLabel: { attribute: "aside-resize-label" },
		asideDrawerOpen: { state: !0 },
		statusbarHeight: { state: !0 }
	};
	i18n = new s(this);
	used = /* @__PURE__ */ new Set();
	authored;
	fromState = /* @__PURE__ */ new Set();
	persisted = {
		sidebarCollapsed: this.persistedFlag("sidebarCollapsed", ""),
		asideOpen: this.persistedFlag("asideOpen", ".aside")
	};
	authoredWidth;
	storedWidth = new u(this, () => this.persistKey && `app-shell:${this.persistKey}.aside-width`, { onChange: (e) => {
		this.authoredWidth ??= this.asideWidth ?? null, this.asideWidth = typeof e == "number" ? e : this.authoredWidth ?? void 0;
	} });
	draggingAside = !1;
	resizeObserver;
	children$ = new MutationObserver(() => this.requestUpdate());
	asideTriggers = [];
	sidebarTriggers = [];
	persistedFlag(e, t) {
		return new u(this, () => this.persistKey && `app-shell:${this.persistKey}${t}`, { onChange: (t) => {
			this.authored ??= {
				sidebarCollapsed: this.sidebarCollapsed,
				asideOpen: this.asideOpen
			};
			let n = typeof t == "boolean" ? t : this.authored[e];
			n !== this[e] && this.fromState.add(e), this[e] = n;
		} });
	}
	constructor() {
		super(), this.sidebarCollapsed = !1, this.breakpoint = 900, this.asideBreakpoint = 1200, this.asideOpen = !1, this.asideResizable = !1, this.navigationOpen = !1, this.narrow = !1, this.asideOverlay = !1, this.workspace = !1, this.sections = !1, this.asideDrawerOpen = !1, this.statusbarHeight = 0, this.addEventListener("click", this.onHostClick);
	}
	connectedCallback() {
		super.connectedCallback(), this.children$.observe(this, {
			childList: !0,
			attributes: !0,
			attributeFilter: ["slot"]
		}), typeof ResizeObserver < "u" && (this.resizeObserver ??= new ResizeObserver(this.onResize), this.resizeObserver.observe(this), this.hasUpdated && this.observeStatusbar());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.children$.disconnect(), this.navContent.disconnect(), this.resizeObserver?.disconnect(), cancelAnimationFrame(this.fitFrame);
	}
	static styles = [d, t`
    :host {
      --_vh: var(--bk-app-viewport-height); /* the screen the shell fills: the viewport, or a frame that sets the token */
      --_hh: var(--bk-height-header);
      --_pad: var(--bk-app-region-padding);
      --_main-start: var(--bk-app-page-padding-block-start);
      --_main-end: var(--bk-app-page-padding-block-end);
      --_main-inline: var(--bk-app-page-padding-inline);
      /* Block padding of the brand rows: a control-high first row sits centred in the header band, however many rows follow. */
      --_band-pad: max(0px, calc((var(--_hh) - var(--bk-control-md)) / 2));
      /* Rail icons sit exactly where they sit in the expanded nav, under the toggle button */
      --_sw-rail: var(--bk-app-rail-width,
        calc(2 * (var(--_pad) + var(--bk-nav-item-padding, var(--bk-row-pad-inline))) + var(--bk-nav-item-icon-size, var(--bk-icon-sm))));
      /* The box in the rail that icons and marks are centred in. It is fixed, so they don't move while the sidebar changes width. */
      --_rail-box: calc(var(--_sw-rail) - 2 * var(--_pad));
      --_sw: var(--bk-width-sidebar);
      display: block; min-height: var(--_vh);
      background: var(--bk-app-bg); color: var(--bk-text);
    }
    :host([sidebar-collapsed]:not([narrow])) { --_sw: var(--_sw-rail); }
    :host([narrow]) {
      --_main-start: var(--bk-app-page-padding-narrow); --_main-end: var(--bk-app-page-padding-narrow); --_main-inline: var(--bk-app-page-padding-narrow);
      --_pad: var(--bk-app-region-padding-narrow, var(--bk-app-region-padding));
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
      position: sticky; top: 0; z-index: var(--bk-z-sticky); height: var(--_hh);
      background: var(--bk-app-header-bg, var(--bk-app-bg));
      backdrop-filter: var(--bk-app-header-backdrop, none); -webkit-backdrop-filter: var(--bk-app-header-backdrop, none);
      border-block-end: var(--bk-border-width) solid var(--bk-app-header-border);
      box-shadow: var(--bk-app-header-shadow, none);
    }
    .header-inner {
      display: flex; align-items: center; gap: var(--bk-app-header-gap); height: 100%;
      max-width: var(--bk-app-frame-width); margin-inline: auto; padding-inline: var(--_pad);
    }
    /* In an installed app whose window controls sit over the page (window controls overlay: a PWA,
       Electron's titleBarOverlay) the header is the title bar: it drags the window, is as tall as the
       title bar area at least, and keeps clear of the controls. Elsewhere the env() values are unset,
       so nothing changes. What sits in the header stays clickable. */
    .header { -webkit-app-region: drag; app-region: drag; height: max(var(--_hh), env(titlebar-area-height, 0px)); }
    .header-inner {
      padding-inline-start: max(var(--_pad), env(titlebar-area-x, 0px));
      padding-inline-end: max(var(--_pad), calc(100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw)));
    }
    .header-inner ::slotted(*), .header-inner button { -webkit-app-region: no-drag; app-region: no-drag; }
    .header-start { display: flex; align-items: center; gap: var(--bk-app-header-gap); min-width: 0; flex: 1; }
    .header.has-nav .header-start { flex: none; }
    .nav { display: flex; align-items: center; flex: 1; min-width: 0; margin-inline-start: var(--bk-app-nav-offset); }
    .header-end { display: flex; align-items: center; gap: var(--bk-app-header-end-gap); flex: none; }
    .toggle { flex: none; }

    .body {
      display: grid; grid-template-columns: var(--_sw) minmax(0, 1fr) auto; align-items: start;
      max-width: var(--bk-app-frame-width); width: 100%; margin-inline: auto;
      /* The screen without header and status bar: what sidebar and aside fill, and the least the content takes. */
      --_area: calc(var(--_vh) - var(--_top) - var(--_bottom));
      transition: grid-template-columns var(--bk-duration) var(--bk-ease);
    }
    /* Without a sidebar the body runs edge to edge: sections and the page width hold the content. */
    .body.no-sidebar { grid-template-columns: minmax(0, 1fr) auto; max-width: none; }

    .sidebar, .aside, .aside-resize {
      position: sticky; top: var(--_top); height: var(--_area);
      overflow-x: hidden; overscroll-behavior: contain;
    }
    /* A brand lines up with the nav below it: the mark sits over the icons. */
    .sidebar, bk-drawer.start {
      --bk-nav-rail-size: var(--_rail-box);
      --bk-brand-mark-box: var(--_rail-box);
    }
    .sidebar {
      display: flex; flex-direction: column; background: var(--bk-app-sidebar-bg);
      border-inline-end: var(--bk-border-width) solid var(--bk-app-sidebar-border);
    }
    .sidebar-header { flex: none; display: flex; align-items: center; min-height: var(--_hh); padding: var(--_band-pad) var(--_pad); }
    .sidebar-scroll { position: relative; flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: thin; padding: var(--_pad); display: flex; flex-direction: column; }
    .sidebar-header:not([hidden]) + .sidebar-scroll { padding-top: 0; }
    .sidebar-footer { flex: none; padding: var(--bk-app-bar-padding-block) var(--_pad); border-block-start: var(--bk-border-width) solid var(--bk-app-sidebar-border); }
    .sidebar-toggle { flex: none; display: flex; padding: var(--bk-app-bar-padding-block) var(--_pad); }
    .sidebar-footer:not([hidden]) + .sidebar-toggle { padding-top: 0; }
    .sidebar-footer ::slotted(bk-icon-button[data-sidebar-toggle]) { margin-block-start: var(--bk-app-bar-padding-block); }
    .sidebar-toggle-button { flex: 1; min-width: 0; }
    :host([sidebar-collapsed]) .sidebar-toggle-button { flex: none; inline-size: var(--_rail-box); }

    .aside {
      width: var(--_aw); overflow-y: auto; padding: var(--bk-app-aside-padding);
      background: var(--bk-app-aside-bg, var(--bk-app-bg));
      border-inline-start: var(--bk-border-width) solid var(--bk-app-aside-border, var(--bk-line));
    }
    :host([aside-resizable]) .aside { min-width: var(--bk-app-aside-min); max-width: var(--bk-app-aside-max); }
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
    .aside-resize:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([resizing]) { cursor: col-resize; user-select: none; -webkit-user-select: none; }
    :host([resizing]) ::slotted(*) { pointer-events: none; }

    /* Flat by default; an app that sets its work area apart (the backend of a CMS) gives it a background and a corner. */
    .content {
      min-width: 0; min-height: var(--_area); display: flex; flex-direction: column;
      background: var(--bk-app-content-bg, transparent); border-start-start-radius: var(--bk-app-content-radius, 0px);
    }
    main { flex: 1; padding: var(--_main-start) var(--_main-inline) var(--_main-end); scroll-margin-top: var(--bk-app-shell-sticky-top); outline: none; min-width: 0; }
    .main-inner { max-width: var(--bk-width-page); margin-inline: auto; }
    /* The page's own stack separates page parts (header, toolbar, cards) as components; stacks inside it keep the flow. */
    :host(:not([workspace])) .main-inner ::slotted(bk-stack) { gap: var(--bk-app-page-gap); }
    /* A page of sections: each section runs edge to edge and holds its content in its width, with the
       page padding beside it (like the footer). <main> adds no padding and no page width. */
    :host([sections]) main { padding: 0; }
    :host([sections]) .main-inner { max-width: none; }
    :host([sections]) .main-inner ::slotted(bk-section) { --bk-section-padding-inline: var(--_main-inline); }
    :host([sections]) .main-inner ::slotted(bk-hero) { --bk-hero-padding-inline: var(--_main-inline); }
    /* The footer is sections (bk-section), each a band of its own with the footer's line and spacing.
       Other content gets the same as one band in the page padding. */
    .footer-inner {
      display: flex; flex-direction: column;
      --bk-section-border: var(--bk-border-width) solid var(--bk-app-footer-border, var(--bk-line));
      --bk-section-padding-inline: var(--bk-app-footer-padding-inline, var(--_main-inline));
    }
    .footer-inner ::slotted(:not(bk-section)) {
      padding: var(--bk-app-footer-padding-block) var(--bk-app-footer-padding-inline, var(--_main-inline));
      border-block-start: var(--bk-section-border);
    }
    :host([workspace]) .footer { flex: none; }
    .footer {
      background: var(--bk-app-footer-bg, transparent);
      font-size: var(--bk-app-bar-font-size); color: var(--bk-app-bar-fg, var(--bk-text-muted));
    }
    .statusbar {
      position: sticky; bottom: 0; z-index: var(--bk-z-sticky); display: flex; align-items: center; gap: var(--bk-app-statusbar-gap);
      padding: var(--bk-app-bar-padding-block) var(--bk-app-statusbar-padding-inline);
      background: var(--bk-app-statusbar-bg, var(--bk-app-bg)); border-block-start: var(--bk-border-width) solid var(--bk-app-statusbar-border);
      font-size: var(--bk-app-bar-font-size); color: var(--bk-app-bar-fg, var(--bk-text-muted));
      /* A bk-bar in the status bar keeps its facts as far apart as the bar keeps its items. */
      --bk-bar-gap: var(--bk-app-statusbar-gap);
    }

    /* Workspace: the shell is the viewport, content scrolls inside */
    :host([workspace]) { display: flex; flex-direction: column; height: var(--_vh); min-height: 0; overflow: hidden; }
    :host([workspace]) .banner, :host([workspace]) .header, :host([workspace]) .statusbar { flex: none; position: relative; }
    :host([workspace]) .body { flex: 1; min-height: 0; align-items: stretch; grid-template-rows: minmax(0, 1fr); }
    :host([workspace]) .sidebar, :host([workspace]) .aside, :host([workspace]) .aside-resize { position: relative; top: 0; height: auto; min-height: 0; }
    :host([workspace]) .content { min-height: 0; overflow: hidden; }
    /* Scroll containers are also containing blocks: absolute content (sr-only text) must not escape them and scroll the page. */
    :host([workspace]) main { position: relative; padding: 0; min-height: 0; display: flex; flex-direction: column; overflow: auto; }
    :host([workspace]) .main-inner { max-width: none; margin: 0; flex: 1; min-height: 0; display: flex; flex-direction: column; }
    /* A bk-pane directly in the main content is the page: it fills <main> with the page padding and gap, its content scrolls inside. */
    /* Through the pane's tokens, so a pane may still set its own (a tool view edge to edge: --bk-pane-padding: 0). */
    :host([workspace]) .main-inner ::slotted(bk-pane) { flex: 1; min-height: 0; --bk-pane-padding: var(--_main-start) var(--_main-inline) var(--_main-end); --bk-pane-gap: var(--bk-app-page-gap); --bk-pane-content-width: var(--bk-width-page); --bk-pane-stack-gap: var(--bk-app-page-gap); }
    /* Split and columns fill <main> edge to edge. */
    :host([workspace]) .main-inner ::slotted(bk-split), :host([workspace]) .main-inner ::slotted(bk-columns) { flex: 1; min-height: 0; }

    /* Drawers: bk-drawer gives surface, motion and modality; here they have square corners and a line only towards the page. */
    bk-drawer { --bk-drawer-radius: 0px; --bk-drawer-size: min(var(--bk-app-drawer-width), calc(100vw - var(--bk-space-12))); }
    bk-drawer.end { --bk-drawer-size: min(var(--_aw), calc(100vw - var(--bk-space-12))); }
    bk-drawer::part(dialog) { border-width: 0; }
    bk-drawer.start::part(dialog) { border-inline-end-width: var(--bk-border-width); }
    bk-drawer.end::part(dialog) { border-inline-start-width: var(--bk-border-width); }
    .drawer-content { flex: 1; min-height: 0; display: flex; flex-direction: column; }
    .drawer-head { display: flex; align-items: center; gap: var(--bk-space-2); flex: none; min-height: var(--_hh); padding: var(--_band-pad) var(--_pad); }
    .drawer-head .grow { flex: 1; min-width: 0; display: flex; align-items: center; }
    .drawer-body { position: relative; flex: 1; overflow-y: auto; padding: 0 var(--_pad) var(--_pad); display: flex; flex-direction: column; gap: var(--bk-app-drawer-gap); }
    bk-drawer.end .drawer-head { padding-inline: var(--bk-app-aside-padding); }
    bk-drawer.end .drawer-body { padding: 0 var(--bk-app-aside-padding) var(--bk-app-aside-padding); }
    .drawer-footer { flex: none; padding: var(--bk-app-bar-padding-block) var(--_pad); border-block-start: var(--bk-border-width) solid var(--bk-layer-modal-border); }
    /* The rail and drawers clip: keyboard rings of their own buttons go inside */
    .sidebar bk-icon-button, bk-drawer bk-icon-button { --bk-icon-button-focus-offset: var(--bk-focus-offset-inset); }
    @media (forced-colors: active) {
      .header, .sidebar, .sidebar-footer, .aside, .statusbar, .footer-inner ::slotted(:not(bk-section)) { border-color: CanvasText; }
      .skip { border: var(--bk-border-width) solid CanvasText; }
    }
  `];
	t(e) {
		return this.i18n.t(e);
	}
	has(e) {
		return this.used.has(e);
	}
	get hasSidebar() {
		return m.some((e) => this.has(e));
	}
	get hasDrawer() {
		return [
			"nav",
			"sidebar",
			"sidebar-footer",
			"drawer"
		].some((e) => this.has(e));
	}
	get hasHeaderContent() {
		return [
			"header",
			"nav",
			"header-end"
		].some((e) => this.has(e));
	}
	get showHeader() {
		return this.hasHeaderContent || this.narrow && this.hasDrawer;
	}
	slotOf(e) {
		return [...this.children].find((t) => t.contains(e))?.getAttribute("slot") ?? "";
	}
	get placedToggles() {
		let e = [...this.querySelectorAll("[data-sidebar-toggle]")];
		return {
			all: e,
			inHeader: e.some((e) => [
				"header",
				"nav",
				"header-end"
			].includes(this.slotOf(e)))
		};
	}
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
			if (!t.target.classList.contains("statusbar")) {
				cancelAnimationFrame(this.fitFrame), this.fitFrame = requestAnimationFrame(() => this.applyWidth());
				continue;
			}
			let e = Math.round(t.borderBoxSize?.[0]?.blockSize ?? t.contentRect.height);
			cancelAnimationFrame(this.sizeFrame), this.sizeFrame = requestAnimationFrame(() => this.statusbarHeight = e);
		}
	};
	sizeFrame = 0;
	fitFrame = 0;
	width = 0;
	navFitsFrom = 0;
	gaveWay = /* @__PURE__ */ new Set();
	get headerSlots() {
		return this.brandInHeader ? [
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
		return [...this.querySelectorAll("[data-header-priority]")].filter((t) => e.includes(this.slotOf(t))).map((e, t) => ({
			el: e,
			i: t,
			p: Number(e.dataset.headerPriority) || 1
		})).sort((e, t) => e.p - t.p || t.i - e.i).map((e) => e.el);
	}
	headerOverflow() {
		let e = this.renderRoot.querySelector(".header-inner");
		if (!e) return 0;
		let t = e.querySelector(".header-start"), n = 0;
		if (t) {
			let e = [...t.querySelectorAll("slot")].flatMap((e) => e.assignedElements()), r = e.map((e) => e.getBoundingClientRect().width).filter((e) => e > 0), i = parseFloat(getComputedStyle(t).columnGap) || 0;
			n = r.reduce((e, t) => e + t, 0) + i * Math.max(0, r.length - 1) - t.clientWidth, e.some((e) => e.truncated === !0) && (n = Math.max(n, 2));
		}
		let r = e.querySelector(".nav"), i = r ? r.scrollWidth - r.clientWidth : 0, a = [...e.children].filter((e) => !e.hidden).at(-1), o = e.getBoundingClientRect().right - (parseFloat(getComputedStyle(e).paddingInlineEnd) || 0), s = a ? a.getBoundingClientRect().right - o : 0;
		return Math.max(s, Math.max(0, n) + Math.max(0, i));
	}
	fitHeader() {
		for (let e of this.gaveWay) e.hidden = !1;
		this.gaveWay.clear();
		let e = this.optionalItems.filter((e) => !e.hidden);
		for (let t of e) {
			if (this.headerOverflow() <= 1) break;
			t.hidden = !0, this.gaveWay.add(t);
		}
	}
	applyWidth() {
		if (!this.width) return;
		this.fitHeader();
		let e = this.renderRoot.querySelector(".nav"), t = e ? e.scrollWidth - e.clientWidth : 0;
		if (e && t > 1) {
			let n = e.parentElement.getBoundingClientRect().width;
			this.navFitsFrom = n < this.width - 1 ? Infinity : Math.ceil(this.width + t);
		}
		let n = this.width < Math.max(this.breakpoint, this.navFitsFrom), r = this.width < this.asideBreakpoint;
		n !== this.narrow && (this.narrow = n), r !== this.asideOverlay && (this.asideOverlay = r);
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
		this.dispatchEvent(new f(e, t));
	}
	willUpdate(e) {
		super.willUpdate(e);
		let t = /* @__PURE__ */ new Set(), n = !1, r = 0, i = !1;
		for (let e of this.childNodes) if (e instanceof Element) {
			let a = e.getAttribute("slot") || "default";
			if (t.add(a), a !== "default" || _.has(e.localName)) continue;
			h.has(e.localName) && (n = !0), g.has(e.localName) ? r++ : i = !0;
		} else e.nodeType === Node.TEXT_NODE && e.textContent?.trim() && (t.add("default"), i = !0);
		this.used = t, n !== this.workspace && (this.workspace = n);
		let a = !n && !i && r > 0;
		a !== this.sections && (this.sections = a), (e.has("breakpoint") || e.has("asideBreakpoint")) && this.applyWidth(), !this.narrow && this.navigationOpen && (this.navigationOpen = !1), !this.asideOverlay && this.asideDrawerOpen && (this.asideDrawerOpen = !1);
	}
	updated(e) {
		super.updated(e);
		for (let t of ["sidebarCollapsed", "asideOpen"]) e.has(t) && e.get(t) !== void 0 && !this.fromState.has(t) && this.persisted[t].set(this[t]);
		this.fromState.clear(), this.syncNavs(), e.has("narrow") && e.get("narrow") !== void 0 && (this.fitHeader(), requestAnimationFrame(() => this.applyWidth())), this.observeNav();
		let t = this.renderRoot.querySelector(".header .toggle");
		t && o(t, this.narrow ? {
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
		}), this.syncToggleLook(), this.asideResizable && this.syncAsideResize();
	}
	syncToggleLook() {
		let { icon: e, label: t } = this.toggleLook;
		for (let n of this.sidebarTriggers) n.localName === "bk-icon-button" && Object.assign(n, {
			icon: e,
			label: t
		}), n.localName === "bk-nav-item" && (n.icon = e, n.textContent !== t && (n.textContent = t)), n.hidden = this.narrow && this.slotOf(n) === "sidebar-footer";
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return await Promise.all([...this.renderRoot.querySelectorAll("bk-drawer")].map((e) => e.updateComplete)), e;
	}
	firstUpdated() {
		this.observeStatusbar();
	}
	observeNav() {
		let e = this.renderRoot.querySelector(".nav");
		e && this.resizeObserver?.observe(e), this.navContent.disconnect();
		let t = this.headerSlots;
		for (let e of this.children) t.includes(e.getAttribute("slot") ?? "") ? this.resizeObserver?.observe(e) : e.getAttribute("slot") !== "nav" && this.resizeObserver?.unobserve(e);
		for (let t of this.children) t.getAttribute("slot") === "nav" && (e ? this.resizeObserver?.observe(t) : this.resizeObserver?.unobserve(t), !e && this.navFitsFrom && this.navContent.observe(t, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}));
	}
	navContent = new MutationObserver(() => {
		this.navFitsFrom = 0, this.applyWidth();
	});
	observeStatusbar() {
		let e = this.renderRoot.querySelector(".statusbar");
		e && this.resizeObserver?.observe(e);
	}
	syncNavs() {
		let e = this.sidebarCollapsed && !this.narrow, t = this.renderRoot.querySelector(".sidebar-toggle-button");
		t && (t.collapsed = e, o(t, { expanded: !this.sidebarCollapsed }));
		for (let t of this.children) {
			let n = t.getAttribute("slot") ?? "";
			if (!p.includes(n)) continue;
			let r = [...t.matches("bk-nav, bk-brand") ? [t] : [], ...t.querySelectorAll("bk-nav, bk-brand")];
			for (let t of r) t.localName === "bk-nav" && (t.drawer = this.narrow), t.collapsed = e && m.includes(n);
		}
	}
	syncTriggers(e, t, n) {
		let r = [...this.querySelectorAll(`[${e}]`)];
		for (let e of t) r.includes(e) || o(e, {
			expanded: null,
			haspopup: null
		});
		if (n) for (let e of r) o(e, n);
		return r;
	}
	onNavDrawerOpen(e) {
		this.focusDrawer(e.currentTarget, () => {
			for (let e of this.children) {
				if (!p.includes(e.getAttribute("slot") ?? "")) continue;
				let t = e.matches("[current]") ? e : e.querySelector("[current]");
				if (t instanceof HTMLElement) return t;
			}
			return null;
		}), l(this, "open");
	}
	focusDrawer(e, t = () => null) {
		(t() ?? e.querySelector(".drawer-head bk-icon-button"))?.focus();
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
		this.navigationOpen &&= !1, l(this, "close");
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
		let e = this.placedToggles, t = this.narrow ? this.hasDrawer && !e.inHeader : this.hasSidebar && !e.all.length, { icon: i, label: a } = this.toggleLook, o = !this.narrow && this.has("nav");
		return n`<header class="header ${o ? "has-nav" : ""}" part="header" role="banner">
      <div class="header-inner">
        ${t ? n`<bk-icon-button class="toggle" part="toggle" icon=${i} label=${a} @click=${this.onHeaderToggle}></bk-icon-button>` : r}
        <div class="header-start">${this.brandInHeader ? n`<slot name="sidebar-header"></slot>` : n`<slot name="header"></slot>`}</div>
        ${o ? n`<div class="nav"><slot name="nav"></slot></div>` : r}
        <div class="header-end" ?hidden=${!this.has("header-end")}><slot name="header-end"></slot></div>
      </div>
    </header>`;
	}
	renderSidebar() {
		let e = !this.hasHeaderContent && !this.placedToggles.all.length, { icon: t, label: i } = this.toggleLook;
		return n`<div class="sidebar" part="sidebar">
      <div class="sidebar-header" ?hidden=${!this.has("sidebar-header")}><slot name="sidebar-header"></slot></div>
      <div class="sidebar-scroll"><slot name="sidebar"></slot></div>
      <div class="sidebar-footer" ?hidden=${!this.has("sidebar-footer")}><slot name="sidebar-footer"></slot></div>
      ${e ? n`<div class="sidebar-toggle"><bk-nav-item class="sidebar-toggle-button" part="sidebar-toggle" role="none" icon=${t} @click=${() => this.toggleSidebar()}>${i}</bk-nav-item></div>` : r}
    </div>`;
	}
	renderNavDrawer() {
		let e = this.narrow;
		return n`<bk-drawer class="start" placement="start" bare exportparts="dialog:drawer" heading=${this.t("mainNavigation")} .open=${this.navigationOpen}
        @click=${this.onNavDrawerClick} @open=${this.onNavDrawerOpen} @close=${this.onNavDrawerClose}>
      <div class="drawer-content">
        <div class="drawer-head">
          <div class="grow">${e && !this.brandInHeader ? n`<slot name="sidebar-header"></slot>` : r}</div>
          <bk-icon-button icon="close" label=${this.t("closeNavigation")} @click=${() => this.hideNavigation()}></bk-icon-button>
        </div>
        <div class="drawer-body">${e ? n`<slot name="nav"></slot><slot name="sidebar"></slot><slot name="drawer"></slot>` : r}</div>
        <div class="drawer-footer" ?hidden=${!this.has("sidebar-footer")}>${e ? n`<slot name="sidebar-footer"></slot>` : r}</div>
      </div>
    </bk-drawer>`;
	}
	renderAsideDrawer(e) {
		return n`<bk-drawer class="end" placement="end" bare exportparts="dialog:aside-drawer" heading=${e} .open=${this.asideDrawerOpen}
        @open=${(e) => this.focusDrawer(e.currentTarget)} @close=${this.onAsideDrawerClose}>
      <div class="drawer-content">
        <div class="drawer-head"><div class="grow"></div>
          <bk-icon-button icon="close" label=${this.t("closePanel")} @click=${() => this.toggleAside(!1)}></bk-icon-button>
        </div>
        <div class="drawer-body">${this.asideOverlay ? n`<slot name="aside"></slot>` : r}</div>
      </div>
    </bk-drawer>`;
	}
	renderAsideResize() {
		return n`<div class="aside-resize" part="aside-resize" role="separator" tabindex="0" aria-orientation="vertical"
        aria-controls="aside" aria-label=${this.asideResizeLabel || this.t("resizePanel")}
        @pointerdown=${this.onResizeStart} @keydown=${this.onResizeKey} @dblclick=${this.resetAsideWidth}></div>`;
	}
	asideLimits() {
		let e = this.renderRoot.querySelector(".aside");
		if (!e) return null;
		let t = getComputedStyle(e), n = parseFloat(t.minWidth) || 0;
		return {
			min: n,
			max: Math.max(n, parseFloat(t.maxWidth) || Infinity),
			now: e.getBoundingClientRect().width
		};
	}
	setAsideWidth(e, t) {
		let n = Math.round(Math.min(t.max, Math.max(t.min, e)));
		return n !== this.asideWidth && (this.asideWidth = n, c(this, "resize", { width: n }), !0);
	}
	onResizeStart(e) {
		if (e.button !== 0 || this.draggingAside) return;
		let t = this.asideLimits();
		if (!t) return;
		e.preventDefault();
		let n = e.currentTarget, r = this.matches(":dir(rtl)") ? 1 : -1, i = this.asideWidth, a = t.now, o = !0;
		try {
			n.setPointerCapture(e.pointerId);
		} catch {
			o = !1;
		}
		let s = o ? n : window;
		this.draggingAside = !0, this.toggleAttribute("resizing", !0);
		let l = null, u = 0, d = !1, f = () => {
			u = 0, l === null || d || (this.setAsideWidth(a + r * (l - e.clientX), t), l = null);
		}, p = (t) => {
			let n = t;
			n.pointerId === e.pointerId && (l = n.clientX, u ||= requestAnimationFrame(f));
		}, m = () => {
			this.draggingAside && (s.removeEventListener("pointermove", p), s.removeEventListener("pointerup", m), s.removeEventListener("pointercancel", m), n.removeEventListener("lostpointercapture", m), window.removeEventListener("keydown", h, !0), u && cancelAnimationFrame(u), d || f(), this.draggingAside = !1, this.toggleAttribute("resizing", !1), !d && this.asideWidth !== i && this.storedWidth.set(this.asideWidth));
		}, h = (t) => {
			t.key === "Escape" && (t.preventDefault(), t.stopPropagation(), d = !0, this.asideWidth = i, c(this, "resize", { width: i ?? a }), m(), o && n.hasPointerCapture(e.pointerId) && n.releasePointerCapture(e.pointerId));
		};
		s.addEventListener("pointermove", p, { passive: !0 }), s.addEventListener("pointerup", m, { passive: !0 }), s.addEventListener("pointercancel", m, { passive: !0 }), o && n.addEventListener("lostpointercapture", m, { once: !0 }), window.addEventListener("keydown", h, !0);
	}
	onResizeKey(e) {
		if (this.draggingAside) return;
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
			e && c(this, "resize", { width: Math.round(e) });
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
		let e = !this.narrow && this.hasSidebar, t = this.showHeader, i = this.asideLabel || this.t("sidePanel"), o = this.has("aside") && !this.asideOverlay && this.asideOpen, s = t ? "var(--bk-height-header)" : "0px", c = n`<footer class="footer" part="footer" role="contentinfo" ?hidden=${!this.has("footer")}><div class="footer-inner"><slot name="footer"></slot></div></footer>`, l = {
			"--_top": s,
			"--_bottom": `${this.statusbarHeight}px`,
			"--bk-app-shell-sticky-top": s,
			"--_aw": this.asideWidth ? `${this.asideWidth}px` : "var(--bk-width-panel)"
		};
		return n`<div class="shell" style=${a(l)}>
      <a class="skip" part="skip-link" href="#main" @click=${this.onSkip}>${this.skipLabel || this.t("skipToContent")}</a>
      <div class="banner" part="banner" ?hidden=${!this.has("banner")}><slot name="banner"></slot></div>
      ${t ? this.renderHeader() : r}
      <div class="body ${e ? "" : "no-sidebar"}">
        ${e ? this.renderSidebar() : r}
        <div class="content" part="content">
          <main id="main" part="main" tabindex="-1"><div class="main-inner"><slot></slot></div></main>
          ${c}
        </div>
        ${o ? n`<aside class="aside" part="aside" id="aside" aria-label=${i}><slot name="aside"></slot></aside>` : r}
        ${o && this.asideResizable ? this.renderAsideResize() : r}
      </div>
      <div class="statusbar" part="statusbar" ?hidden=${!this.has("statusbar")}><slot name="statusbar"></slot></div>
      ${this.renderNavDrawer()}
      ${this.has("aside") ? this.renderAsideDrawer(i) : r}
    </div>`;
	}
};
i("bk-app-shell", v);
export { f as AppShellToggleEvent, v as BkAppShell };
