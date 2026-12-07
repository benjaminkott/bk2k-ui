import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { i as a, t as o } from "./chunks/define-BvAAyfAu.js";
import { t as s } from "./chunks/link-B4wBIz9J.js";
import { o as c, t as l } from "./chunks/anchor-CNX3nt2F.js";
import { t as u } from "./chunks/slots-KrBbC9yh.js";
import { b as d, t as f, x as p, y as m } from "./chunks/styles-DasXxGNe.js";
import { t as h, u as g } from "./chunks/shortcuts-v5VSF5Se.js";
import "./chunks/bk-icon-CzXq7ZGL.js";
import "./bk-kbd.js";
import { t as _ } from "./chunks/own-text-mpZVnMyX.js";
import { n as v } from "./chunks/events-CslF_ewR.js";
import { c as y, l as b, t as x } from "./chunks/i18n-D71puL-b.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/external-AspOV3Hn.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/menu-BTWBQt5u.js";
// dist/i18n/parts/load/components/bk-menu-item.js
b("en", "components/bk-menu-item", {
	close: "Close",
	menu: "Menu",
	menuItemRemove: "Remove {item}",
	menuItemRemoveHint: "Press Delete to remove",
	opensInNewTab: "(opens in a new tab)",
	remove: "Remove"
}), y("components/bk-menu-item", { de: () => import("./chunks/bk-menu-item-yvY49zhq.js") });
// dist/components/bk-menu-item.js
var S = /* @__PURE__ */ new Set(), C = 150, w = 300, T = (e, t, n) => (e.x - n.x) * (t.y - n.y) - (t.x - n.x) * (e.y - n.y);
function E(e, t, n, r) {
	let i = T(e, t, n), a = T(e, n, r), o = T(e, r, t);
	return !((i < 0 || a < 0 || o < 0) && (i > 0 || a > 0 || o > 0));
}
var D = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		value: {},
		icon: {},
		tone: {
			reflect: !0,
			useDefault: !0
		},
		type: {
			reflect: !0,
			useDefault: !0
		},
		checked: {
			type: Boolean,
			reflect: !0
		},
		current: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		name: {},
		href: {},
		target: {},
		rel: {},
		download: {},
		shortcut: {},
		description: {},
		tile: {
			type: Boolean,
			reflect: !0
		},
		removable: {
			type: Boolean,
			reflect: !0
		},
		removeLabel: { attribute: "remove-label" },
		tabStop: { attribute: !1 },
		expanded: { state: !0 }
	};
	internals;
	slots = new u(this);
	stopAnchor;
	openTimer = 0;
	closeTimer = 0;
	lastPoint = null;
	edge = null;
	owner = null;
	links = new s(this);
	i18n = new x(this);
	constructor() {
		super(), this.value = "", this.tone = "neutral", this.type = "item", this.checked = !1, this.current = !1, this.disabled = !1, this.name = "", this.tile = !1, this.removable = !1, this.tabStop = !1, this.expanded = !1, this.internals = this.attachInternals(), this.internals.role = "none", this.addEventListener("click", (e) => {
			this.disabled && (e.preventDefault(), e.stopImmediatePropagation());
		}), this.addEventListener("keydown", this.onKeydown), this.addEventListener("focusout", this.onFocusout);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.closeSubmenu();
	}
	get hasSubmenu() {
		return this.slots.has("submenu");
	}
	get submenuOpen() {
		return this.expanded;
	}
	get submenuPanel() {
		return this.renderRoot?.querySelector(".submenu") ?? null;
	}
	get submenuList() {
		return this.querySelector(":scope > [slot=\"submenu\"]");
	}
	openSubmenu(e = "first") {
		if (this.hasSubmenu && !this.disabled) {
			if (clearTimeout(this.openTimer), clearTimeout(this.closeTimer), !this.expanded) {
				let e = this.submenuPanel, t = this.control;
				if (!e || !t) return;
				this.expanded = !0, e.showPopover(), this.stopAnchor = l(e, t, {
					placement: "end-start",
					offset: c(e)
				}), S.add(this), document.addEventListener("pointermove", this.onDocumentPointerMove, { passive: !0 }), this.owner = this.parentElement?.closest("bk-menu, bk-popover") ?? null, this.owner?.addEventListener("close", this.onOwnerClose);
			}
			e !== "none" && this.submenuList?.focusItem(e);
		}
	}
	closeSubmenu(e = !1) {
		if (clearTimeout(this.openTimer), clearTimeout(this.closeTimer), this.lastPoint = this.edge = null, this.expanded) {
			this.expanded = !1, this.stopAnchor?.(), this.stopAnchor = void 0;
			let e = this.submenuPanel;
			e?.matches(":popover-open") && e.hidePopover(), S.delete(this), document.removeEventListener("pointermove", this.onDocumentPointerMove), this.owner?.removeEventListener("close", this.onOwnerClose), this.owner = null;
			for (let e of this.querySelectorAll("bk-menu-item")) e.closeSubmenu();
		}
		e && this.focus();
	}
	onOwnerClose = () => this.closeSubmenu();
	transit(e) {
		if (!this.lastPoint || !this.expanded) return !1;
		if (!this.edge) {
			let e = this.submenuPanel.getBoundingClientRect(), t = getComputedStyle(this).direction === "rtl" ? e.right : e.left;
			this.edge = [{
				x: t,
				y: e.top
			}, {
				x: t,
				y: e.bottom
			}];
		}
		return E(e, this.lastPoint, this.edge[0], this.edge[1]);
	}
	static pointerInTransit(e) {
		for (let t of S) if (!e.composedPath().includes(t) && t.transit({
			x: e.clientX,
			y: e.clientY
		})) return !0;
		return !1;
	}
	onDocumentPointerMove = (e) => {
		let t = {
			x: e.clientX,
			y: e.clientY
		};
		e.composedPath().includes(this) ? (clearTimeout(this.closeTimer), this.edge = null, e.composedPath().includes(this.control) && (this.lastPoint = t)) : (clearTimeout(this.closeTimer), this.closeTimer = window.setTimeout(() => this.closeSubmenu(), this.transit(t) ? w : C / 3));
	};
	onRowPointerEnter = (e) => {
		e.pointerType !== "mouse" || !this.hasSubmenu || this.disabled || this.expanded || (clearTimeout(this.openTimer), this.openTimer = window.setTimeout(() => this.openSubmenu("none"), C));
	};
	onRowPointerLeave = () => clearTimeout(this.openTimer);
	onKeydown = (e) => {
		if (e.key === "Delete" && this.removable && !this.disabled && !e.defaultPrevented && this.control && e.composedPath()[0] === this.control) {
			e.preventDefault(), this.requestRemove();
			return;
		}
		if (!this.hasSubmenu || this.disabled || e.defaultPrevented) return;
		let t = this.matches(":dir(rtl)"), n = t ? "ArrowLeft" : "ArrowRight", r = t ? "ArrowRight" : "ArrowLeft";
		this.control && e.composedPath().includes(this.control) ? e.key === n ? (e.preventDefault(), e.stopPropagation(), this.openSubmenu("first")) : e.key === r && this.expanded && (e.preventDefault(), e.stopPropagation(), this.closeSubmenu()) : this.expanded && (e.key === r || e.key === "Escape") && (e.preventDefault(), e.key !== "Escape" && e.stopPropagation(), this.closeSubmenu(!0));
	};
	onFocusout = (e) => {
		let t = e.relatedTarget;
		this.expanded && t && !this.contains(t) && this.closeSubmenu();
	};
	get text() {
		return _(this).replace(/\s+/g, " ").trim();
	}
	get descriptionText() {
		let e = a(this)?.querySelector(":scope > [slot=\"description\"]");
		return (this.description || e?.textContent || "").replace(/\s+/g, " ").trim();
	}
	get effectiveValue() {
		return this.value || this.text;
	}
	get control() {
		return this.renderRoot?.querySelector(".item") ?? null;
	}
	focus(e) {
		let t = this.control;
		t ? t.focus(e) : super.focus(e);
	}
	requestRemove() {
		this.removable && !this.disabled && v(this, "remove", {
			value: this.effectiveValue,
			item: this
		});
	}
	onRemoveClick = (e) => {
		e.preventDefault(), e.stopPropagation(), this.requestRemove();
	};
	click() {
		let e = this.control;
		e ? e.click() : super.click();
	}
	static styles = [
		f,
		p,
		d,
		m,
		r`
    :host {
      display: block;
      --_bk-menu-item-fg: var(--bk-menu-item-fg, var(--bk-text));
      --_bk-menu-item-icon: var(--bk-menu-item-icon-color, var(--bk-text-muted));
      --_bk-menu-item-highlight: var(--bk-menu-item-hover-bg, var(--bk-hover));
    }
    :host([tone="danger"]) {
      --_bk-menu-item-fg: var(--bk-menu-item-danger-fg, var(--bk-danger-text));
      --_bk-menu-item-icon: var(--bk-menu-item-danger-fg, var(--bk-danger-text));
      --_bk-menu-item-highlight: var(--bk-menu-item-danger-hover-bg, var(--bk-danger-soft));
    }
    /* A containing block: the text for a screen reader (sr-only) does not escape it and scroll the menu. */
    .item {
      position: relative; display: flex; align-items: center; gap: var(--bk-menu-item-gap, var(--bk-row-gap));
      min-height: var(--bk-menu-item-height, var(--bk-row-height)); padding: var(--bk-menu-item-padding, var(--_bk-menu-row-pad, var(--bk-row-pad)) var(--bk-row-pad-inline));
      padding-inline-end: var(--bk-menu-item-padding-end, var(--bk-row-pad-inline));
      border-radius: var(--bk-menu-item-radius, var(--bk-row-radius));
      font-size: var(--bk-menu-item-font-size, var(--bk-text-md)); line-height: var(--bk-line-height-tight);
      color: var(--_bk-menu-item-fg); text-decoration: none; white-space: nowrap; cursor: pointer; user-select: none;
      -webkit-tap-highlight-color: transparent; outline: none;
      transition: background-color var(--bk-duration-fast);
    }
    :host([current]) .item { background: var(--bk-menu-item-current-bg, var(--bk-selected)); }
    /* Focus follows the pointer in a menu, so the focused item and the hovered one look the same. */
    .item:focus { background: var(--_bk-menu-item-highlight); }
    @media (hover: hover) { :host(:not([disabled])) .item:hover { background: var(--_bk-menu-item-highlight); } }
    :host(:not([disabled])) .item:active { background: var(--bk-menu-item-pressed-bg, var(--bk-pressed)); } /* as specific as hover: a press is always over the item */
    /* Keyboard focus also gets the ring, inside the item because the menu panel clips. */
    .item:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .text { flex: 1; min-width: 0; display: grid; }
    .label, .description { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    /* A description is a sentence: it wraps instead of being cut off; the label stays on one line. */
    .description {
      display: flex; align-items: center; gap: var(--bk-space-1); white-space: normal; text-wrap: pretty;
      font-size: var(--bk-menu-item-description-font-size, var(--bk-text-sm)); color: var(--bk-menu-item-description-color, var(--bk-text-muted));
    }
    .description[hidden], .preview[hidden] { display: none; }
    .new-tab { flex: none; --bk-icon-size: var(--bk-menu-item-new-tab-size, var(--bk-icon-xs)); color: var(--_bk-menu-item-icon); }
    :host(:dir(rtl)) .new-tab { scale: -1 1; }
    /* Tile: the preview above the label as its caption. */
    :host([tile]) .item {
      flex-direction: column; justify-content: start; gap: var(--bk-space-1); padding: var(--bk-menu-item-tile-padding, var(--bk-space-1-5));
      white-space: normal; text-align: center; font-size: var(--bk-menu-item-font-size, var(--bk-text-sm));
    }
    :host([tile]) .text { flex: none; }
    .preview { display: grid; place-items: center; }
    bk-icon, ::slotted(bk-icon) { flex: none; color: var(--_bk-menu-item-icon); --bk-icon-size: var(--bk-icon-sm); }
    /* Start content sits in the icon column: something smaller than an icon (a status dot) is centred in it. */
    /* The start column centres what it holds; the slotted element keeps its own box (a status dot stays a dot). */
    .start {
      flex: none; display: inline-flex; align-items: center; justify-content: center;
      min-inline-size: var(--bk-menu-item-start-size, var(--bk-icon-sm));
    }
    .start[hidden] { display: none; }
    /* A checkbox or radio item reserves its check column at the start, empty while unchecked: the end mirrors it, so
       the text sits as far from the right edge as the first thing in the row from the left. */
    :host([type="checkbox"]) .item, :host([type="radio"]) .item {
      padding-inline-end: var(--bk-menu-item-padding-end,
        calc(var(--bk-row-pad-inline) + var(--bk-icon-sm) + var(--bk-menu-item-gap, var(--bk-row-gap))));
    }
    .check { color: var(--bk-menu-item-check-color, var(--bk-accent-text)); visibility: hidden; }
    :host([checked]) .check { visibility: inherit; }
    :host([tone="danger"]) .check { color: inherit; }
    .shortcut {
      margin-inline-start: var(--bk-space-4); color: var(--bk-menu-item-shortcut-color, var(--bk-text-muted));
      font-size: var(--bk-text-xs);
    }
    /* Keycaps stay inside the text line, so rows with and without a shortcut are equally tall. */
    bk-kbd.shortcut { --bk-kbd-fg: var(--bk-menu-item-shortcut-color, var(--bk-text-muted)); margin-block: calc(-1 * var(--bk-space-0)); }
    .chevron { flex: none; margin-inline-start: var(--bk-space-2); color: var(--bk-menu-item-chevron-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-sm); }
    :host(:dir(rtl)) .chevron { scale: -1 1; }
    /* The remove button: a pointer target at the end of the row. The row keeps its height. */
    .remove {
      flex: none; display: inline-grid; place-items: center; position: relative;
      inline-size: var(--bk-menu-item-remove-size, var(--bk-space-6)); block-size: var(--bk-menu-item-remove-size, var(--bk-space-6));
      margin-block: calc(-1 * var(--bk-space-1)); border-radius: var(--bk-radius-sm);
      color: var(--bk-menu-item-remove-fg, var(--bk-text-muted)); cursor: pointer;
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    .remove bk-icon { color: inherit; --bk-icon-size: var(--bk-icon-xs); }
    .remove::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    @media (hover: hover) { .remove:hover { background: var(--bk-menu-item-remove-hover-bg, var(--bk-hover)); color: var(--bk-text); } }
    .remove:active { background: var(--bk-menu-item-pressed-bg, var(--bk-pressed)); }
    /* The parent of an open submenu keeps its highlight while focus is in the submenu. */
    .item.open { background: var(--_bk-menu-item-highlight); }
    .submenu {
      --_bk-popup-bg: var(--bk-menu-submenu-bg, var(--bk-menu-bg));
      --_bk-popup-fg: var(--bk-menu-fg);
      --_bk-popup-border: var(--bk-menu-submenu-border, var(--bk-menu-border));
      --_bk-popup-radius: var(--bk-menu-submenu-radius, var(--bk-menu-radius, var(--_bk-popup-row-radius)));
      --_bk-popup-shadow: var(--bk-menu-submenu-shadow, var(--bk-menu-shadow));
      --_bk-popup-padding: var(--bk-menu-submenu-padding, var(--bk-menu-padding));
      --_bk-popup-offset: var(--bk-menu-submenu-offset);
      --_bk-popup-max-width: var(--bk-popup-width-md);
      --_bk-popup-max-height: var(--bk-menu-submenu-max-height, var(--bk-popup-height-md));
      min-width: var(--bk-menu-submenu-min-width, var(--bk-popup-min-width));
      /* The items of the submenu are rows of a list: the panel itself takes no focus ring. */
      outline: none;
    }
    :host([disabled]) .item { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host([disabled]) .item:focus, :host([disabled]) .item:active { background: none; }
    @media (forced-colors: active) {
      .item:focus { outline: 2px solid Highlight; outline-offset: -2px; }
      :host([disabled]) .item { color: GrayText; opacity: 1; }
      :host([current]) .item { outline: var(--bk-border-width) solid Highlight; outline-offset: calc(-1 * var(--bk-border-width)); }
    }
  `
	];
	get hasStart() {
		return !!a(this)?.querySelector(":scope > [slot=\"start\"]");
	}
	get hasDescription() {
		return !!this.description || !!a(this)?.querySelector(":scope > [slot=\"description\"]");
	}
	render() {
		let n = this.type === "checkbox" || this.type === "radio", r = this.type === "checkbox" ? "menuitemcheckbox" : this.type === "radio" ? "menuitemradio" : "menuitem", a = g(this.shortcut), o = this.removable && !this.disabled, s = [a ? h(this.shortcut) : "", o ? "Delete" : ""].filter(Boolean).join(" ") || t, c = o ? this.i18n.t("menuItemRemoveHint") : t, l = o ? e`<span class="remove" part="remove" aria-hidden="true" title=${this.removeLabel || this.i18n.t("menuItemRemove", { item: this.text })}
          @click=${this.onRemoveClick}><bk-icon name="close"></bk-icon></span>` : t, u = e`
      ${n ? e`<bk-icon class="check" part="check" name="check"></bk-icon>` : t}
      <span class="preview" part="preview" ?hidden=${!this.tile}><slot name="preview"></slot></span>
      <span class="start" ?hidden=${!this.icon && !this.hasStart}><slot name="start" @slotchange=${() => this.requestUpdate()}>${this.icon ? e`<bk-icon name=${this.icon}></bk-icon>` : t}</slot></span>
      <span class="text"><span class="label"><slot></slot></span><span class="description" part="description" ?hidden=${!this.hasDescription}><slot name="description" @slotchange=${() => this.requestUpdate()}>${this.description}</slot></span></span>
      ${this.href && this.target === "_blank" && !this.disabled ? e`<bk-icon class="new-tab" part="new-tab" name="external"></bk-icon><span class="sr-only">${this.i18n.t("opensInNewTab")}</span>` : t}
      <slot name="end">${this.shortcut ? a ? e`<bk-kbd class="shortcut" part="shortcut" size="sm" keys=${this.shortcut} aria-hidden="true"></bk-kbd>` : e`<span class="shortcut" part="shortcut">${this.shortcut}</span>` : t}</slot>`, d = this.tabStop && !this.disabled ? "0" : "-1", f = this.hasSubmenu, p = f ? e`<bk-icon class="chevron" part="chevron" name="chevron-right"></bk-icon>` : t, m = f ? "menu" : t, _ = f ? String(this.expanded) : t, v = `item${this.expanded ? " open" : ""}`, y = e`<div class="submenu" part="submenu" popover="manual"><slot name="submenu"></slot></div>`;
		return this.href && !this.disabled ? e`<a class=${v} part="item" role=${r} tabindex=${d} href=${this.links.href(this.href)} @click=${this.links.click} target=${i(this.target)}
        rel=${i(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))} download=${i(this.download)}
        aria-checked=${n ? String(this.checked) : t} aria-current=${this.current ? "true" : t} aria-keyshortcuts=${s}
        aria-description=${c}>${u}${l}</a>${y}` : e`<div class=${v} part="item" role=${r} tabindex=${d}
      aria-checked=${n ? String(this.checked) : t} aria-disabled=${this.disabled ? "true" : t}
      aria-haspopup=${m} aria-expanded=${_}
      aria-current=${this.current ? "true" : t} aria-keyshortcuts=${s} aria-description=${c}
      @pointerenter=${this.onRowPointerEnter} @pointerleave=${this.onRowPointerLeave}>${u}${l}${p}</div>${y}`;
	}
};
o("bk-menu-item", D);
export { D as BkMenuItem };
