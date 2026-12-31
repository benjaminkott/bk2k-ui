import "./tokens-B-dk20vn.js";
import "./events-CslF_ewR.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./registry-BWY8tU_Q.js";
import { a, n, u as r } from "./lit-CE6ENMV5.js";
import { i } from "./define-DhPnT8na.js";
import { t } from "./if-defined-Jy3ojgpy.js";
import { o, t as e } from "./styles-BzahBZEO.js";
import { t as s } from "./link--LWXu_Hm.js";
import "./label-DmUQDmlB.js";
import "./link-BZjnN06h.js";
// dist/internal/choice-item.js
var c = [
	e,
	o,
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
], l = class extends i {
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
	willUpdate(a) {
		super.willUpdate(a), (a.has("label") || a.has("href")) && (this.label && !this.href && this.labelOnHost ? (this.setAttribute("aria-label", this.label), this.ownLabel = !0) : this.ownLabel &&= (this.removeAttribute("aria-label"), !1));
	}
	focus(a) {
		let n = this.href ? this.renderRoot?.querySelector("a") : this.labelOnHost ? null : this.renderRoot?.querySelector("span.item");
		n ? n.focus(a) : super.focus(a);
	}
	get tip() {
		return this.label;
	}
	renderBox(n, r) {
		return a`<span class=${n} part="base" title=${t(this.tip)}>${r}</span>`;
	}
	renderMark() {
		return n;
	}
	render() {
		let r = this.current, i = this.count !== void 0 && this.count !== null && this.count !== "", o = `item${r ? " current" : ""}${this.icon && !this.textContent?.trim() ? " icon-only" : ""}`, e = a`<slot name="start">${this.icon ? a`<bk-icon name=${this.icon}></bk-icon>` : n}</slot>
      <span class="label"><slot></slot></span>
      <slot name="end">${this.renderMark()}${i ? a`<span class="count${r ? " selected" : ""}" part="count">${this.count}</span>` : n}</slot>`;
		return this.href ? a`<a class=${o} part="base" href=${t(this.disabled ? void 0 : this.links.href(this.href))} target=${t(this.target)}
        rel=${t(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))} download=${t(this.download)}
        role=${t(this.disabled ? "link" : void 0)} aria-disabled=${t(this.disabled ? "true" : void 0)}
        aria-current=${t(r ? "page" : void 0)}
        aria-label=${t(this.label)} title=${t(this.tip)}>${e}</a>` : this.renderBox(o, e);
	}
};
export { c as n, l as t };
