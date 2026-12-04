import { g as e, l as t, p as n, u as r } from "./define-ck1XlDEh.js";
import { t as i } from "./if-defined-C6fyPKcp.js";
import { a, t as o } from "./styles-BeN4emrq.js";
// dist/internal/choice-item.js
var s = [
	o,
	a,
	e`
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
  a.item:focus { outline: none; }
  :host(:focus-visible) .item, a.item:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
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
], c = class extends t {
	static properties = {
		value: { reflect: !0 },
		icon: {},
		count: {},
		label: {},
		href: { reflect: !0 },
		target: {},
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	ownLabel = !1;
	constructor() {
		super(), this.value = "", this.disabled = !1;
	}
	willUpdate(e) {
		super.willUpdate(e), (e.has("label") || e.has("href")) && (this.label && !this.href ? (this.setAttribute("aria-label", this.label), this.ownLabel = !0) : this.ownLabel &&= (this.removeAttribute("aria-label"), !1));
	}
	focus(e) {
		let t = this.href ? this.renderRoot?.querySelector("a") : null;
		t ? t.focus(e) : super.focus(e);
	}
	get tip() {
		return this.label;
	}
	render() {
		let e = this.current, t = this.count !== void 0 && this.count !== null && this.count !== "", a = `item${e ? " current" : ""}${this.icon && !this.textContent?.trim() ? " icon-only" : ""}`, o = n`<slot name="start">${this.icon ? n`<bk-icon name=${this.icon}></bk-icon>` : r}</slot>
      <span class="label"><slot></slot></span>
      <slot name="end">${t ? n`<span class="count${e ? " selected" : ""}" part="count">${this.count}</span>` : r}</slot>`;
		return this.href ? n`<a class=${a} part="base" href=${i(this.disabled ? void 0 : this.href)} target=${i(this.target)}
        rel=${i(this.target === "_blank" ? "noopener noreferrer" : void 0)}
        role=${i(this.disabled ? "link" : void 0)} aria-disabled=${i(this.disabled ? "true" : void 0)}
        aria-current=${i(e ? "page" : void 0)}
        aria-label=${i(this.label)} title=${i(this.tip)}>${o}</a>` : n`<span class=${a} part="base" title=${i(this.tip)}>${o}</span>`;
	}
};
export { s as n, c as t };
