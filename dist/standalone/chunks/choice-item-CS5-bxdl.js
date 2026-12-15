import "./events-CslF_ewR.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./registry-BTiSxoP0.js";
import { a as e, n as t, t as n, u as r } from "./lit-D8x-qXgH.js";
import { t as i } from "./if-defined-z_20pBRr.js";
import { o as a, t as o } from "./styles-R5Ao6OjN.js";
import { t as s } from "./link-B4wBIz9J.js";
import "./label-cokyRPHN.js";
import "./link-CIun9N24.js";
// dist/internal/choice-item.js
var c = [
	o,
	a,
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
], l = class extends n {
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
	renderBox(t, n) {
		return e`<span class=${t} part="base" title=${i(this.tip)}>${n}</span>`;
	}
	renderMark() {
		return t;
	}
	render() {
		let n = this.current, r = this.count !== void 0 && this.count !== null && this.count !== "", a = `item${n ? " current" : ""}${this.icon && !this.textContent?.trim() ? " icon-only" : ""}`, o = e`<slot name="start">${this.icon ? e`<bk-icon name=${this.icon}></bk-icon>` : t}</slot>
      <span class="label"><slot></slot></span>
      <slot name="end">${this.renderMark()}${r ? e`<span class="count${n ? " selected" : ""}" part="count">${this.count}</span>` : t}</slot>`;
		return this.href ? e`<a class=${a} part="base" href=${i(this.disabled ? void 0 : this.links.href(this.href))} target=${i(this.target)}
        rel=${i(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))} download=${i(this.download)}
        role=${i(this.disabled ? "link" : void 0)} aria-disabled=${i(this.disabled ? "true" : void 0)}
        aria-current=${i(n ? "page" : void 0)}
        aria-label=${i(this.label)} title=${i(this.tip)}>${o}</a>` : this.renderBox(a, o);
	}
};
export { c as n, l as t };
