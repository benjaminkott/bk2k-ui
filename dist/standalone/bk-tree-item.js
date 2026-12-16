import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-B_UORkn_.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/slots-Bc0p0vp4.js";
import "./chunks/form-control-CbwzPQrM.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/if-defined-Cl56BkEC.js";
import { t as a } from "./chunks/style-map-B97Ikipr.js";
import { t as o } from "./chunks/define-DqLHte68.js";
import { t as s } from "./chunks/link--LWXu_Hm.js";
import { i as c, n as l } from "./chunks/events-CslF_ewR.js";
import { c as u, l as d, t as f } from "./chunks/i18n-DfLHF1bm.js";
import { t as p } from "./chunks/styles-QZza-cKi.js";
import { n as m } from "./chunks/toggle-control-DQUYjalX.js";
import { g as h } from "./chunks/shortcuts-ChBus-ni.js";
import "./chunks/bk-icon-DmrhPGwZ.js";
import "./bk-spinner.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/remove-3A4Fpn3J.js";
// dist/i18n/parts/load/components/bk-tree-item.js
d("en", "components/bk-tree-item", {
	cancel: "Cancel",
	loading: "Loading…",
	remove: "Remove",
	treeRenameField: "New name for {item}"
}), u("components/bk-tree-item", { de: () => import("./chunks/bk-tree-item-C-z82p4D.js") });
// dist/components/bk-tree-item.js
var g = class o extends n {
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
		fixed: {
			type: Boolean,
			reflect: !0
		},
		leaf: {
			type: Boolean,
			reflect: !0
		},
		renaming: { state: !0 },
		dropPosition: { state: !0 },
		dragging: { state: !0 },
		instructions: { state: !0 },
		branch: { state: !0 },
		depth: { state: !0 },
		checkable: { state: !0 },
		mixed: { state: !0 }
	};
	i18n = new f(this);
	links = new s(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.role = "treeitem", this.label = "", this.expanded = !1, this.selected = !1, this.current = !1, this.disabled = !1, this.hasChildren = !1, this.loading = !1, this.checkable = !1, this.mixed = !1, this.fixed = !1, this.leaf = !1, this.renaming = !1, this.dropPosition = "", this.dragging = !1, this.instructions = "", this.branch = !1, this.depth = 0;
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
		if (!this.isBranch || this.disabled || e === this.expanded) return;
		let t = this.getRootNode().activeElement;
		!e && this !== t && this.contains(t) && this.focus(), this.expanded = e, c(this, e);
	}
	rename() {
		this.disabled || this.renaming || (this.renaming = !0);
	}
	rowBox() {
		return (this.renderRoot.querySelector(".row") ?? this).getBoundingClientRect();
	}
	get renameInput() {
		return this.renderRoot?.querySelector("input.rename") ?? null;
	}
	endRename(e, t) {
		if (!this.renaming) return;
		let n = (this.renameInput?.value ?? "").trim(), r = this.label;
		this.renaming = !1, t && this.focus(), e && n && n !== r && l(this.tree ?? this, "rename", {
			item: this,
			value: n,
			oldValue: r
		}, !0) && (this.label = n);
	}
	onRenameKey = (e) => {
		e.isComposing || (e.key === "Enter" ? (e.preventDefault(), e.stopPropagation(), this.endRename(!0, !0)) : e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), this.endRename(!1, !0)));
	};
	onRenameBlur = () => this.endRename(!0, !1);
	static styles = [p, r`
    :host {
      display: block; position: relative; outline: none; font-family: var(--bk-tree-item-font-family, var(--bk-font));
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
      line-height: var(--bk-line-height-tight); color: var(--_bk-tree-item-drag-fg, var(--bk-tree-item-fg, var(--bk-text-muted)));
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
    /*
     * The dragged item and its children stay in place, dimmed: fainter text that keeps 4.5:1, and a dashed frame on
     * the row of the dragged item. No opacity: it takes the text below the contrast minimum. The private variable
     * inherits into the child items. The focus ring below wins over the frame.
     */
    :host(:state(dragging)) { --_bk-tree-item-drag-fg: var(--bk-tree-item-dragging-fg, var(--bk-text-faint)); }
    :host(:state(dragging)) .row {
      outline: var(--bk-border-width) dashed var(--bk-tree-item-dragging-border, var(--bk-line-strong));
      outline-offset: calc(-1 * var(--bk-border-width));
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
      --_bk-tree-box: var(--bk-tree-item-checkbox-size, ${m.sm});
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
    :host([selected]:not([current])) .row.checkable { background: none; color: var(--_bk-tree-item-drag-fg, var(--bk-tree-item-fg, var(--bk-text-muted))); font-weight: var(--bk-tree-item-font-weight, var(--bk-weight-regular)); }
    @media (hover: hover) {
      :host([selected]:not([current]):not([disabled])) .row.checkable:hover { background: var(--bk-tree-item-hover-bg, var(--bk-hover)); color: var(--bk-tree-item-hover-fg, var(--bk-text)); }
    }
    :host([selected]:not([current]):not([disabled])) .row.checkable:active { background: var(--bk-tree-item-pressed-bg, var(--bk-pressed)); }
    /* The target of a drop into the item. */
    .row.drop-into {
      background: var(--bk-tree-drop-bg, var(--bk-accent-soft));
      box-shadow: inset 0 0 0 var(--bk-tree-drop-width, var(--bk-focus-width)) var(--bk-tree-drop-color, var(--bk-accent-solid));
    }
    /* The line before or after the item starts at the chevron of its level. "After" is below the children. */
    .drop {
      --_bk-tree-drop-w: var(--bk-tree-drop-width, var(--bk-focus-width));
      position: absolute; z-index: 1; pointer-events: none;
      inset-inline: calc(var(--bk-tree-item-padding, var(--bk-row-pad-inline)) + var(--_bk-tree-item-depth) * var(--bk-tree-indent, var(--bk-space-4))) 0;
      block-size: var(--_bk-tree-drop-w); border-radius: var(--_bk-tree-drop-w);
      background: var(--bk-tree-drop-color, var(--bk-accent-solid));
    }
    .drop.before { inset-block-start: calc(-1 * round(down, calc(var(--_bk-tree-drop-w) / 2), 1px)); }
    .drop.after { inset-block-end: calc(-1 * round(up, calc(var(--_bk-tree-drop-w) / 2), 1px)); }
    /* The field is the label, framed: its padding and border reach out from the text, and its negative margin gives
       both back, so the text does not move. It fills the row between its edges. */
    input.rename {
      --_bk-tree-rename-px: var(--bk-tree-item-rename-padding, var(--bk-space-1));
      --_bk-tree-rename-bw: var(--bk-field-border-width, var(--bk-border-width));
      flex: 1; min-width: 0; align-self: stretch;
      margin: var(--bk-tree-item-rename-inset, var(--bk-space-0)) calc(-1 * (var(--_bk-tree-rename-px) + var(--_bk-tree-rename-bw)));
      padding: 0 var(--_bk-tree-rename-px);
      border: var(--_bk-tree-rename-bw) solid var(--bk-field-border-focus, var(--bk-focus-color, var(--bk-accent-ring)));
      border-radius: var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md)));
      background: var(--bk-field-bg, var(--bk-field-surface, var(--bk-surface)));
      box-shadow: var(--bk-field-focus-ring, var(--bk-ring-focus));
      font: inherit; letter-spacing: inherit; color: var(--bk-field-fg, var(--bk-text)); outline: none;
    }
    .row.renaming { cursor: default; }
    @media (forced-colors: active) {
      .drop { forced-color-adjust: none; background: Highlight; }
      .row.drop-into { outline: var(--bk-tree-drop-width, var(--bk-focus-width)) solid Highlight; outline-offset: calc(-1 * var(--bk-tree-drop-width, var(--bk-focus-width))); }
      input.rename { border-color: Highlight; }
      .check { border-color: CanvasText; }
      :host([selected]) .check, .check.mixed { background: Highlight; border-color: Highlight; color: HighlightText; }
      :host([selected]) .row:not(.checkable), :host([current]) .row { forced-color-adjust: none; background: Highlight; color: HighlightText; }
      :host(:focus-visible) .row { outline-color: Highlight; }
    }
  `];
	focusField = !1;
	willUpdate(e) {
		super.willUpdate(e), e.has("renaming") && this.renaming && this.hasUpdated && (this.focusField = !0);
	}
	updated(e) {
		super.updated(e);
		let t = this.internals;
		if (t.ariaLevel = String(this.depth + 1), t.ariaExpanded = this.isBranch ? String(this.expanded) : null, t.ariaChecked = this.checkable ? this.mixed ? "mixed" : String(this.selected) : null, t.ariaSelected = this.checkable ? null : this.selected ? "true" : null, t.ariaBusy = this.loading ? "true" : null, t.ariaCurrent = this.current ? "page" : null, t.ariaDisabled = this.disabled ? "true" : null, t.ariaDescription = this.instructions || null, e.has("dragging") && (this.dragging ? t.states.add("dragging") : t.states.delete("dragging")), this.focusField) {
			this.focusField = !1;
			let e = this.renameInput;
			e?.focus(), e?.select();
		}
	}
	onSlotChange() {
		this.branch = this.childItems.length > 0;
	}
	onLinkClick(e) {
		this.onClick(e), this.links.click(e);
	}
	onClick(e) {
		if (this.renaming && e.composedPath().includes(this.renameInput)) return;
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
      ${this.renaming ? e`<input class="rename" part="rename" .value=${this.label} aria-label=${this.i18n.t("treeRenameField", { item: this.label })}
            aria-description=${h(this.i18n.t("cancel"), "Escape", { locale: this.i18n.locale })}
            @keydown=${this.onRenameKey} @blur=${this.onRenameBlur}>` : e`<span class="label" part="label">${this.label}</span>`}
      <slot name="end"></slot>`, o = { "--_bk-tree-item-depth": String(this.depth) }, s = this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0), c = `row ${this.checkable ? "checkable" : ""} ${this.dropPosition === "into" ? "drop-into" : ""} ${this.renaming ? "renaming" : ""}`, l = this.dropPosition === "before" || this.dropPosition === "after";
		return e`${l ? e`<div class="drop ${this.dropPosition}" part="drop-indicator" style=${a(o)} aria-hidden="true"></div>` : t}${this.href && !this.renaming ? e`<a class=${c} part="row" style=${a(o)} href=${this.links.href(this.href)} target=${i(this.target)} rel=${i(s)}
            download=${i(this.download)} tabindex="-1" @click=${this.onLinkClick}>${r}</a>` : e`<div class=${c} part="row" style=${a(o)} @click=${this.onClick}>${r}</div>`}
      ${this.loading && this.expanded ? e`<div class="loading" part="loading" style=${a(o)} aria-hidden="true"><bk-spinner></bk-spinner>${this.i18n.t("loading")}</div>` : t}
      <div role="group" part="group" ?hidden=${!this.isBranch || !this.expanded}><slot @slotchange=${this.onSlotChange}></slot></div>`;
	}
};
o("bk-tree-item", g);
export { g as BkTreeItem };
