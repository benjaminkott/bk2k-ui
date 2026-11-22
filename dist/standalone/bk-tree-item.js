import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/if-defined-V0NKH5eD.js";
import { t as o } from "./chunks/style-map-DHxavLGf.js";
import { i as s } from "./chunks/events-DQ4e9cPN.js";
import { t as c } from "./chunks/styles-DGcyDZbc.js";
import "./chunks/bk-icon-BAW6f1lK.js";
// dist/components/bk-tree-item.js
var l = class i extends e {
	static properties = {
		label: {},
		icon: {},
		expanded: {
			type: Boolean,
			reflect: !0
		},
		selected: {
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
		value: {},
		href: {},
		target: {},
		rel: {},
		download: {},
		branch: { state: !0 },
		depth: { state: !0 }
	};
	constructor() {
		super(), this.label = "", this.expanded = !1, this.selected = !1, this.current = !1, this.disabled = !1, this.branch = !1, this.depth = 0;
	}
	get isBranch() {
		return this.branch;
	}
	get parentItem() {
		return this.parentElement?.closest("bk-tree-item, bk-tree")?.localName === "bk-tree-item" ? this.parentElement.closest("bk-tree-item") : null;
	}
	get persistId() {
		if (this.value) return this.value;
		if (this.id) return `#${this.id}`;
		if (this.href) return this.href;
		let e = [];
		for (let t = this; t; t = t.parentItem) e.unshift(t.label);
		return e.join("/");
	}
	get childItems() {
		return [...this.children].filter((e) => e instanceof i);
	}
	get tree() {
		return this.closest("bk-tree");
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("role", "treeitem"), this.hasAttribute("tabindex") || (this.tabIndex = -1);
		let e = 0;
		for (let t = this.parentItem; t; t = t.parentItem) e++;
		this.depth = e, this.branch = this.childItems.length > 0;
	}
	toggle(e = !this.expanded) {
		this.branch && !this.disabled && e !== this.expanded && (!e && this !== document.activeElement && this.contains(document.activeElement) && this.focus(), this.expanded = e, s(this, e));
	}
	static styles = [c, t`
    :host {
      display: block; outline: none; font-family: var(--bk-tree-item-font-family, var(--bk-font));
      --_pad: var(--_tree-row-pad, var(--bk-row-pad-default));
      --_h: var(--bk-tree-item-height, max(var(--bk-target-min), calc(var(--bk-icon-sm) + 2 * var(--_pad))));
      --_chevron: var(--bk-tree-item-chevron-size, var(--bk-icon-sm));
    }
    .row {
      position: relative; display: flex; align-items: center; gap: var(--bk-tree-item-gap, var(--bk-space-1-5));
      min-block-size: var(--_h); margin-block-end: var(--bk-row-spacing);
      padding-inline: calc(var(--bk-tree-item-padding, var(--bk-row-pad-inline)) + var(--_depth) * var(--bk-tree-indent, var(--bk-space-4))) var(--bk-tree-item-padding, var(--bk-row-pad-inline));
      border-radius: var(--bk-tree-item-radius, var(--bk-row-radius));
      font-size: var(--bk-tree-item-font-size, var(--bk-text-sm)); font-weight: var(--bk-tree-item-font-weight, var(--bk-weight-regular));
      line-height: var(--bk-leading-tight); color: var(--bk-tree-item-fg, var(--bk-text-muted));
      text-decoration: none; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    @media (hover: hover) {
      :host(:not([disabled])) .row:hover { background: var(--bk-tree-item-hover-bg, var(--bk-hover)); color: var(--bk-tree-item-hover-fg, var(--bk-text)); }
    }
    :host(:not([disabled])) .row:active { background: var(--bk-tree-item-pressed-bg, var(--bk-pressed)); }
    :host([selected]) .row, :host([current]) .row {
      background: var(--bk-tree-item-selected-bg, var(--bk-current-bg));
      color: var(--bk-tree-item-selected-fg, var(--bk-current-fg));
      font-weight: var(--bk-tree-item-selected-font-weight, var(--bk-weight-medium));
    }
    /* The tree lives in scrolling panels: the ring goes inside the row. */
    :host(:focus-visible) .row { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([disabled]) .row { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    .chevron { flex: none; display: inline-grid; place-items: center; inline-size: var(--_chevron); block-size: var(--_chevron); color: var(--bk-tree-item-chevron-color, var(--bk-text-faint)); }
    .chevron bk-icon { --bk-icon-size: var(--_chevron); transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host(:dir(rtl)) .chevron bk-icon { scale: -1 1; }
    :host([expanded]) .chevron bk-icon { rotate: 90deg; }
    :host([expanded]:dir(rtl)) .chevron bk-icon { rotate: -90deg; }
    @media (prefers-reduced-motion: reduce) { .chevron bk-icon { transition: none; } }
    slot[name="start"]::slotted(*), .icon { flex: none; }
    .icon, slot[name="start"]::slotted(bk-icon) { --bk-icon-size: var(--bk-tree-item-icon-size, var(--bk-icon-sm)); color: var(--bk-tree-item-icon-color, currentColor); }
    .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    slot[name="end"]::slotted(*) {
      flex: none; color: var(--bk-tree-item-end-color, var(--bk-text-muted)); font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
      font-variant-numeric: tabular-nums;
    }
    @media (forced-colors: active) {
      :host([selected]) .row, :host([current]) .row { forced-color-adjust: none; background: Highlight; color: HighlightText; }
      :host(:focus-visible) .row { outline-color: Highlight; }
    }
  `];
	updated(e) {
		super.updated(e);
		let t = (e, t) => t === null ? this.removeAttribute(e) : this.setAttribute(e, t);
		t("aria-level", String(this.depth + 1)), t("aria-expanded", this.branch ? String(this.expanded) : null), t("aria-selected", this.selected ? "true" : null), t("aria-current", this.current ? "page" : null), t("aria-disabled", this.disabled ? "true" : null);
	}
	onSlotChange() {
		this.branch = this.childItems.length > 0;
	}
	onClick(e) {
		this.disabled ? e.preventDefault() : e.composedPath().some((e) => e.classList?.contains("chevron")) ? (e.preventDefault(), this.toggle(), this.focus()) : this.href && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) || (this.href || this.toggle(), this.focus(), this.tree && !this.tree.choose(this) && e.preventDefault());
	}
	activate() {
		this.renderRoot.querySelector(".row")?.click();
	}
	render() {
		let e = n`
      <span class="chevron" part="chevron">${this.branch ? n`<bk-icon name="chevron-right"></bk-icon>` : r}</span>
      <slot name="start">${this.icon ? n`<bk-icon class="icon" name=${this.icon}></bk-icon>` : r}</slot>
      <span class="label" part="label">${this.label}</span>
      <slot name="end"></slot>`, t = o({ "--_depth": String(this.depth) }), i = this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0);
		return n`${this.href ? n`<a class="row" part="row" style=${t} href=${this.href} target=${a(this.target)} rel=${a(i)}
            download=${a(this.download)} tabindex="-1" @click=${this.onClick}>${e}</a>` : n`<div class="row" part="row" style=${t} @click=${this.onClick}>${e}</div>`}
      <div role="group" part="group" ?hidden=${!this.branch || !this.expanded}><slot @slotchange=${this.onSlotChange}></slot></div>`;
	}
};
i("bk-tree-item", l);
export { l as BkTreeItem };
