import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/i18n-1ETkcsDi.js";
import { t as o } from "./chunks/styles-DGcyDZbc.js";
import "./chunks/bk-icon-BAW6f1lK.js";
// dist/components/bk-breadcrumbs.js
var s = class extends e {
	static shadowRootOptions = {
		...e.shadowRootOptions,
		slotAssignment: "manual"
	};
	static properties = {
		label: {},
		separator: {},
		items: { state: !0 }
	};
	i18n = new a(this);
	observer = new MutationObserver(() => this.readItems());
	marked;
	constructor() {
		super(), this.label = "", this.separator = "chevron-right", this.items = [];
	}
	connectedCallback() {
		super.connectedCallback(), this.readItems(), this.observer.observe(this, { childList: !0 });
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	readItems() {
		this.items = [...this.children];
	}
	static styles = [o, t`
    :host { display: block; font-size: var(--bk-breadcrumbs-font-size, var(--bk-text-sm)); }
    ol { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-breadcrumbs-gap, var(--bk-space-1)); margin: 0; padding: 0; list-style: none; }
    li { display: inline-flex; align-items: center; gap: var(--bk-breadcrumbs-gap, var(--bk-space-1)); min-width: 0; }
    .sep { color: var(--bk-breadcrumbs-separator-color, var(--bk-text-faint)); --bk-icon-size: 1.1em; }
    ::slotted(*) {
      display: inline-block; box-sizing: border-box; line-height: var(--bk-target-min); /* minimum target (WCAG 2.5.8), the text centred in it */
      color: var(--bk-breadcrumbs-fg, var(--bk-text-muted)); text-decoration: none; border-radius: var(--bk-radius-xs);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 24ch;
    }
    ::slotted(button) { margin: 0; padding: 0; border: 0; background: none; font-family: inherit; font-size: inherit; font-weight: inherit; cursor: pointer; }
    @media (hover: hover) { ::slotted(:is(a, button):hover) { color: var(--bk-breadcrumbs-fg-hover, var(--bk-text)); text-decoration: underline; } }
    ::slotted(:is(a, button):active) { color: var(--bk-breadcrumbs-fg-hover, var(--bk-text)); background: var(--bk-pressed); }
    ::slotted(:is(a, button):focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    ::slotted([aria-current="page"]) { color: var(--bk-breadcrumbs-current-fg, var(--bk-text)); font-weight: var(--bk-weight-medium); }
  `];
	updated(e) {
		super.updated(e);
		let t = this.renderRoot.querySelectorAll("slot");
		this.items.forEach((e, n) => t[n]?.assign(e));
		let n = this.items.at(-1);
		this.marked && (this.marked !== n || this.items.some((e) => e !== this.marked && e.hasAttribute("aria-current"))) && (this.marked.removeAttribute("aria-current"), this.marked = void 0), n && !this.items.some((e) => e.hasAttribute("aria-current")) && (n.setAttribute("aria-current", "page"), this.marked = n);
	}
	render() {
		return n`<nav aria-label=${this.label || this.i18n.t("breadcrumb")}>
      <ol part="list">${this.items.map((e, t) => n`<li>${t > 0 ? n`<bk-icon class="sep" part="separator" name=${this.separator}></bk-icon>` : r}<slot></slot></li>`)}</ol>
    </nav>`;
	}
};
i("bk-breadcrumbs", s);
export { s as BkBreadcrumbs };
