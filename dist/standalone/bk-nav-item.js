import { g as e, l as t, n, p as r, t as i, u as a } from "./chunks/define-ck1XlDEh.js";
import { t as o } from "./chunks/if-defined-C6fyPKcp.js";
import { r as s } from "./chunks/anchor-BEnwEu7r.js";
import { a as c, t as l, v as u, x as d } from "./chunks/styles-BeN4emrq.js";
import "./chunks/bk-icon-BY8i2KiX.js";
import "./bk-tooltip.js";
// dist/components/bk-nav-item.js
var f = e`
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
function p(e) {
	let t = e.closest("bk-nav"), n = e.parentElement?.closest("bk-nav-group"), r = !!e.parentElement?.closest("bk-nav-group[icon]");
	return {
		collapsed: !!t?.rail && !r,
		horizontal: !!t?.horizontal && !n
	};
}
var m = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		forwarded: { state: !0 },
		href: {},
		target: {},
		rel: {},
		icon: {},
		count: {},
		description: {},
		current: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		collapsed: {
			type: Boolean,
			reflect: !0
		},
		horizontal: {
			type: Boolean,
			reflect: !0
		},
		drop: { reflect: !0 }
	};
	text = "";
	hasStart = !1;
	hasEnd = !1;
	hasActions = !1;
	hasDescription = !1;
	constructor() {
		super(), this.current = !1, this.disabled = !1, this.collapsed = !1, this.horizontal = !1, this.forwarded = {};
	}
	forwardAria(e) {
		this.forwarded = {
			...this.forwarded,
			...e
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.hasAttribute("role") || this.setAttribute("role", "listitem"), Object.assign(this, p(this));
	}
	static styles = [
		l,
		d,
		c,
		u,
		f,
		e`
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
    @media (hover: hover) {
      :host(:not([disabled])) .link:hover { color: var(--bk-nav-item-hover-fg, var(--bk-text)); }
    }
    :host([current]) .link {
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
    :host([current]) .link::before { opacity: 1; }
    :host([disabled]) .link { background: transparent; }

    /* The icon column is at least one icon wide: a smaller mark (a status dot) sits centred in it, so names line up. */
    .icon {
      display: inline-flex; flex: none; position: relative; justify-content: center;
      min-inline-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); color: var(--bk-nav-item-icon-color, var(--bk-text-muted));
    }
    :host([current]) .icon { color: var(--bk-nav-item-current-icon-color, var(--bk-accent-text)); }
    bk-icon, ::slotted(bk-icon) { --bk-icon-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); }
    .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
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
    /* The end marks and the actions that take their place stand at the first line too. */
    .link.two .end { margin-block-start: var(--bk-space-1); block-size: 1lh; }

    /* With actions: the link and the actions share one row, which takes hover and current as a whole. */
    .row { display: flex; align-items: center; border-radius: var(--bk-nav-item-radius, var(--bk-row-radius)); }
    .row > .link { flex: 1; min-width: 0; }
    .row.has-actions > .link { --_bk-interactive-hover: transparent; --_bk-interactive-pressed: transparent; }
    @media (hover: hover) {
      :host(:not([disabled])) .row.has-actions:hover { background: var(--bk-nav-item-hover-bg, var(--bk-hover)); }
      :host(:not([disabled])) .row.has-actions:hover > .link { color: var(--bk-nav-item-hover-fg, var(--bk-text)); }
    }
    :host([current]) .row.has-actions { background: var(--bk-nav-item-current-bg, var(--bk-current-bg)); box-shadow: var(--bk-nav-item-current-shadow, none); }
    :host([current]) .row.has-actions > .link { background: transparent; box-shadow: none; }
    .actions { display: none; flex: none; align-items: center; gap: var(--bk-space-0); padding-inline-end: var(--bk-space-1); }
    .row.two { align-items: flex-start; }
    .row.two .actions {
      block-size: calc(1lh + 2 * var(--bk-space-1));
      font-size: var(--bk-nav-item-font-size, var(--bk-text-sm)); line-height: var(--bk-line-height-tight);
    }
    .row.has-actions:focus-within .actions { display: flex; }
    .row.has-actions:focus-within .end { display: none; }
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
    :host([current]) .count { background: var(--bk-nav-count-current-bg, var(--bk-surface)); color: var(--bk-nav-count-current-fg, var(--bk-text)); }
    .dot {
      position: absolute; top: calc(-1 * var(--bk-space-0)); inset-inline-end: calc(-1 * var(--bk-space-0));
      width: var(--bk-nav-count-dot-size, var(--bk-space-2)); height: var(--bk-nav-count-dot-size, var(--bk-space-2)); border-radius: var(--bk-radius-full);
      background: var(--bk-nav-count-dot, var(--bk-accent-solid));
      box-shadow: 0 0 0 var(--bk-space-0) var(--bk-nav-count-dot-ring, var(--bk-app-sidebar-bg, transparent)), var(--bk-ring-separator);
    }

    /* Collapsed rail: a square icon button, label visually hidden but still the accessible name */
    :host([collapsed]) bk-tooltip { display: flex; justify-content: center; }
    :host([collapsed]) .link {
      justify-content: center; padding: 0; width: var(--_bk-nav-item-h);
      min-height: var(--_bk-nav-item-h);
    }
    .count.tip-count {
      margin-inline-start: var(--bk-space-1);
      background: var(--bk-nav-tooltip-count-bg, var(--bk-surface)); color: var(--bk-nav-tooltip-count-fg, var(--bk-text));
    }
    /* Horizontal (tab row): the variant of the nav sets the mark of the current item (an underline by default) */
    :host([horizontal]) .link { white-space: nowrap; border-radius: var(--_bk-nav-mark-radius, var(--bk-nav-item-radius, var(--bk-row-radius))); }
    :host([horizontal]) .link::before {
      inset: auto var(--bk-nav-item-padding, var(--bk-row-pad-inline)) calc(-1 * var(--bk-nav-horizontal-indicator-offset, var(--bk-space-3)));
      width: auto; height: var(--bk-nav-horizontal-indicator-width, var(--bk-indicator-width)); top: auto;
      background: var(--bk-nav-horizontal-indicator, var(--bk-accent-solid)); display: var(--_bk-nav-mark-bar, block);
    }
    :host([horizontal][current]) .link {
      background: var(--_bk-nav-mark-bg, var(--bk-nav-horizontal-current-bg, transparent));
      color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-fg, var(--bk-current-fg)));
      /* A filled mark stays under the pointer. */
      --_bk-interactive-hover: var(--_bk-nav-mark-bg, var(--bk-nav-item-hover-bg, var(--bk-hover)));
      --_bk-interactive-pressed: var(--_bk-nav-mark-bg, var(--bk-nav-item-pressed-bg, var(--bk-pressed)));
    }
    :host([horizontal][current]) .icon { color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-icon-color, var(--bk-accent-text))); }
    @media (hover: hover) { :host([horizontal][current]) .link:hover { background: var(--_bk-nav-mark-bg, var(--bk-nav-item-hover-bg, var(--bk-hover))); color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-fg, var(--bk-current-fg))); } }
    :host([horizontal]) .label { overflow: visible; }
    @media (forced-colors: active) {
      :host([horizontal]) .link::before { background: Highlight; }
      :host([current]) .link { outline: 2px solid Highlight; outline-offset: -2px; }
      .count, .tip-count { border: var(--bk-border-width) solid CanvasText; }
      .dot { background: Highlight; }
    }
  `
	];
	get hasCount() {
		return this.count !== void 0 && this.count !== null && this.count !== "";
	}
	willUpdate(e) {
		super.willUpdate(e), this.text = [...n(this)?.childNodes ?? []].filter((e) => !(e instanceof Element && e.slot)).map((e) => e.textContent ?? "").join("").replace(/\s+/g, " ").trim(), this.hasDescription = !!this.description || !!n(this)?.querySelector(":scope > [slot=\"description\"]"), this.hasStart = !!this.icon || !!n(this)?.querySelector(":scope > [slot=\"start\"]"), this.hasEnd = this.hasCount || !!n(this)?.querySelector(":scope > [slot=\"end\"]"), this.hasActions = !!n(this)?.querySelector(":scope > [slot=\"actions\"]");
	}
	onLabelSlot = () => this.requestUpdate();
	render() {
		let e = this.hasCount, t = this.collapsed, n = t && this.text ? e ? `${this.text} ${this.count}` : this.text : void 0, i = r`
      <span class="icon" ?hidden=${!this.hasStart && !(t && e)}><slot name="start" @slotchange=${this.onLabelSlot}>${this.icon ? r`<bk-icon name=${this.icon}></bk-icon>` : a}</slot>${t && e ? r`<span class="dot" aria-hidden="true"></span>` : a}</span>
      ${this.hasDescription && !t ? r`<span class="text"><span class="label"><slot @slotchange=${this.onLabelSlot}></slot></span><span class="description"><slot name="description" @slotchange=${this.onLabelSlot}>${this.description}</slot></span></span>` : r`<span class="label ${t ? "sr-only" : ""}"><slot @slotchange=${this.onLabelSlot}></slot></span><slot name="description" hidden @slotchange=${this.onLabelSlot}></slot>`}
      <span class="end ${t ? "sr-only" : ""}" ?hidden=${!this.hasEnd}><slot name="end" @slotchange=${this.onLabelSlot}>${e ? r`<span class="count" part="count">${this.count}</span>` : a}</slot></span>
    `, c = this.forwarded, l = o(c.haspopup ?? void 0), u = s(c.controls), d = o(c.expanded === void 0 || c.expanded === null ? void 0 : String(c.expanded)), f = this.href === void 0 ? r`<button type="button" class="link interactive ${this.hasDescription && !t ? "two" : ""}" part="link" ?disabled=${this.disabled}
          aria-current=${o(this.current ? "page" : void 0)} aria-label=${o(n)} aria-haspopup=${l} aria-expanded=${d} .ariaControlsElements=${u}>${i}</button>` : r`<a class="link interactive ${this.hasDescription && !t ? "two" : ""}" part="link"
        href=${o(this.disabled ? void 0 : this.href)} target=${o(this.target)}
        rel=${o(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
        role=${o(this.disabled ? "link" : void 0)} aria-disabled=${o(this.disabled ? "true" : void 0)}
        aria-current=${o(this.current ? "page" : void 0)} aria-label=${o(n)} aria-haspopup=${l} aria-expanded=${d} .ariaControlsElements=${u}>${i}</a>`;
		if (!t) {
			let e = this.hasActions && !this.disabled;
			return r`<div class="row ${e ? "has-actions" : ""} ${this.hasDescription ? "two" : ""}">${f}<span class="actions" ?hidden=${!e}><slot name="actions" @slotchange=${this.onLabelSlot}></slot></span></div>`;
		}
		return this.text ? r`<bk-tooltip placement="end" delay="250" offset="8">${f}<span slot="content">${this.text}${e ? r` <span class="count tip-count">${this.count}</span>` : a}</span></bk-tooltip>` : f;
	}
};
i("bk-nav-item", m);
export { m as BkNavItem, f as navDrop, p as navLook };
