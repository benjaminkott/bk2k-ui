import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { t as a } from "./chunks/style-map-BMvn17E7.js";
import { t as o } from "./chunks/define-BITyXiYW.js";
import { t as s } from "./chunks/link--YWr8exL.js";
import { i as c } from "./chunks/events-DQ4e9cPN.js";
import { c as l, l as u, t as d } from "./chunks/i18n-BpRq73k0.js";
import { t as f } from "./chunks/styles-CHI64FGH.js";
import { n as p } from "./chunks/toggle-control-C3MDpU8T.js";
import "./chunks/bk-icon-C0Y8lFVd.js";
import "./bk-spinner.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/remove-3A4Fpn3J.js";
// dist/i18n/parts/load/components/bk-tree-item.js
u("en", "components/bk-tree-item", {
	loading: "Loading…",
	remove: "Remove"
}), l("components/bk-tree-item", { de: () => import("./chunks/bk-tree-item-DUkmzhNo.js") });
// dist/components/bk-tree-item.js
var m = class o extends n {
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
		hasChildren: {
			type: Boolean,
			reflect: !0,
			attribute: "has-children"
		},
		loading: {
			type: Boolean,
			reflect: !0
		},
		value: {},
		href: {},
		target: {},
		rel: {},
		download: {},
		branch: { state: !0 },
		depth: { state: !0 },
		checkable: { state: !0 },
		mixed: { state: !0 }
	};
	i18n = new d(this);
	links = new s(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.role = "treeitem", this.label = "", this.expanded = !1, this.selected = !1, this.current = !1, this.disabled = !1, this.hasChildren = !1, this.loading = !1, this.checkable = !1, this.mixed = !1, this.branch = !1, this.depth = 0;
	}
	get isBranch() {
		return this.branch || this.hasChildren;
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
		return [...this.children].filter((e) => e instanceof o);
	}
	get tree() {
		return this.closest("bk-tree");
	}
	connectedCallback() {
		super.connectedCallback(), this.hasAttribute("tabindex") || (this.tabIndex = -1);
		let e = 0;
		for (let t = this.parentItem; t; t = t.parentItem) e++;
		this.depth = e, this.branch = this.childItems.length > 0;
	}
	setPlace(e, t) {
		this.internals.ariaPosInSet = String(e), this.internals.ariaSetSize = String(t);
	}
	toggle(e = !this.expanded) {
		this.isBranch && !this.disabled && e !== this.expanded && (!e && this !== document.activeElement && this.contains(document.activeElement) && this.focus(), this.expanded = e, c(this, e));
	}
	static styles = [f, r`
    :host {
      display: block; outline: none; font-family: var(--bk-tree-item-font-family, var(--bk-font));
      --_bk-tree-item-pad: var(--bk-row-pad);
      --_bk-tree-item-h: var(--bk-tree-item-height, max(var(--bk-space-6), calc(var(--bk-icon-sm) + 2 * var(--_bk-tree-item-pad))));
      --_bk-tree-item-chevron: var(--bk-tree-item-chevron-size, var(--bk-icon-sm));
    }
    .row {
      position: relative; display: flex; align-items: center; gap: var(--bk-tree-item-gap, var(--bk-space-1-5));
      min-block-size: var(--_bk-tree-item-h); margin-block-end: var(--bk-row-spacing);
      padding-inline: calc(var(--bk-tree-item-padding, var(--bk-row-pad-inline)) + var(--_bk-tree-item-depth) * var(--bk-tree-indent, var(--bk-space-4))) var(--bk-tree-item-padding, var(--bk-row-pad-inline));
      border-radius: var(--bk-tree-item-radius, var(--bk-row-radius));
      font-size: var(--bk-tree-item-font-size, var(--bk-text-sm)); font-weight: var(--bk-tree-item-font-weight, var(--bk-weight-regular));
      line-height: var(--bk-line-height-tight); color: var(--bk-tree-item-fg, var(--bk-text-muted));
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
    .chevron { flex: none; display: inline-grid; place-items: center; inline-size: var(--_bk-tree-item-chevron); block-size: var(--_bk-tree-item-chevron); color: var(--bk-tree-item-chevron-color, var(--bk-text-faint)); }
    .chevron bk-icon { --bk-icon-size: var(--_bk-tree-item-chevron); transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host(:dir(rtl)) .chevron bk-icon { scale: -1 1; }
    :host([expanded]) .chevron bk-icon { rotate: 90deg; }
    :host([expanded]:dir(rtl)) .chevron bk-icon { rotate: -90deg; }
    .check {
      --_bk-tree-box: var(--bk-tree-item-checkbox-size, ${p.sm});
      flex: none; display: grid; place-items: center; inline-size: var(--_bk-tree-box); block-size: var(--_bk-tree-box);
      border-radius: var(--bk-checkbox-radius, var(--bk-radius-xs));
      background: var(--bk-checkbox-bg, var(--bk-surface)); border: var(--bk-border-width) solid var(--bk-checkbox-border, var(--bk-line-strong));
      color: var(--bk-checkbox-checked-fg, var(--bk-on-accent));
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast);
    }
    .check bk-icon { --bk-icon-size: calc(var(--_bk-tree-box) - 2 * var(--bk-border-width)); }
    @media (hover: hover) { :host(:not([disabled]):not([selected])) .row:hover .check { border-color: var(--bk-checkbox-border-hover, var(--bk-line-hover)); } }
    :host([selected]) .check, .check.mixed {
      background: var(--bk-checkbox-checked-bg, var(--bk-accent-solid)); border-color: var(--bk-checkbox-checked-bg, var(--bk-accent-solid));
    }
    .loading {
      display: flex; align-items: center; gap: var(--bk-tree-item-gap, var(--bk-space-1-5)); min-block-size: var(--_bk-tree-item-h);
      padding-inline: calc(var(--bk-tree-item-padding, var(--bk-row-pad-inline)) + (var(--_bk-tree-item-depth) + 1) * var(--bk-tree-indent, var(--bk-space-4)) + var(--_bk-tree-item-chevron) + var(--bk-tree-item-gap, var(--bk-space-1-5))) var(--bk-tree-item-padding, var(--bk-row-pad-inline));
      font-size: var(--bk-tree-item-font-size, var(--bk-text-sm)); color: var(--bk-tree-item-loading-color, var(--bk-text-muted));
    }
    .loading bk-spinner { --bk-spinner-size: var(--bk-tree-item-icon-size, var(--bk-icon-sm)); }
    @media (prefers-reduced-motion: reduce) { .chevron bk-icon { transition: none; } }
    slot[name="start"]::slotted(*), .icon { flex: none; }
    .icon, slot[name="start"]::slotted(bk-icon) { --bk-icon-size: var(--bk-tree-item-icon-size, var(--bk-icon-sm)); color: var(--bk-tree-item-icon-color, currentColor); }
    .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    slot[name="end"]::slotted(*) {
      flex: none; color: var(--bk-tree-item-end-color, var(--bk-text-muted)); font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
      font-variant-numeric: tabular-nums;
    }
    /* With check boxes the box shows the selection: the row stays at rest. */
    :host([selected]:not([current])) .row.checkable { background: none; color: var(--bk-tree-item-fg, var(--bk-text-muted)); font-weight: var(--bk-tree-item-font-weight, var(--bk-weight-regular)); }
    @media (hover: hover) {
      :host([selected]:not([current]):not([disabled])) .row.checkable:hover { background: var(--bk-tree-item-hover-bg, var(--bk-hover)); color: var(--bk-tree-item-hover-fg, var(--bk-text)); }
    }
    :host([selected]:not([current]):not([disabled])) .row.checkable:active { background: var(--bk-tree-item-pressed-bg, var(--bk-pressed)); }
    @media (forced-colors: active) {
      .check { border-color: CanvasText; }
      :host([selected]) .check, .check.mixed { background: Highlight; border-color: Highlight; color: HighlightText; }
      :host([selected]) .row:not(.checkable), :host([current]) .row { forced-color-adjust: none; background: Highlight; color: HighlightText; }
      :host(:focus-visible) .row { outline-color: Highlight; }
    }
  `];
	updated(e) {
		super.updated(e);
		let t = this.internals;
		t.ariaLevel = String(this.depth + 1), t.ariaExpanded = this.isBranch ? String(this.expanded) : null, t.ariaChecked = this.checkable ? this.mixed ? "mixed" : String(this.selected) : null, t.ariaSelected = this.checkable ? null : this.selected ? "true" : null, t.ariaBusy = this.loading ? "true" : null, t.ariaCurrent = this.current ? "page" : null, t.ariaDisabled = this.disabled ? "true" : null;
	}
	onSlotChange() {
		this.branch = this.childItems.length > 0;
	}
	onLinkClick(e) {
		this.onClick(e), this.links.click(e);
	}
	onClick(e) {
		if (this.disabled) {
			e.preventDefault();
			return;
		}
		let t = e.composedPath();
		if (t.some((e) => e.classList?.contains("chevron"))) e.preventDefault(), this.toggle(), this.focus();
		else if (this.checkable) {
			let n = t.some((e) => e.classList?.contains("check"));
			if (this.href && !n) return;
			e.preventDefault(), this.focus(), this.tree?.choose(this);
		} else this.href && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) || (this.href || this.toggle(), this.focus(), this.tree && !this.tree.choose(this) && e.preventDefault());
	}
	activate() {
		this.renderRoot.querySelector(".row")?.click();
	}
	render() {
		let n = this.checkable ? e`<span class="check ${this.mixed ? "mixed" : ""}" part="checkbox" aria-hidden="true">${this.mixed ? e`<bk-icon name="remove"></bk-icon>` : this.selected ? e`<bk-icon name="check"></bk-icon>` : t}</span>` : t, r = e`
      <span class="chevron" part="chevron">${this.isBranch ? e`<bk-icon name="chevron-right"></bk-icon>` : t}</span>
      ${n}
      <slot name="start">${this.icon ? e`<bk-icon class="icon" name=${this.icon}></bk-icon>` : t}</slot>
      <span class="label" part="label">${this.label}</span>
      <slot name="end"></slot>`, o = { "--_bk-tree-item-depth": String(this.depth) }, s = this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0), c = `row ${this.checkable ? "checkable" : ""}`;
		return e`${this.href ? e`<a class=${c} part="row" style=${a(o)} href=${this.links.href(this.href)} target=${i(this.target)} rel=${i(s)}
            download=${i(this.download)} tabindex="-1" @click=${this.onLinkClick}>${r}</a>` : e`<div class=${c} part="row" style=${a(o)} @click=${this.onClick}>${r}</div>`}
      ${this.loading && this.expanded ? e`<div class="loading" part="loading" style=${a(o)} aria-hidden="true"><bk-spinner></bk-spinner>${this.i18n.t("loading")}</div>` : t}
      <div role="group" part="group" ?hidden=${!this.isBranch || !this.expanded}><slot @slotchange=${this.onSlotChange}></slot></div>`;
	}
};
o("bk-tree-item", m);
export { m as BkTreeItem };
