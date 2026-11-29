import { o as e, p as t, s as n, u as r } from "./define-DLAUWXzs.js";
import { t as i } from "./if-defined-C22Gtle9.js";
import { a, t as o } from "./styles-cWiQpthe.js";
// dist/internal/choice-item.js
var s = [
	o,
	a,
	t`
  :host { display: flex; position: relative; outline: none; -webkit-tap-highlight-color: transparent; }
  .item {
    position: relative; flex: 1; display: inline-flex; align-items: center; justify-content: var(--_ci-justify, center);
    gap: var(--_ci-gap); min-block-size: var(--_ci-height); min-inline-size: var(--_ci-min-width);
    padding: 0 var(--_ci-padding);
    font: inherit; font-size: var(--_ci-font-size); font-weight: var(--_ci-font-weight); line-height: 1; white-space: nowrap;
    color: var(--_ci-fg); background: transparent; border-radius: var(--_ci-radius);
    text-decoration: none; cursor: pointer; user-select: none;
    transition: color var(--bk-duration-fast), background-color var(--bk-duration-fast);
  }
  .item.current { color: var(--_ci-selected-fg); background: var(--_ci-selected-bg, transparent); }
  @media (hover: hover) {
    :host(:not([disabled])) .item:hover { color: var(--_ci-hover-fg); background: var(--_ci-hover-bg); }
  }
  :host(:not([disabled])) .item:active { color: var(--_ci-hover-fg); background: var(--_ci-pressed-bg); }
  a.item:focus { outline: none; }
  :host(:focus-visible) .item, a.item:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
  :host([disabled]) .item { opacity: var(--bk-disabled-opacity); cursor: not-allowed; background: transparent; }
  .icon-only { padding: 0; }
  .icon-only .label { display: none; }
  bk-icon, ::slotted(bk-icon) { --bk-icon-size: var(--_ci-icon-size); color: var(--_ci-icon-color, currentColor); }
  .count { background: var(--_ci-count-bg, var(--bk-count-bg)); color: var(--_ci-count-fg, var(--bk-count-fg)); }
  .count.selected {
    background: var(--_ci-count-selected-bg, var(--bk-count-selected-bg));
    color: var(--_ci-count-selected-fg, var(--bk-count-selected-fg));
  }
  @media (forced-colors: active) {
    .count { border: var(--bk-border-width) solid CanvasText; }
  }
`
], c = class extends e {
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
		let e = this.current, t = this.count !== void 0 && this.count !== null && this.count !== "", a = `item${e ? " current" : ""}${this.icon && !this.textContent?.trim() ? " icon-only" : ""}`, o = r`<slot name="start">${this.icon ? r`<bk-icon name=${this.icon}></bk-icon>` : n}</slot>
      <span class="label"><slot></slot></span>
      <slot name="end">${t ? r`<span class="count${e ? " selected" : ""}" part="count">${this.count}</span>` : n}</slot>`;
		return this.href ? r`<a class=${a} part="base" href=${i(this.disabled ? void 0 : this.href)} target=${i(this.target)}
        rel=${i(this.target === "_blank" ? "noopener noreferrer" : void 0)}
        role=${i(this.disabled ? "link" : void 0)} aria-disabled=${i(this.disabled ? "true" : void 0)}
        aria-current=${i(e ? "page" : void 0)}
        aria-label=${i(this.label)} title=${i(this.tip)}>${o}</a>` : r`<span class=${a} part="base" title=${i(this.tip)}>${o}</span>`;
	}
};
export { s as n, c as t };
