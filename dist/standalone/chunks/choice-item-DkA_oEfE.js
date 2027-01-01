import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import { S as e, Y as t, _ as n, ct as r, it as i, tt as a } from "./base-DaKMC_vQ.js";
import { st as o } from "./common-B4VP6NqQ.js";
import { s } from "./state-C5jUTwtS.js";
import "./icons-shared-BTLH2kHh.js";
// dist/internal/choice-item.js
var c = [
	n,
	e,
	r`
  :host { display: flex; position: relative; outline: none; -webkit-tap-highlight-color: transparent; }
  .item {
    position: relative; flex: 1; display: inline-flex; align-items: center; justify-content: var(--_bk-ci-justify, center);
    gap: var(--_bk-ci-gap); min-block-size: var(--_bk-ci-height); min-inline-size: var(--_bk-ci-min-width);
    padding: 0 var(--_bk-ci-padding);
    font: inherit; font-size: var(--_bk-ci-font-size); font-weight: var(--_bk-ci-font-weight); line-height: 1; white-space: nowrap;
    color: var(--_bk-ci-fg); background: transparent; border-radius: var(--_bk-ci-radius);
    text-decoration: none; cursor: pointer; user-select: none;
    transition: color var(--bk-duration-fast), background-color var(--bk-duration-fast);
  }
  .item.current { color: var(--_bk-ci-selected-fg); background: var(--_bk-ci-selected-bg, transparent); }
  @media (hover: hover) {
    :host(:not([disabled])) .item:hover { color: var(--_bk-ci-hover-fg); background: var(--_bk-ci-hover-bg); }
  }
  :host(:not([disabled])) .item:active { color: var(--_bk-ci-hover-fg); background: var(--_bk-ci-pressed-bg); }
  /* The current item keeps its look: the pointer adds its tint to it. */
  @media (hover: hover) {
    :host(:not([disabled])) .item.current:hover { color: var(--_bk-ci-selected-fg); background: linear-gradient(var(--_bk-ci-hover-bg) 0 0) var(--_bk-ci-selected-bg, transparent); }
  }
  :host(:not([disabled])) .item.current:active { color: var(--_bk-ci-selected-fg); background: linear-gradient(var(--_bk-ci-pressed-bg) 0 0) var(--_bk-ci-selected-bg, transparent); }
  /* The link or the inner box takes the focus: the ring only for keyboard focus, inside the item (the row clips). */
  .item:focus { outline: none; }
  :host(:focus-visible) .item, .item:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
  :host([disabled]) .item { opacity: var(--bk-disabled-opacity); cursor: not-allowed; background: transparent; }
  .icon-only { padding: 0; }
  .icon-only .label { display: none; }
  bk-icon, ::slotted(bk-icon) { --bk-icon-size: var(--_bk-ci-icon-size); color: var(--_bk-ci-icon-color, currentColor); }
  .count { background: var(--_bk-ci-count-bg, var(--bk-count-bg)); color: var(--_bk-ci-count-fg, var(--bk-count-fg)); }
  .count.selected {
    background: var(--_bk-ci-count-selected-bg, var(--bk-count-selected-bg));
    color: var(--_bk-ci-count-selected-fg, var(--bk-count-selected-fg));
  }
  @media (forced-colors: active) {
    .count { border: var(--bk-border-width) solid CanvasText; }
  }
`
], l = class extends t {
	static properties = {
		value: {
			reflect: !0,
			useDefault: !0
		},
		icon: {},
		count: {},
		label: {},
		href: { reflect: !0 },
		target: {},
		rel: {},
		download: {},
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	ownLabel = !1;
	links = new s(this);
	constructor() {
		super(), this.value = "", this.disabled = !1;
	}
	get labelOnHost() {
		return !0;
	}
	willUpdate(e) {
		super.willUpdate(e), (e.has("label") || e.has("href")) && (this.label && !this.href && this.labelOnHost ? (this.setAttribute("aria-label", this.label), this.ownLabel = !0) : this.ownLabel &&= (this.removeAttribute("aria-label"), !1));
	}
	focus(e) {
		let t = this.href ? this.renderRoot?.querySelector("a") : this.labelOnHost ? null : this.renderRoot?.querySelector("span.item");
		t ? t.focus(e) : super.focus(e);
	}
	get tip() {
		return this.label;
	}
	renderBox(e, t) {
		return i`<span class=${e} part="base" title=${o(this.tip)}>${t}</span>`;
	}
	renderMark() {
		return a;
	}
	render() {
		let e = this.current, t = this.count !== void 0 && this.count !== null && this.count !== "", n = `item${e ? " current" : ""}${this.icon && !this.textContent?.trim() ? " icon-only" : ""}`, r = i`<slot name="start">${this.icon ? i`<bk-icon name=${this.icon}></bk-icon>` : a}</slot>
      <span class="label"><slot></slot></span>
      <slot name="end">${this.renderMark()}${t ? i`<span class="count${e ? " selected" : ""}" part="count">${this.count}</span>` : a}</slot>`;
		return this.href ? i`<a class=${n} part="base" href=${o(this.disabled ? void 0 : this.links.href(this.href))} target=${o(this.target)}
        rel=${o(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))} download=${o(this.download)}
        role=${o(this.disabled ? "link" : void 0)} aria-disabled=${o(this.disabled ? "true" : void 0)}
        aria-current=${o(e ? "page" : void 0)}
        aria-label=${o(this.label)} title=${o(this.tip)}>${r}</a>` : this.renderBox(n, r);
	}
};
export { c as n, l as t };
