import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import { F as e, K as t, S as n, U as d, Y as i, Z as a, _, c, ct as x, et as l, it as u, r, t as f, tt as p, z as m } from "./base-BmP-RTiA.js";
import { U as h, ct as g, dt as o, et as S, st as y, ut as b } from "./common-CB91Ehn2.js";
import { s } from "./state-C5jUTwtS.js";
import { v, w } from "./parts-Ck7O1K0a.js";
import "./icons-shared-CPoecUeC.js";
// dist/internal/start-shift.js
function C(e, t) {
	let n = parseFloat(getComputedStyle(e).minInlineSize) || 0, d = (e.getBoundingClientRect().width - n) / 2;
	if (d <= 0 || !t) return 0;
	let i = (parseFloat(getComputedStyle(t).paddingInlineStart) || 0) - S(e, { "--bk-space-1": 4 })["--bk-space-1"];
	return -Math.max(0, Math.round(Math.min(d, i)));
}
// dist/internal/open-popups.js
function T(e) {
	let t = /* @__PURE__ */ new Set();
	return {
		capture: !0,
		handleEvent(n) {
			n.type === "open" ? t.add(n.target) : t.delete(n.target), t.size ? e().add("popup-open") : e().delete("popup-open");
		}
	};
}
// dist/i18n/parts/en/components/bk-nav-item.js
c("en", "components/bk-nav-item", {
	content: "Content",
	opensInNewTab: "(opens in a new tab)",
	opensInNewTabNamed: "{label} (opens in a new tab)"
});
// dist/components/bk-nav-item.js
var E = "bk-avatar, bk-logo, bk-badge, bk-icon-tile, bk-picture, img", D = x`
  :host([drop]) { position: relative; }
  :host([drop="into"]) {
    outline: var(--bk-nav-drop-width, var(--bk-indicator-width)) dashed var(--bk-nav-drop-color, var(--bk-accent-solid));
    outline-offset: calc(-1 * var(--bk-nav-drop-width, var(--bk-indicator-width)));
    border-radius: var(--bk-nav-item-radius, var(--bk-row-radius));
  }
  :host([drop="before"])::before, :host([drop="after"])::after {
    content: ""; position: absolute; inset-inline: var(--bk-space-2); z-index: 1; pointer-events: none;
    block-size: var(--bk-nav-drop-width, var(--bk-indicator-width)); border-radius: var(--bk-nav-drop-width, var(--bk-indicator-width));
    background: var(--bk-nav-drop-color, var(--bk-accent-solid));
  }
  :host([drop="before"])::before { inset-block-start: calc(-0.5 * var(--bk-nav-drop-width, var(--bk-indicator-width))); }
  :host([drop="after"])::after { inset-block-end: calc(-0.5 * var(--bk-nav-drop-width, var(--bk-indicator-width))); }
  @media (forced-colors: active) {
    :host([drop="into"]) { outline-color: Highlight; }
    :host([drop="before"])::before, :host([drop="after"])::after { background: Highlight; }
  }
`;
function O(e) {
	let t = e.closest("bk-nav"), n = e.parentElement?.closest("bk-nav-group"), d = !1;
	for (let e = n; e && !d; e = e.parentElement?.closest("bk-nav-group")) d = k(e);
	return {
		collapsed: !!t?.rail && !d,
		horizontal: !!t?.horizontal && !n,
		stacked: !!t?.stackedLook && !n
	};
}
function k(e) {
	return e.hasAttribute("icon") || !!e.querySelector(":scope > [slot=\"start\"]");
}
var A = class extends i {
	static shadowRootOptions = {
		...l.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		forwarded: { state: !0 },
		truncated: { state: !0 },
		href: {},
		target: {},
		rel: {},
		icon: {},
		count: {},
		railCount: {
			type: Boolean,
			attribute: "rail-count",
			reflect: !0
		},
		total: {},
		description: {},
		hint: {},
		current: {
			type: Boolean,
			reflect: !0
		},
		panel: {},
		expanded: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		collapsed: { type: Boolean },
		horizontal: { type: Boolean },
		stacked: { type: Boolean },
		drop: { reflect: !0 }
	};
	text = "";
	hasStart = !1;
	initial = "";
	hasEnd = !1;
	hasActions = !1;
	hasDescription = !1;
	labelEl;
	startEl;
	links = new s(this);
	i18n = new f(this);
	internals = this.attachInternals();
	popups = T(() => this.internals.states);
	constructor() {
		super(), this.current = !1, this.disabled = !1, this.collapsed = !1, this.horizontal = !1, this.stacked = !1, this.expanded = !1, this.railCount = !1, this.forwarded = {}, this.truncated = !1;
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.labelEl && b(this.labelEl, this.readLabel), this.startEl && b(this.startEl, this.readStart), this.labelEl = this.startEl = void 0;
	}
	updated(e) {
		super.updated?.(e);
		let t = this.renderRoot.querySelector(".link > .icon") ?? void 0;
		t !== this.startEl && (this.startEl && b(this.startEl, this.readStart), this.startEl = t, t && o(t, this.readStart)), [
			"collapsed",
			"horizontal",
			"stacked"
		].some((t) => e.get(t) !== void 0) && this.startLayout.request();
		let n = this.collapsed || this.horizontal && !this.stacked ? void 0 : this.renderRoot.querySelector(".link > .label") ?? void 0;
		n !== this.labelEl && (this.labelEl && b(this.labelEl, this.readLabel), this.labelEl = n, n ? o(n, this.readLabel) : this.truncated = !1);
	}
	readStart = () => {
		let e = this.startEl, t = 0;
		return !e || e.hidden || this.collapsed || this.horizontal || this.stacked || (t = C(e, this.renderRoot.querySelector(".link"))), () => v(this, { "--_bk-nav-item-start-shift": t ? `${t}px` : "" });
	};
	readLabel = () => {
		let e = this.labelEl, t = !!e && e.scrollWidth > e.clientWidth + 1;
		return () => {
			this.truncated = t;
		};
	};
	startLayout = new g(this, () => this.readStart());
	labelLayout = new g(this, () => this.readLabel());
	async settling() {
		await this.startLayout.done;
	}
	forwardAria(e) {
		this.forwarded = {
			...this.forwarded,
			...e
		};
	}
	listed = !1;
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.requestUpdate(), Object.assign(this, O(this));
		let e = !!this.parentElement?.closest("bk-nav, bk-nav-group");
		e !== this.listed && (this.listed = e, this.requestUpdate());
	}
	static styles = [
		_,
		m,
		n,
		e,
		D,
		x`
    /* The tooltip of a nav item keeps a little more distance from the row. */
    bk-tooltip { --bk-tooltip-offset: var(--bk-space-2); }
    :host {
      display: block; -webkit-tap-highlight-color: transparent;
      /* Icon plus 1.5 × the row padding. */
      --_bk-nav-item-h: var(--bk-nav-item-height, calc(var(--bk-icon-md) + 1.5 * var(--bk-row-pad)));
    }
    .link {
      position: relative; display: flex; align-items: center; gap: var(--bk-nav-item-gap, var(--bk-row-gap));
      min-height: var(--_bk-nav-item-h); padding: 0 var(--bk-nav-item-padding, var(--bk-row-pad-inline));
      padding-inline-start: calc(var(--bk-nav-item-padding, var(--bk-row-pad-inline)) + var(--_bk-nav-indent, 0px));
      border-radius: var(--bk-nav-item-radius, var(--bk-row-radius));
      font: inherit; font-size: var(--bk-nav-item-font-size, var(--bk-text-sm));
      font-weight: var(--_bk-nav-tree-item-weight, var(--bk-nav-item-font-weight, var(--bk-weight-medium))); line-height: var(--bk-line-height-tight);
      color: var(--bk-nav-item-fg, var(--bk-text-muted)); text-decoration: none; user-select: none;
      /* Shared interaction states (interactive) with the nav tokens; inside the clipping sidebar / rail the ring goes inside the item */
      --_bk-interactive-hover: var(--bk-nav-item-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-nav-item-pressed-bg, var(--bk-pressed));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    button.link { box-sizing: border-box; inline-size: 100%; border: 0; background: transparent; text-align: start; cursor: pointer; }
    /* The row tells its content the colour under it (a badge cuts its ring in it): the tint of hover or current over the
       ground of the nav. */
    .link { --bk-ground-tint: transparent; }
    @media (hover: hover) {
      :host(:not([disabled])) .link:hover { color: var(--bk-nav-item-hover-fg, var(--bk-text)); --bk-ground-tint: var(--_bk-interactive-hover); }
    }
    :host(:is([current], [expanded])) .link {
      --bk-ground-tint: var(--bk-nav-item-current-bg, var(--bk-current-bg));
      background: var(--bk-nav-item-current-bg, var(--bk-current-bg));
      box-shadow: var(--bk-nav-item-current-shadow, none);
      color: var(--bk-nav-item-current-fg, var(--bk-current-fg));
    }
    /* Current indicator: a short bar on the inline-start edge (transparent by default) */
    .link::before {
      content: ""; position: absolute; inset-inline-start: calc(-1 * var(--bk-space-0)); top: 25%; bottom: 25%;
      width: var(--bk-nav-item-current-indicator-width, var(--bk-indicator-width)); border-radius: var(--bk-radius-full);
      background: var(--bk-nav-item-current-indicator, transparent); opacity: 0;
      transition: opacity var(--bk-duration-fast);
    }
    :host(:is([current], [expanded])) .link::before { opacity: 1; }
    :host([disabled]) .link { background: transparent; }

    /* The icon column is at least one icon wide: a smaller mark (a status dot) sits centred in it, so names line up. */
    .icon {
      display: inline-flex; flex: none; position: relative; justify-content: center;
      min-inline-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); color: var(--bk-nav-item-icon-color, var(--bk-text-muted));
    }
    :host(:not(:state(collapsed)):not(:state(horizontal))) .icon { margin-inline-start: var(--_bk-nav-item-start-shift, 0px); }
    :host(:is([current], [expanded])) .icon { color: var(--bk-nav-item-current-icon-color, var(--bk-accent-text)); }
    bk-icon, ::slotted(bk-icon) { --bk-icon-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); }
    /* The ellipsis cuts the end of the label only: an accent above a capital is never cut off at the top. */
    .label { text-transform: var(--bk-nav-item-transform, none); letter-spacing: var(--bk-nav-item-tracking, normal); font-family: var(--bk-nav-item-font, inherit);
      flex: 1; min-width: 0; overflow-x: clip; overflow-y: visible; text-overflow: ellipsis; white-space: nowrap; }
    /*
     * The row's content is not hit by the pointer: a press on it lands on the link. Chromium starts no link drag from
     * text that is slotted into a link in a shadow root, so a row that an app drags (a session into a group) would only
     * drag from its empty parts. Interactive content belongs in the actions slot, outside the link.
     */
    .link :is(.icon, .label, .text) { pointer-events: none; }
    /* Two lines: the label on the first, the description cut on the second. */
    .text { flex: 1; min-width: 0; display: grid; padding-block: var(--bk-space-1); }
    .text .label { white-space: normal; overflow-wrap: anywhere; }
    .description {
      display: block; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
      font-size: var(--bk-nav-item-description-font-size, var(--bk-text-sm)); font-weight: var(--bk-weight-regular);
      color: var(--bk-nav-item-description-color, var(--bk-text-muted));
    }
    /* The lead mark stands at the first line. */
    .link.two { align-items: flex-start; }
    /* Its box is as tall as the first line and centres what it holds: an icon, a small dot or a pulse all sit on the line. */
    .link.two .icon { margin-block-start: var(--bk-space-1); block-size: 1lh; align-items: center; }
    .end { display: inline-flex; align-items: center; flex: none; }
    .new-tab { flex: none; --bk-icon-size: var(--bk-nav-item-new-tab-size, var(--bk-icon-xs)); color: inherit; }
    :host(:dir(rtl)) .new-tab { scale: -1 1; }
    .link.two .new-tab { align-self: flex-start; margin-block-start: calc(var(--bk-space-1) + round(calc((1lh - var(--bk-nav-item-new-tab-size, var(--bk-icon-xs))) / 2), 1px)); }
    .tip-hint { display: block; font-weight: var(--bk-weight-regular); }
    /* The first letter of an item without an icon (rail): a box of one icon, the glyph centred on whole pixels, in the icon colour. */
    .initial {
      display: grid; place-items: center;
      inline-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); block-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm));
      font-size: var(--bk-nav-item-initial-font-size, var(--bk-text-md));
      line-height: var(--bk-nav-item-icon-size, var(--bk-icon-sm));
    }
    /* The end marks and the actions that take their place stand at the first line too. */
    .link.two .end { margin-block-start: var(--bk-space-1); block-size: 1lh; }
    /* A visual (avatar, logo, badge, picture) is as tall as the text: it is centred over both lines, not pushed up. */
    :host(:state(media-start)) .link.two .icon, :host(:state(media-end)) .link.two .end { align-self: center; margin-block: var(--bk-space-1); block-size: auto; }
    /* On one line too, a large visual makes the row taller: it keeps off the edges of the tint. */
    :host(:state(media-start):not(:state(collapsed))) .link .icon { margin-block: var(--bk-space-1); }
    /* In the rail, a picture fits into the square of the item. */
    :host(:state(collapsed)) ::slotted(:is(bk-picture, img)) { max-inline-size: calc(var(--_bk-nav-item-h) - 2 * var(--bk-space-1)); max-block-size: calc(var(--_bk-nav-item-h) - 2 * var(--bk-space-1)); }

    /* With actions: the link and the actions share one row, which takes hover and current as a whole. */
    .row { display: flex; align-items: center; border-radius: var(--bk-nav-item-radius, var(--bk-row-radius)); }
    .row > .link { flex: 1; min-width: 0; }
    .row.has-actions > .link { --_bk-interactive-hover: transparent; --_bk-interactive-pressed: transparent; }
    @media (hover: hover) {
      :host(:not([disabled])) .row.has-actions:hover { background: var(--bk-nav-item-hover-bg, var(--bk-hover)); }
      :host(:not([disabled])) .row.has-actions:hover > .link { color: var(--bk-nav-item-hover-fg, var(--bk-text)); }
    }
    :host(:is([current], [expanded])) .row.has-actions { background: var(--bk-nav-item-current-bg, var(--bk-current-bg)); box-shadow: var(--bk-nav-item-current-shadow, none); }
    :host(:is([current], [expanded])) .row.has-actions > .link { background: transparent; box-shadow: none; }
    /* The pointer adds its tint to the mark of the current item. It does not replace the mark. */
    :host(:is([current], [expanded]):not(:state(horizontal))) .link { --_bk-interactive-hover: var(--bk-nav-item-current-bg, var(--bk-current-bg)); --_bk-interactive-pressed: var(--_bk-interactive-hover); }
    :host(:is([current], [expanded]):not(:state(horizontal))) .row.has-actions > .link { --_bk-interactive-hover: transparent; }
    @media (hover: hover) {
      :host(:is([current], [expanded]):not(:state(horizontal), [disabled])) :is(.link:hover, .row.has-actions:hover) { background-image: linear-gradient(var(--bk-nav-item-hover-bg, var(--bk-hover)) 0 0); }
      :host(:is([current], [expanded]):not(:state(horizontal), [disabled])) .row.has-actions:hover { background-color: var(--bk-nav-item-current-bg, var(--bk-current-bg)); }
    }
    :host(:is([current], [expanded]):not(:state(horizontal), [disabled])) .link:active { background-image: linear-gradient(var(--bk-nav-item-pressed-bg, var(--bk-pressed)) 0 0); }
    :host(:is([current], [expanded]):not(:state(horizontal), [disabled])) .row.has-actions > .link { background-image: none; }
    .actions { display: none; flex: none; align-items: center; gap: var(--bk-space-0); padding-inline-end: var(--bk-space-1); }
    .row.two { align-items: flex-start; }
    .row.two .actions {
      block-size: calc(1lh + 2 * var(--bk-space-1));
      font-size: var(--bk-nav-item-font-size, var(--bk-text-sm)); line-height: var(--bk-line-height-tight);
    }
    .row.has-actions:focus-within .actions, :host(:state(popup-open)) .row.has-actions .actions { display: flex; }
    .row.has-actions:focus-within .end, :host(:state(popup-open)) .row.has-actions .end { display: none; }
    @media (hover: hover) {
      .row.has-actions:hover .actions { display: flex; }
      .row.has-actions:hover .end { display: none; }
    }
    @media (hover: none) { .row.has-actions .actions { display: flex; } .row.has-actions .end { display: none; } }
    /* An end mark and the actions that take its place share one spot: the end box is as wide as a small icon button and
       stands where the actions stand, so a dot swaps for the button in place and the label doesn't move. */
    .row.has-actions > .link { padding-inline-end: var(--bk-space-1); }
    .row.has-actions .end { min-inline-size: var(--bk-control-sm); justify-content: center; }
    .row.has-actions .actions { min-inline-size: var(--bk-control-sm); justify-content: center; }

    /* Shared count badge (countBadge) with the nav tokens on top */
    .count { background: var(--bk-nav-count-bg, var(--bk-count-bg)); color: var(--bk-nav-count-fg, var(--bk-count-fg)); }
    :host(:is([current], [expanded])) .count { background: var(--bk-nav-count-current-bg, var(--bk-surface)); color: var(--bk-nav-count-current-fg, var(--bk-text)); }
    .total {
      font-size: var(--bk-nav-total-font-size, var(--bk-text-sm)); font-weight: var(--bk-weight-regular); font-variant-numeric: tabular-nums;
      color: var(--bk-nav-total-fg, var(--bk-text-muted));
    }
    .dot {
      position: absolute; top: calc(-1 * var(--bk-space-0)); inset-inline-end: calc(-1 * var(--bk-space-0));
      width: var(--bk-nav-count-dot-size, var(--bk-space-2)); height: var(--bk-nav-count-dot-size, var(--bk-space-2)); border-radius: var(--bk-radius-full);
      background: var(--bk-nav-count-dot, var(--bk-accent-solid));
      box-shadow: 0 0 0 var(--bk-space-0) var(--bk-nav-count-dot-ring, var(--bk-app-sidebar-bg, transparent)), var(--bk-ring-separator);
    }

    /* rail-count: the number on the corner, solid, so it reads on a logo too. */
    .count.rail-count, :host(:is([current], [expanded])) .count.rail-count {
      position: absolute; top: calc(-1 * var(--bk-space-2)); inset-inline-end: calc(-1 * var(--bk-space-2));
      background: var(--bk-nav-rail-count-bg, var(--bk-nav-count-dot, var(--bk-accent-solid))); color: var(--bk-nav-rail-count-fg, var(--bk-on-accent));
      box-shadow: 0 0 0 var(--bk-space-0) var(--bk-nav-count-dot-ring, var(--bk-app-sidebar-bg, transparent)), var(--bk-ring-separator);
    }

    /* Collapsed rail: a square icon button, label visually hidden but still the accessible name */
    :host(:state(collapsed)) bk-tooltip { display: flex; justify-content: center; }
    :host(:state(collapsed)) .link {
      justify-content: center; padding: 0; width: var(--bk-nav-rail-item-width, var(--_bk-nav-item-h));
      min-height: var(--_bk-nav-item-h);
    }
    .count.tip-count {
      margin-inline-start: var(--bk-space-1);
      background: var(--bk-nav-tooltip-count-bg, var(--bk-surface)); color: var(--bk-nav-tooltip-count-fg, var(--bk-text));
    }
    /* Horizontal (tab row): the variant of the nav sets the mark of the current item (an underline by default) */
    /* A horizontal nav has its own height and padding: an item in a header row is taller and roomier than a row of a
       vertical nav, and the tokens of the vertical nav (in the drawer) do not change it. */
    :host(:state(horizontal)) { --_bk-nav-item-h: var(--bk-nav-horizontal-item-height, var(--bk-control-md)); }
    :host(:state(horizontal)) .link {
      white-space: nowrap; border-radius: var(--_bk-nav-mark-radius, var(--bk-nav-item-radius, var(--bk-row-radius)));
      padding: 0 var(--bk-nav-horizontal-item-padding, var(--bk-space-3));
    }
    :host(:state(horizontal)) .link::before {
      inset: auto var(--bk-nav-horizontal-item-padding, var(--bk-space-3)) calc(-1 * var(--bk-nav-horizontal-indicator-offset, var(--_bk-nav-indicator-offset, var(--bk-space-3))));
      width: auto; height: var(--bk-nav-horizontal-indicator-width, var(--bk-indicator-width)); top: auto;
      background: var(--bk-nav-horizontal-indicator, var(--bk-accent-solid)); display: var(--_bk-nav-mark-bar, block);
    }
    :host(:state(horizontal):is([current], [expanded])) .link {
      background: var(--_bk-nav-mark-bg, var(--bk-nav-horizontal-current-bg, transparent));
      color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-fg, var(--bk-current-fg)));
      /* A filled mark stays under the pointer. */
      --_bk-interactive-hover: var(--_bk-nav-mark-bg, var(--bk-nav-item-hover-bg, var(--bk-hover)));
      --_bk-interactive-pressed: var(--_bk-nav-mark-bg, var(--bk-nav-item-pressed-bg, var(--bk-pressed)));
    }
    :host(:state(horizontal):is([current], [expanded])) .icon { color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-icon-color, var(--bk-accent-text))); }
    @media (hover: hover) { :host(:state(horizontal):is([current], [expanded])) .link:hover { background: var(--_bk-nav-mark-bg, var(--bk-nav-item-hover-bg, var(--bk-hover))); color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-fg, var(--bk-current-fg))); } }
    :host(:state(horizontal)) .label { overflow: visible; }
    /* The label below the icon, in the middle of the item. */
    :host(:state(stacked)) .link {
      flex-direction: column; justify-content: center; gap: var(--bk-space-0); inline-size: 100%; min-block-size: 0; padding: var(--bk-space-2) var(--bk-space-1);
      font-size: var(--bk-nav-stacked-font-size, var(--bk-text-xs)); --bk-nav-item-icon-size: var(--bk-nav-stacked-icon-size, var(--bk-icon-md));
    }
    :host(:state(stacked)) .label { flex: none; max-inline-size: 100%; overflow-x: clip; }
    :host(:state(stacked)) .link::before { display: none; }
    :host(:state(stacked)) .row, :host(:state(stacked)) .row > .link { min-inline-size: 0; }
    @media (forced-colors: active) {
      :host(:state(horizontal)) .link::before { background: Highlight; }
      :host(:is([current], [expanded])) .link { outline: 2px solid Highlight; outline-offset: -2px; }
      .count, .tip-count { border: var(--bk-border-width) solid CanvasText; }
      .dot { background: Highlight; }
    }
  `
	];
	get hasCount() {
		return this.count !== void 0 && this.count !== null && this.count !== "";
	}
	get totalText() {
		let e = this.total;
		if (e == null || e === "") return "";
		let t = typeof e == "number" ? e : Number(e);
		return Number.isFinite(t) && String(e).trim() !== "" ? new Intl.NumberFormat(this.i18n.locale).format(t) : String(e);
	}
	willUpdate(e) {
		super.willUpdate(e);
		for (let e of [
			"collapsed",
			"horizontal",
			"stacked"
		]) this[e] ? this.internals.states.add(e) : this.internals.states.delete(e);
		let t = a(this);
		this.text = t ? w(t).replace(/\s+/g, " ").trim() : "", this.hasDescription = !!this.description || !!a(this)?.querySelector(":scope > [slot=\"description\"]"), this.hasStart = !!this.icon || !!a(this)?.querySelector(":scope > [slot=\"start\"]"), this.initial = this.collapsed && !this.hasStart && this.text ? function(e, t) {
			let n = typeof Intl.Segmenter == "function" ? new Intl.Segmenter(t, { granularity: "grapheme" }).segment(e)[Symbol.iterator]().next().value?.segment ?? "" : [...e][0] ?? "";
			try {
				return n.toLocaleUpperCase(t);
			} catch {
				return n.toUpperCase();
			}
		}(this.text, r(this)) : "", this.hasEnd = this.hasCount || !!this.totalText || !!a(this)?.querySelector(":scope > [slot=\"end\"]"), this.hasActions = !!a(this)?.querySelector(":scope > [slot=\"actions\"]");
		for (let [e, t] of [["start", "media-start"], ["end", "media-end"]]) a(this)?.querySelector(`:scope > [slot="${e}"]:is(bk-avatar, bk-logo, bk-badge, bk-icon-tile, bk-picture, img)`) ? this.internals.states.add(t) : this.internals.states.delete(t);
	}
	children$ = new d(this);
	onLabelSlot = () => {
		this.children$.changed && this.requestUpdate(), this.labelLayout.request();
	};
	render() {
		return u`<div role=${this.listed ? "listitem" : p}>${this.renderContent()}</div>`;
	}
	renderContent() {
		let e = this.hasCount, t = this.collapsed, { stacked: n } = this, d = t || n, i = this.totalText, a = t && this.text ? [
			this.text,
			i,
			e ? this.count : ""
		].filter(Boolean).join(" ") : this.truncated && this.text ? this.text : void 0, _ = this.href !== void 0 && this.target === "_blank", c = _ ? this.i18n.t("opensInNewTab") : "", x = a && _ ? this.i18n.t("opensInNewTabNamed", { label: a }) : a, l = this.hint?.trim() || "", r = u`
      <span class="icon" ?hidden=${!this.hasStart && !(d && (e || this.initial))}><slot name="start" @slotchange=${this.onLabelSlot}>${this.icon ? u`<bk-icon name=${this.icon}></bk-icon>` : p}</slot>${this.initial ? u`<span class="initial" part="initial" aria-hidden="true">${this.initial}</span>` : p}${d && e ? this.railCount ? u`<span class="count rail-count" aria-hidden="true">${this.count}</span>` : u`<span class="dot" aria-hidden="true"></span>` : p}</span>
      ${this.hasDescription && !d ? u`<span class="text"><span class="label"><slot @slotchange=${this.onLabelSlot}></slot></span><span class="description"><slot name="description" @slotchange=${this.onLabelSlot}>${this.description}</slot></span></span>` : u`<span class="label ${t ? "sr-only" : ""}"><slot @slotchange=${this.onLabelSlot}></slot></span><slot name="description" hidden @slotchange=${this.onLabelSlot}></slot>`}
      ${_ ? u`<bk-icon class="new-tab" part="new-tab" name="external" ?hidden=${d}></bk-icon><span class="sr-only">${c}</span>` : p}
      <span class="end ${d ? "sr-only" : ""}" ?hidden=${!this.hasEnd}><slot name="end" @slotchange=${this.onLabelSlot}>${i ? u`<span class="total" part="total">${i}</span>` : p}${e ? u`<span class="count" part="count">${this.count}</span>` : p}</slot></span>
    `, f = this.forwarded, m = y(f.haspopup ?? void 0), g = this.panel && this.isConnected ? this.getRootNode().getElementById?.(this.panel) : null, o = g ? [g] : h(f.controls), S = this.panel ? String(this.expanded) : y(f.expanded === void 0 || f.expanded === null ? void 0 : String(f.expanded)), b = this.href === void 0 ? u`<button type="button" id="link" class="link interactive ${this.hasDescription && !d ? "two" : ""}" part="link" ?disabled=${this.disabled}
          aria-current=${y(this.current ? "page" : void 0)} aria-label=${y(x)} aria-haspopup=${m} aria-expanded=${S} .ariaControlsElements=${o}>${r}</button>` : u`<a id="link" class="link interactive ${this.hasDescription && !d ? "two" : ""}" part="link"
        href=${y(this.disabled ? void 0 : this.links.href(this.href))} @click=${this.links.click} target=${y(this.target)}
        rel=${y(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
        role=${y(this.disabled ? "link" : void 0)} aria-disabled=${y(this.disabled ? "true" : void 0)}
        aria-current=${y(this.current ? "page" : void 0)} aria-label=${y(x)} aria-haspopup=${m} aria-expanded=${S} .ariaControlsElements=${o}>${r}</a>`;
		if (!t) {
			let e = this.hasActions && !this.disabled && !n, t = this.horizontal ? n ? "top" : "bottom" : "end", d = this.truncated && this.text ? u`<bk-tooltip for="link" placement=${t} delay="500"><span slot="content"><span aria-hidden="true">${this.text}</span>${l ? u` <span class="tip-hint" part="hint">${l}</span>` : p}</span></bk-tooltip>` : l ? u`<bk-tooltip for="link" placement=${t} delay="500" content=${l}></bk-tooltip>` : p;
			return u`<div class="row ${e ? "has-actions" : ""} ${this.hasDescription && !n ? "two" : ""}">${b}<span class="actions" ?hidden=${!e} @open=${this.popups} @close=${this.popups}><slot name="actions" @slotchange=${this.onLabelSlot}></slot></span></div>${d}`;
		}
		return this.text ? u`<bk-tooltip placement="end" delay="250">${b}<span slot="content"><span aria-hidden="true">${this.text}${e ? u` <span class="count tip-count">${this.count}</span>` : p}</span>${l ? u` <span class="tip-hint" part="hint">${l}</span>` : p}</span></bk-tooltip>` : b;
	}
};
t("bk-nav-item", A);
export { O as a, D as i, E as n, T as o, k as r, C as s, A as t };
