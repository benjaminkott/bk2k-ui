import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/resolve-length-CoBb_GtV.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/host-vars-DTKbhBPu.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/external-AspOV3Hn.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { c as a, l as o, t as s } from "./chunks/i18n-C25ICsGB.js";
import { o as c, t as l } from "./chunks/anchor-CNX3nt2F.js";
import { a as u, i as d, t as f } from "./chunks/define-CWjK4kmD.js";
import { t as p } from "./chunks/link-B4wBIz9J.js";
import { i as m } from "./chunks/events-CslF_ewR.js";
import { t as h } from "./chunks/state-D6tbJjnn.js";
import { S as g, o as _, t as v, x as y, y as b } from "./chunks/styles-R5Ao6OjN.js";
import { navDrop as x, navLook as S } from "./bk-nav-item.js";
import "./chunks/bk-icon-DJmsIw8J.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/group-RW5fFMy-.js";
import "./chunks/label-cokyRPHN.js";
// dist/i18n/parts/load/components/bk-nav-group.js
o("en", "components/bk-nav-group", { navGroupToggle: "{label} items" }), a("components/bk-nav-group", { de: () => import("./chunks/bk-nav-group-BfmJun5G.js") });
// dist/components/bk-nav-group.js
var C = 0, w, T = 200, E = 150, D = class extends n {
	static properties = {
		label: {},
		icon: { reflect: !0 },
		collapsible: {
			type: Boolean,
			reflect: !0
		},
		open: {
			type: Boolean,
			reflect: !0
		},
		collapsed: { type: Boolean },
		horizontal: { type: Boolean },
		nested: { type: Boolean },
		persistKey: { attribute: "persist-key" },
		href: {},
		target: {},
		rel: {},
		current: {
			type: Boolean,
			reflect: !0
		},
		count: {},
		toggleLabel: { attribute: "toggle-label" },
		editing: {
			type: Boolean,
			reflect: !0
		},
		drop: { reflect: !0 },
		flyout: { state: !0 }
	};
	key = `bk-nav-group-${++C}`;
	timer;
	held = !1;
	keyboard = !1;
	hasCurrent = !1;
	hasEnd = !1;
	hasActions = !1;
	hasPanel = !1;
	hasItems = !0;
	hoverOpened = !1;
	i18n = new s(this);
	stopAnchor;
	observer = u(() => this.requestUpdate());
	authored;
	stored = new h(this, () => this.persistKey && `nav-group:${this.persistKey}`, { onChange: (e) => {
		this.authored ??= this.open, this.open = typeof e == "boolean" ? e : this.authored;
	} });
	links = new p(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.role = "listitem", this.editing = !1, this.label = "", this.collapsible = !1, this.open = !1, this.collapsed = !1, this.horizontal = !1, this.current = !1, this.nested = !1, this.flyout = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.nested = !!this.parentElement?.closest("bk-nav-group"), this.closest("bk-nav") && Object.assign(this, S(this)), this.observer.observe(this, {
			subtree: !0,
			childList: !0,
			attributes: !0,
			attributeFilter: ["current", "slot"]
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect(), clearTimeout(this.timer), this.stopAnchor?.(), this.stopAnchor = void 0, document.removeEventListener("pointerdown", this.onDocPointerDown, !0);
	}
	static styles = [
		v,
		b,
		_,
		g,
		y,
		x,
		r`
    :host {
      display: block; --_bk-nav-item-h: var(--bk-nav-item-height, calc(var(--bk-icon-md) + 1.5 * var(--bk-row-pad)));
      /* The indent this group gets from the groups around it; its own items go one level deeper. */
      --_bk-nav-group-base-indent: var(--_bk-nav-indent, 0px);
    }
    :host(:not(:first-child)) { margin-block-start: var(--bk-nav-group-gap, var(--bk-space-4)); }
    /* A nested group is a row of its parent's tree: no section gap. */
    :host(:state(nested)[icon]), :host(:state(nested)[href]), :host(:state(nested)[collapsible]) { margin-block-start: 0; }
    .heading {
      display: flex; align-items: center; gap: var(--bk-space-1); width: 100%;
      min-height: var(--bk-nav-group-label-height, var(--bk-control-sm)); margin: 0;
      padding: 0 var(--bk-nav-item-padding, var(--bk-row-pad-inline));
      padding-inline-start: calc(var(--bk-nav-item-padding, var(--bk-row-pad-inline)) + var(--_bk-nav-group-base-indent));
      font: inherit; font-size: var(--bk-nav-group-label-font-size, var(--bk-group-label-size, var(--bk-text-xs)));
      font-weight: var(--bk-nav-group-label-font-weight, var(--bk-group-label-weight, var(--bk-label-weight, var(--bk-weight-medium))));
      letter-spacing: var(--bk-nav-group-label-letter-spacing, var(--bk-group-label-tracking, var(--bk-label-tracking, normal))); text-transform: var(--bk-nav-group-label-transform, var(--bk-group-label-transform, var(--bk-label-transform, none))); font-family: var(--bk-font-label, inherit);
      color: var(--bk-nav-group-label-color, var(--bk-group-label-color, var(--bk-text-muted))); background: none; border: 0;
      border-radius: var(--bk-nav-item-radius, var(--bk-row-radius)); text-align: start;
    }
    /* Shared interaction states (interactive) with the nav tokens; the ring goes inside (clipping sidebar) */
    .interactive {
      --_bk-interactive-hover: var(--bk-nav-item-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-nav-item-pressed-bg, var(--bk-pressed));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    @media (hover: hover) { .interactive:hover { color: var(--bk-nav-item-hover-fg, var(--bk-text)); } }
    /* The ellipsis cuts the end of the label only: an accent above a capital (Ü in UPPERCASE) is never cut off at the top. */
    .text { min-width: 0; overflow-x: clip; overflow-y: visible; text-overflow: ellipsis; white-space: nowrap; }
    /* While renaming, the label is a field whose frame reaches out from the text: the text box does not clip it. */
    .heading.editing .text { overflow: visible; }
    .chevron { flex: none; --bk-icon-size: var(--bk-icon-sm); transition: rotate var(--bk-duration) var(--bk-ease); }
    :host(:not([open])) .chevron { rotate: -90deg; }
    :host(:not([open]):dir(rtl)) .chevron { rotate: 90deg; }

    /* Icon or link heading: looks like a nav item, items indented under it */
    :host([icon]) .heading, :host([href]) .heading, :host(:state(nested)[collapsible]) .heading {
      gap: var(--bk-nav-item-gap, var(--bk-row-gap)); min-height: var(--_bk-nav-item-h);
      font-size: var(--bk-nav-item-font-size, var(--bk-text-sm)); color: var(--bk-nav-item-fg, var(--bk-text-muted));
    }
    :host([icon]) .heading .text, :host([href]) .heading .text, :host(:state(nested)[collapsible]) .heading .text { flex: 1; }
    .icon { --bk-icon-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); color: var(--bk-nav-item-icon-color, var(--bk-text-muted)); }

    /* The heading row: the heading, its actions and (with href) the chevron button. */
    .head { position: relative; display: flex; align-items: center; border-radius: var(--bk-nav-item-radius, var(--bk-row-radius)); }
    .head > .heading { flex: 1; min-width: 0; }
    .end { display: inline-flex; align-items: center; flex: none; }
    .count { background: var(--bk-nav-count-bg, var(--bk-count-bg)); color: var(--bk-nav-count-fg, var(--bk-count-fg)); }
    /* A row with more than the heading (a link with a chevron, actions) takes hover and current as a whole. */
    .head.row > .heading { --_bk-interactive-hover: transparent; --_bk-interactive-pressed: transparent; }
    @media (hover: hover) {
      .head.row:hover { background: var(--bk-nav-item-hover-bg, var(--bk-hover)); }
      .head.row:hover > .heading { color: var(--bk-nav-item-hover-fg, var(--bk-text)); }
    }
    a.heading { text-decoration: none; cursor: pointer; }
    :host([current]) .head { background: var(--bk-nav-item-current-bg, var(--bk-current-bg)); }
    :host([current]) .head > .heading { color: var(--bk-nav-item-current-fg, var(--bk-current-fg)); }
    :host([current]) .head .icon { color: var(--bk-nav-item-current-icon-color, var(--bk-accent-text)); }
    :host([current]) .count { background: var(--bk-nav-count-current-bg, var(--bk-surface)); color: var(--bk-nav-count-current-fg, var(--bk-text)); }
    .toggle {
      flex: none; display: grid; place-items: center; align-self: stretch; inline-size: var(--bk-control-sm); padding: 0; margin: 0;
      border: 0; background: none; font: inherit; color: var(--bk-nav-item-icon-color, var(--bk-text-muted));
      border-radius: var(--bk-nav-item-radius, var(--bk-row-radius)); cursor: pointer;
    }
    .toggle .chevron { --bk-icon-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); }
    /* The toggle stays above the content of the row: a field in the label slot (rename in place) can reach over it with
       its frame, and the toggle must still take the pointer. */
    .toggle { position: relative; z-index: 1; }
    /* Without an icon the chevron is the lead: it takes the icon column, the name starts where item names start. */
    .toggle.lead {
      place-items: center start; inline-size: calc(var(--bk-nav-item-padding, var(--bk-row-pad-inline)) + var(--_bk-nav-group-base-indent) + var(--bk-nav-item-icon-size, var(--bk-icon-sm)) + var(--bk-nav-item-gap, var(--bk-row-gap)));
      padding-inline-start: calc(var(--bk-nav-item-padding, var(--bk-row-pad-inline)) + var(--_bk-nav-group-base-indent));
    }
    .head.lead > .heading { padding-inline-start: 0; }
    .actions { display: none; flex: none; align-items: center; gap: var(--bk-space-0); padding-inline-end: var(--bk-space-1); }
    .head:focus-within .actions { display: flex; }
    .head.swap:focus-within .end { display: none; }
    @media (hover: hover) {
      .head:hover .actions { display: flex; }
      .head.swap:hover .end { display: none; }
    }
    @media (hover: none) { .actions { display: flex; } .head.swap .end { display: none; } }
    /* As in a nav item: the end mark stands in a box as wide as a small icon button, at the end padding of the actions,
       so heading marks line up with the items' marks and give way to the actions in place. */
    .head.swap > .heading { padding-inline-end: var(--bk-space-1); }
    .head.swap .end { min-inline-size: var(--bk-control-sm); justify-content: center; }
    .actions[hidden] { display: none; }

    /* Rail button: a count shows as a dot */
    .dot {
      position: absolute; top: var(--bk-space-1); inset-inline-end: var(--bk-space-1);
      width: var(--bk-nav-count-dot-size, var(--bk-space-2)); height: var(--bk-nav-count-dot-size, var(--bk-space-2)); border-radius: var(--bk-radius-full);
      background: var(--bk-nav-count-dot, var(--bk-accent-solid));
      box-shadow: 0 0 0 var(--bk-space-0) var(--bk-nav-count-dot-ring, var(--bk-app-sidebar-bg, transparent)), var(--bk-ring-separator);
    }
    .flyout-title a { color: inherit; text-decoration: none; }
    @media (hover: hover) { .flyout-title a:hover { text-decoration: underline; } }
    .items { display: flex; flex-direction: column; gap: var(--bk-nav-gap, var(--bk-row-spacing)); margin: 0; padding: 0; }
    :host([icon]) .tree, :host([href]) .tree, :host(:state(nested)[collapsible]) .tree {
      position: relative; padding-block-start: var(--bk-nav-gap, var(--bk-row-spacing));
      --_bk-nav-indent: calc(var(--_bk-nav-group-base-indent) + var(--bk-nav-group-indent, calc(var(--bk-nav-item-icon-size, var(--bk-icon-sm)) + var(--bk-nav-item-gap, var(--bk-row-gap)))));
    }
    :host([icon]) .tree::before, :host([href]) .tree::before, :host(:state(nested)[collapsible]) .tree::before {
      content: ""; position: absolute; top: var(--bk-space-1); bottom: var(--bk-space-1); width: var(--bk-border-width);
      inset-inline-start: calc(var(--bk-nav-item-padding, var(--bk-row-pad-inline)) + var(--_bk-nav-group-base-indent) + var(--bk-nav-item-icon-size, var(--bk-icon-sm)) / 2);
      background: var(--bk-nav-group-guide, var(--bk-line));
    }

    /* A group whose chevron leads (nested, collapsible, no icon): the chevron is the icon column of its
       items, so they line up under the heading, without a guide line. Sub-groups still go one level deeper. */
    :host(:state(nested)[collapsible]:not([icon])) .tree {
      --_bk-nav-indent: calc(var(--_bk-nav-group-base-indent) + var(--bk-nav-item-icon-size, var(--bk-icon-sm)) + var(--bk-nav-item-gap, var(--bk-row-gap)));
      --_bk-nav-sub-indent: calc(var(--_bk-nav-group-base-indent) + var(--bk-nav-group-indent, calc(var(--bk-nav-item-icon-size, var(--bk-icon-sm)) + var(--bk-nav-item-gap, var(--bk-row-gap)))));
    }
    :host(:state(nested)[collapsible]:not([icon])) .tree::before { content: none; }
    :host(:state(nested)[collapsible]:not([icon])) .tree ::slotted(bk-nav-group) { --_bk-nav-indent: var(--_bk-nav-sub-indent); }

    /* A group of a tree (nested, collapsible) is a menu group: its name in full text and semibold over its items in
       regular weight, the items' marks under its name. By default it has no surface. An app can give it one with the
       tokens --bk-nav-group-bg, -shadow, -padding, -inset and -spacing; its padding and inset come off its rows' indent,
       so its rows' text stays on the lines of the rows around it. A group inside such a group is a plain row of it. */
    :host(:state(nested)[collapsible]) .heading { color: var(--bk-text); font-weight: var(--bk-weight-semibold); }
    :host(:state(nested)[collapsible]) .tree { --_bk-nav-tree-item-weight: var(--bk-weight-regular); }
    :host(:state(nested)[collapsible]:not(:state(collapsed))) {
      /* A list of tinted rows: the inset of the card equals the gap between its rows. */
      --_bk-nav-group-card-pad: var(--_bk-nav-card-pad, var(--bk-nav-group-padding, 0px));
      --_bk-nav-group-card-inset: var(--_bk-nav-card-inset, var(--bk-nav-group-inset, 0px));
      --_bk-nav-group-base-indent: calc(var(--_bk-nav-indent, 0px) - var(--_bk-nav-group-card-inset) - var(--_bk-nav-group-card-pad));
      margin-inline-start: var(--_bk-nav-group-card-inset); margin-block-end: var(--_bk-nav-card-gap, var(--bk-nav-group-spacing, 0px)); padding: var(--_bk-nav-group-card-pad);
      background: var(--_bk-nav-card-bg, var(--bk-nav-group-bg, transparent)); box-shadow: var(--_bk-nav-card-shadow, var(--bk-nav-group-shadow, none));
      border-radius: var(--bk-nav-item-radius, var(--bk-row-radius));
    }
    :host(:state(nested)[collapsible]) .tree { --_bk-nav-card-pad: 0px; --_bk-nav-card-inset: 0px; --_bk-nav-card-gap: 0px; --_bk-nav-card-bg: transparent; --_bk-nav-card-shadow: none; }

    /* Rail, section group: a divider instead of the heading, items always visible */
    .divider { display: none; height: var(--bk-border-width); margin: var(--bk-space-2) var(--bk-space-1); background: var(--bk-nav-group-guide, var(--bk-line)); }
    :host(:state(collapsed)) { margin-block-start: 0; }
    :host(:state(collapsed):not([icon])) .divider { display: block; }
    :host(:state(collapsed):first-child) .divider { display: none; }
    :host(:state(collapsed):not([icon])) .heading { display: none; }

    /* Rail, icon group: one square button and a flyout */
    .rail-button {
      position: relative; display: grid; place-items: center; width: var(--_bk-nav-item-h); height: var(--_bk-nav-item-h); padding: 0; margin: 0;
      border: 0; border-radius: var(--bk-nav-item-radius, var(--bk-row-radius)); background: none; font: inherit;
      color: var(--bk-nav-item-fg, var(--bk-text-muted));
    }
    .rail-button[aria-expanded="true"] { background: var(--bk-nav-item-hover-bg, var(--bk-hover)); }
    .rail-button.current { background: var(--bk-nav-item-current-bg, var(--bk-surface-3)); }
    .rail-button.current .icon { color: var(--bk-nav-item-current-icon-color, var(--bk-accent-text)); }
    /* The rail flyout and the horizontal dropdown: the shared popup surface with the --bk-nav-flyout-* tokens. */
    .flyout {
      --_bk-popup-bg: var(--bk-nav-flyout-bg);
      --_bk-popup-fg: initial;
      --_bk-popup-border: var(--bk-nav-flyout-border);
      --_bk-popup-radius: var(--bk-nav-flyout-radius, var(--_bk-popup-row-radius));
      --_bk-popup-shadow: var(--bk-nav-flyout-shadow);
      --_bk-popup-padding: var(--bk-nav-flyout-padding);
      --_bk-popup-offset: var(--bk-nav-flyout-offset, var(--bk-space-2));
      --_bk-popup-max-width: var(--bk-width-sidebar);
      --_bk-popup-max-height: initial;
      min-width: var(--bk-nav-flyout-width, var(--bk-popup-min-width));
    }
    .panel { padding: var(--bk-nav-panel-padding, var(--bk-space-4)); }
    .panel[hidden], .items[hidden] { display: none; }
    .flyout.has-panel { --_bk-popup-max-width: var(--bk-nav-panel-width, var(--bk-width-narrow)); min-width: min(var(--bk-nav-panel-width, var(--bk-width-narrow)), 100vw); }
    :host(:state(horizontal)) .flyout { --_bk-popup-offset: var(--bk-nav-flyout-offset, var(--bk-space-1-5)); }
    /* Horizontal: a tab-row button opening a dropdown */
    /* The button of a group in a horizontal nav: the height and padding of a horizontal item. */
    :host(:state(horizontal)) { margin: 0; display: flex; --_bk-nav-item-h: var(--bk-nav-horizontal-item-height, var(--bk-control-md)); --_bk-nav-group-h-pad: var(--bk-nav-horizontal-item-padding, var(--bk-space-3)); }
    :host(:state(horizontal)) .popup { display: flex; }
    .drop-button {
      position: relative; display: inline-flex; align-items: center; gap: var(--bk-space-1); height: var(--_bk-nav-item-h); margin: 0;
      padding: 0 var(--_bk-nav-group-h-pad, var(--bk-nav-item-padding, var(--bk-row-pad-inline))); border: 0; background: none; white-space: nowrap;
      border-radius: var(--_bk-nav-mark-radius, var(--bk-nav-item-radius, var(--bk-row-radius))); font: inherit;
      font-size: var(--bk-nav-item-font-size, var(--bk-text-sm)); font-weight: var(--bk-nav-item-font-weight, var(--bk-weight-medium));
      color: var(--bk-nav-item-fg, var(--bk-text-muted));
    }
    .drop-button[aria-expanded="true"] { background: var(--bk-nav-item-hover-bg, var(--bk-hover)); color: var(--bk-nav-item-hover-fg, var(--bk-text)); }
    /* The variant of the nav sets the mark of a group that holds the current page, as on an item. */
    .drop-button.current:not([aria-expanded="true"]) { background: var(--_bk-nav-mark-bg, none); }
    .drop-button.current {
      color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-fg, var(--bk-text)));
      --_bk-interactive-hover: var(--_bk-nav-mark-bg, var(--bk-nav-item-hover-bg, var(--bk-hover)));
      --_bk-interactive-pressed: var(--_bk-nav-mark-bg, var(--bk-nav-item-pressed-bg, var(--bk-pressed)));
    }
    .drop-button.current::after {
      display: var(--_bk-nav-mark-bar, block);
      content: ""; position: absolute; left: var(--_bk-nav-group-h-pad, var(--bk-nav-item-padding, var(--bk-row-pad-inline))); right: var(--_bk-nav-group-h-pad, var(--bk-nav-item-padding, var(--bk-row-pad-inline)));
      bottom: calc(-1 * var(--bk-nav-horizontal-indicator-offset, var(--_bk-nav-indicator-offset, var(--bk-space-3))));
      height: var(--bk-nav-horizontal-indicator-width, var(--bk-indicator-width)); border-radius: var(--bk-radius-full);
      background: var(--bk-nav-horizontal-indicator, var(--bk-accent-solid));
    }
    .popup .drop-button .chevron, .popup .drop-toggle .chevron { rotate: 0deg; }
    .popup .drop-button[aria-expanded="true"] .chevron, .popup .drop-toggle[aria-expanded="true"] .chevron { rotate: 180deg; }
    /* A group with href: the name is a link, the chevron a separate button. The row takes hover, the expanded
       state and the current mark as a whole; each part shows its own focus ring. The chevron button is a
       target of --bk-target-min, and the end padding of the row keeps its ink where the chevron of a plain group ends. */
    .drop-row {
      position: relative; display: inline-flex; align-items: stretch; height: var(--_bk-nav-item-h); white-space: nowrap;
      padding-inline-end: max(0px, calc(var(--_bk-nav-group-h-pad, var(--bk-nav-item-padding, var(--bk-row-pad-inline))) - (var(--bk-target-min) - var(--bk-icon-sm)) / 2));
      border-radius: var(--_bk-nav-mark-radius, var(--bk-nav-item-radius, var(--bk-row-radius)));
      font-size: var(--bk-nav-item-font-size, var(--bk-text-sm)); font-weight: var(--bk-nav-item-font-weight, var(--bk-weight-medium));
      color: var(--bk-nav-item-fg, var(--bk-text-muted));
      --_bk-nav-group-row-hover: var(--bk-nav-item-hover-bg, var(--bk-hover));
    }
    .drop-row > .interactive { --_bk-interactive-hover: transparent; --_bk-interactive-pressed: transparent; }
    .drop-link {
      display: inline-flex; align-items: center; gap: var(--bk-space-1); margin: 0; color: inherit; text-decoration: none; cursor: pointer;
      padding-inline: var(--_bk-nav-group-h-pad, var(--bk-nav-item-padding, var(--bk-row-pad-inline))) var(--bk-space-1);
      border-radius: inherit;
    }
    .drop-toggle {
      display: grid; place-items: center; min-inline-size: var(--bk-target-min); padding: 0; margin: 0; border: 0; background: none;
      font: inherit; color: inherit; border-radius: inherit; cursor: pointer;
    }
    .drop-toggle .chevron { --bk-icon-size: var(--bk-icon-sm); }
    @media (hover: hover) {
      .drop-row:hover { background: var(--_bk-nav-group-row-hover); }
      .drop-row:not(.current):hover { color: var(--bk-nav-item-hover-fg, var(--bk-text)); }
    }
    .drop-row.expanded { background: var(--bk-nav-item-hover-bg, var(--bk-hover)); color: var(--bk-nav-item-hover-fg, var(--bk-text)); }
    .drop-row.current:not(.expanded) { background: var(--_bk-nav-mark-bg, none); }
    .drop-row.current {
      color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-fg, var(--bk-text)));
      --_bk-nav-group-row-hover: var(--_bk-nav-mark-bg, var(--bk-nav-item-hover-bg, var(--bk-hover)));
    }
    .drop-row.current::after {
      display: var(--_bk-nav-mark-bar, block);
      content: ""; position: absolute; inset-inline: var(--_bk-nav-group-h-pad, var(--bk-nav-item-padding, var(--bk-row-pad-inline)));
      bottom: calc(-1 * var(--bk-nav-horizontal-indicator-offset, var(--_bk-nav-indicator-offset, var(--bk-space-3))));
      height: var(--bk-nav-horizontal-indicator-width, var(--bk-indicator-width)); border-radius: var(--bk-radius-full);
      background: var(--bk-nav-horizontal-indicator, var(--bk-accent-solid));
    }
    .flyout .items { --_bk-nav-indent: 0px; --_bk-nav-card-shadow: none; }
    .flyout-title {
      display: flex; align-items: center; min-height: var(--bk-control-sm); padding: 0 var(--bk-nav-item-padding, var(--bk-row-pad-inline));
      font-size: var(--bk-nav-group-label-font-size, var(--bk-group-label-size, var(--bk-text-xs))); font-weight: var(--bk-weight-semibold);
      color: var(--bk-nav-group-label-color, var(--bk-group-label-color, var(--bk-text-muted)));
    }
    @media (forced-colors: active) {
      .divider, :host([icon]) .tree::before { background: CanvasText; }
      .rail-button.current, :host([current]) .head { outline: 2px solid Highlight; outline-offset: -2px; }
      .count { border: var(--bk-border-width) solid CanvasText; }
      .dot { background: Highlight; }
    }
  `
	];
	get rail() {
		return this.collapsed && !!this.icon && !this.horizontal;
	}
	get popup() {
		return this.rail || this.horizontal;
	}
	get hasCount() {
		return this.count !== void 0 && this.count !== null && this.count !== "";
	}
	get labelText() {
		return this.label || (d(this)?.querySelector("[slot=\"label\"]")?.textContent ?? "").replace(/\s+/g, " ").trim();
	}
	willUpdate(e) {
		super.willUpdate(e);
		for (let e of [
			"collapsed",
			"horizontal",
			"nested"
		]) this[e] ? this.internals.states.add(e) : this.internals.states.delete(e);
		(e.has("collapsed") || e.has("icon") || e.has("horizontal")) && !this.popup && (this.flyout = !1), this.hasCurrent = this.current || !!d(this)?.querySelector("bk-nav-item[current], bk-nav-group[current]"), this.hasEnd = this.hasCount || !!d(this)?.querySelector(":scope > [slot=\"end\"]"), this.hasActions = !!d(this)?.querySelector(":scope > [slot=\"actions\"]"), this.hasPanel = !!d(this)?.querySelector(":scope > [slot=\"panel\"]"), this.hasItems = !this.hasPanel || !!d(this)?.querySelector(":scope > :not([slot])");
	}
	updated(e) {
		if (super.updated(e), e.has("collapsed") || e.has("icon") || e.has("horizontal")) for (let e of this.querySelectorAll("bk-nav-item, bk-nav-group")) Object.assign(e, S(e));
		let t = this.renderRoot.querySelector(".flyout"), n = this.renderRoot.querySelector(".popup-button");
		t && n && this.flyout && !t.matches(":popover-open") ? (t.showPopover(), this.horizontal && (w && w !== this && w.closeDropdown(), w = this), this.stopAnchor?.(), this.stopAnchor = l(t, this.renderRoot.querySelector(".popup-anchor") ?? n, {
			placement: this.horizontal ? "bottom-start" : "end-start",
			offset: c(t)
		}), document.addEventListener("pointerdown", this.onDocPointerDown, !0)) : this.flyout || (w === this && (w = void 0), this.hoverOpened = !1, t?.matches(":popover-open") && t.hidePopover(), this.stopAnchor?.(), this.stopAnchor = void 0, document.removeEventListener("pointerdown", this.onDocPointerDown, !0));
	}
	closeDropdown() {
		clearTimeout(this.timer), this.flyout = !1;
	}
	onToggle() {
		this.open = !this.open, this.stored.set(this.open), m(this, this.open);
	}
	later(e, t) {
		clearTimeout(this.timer), this.timer = setTimeout(() => {
			e && !this.flyout && (this.hoverOpened = !0), this.flyout = e;
		}, t);
	}
	onDocPointerDown = (e) => {
		e.composedPath().includes(this) || (this.flyout = !1);
	};
	get hovers() {
		return this.rail || this.horizontal;
	}
	onEnter = (e) => {
		e.pointerType !== "touch" && this.hovers && (this.flyout ? clearTimeout(this.timer) : this.held || this.later(!0, this.horizontal && w ? 0 : T));
	};
	onLeave = (e) => {
		e.pointerType !== "touch" && this.hovers && (this.held = !1, this.keyboard && this.matches(":focus-within") ? clearTimeout(this.timer) : this.later(!1, E));
	};
	onFocusIn = (e) => {
		let t = e.composedPath()[0];
		this.keyboard = t.matches?.(":focus-visible") ?? !1, this.keyboard && !this.held && this.rail && (clearTimeout(this.timer), this.flyout = !0);
	};
	onFocusOut = (e) => {
		let t = e.relatedTarget;
		if (t && (this.contains(t) || this.renderRoot.contains(t))) return;
		this.keyboard = !1, this.held = !1;
		let n = this.renderRoot.querySelector(".flyout");
		(this.horizontal || !n?.matches(":hover")) && (clearTimeout(this.timer), this.flyout = !1);
	};
	onRailClick = (e) => {
		e.composedPath().some((e) => e instanceof HTMLAnchorElement && e.hasAttribute("href")) && (clearTimeout(this.timer), this.flyout = !1, this.held = !0);
	};
	onButtonClick = (e) => {
		clearTimeout(this.timer), this.held = !1;
		let t = this.hoverOpened && this.flyout && e.detail > 0;
		this.hoverOpened = !1, t || (this.flyout = !this.flyout);
	};
	firstFocusable() {
		let e = (t) => {
			if (t instanceof HTMLElement && t.matches("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])") && !t.closest("[hidden]")) return t;
			let n = t.shadowRoot;
			if (n) for (let t of n.children) {
				let n = e(t);
				if (n) return n;
			}
			for (let n of t.children) {
				let t = e(n);
				if (t) return t;
			}
		};
		for (let t of ["", "panel"]) {
			let n = this.renderRoot.querySelector(t ? `slot[name="${t}"]` : "slot:not([name])");
			if (!n?.closest("[hidden]")) for (let t of n?.assignedElements() ?? []) {
				let n = e(t);
				if (n) return n;
			}
		}
	}
	onKeydown = async (e) => {
		e.key === "ArrowDown" && this.horizontal && e.composedPath()[0].classList?.contains("popup-button") ? (e.preventDefault(), clearTimeout(this.timer), this.held = !1, this.hoverOpened = !1, this.flyout = !0, await this.updateComplete, this.firstFocusable()?.focus()) : e.key === "Escape" && this.flyout && !e.defaultPrevented && (e.preventDefault(), clearTimeout(this.timer), this.flyout = !1, this.held = !0, this.renderRoot.querySelector(".popup-button")?.focus());
	};
	renderPopup() {
		let n = `${this.key}-title`, r = `${this.key}-button`, a = `${this.key}-flyout`, o = this.horizontal && this.href !== void 0, s = e`${this.icon ? e`<bk-icon class="icon" name=${this.icon}></bk-icon>` : t}<span class="text">${this.labelText}</span>`, c = e`<bk-icon class="chevron" name="chevron-down"></bk-icon>`, l = o ? e`<div class="popup-anchor drop-row ${this.hasCurrent ? "current" : ""} ${this.flyout ? "expanded" : ""}">
          <a class="drop-link interactive" id=${r} part="heading" href=${this.links.href(this.href)} @click=${this.links.click}
            target=${i(this.target)} rel=${i(this.relValue)} aria-current=${i(this.current ? "page" : void 0)}>${s}</a><button
            class="popup-button drop-toggle interactive" part="toggle" type="button" aria-expanded=${String(this.flyout)} aria-controls=${a}
            aria-label=${this.toggleLabel || this.i18n.t("navGroupToggle", { label: this.labelText })} @click=${this.onButtonClick}>${c}</button>
        </div>` : this.horizontal ? e`<button class="popup-anchor popup-button drop-button interactive ${this.hasCurrent ? "current" : ""}" id=${r} part="heading" type="button"
          aria-expanded=${String(this.flyout)} aria-controls=${a} @click=${this.onButtonClick}>${s}${c}</button>` : e`<button class="popup-button rail-button interactive ${this.hasCurrent ? "current" : ""}" part="heading" type="button"
          aria-label=${this.hasCount ? `${this.labelText} ${this.count}` : this.labelText}
          aria-expanded=${String(this.flyout)} @click=${this.onButtonClick}><bk-icon class="icon" name=${this.icon}></bk-icon>${this.hasCount ? e`<span class="dot" aria-hidden="true"></span>` : t}</button>`;
		return e`<div class="popup" @pointerenter=${this.onEnter} @pointerleave=${this.onLeave} @focusin=${this.onFocusIn}
        @focusout=${this.onFocusOut} @click=${this.onRailClick} @keydown=${this.onKeydown}>
      ${l}
      <div class="flyout ${this.hasPanel ? "has-panel" : ""}" id=${a} part="flyout" popover="manual" role="group" aria-labelledby=${this.horizontal ? r : n}>
        ${this.horizontal ? t : e`<div class="flyout-title" id=${n}>${this.href === void 0 ? e`<slot name="label">${this.label}</slot>` : e`<a href=${this.links.href(this.href)} @click=${this.links.click} target=${i(this.target)} rel=${i(this.relValue)} aria-current=${i(this.current ? "page" : void 0)}><slot name="label">${this.label}</slot></a>`}</div>`}
        <div class="items" part="items" role="list" ?hidden=${!this.hasItems}><slot></slot></div>
        <div class="panel" part="panel" ?hidden=${!this.hasPanel}><slot name="panel"></slot></div>
      </div>
    </div>`;
	}
	get relValue() {
		return this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0);
	}
	render() {
		if (this.popup) return this.renderPopup();
		let n = `${this.key}-label`, r = this.href !== void 0, a = e`<span class="end" ?hidden=${!this.hasEnd}><slot name="end" @slotchange=${this.onSlot}>${this.hasCount ? e`<span class="count" part="count">${this.count}</span>` : t}</slot></span>`, o = this.collapsible && !r && this.nested && !this.icon, s = e`<bk-icon class="chevron ${o ? "icon" : ""}" name="chevron-down"></bk-icon>`, c = e`${this.icon ? e`<bk-icon class="icon" name=${this.icon}></bk-icon>` : o ? s : t}
      <span class="text" id=${n}><slot name="label">${this.label}</slot></span>${a}
      ${this.collapsible && !r && !o ? s : t}`, l = this.editing ? e`<div class="heading editing" part="heading">${c}</div>` : r ? e`<a class="heading interactive" part="heading" href=${this.links.href(this.href)} @click=${this.links.click} target=${i(this.target)} rel=${i(this.relValue)}
          aria-current=${i(this.current ? "page" : void 0)}>${c}</a>` : this.collapsible ? e`<button class="heading interactive" part="heading" type="button" aria-expanded=${String(this.open)} @click=${this.onToggle}>${c}</button>` : e`<div class="heading" part="heading">${c}</div>`, u = r && this.collapsible ? e`<button class="toggle interactive ${this.icon ? "" : "lead"}" part="toggle" type="button" aria-expanded=${String(this.open)}
          aria-label=${this.toggleLabel || this.i18n.t("navGroupToggle", { label: this.labelText })} @click=${this.onToggle}><bk-icon class="chevron" name="chevron-down"></bk-icon></button>` : t, d = r || this.hasActions, f = u !== t && !this.icon;
		return e`<div class="divider" role="presentation"></div>
      <div class="head ${d ? "row" : ""} ${this.hasActions ? "swap" : ""} ${f ? "lead" : ""}">${f ? u : t}${l}<span class="actions" ?hidden=${!this.hasActions || this.collapsed}><slot name="actions" @slotchange=${this.onSlot}></slot></span>${f ? t : u}</div>
      <div class="items tree" part="items" role="list" aria-labelledby=${n} ?hidden=${this.collapsible && !this.open && !this.collapsed}><slot></slot><slot name="panel"></slot></div>`;
	}
	onSlot = () => this.requestUpdate();
};
f("bk-nav-group", D);
export { D as BkNavGroup };
