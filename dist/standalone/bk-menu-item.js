import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/if-defined-V0NKH5eD.js";
import { t as o } from "./chunks/styles-DGcyDZbc.js";
import { l as s, n as c } from "./chunks/bk-kbd-BtFQo0gb.js";
import "./chunks/bk-icon-BAW6f1lK.js";
// dist/components/bk-menu-item.js
var l = class extends e {
	static shadowRootOptions = {
		...e.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		value: {},
		icon: {},
		tone: { reflect: !0 },
		type: { reflect: !0 },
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
		tabStop: { attribute: !1 }
	};
	internals;
	constructor() {
		super(), this.value = "", this.tone = "neutral", this.type = "item", this.checked = !1, this.current = !1, this.disabled = !1, this.name = "", this.tile = !1, this.tabStop = !1, this.internals = this.attachInternals(), this.internals.role = "none", this.addEventListener("click", (e) => {
			this.disabled && (e.preventDefault(), e.stopImmediatePropagation());
		});
	}
	get text() {
		return [...this.childNodes].filter((e) => !(e instanceof Element && e.slot)).map((e) => e.textContent ?? "").join("").replace(/\s+/g, " ").trim();
	}
	get descriptionText() {
		let e = this.querySelector(":scope > [slot=\"description\"]");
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
	click() {
		let e = this.control;
		e ? e.click() : super.click();
	}
	static styles = [o, t`
    :host {
      display: block;
      --_fg: var(--bk-menu-item-fg, var(--bk-text));
      --_icon: var(--bk-menu-item-icon-color, var(--bk-text-muted));
      --_highlight: var(--bk-menu-item-hover-bg, var(--bk-hover));
    }
    :host([tone="danger"]) {
      --_fg: var(--bk-menu-item-danger-fg, var(--bk-danger-text));
      --_icon: var(--bk-menu-item-danger-fg, var(--bk-danger-text));
      --_highlight: var(--bk-menu-item-danger-hover-bg, var(--bk-danger-soft));
    }
    .item {
      display: flex; align-items: center; gap: var(--bk-menu-item-gap, var(--bk-row-gap));
      min-height: var(--bk-menu-item-height, var(--bk-row-height)); padding: var(--bk-menu-item-padding, var(--_bk-menu-row-pad, var(--bk-menu-row-pad, var(--bk-row-pad-default))) var(--bk-row-pad-inline));
      border-radius: var(--bk-menu-item-radius, var(--bk-row-radius));
      font-size: var(--bk-menu-item-font-size, var(--bk-text-md)); line-height: var(--bk-leading-tight);
      color: var(--_fg); text-decoration: none; white-space: nowrap; cursor: pointer; user-select: none;
      -webkit-tap-highlight-color: transparent; outline: none;
      transition: background-color var(--bk-duration-fast);
    }
    :host([current]) .item { background: var(--bk-menu-item-current-bg, var(--bk-selected)); }
    /* Focus follows the pointer in a menu, so the focused item and the hovered one look the same. */
    .item:focus { background: var(--_highlight); }
    @media (hover: hover) { :host(:not([disabled])) .item:hover { background: var(--_highlight); } }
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
    /* Tile: the preview above the label as its caption. */
    :host([tile]) .item {
      flex-direction: column; justify-content: start; gap: var(--bk-space-1); padding: var(--bk-menu-item-tile-padding, var(--bk-space-1-5));
      white-space: normal; text-align: center; font-size: var(--bk-menu-item-font-size, var(--bk-text-sm));
    }
    :host([tile]) .text { flex: none; }
    .preview { display: grid; place-items: center; }
    bk-icon, ::slotted(bk-icon) { flex: none; color: var(--_icon); --bk-icon-size: var(--bk-icon-sm); }
    /* Start content sits in the icon column: something smaller than an icon (a status dot) is centred in it. */
    ::slotted([slot="start"]) {
      flex: none; display: inline-flex; align-items: center; justify-content: center;
      min-inline-size: var(--bk-menu-item-start-size, var(--bk-icon-sm));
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
    :host([disabled]) .item { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host([disabled]) .item:focus, :host([disabled]) .item:active { background: none; }
    @media (forced-colors: active) {
      .item:focus { outline: 2px solid Highlight; outline-offset: -2px; }
      :host([disabled]) .item { color: GrayText; opacity: 1; }
      :host([current]) .item { outline: var(--bk-border-width) solid Highlight; outline-offset: calc(-1 * var(--bk-border-width)); }
    }
  `];
	get hasDescription() {
		return !!this.description || !!this.querySelector(":scope > [slot=\"description\"]");
	}
	render() {
		let e = this.type === "checkbox" || this.type === "radio", t = this.type === "checkbox" ? "menuitemcheckbox" : this.type === "radio" ? "menuitemradio" : "menuitem", i = s(this.shortcut), o = i ? c(this.shortcut) : r, l = n`
      ${e ? n`<bk-icon class="check" part="check" name="check"></bk-icon>` : r}
      <span class="preview" part="preview" ?hidden=${!this.tile}><slot name="preview"></slot></span>
      <slot name="start">${this.icon ? n`<bk-icon name=${this.icon}></bk-icon>` : r}</slot>
      <span class="text"><span class="label"><slot></slot></span><span class="description" part="description" ?hidden=${!this.hasDescription}><slot name="description" @slotchange=${() => this.requestUpdate()}>${this.description}</slot></span></span>
      <slot name="end">${this.shortcut ? i ? n`<bk-kbd class="shortcut" part="shortcut" size="sm" keys=${this.shortcut} aria-hidden="true"></bk-kbd>` : n`<span class="shortcut" part="shortcut">${this.shortcut}</span>` : r}</slot>`, u = this.tabStop && !this.disabled ? "0" : "-1";
		return this.href && !this.disabled ? n`<a class="item" part="item" role=${t} tabindex=${u} href=${this.href} target=${a(this.target)}
        rel=${a(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))} download=${a(this.download)}
        aria-checked=${e ? String(this.checked) : r} aria-current=${this.current ? "true" : r} aria-keyshortcuts=${o}>${l}</a>` : n`<div class="item" part="item" role=${t} tabindex=${u}
      aria-checked=${e ? String(this.checked) : r} aria-disabled=${this.disabled ? "true" : r}
      aria-current=${this.current ? "true" : r} aria-keyshortcuts=${o}>${l}</div>`;
	}
};
i("bk-menu-item", l);
export { l as BkMenuItem };
