import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { a as i, t as a } from "./chunks/define-CbD8c8_C.js";
import { c as o, l as s, t as c } from "./chunks/i18n-C25ICsGB.js";
import { t as l } from "./chunks/styles-R5Ao6OjN.js";
import "./chunks/bk-icon-zb0NIjWy.js";
import { i as u, n as d, o as f, t as p } from "./chunks/link-B4wBIz9J.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
// dist/i18n/parts/load/components/bk-breadcrumbs.js
s("en", "components/bk-breadcrumbs", { breadcrumb: "Breadcrumb" }), o("components/bk-breadcrumbs", { de: () => import("./chunks/bk-breadcrumbs-cpnJNm7z.js") });
// dist/components/bk-breadcrumbs.js
var m = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		slotAssignment: "manual"
	};
	static properties = {
		label: {},
		separator: {},
		nowrap: {
			type: Boolean,
			reflect: !0,
			useDefault: !0
		},
		items: { state: !0 }
	};
	i18n = new c(this);
	observer = i(() => this.readItems());
	hrefs = i(() => this.resolveCrumbs());
	marked;
	constructor() {
		super(), new p(this), this.label = "", this.separator = "chevron-right", this.nowrap = !1, this.items = [], this.addEventListener("click", this.onClick);
	}
	onClick = (e) => {
		let t = d(e);
		t?.parentElement === this && u(t, e);
	};
	connectedCallback() {
		super.connectedCallback(), this.readItems(), this.observer.observe(this, { childList: !0 }), this.hrefs.observe(this, {
			attributes: !0,
			attributeFilter: ["href"],
			subtree: !0
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect(), this.hrefs.disconnect();
	}
	resolveCrumbs() {
		f(this.items.filter((e) => e instanceof HTMLAnchorElement)), this.hrefs.takeRecords();
	}
	readItems() {
		this.items = [...this.children];
	}
	static styles = [l, r`
    :host { display: block; font-size: var(--bk-breadcrumbs-font-size, var(--bk-text-sm)); }
    ol { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-breadcrumbs-gap, var(--bk-space-1)); margin: 0; padding: 0; list-style: none; }
    li { display: inline-flex; align-items: center; gap: var(--bk-breadcrumbs-gap, var(--bk-space-1)); min-width: 0; }
    /* On one row, the separators and the crumbs are the items of the row: a crumb with text shrinks to an ellipsis. */
    :host([nowrap]) ol { flex-wrap: nowrap; }
    :host([nowrap]) li { display: contents; }
    /* The current crumb keeps its full text up to a part of the row, and the other crumbs shrink. */
    :host([nowrap]) li:last-child slot::slotted(*) { flex-shrink: 0; max-inline-size: var(--bk-breadcrumbs-current-max, 60%); }
    .sep { flex: none; color: var(--bk-breadcrumbs-separator-color, var(--bk-text-faint)); --bk-icon-size: 1.1em; }
    ::slotted(*) {
      display: inline-block; box-sizing: border-box; line-height: var(--bk-space-6);
      /* The hit area grows to --bk-target-min with padding and an equal negative margin: the line keeps its height. */
      padding-block: calc(max(0px, var(--bk-target-min) - var(--bk-space-6)) / 2); margin-block: calc(-1 * max(0px, var(--bk-target-min) - var(--bk-space-6)) / 2);
      color: var(--bk-breadcrumbs-fg, var(--bk-text-muted)); text-decoration: none; border-radius: var(--bk-radius-xs);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 24ch; min-width: 0;
    }
    ::slotted(button) { margin-inline: 0; padding-inline: 0; border: 0; background: none; font-family: inherit; font-size: inherit; font-weight: inherit; cursor: pointer; }
    @media (hover: hover) { ::slotted(:is(a, button):hover) { color: var(--bk-breadcrumbs-fg-hover, var(--bk-text)); text-decoration: underline; } }
    ::slotted(:is(a, button):active) { color: var(--bk-breadcrumbs-fg-hover, var(--bk-text)); background: var(--bk-pressed); }
    ::slotted(:is(a, button):focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    ::slotted([aria-current="page"]) { color: var(--bk-breadcrumbs-current-fg, var(--bk-text)); font-weight: var(--bk-weight-medium); }
  `];
	updated(e) {
		super.updated(e);
		let t = this.renderRoot.querySelectorAll("slot");
		this.items.forEach((e, n) => t[n]?.assign(e)), this.resolveCrumbs();
		let n = this.items.at(-1);
		this.marked && (this.marked !== n || this.items.some((e) => e !== this.marked && e.hasAttribute("aria-current"))) && (this.marked.removeAttribute("aria-current"), this.marked = void 0), n && !this.items.some((e) => e.hasAttribute("aria-current")) && (n.setAttribute("aria-current", "page"), this.marked = n);
	}
	render() {
		return e`<nav aria-label=${this.label || this.i18n.t("breadcrumb")}>
      <ol part="list">${this.items.map((n, r) => e`<li>${r > 0 ? e`<bk-icon class="sep" part="separator" name=${this.separator}></bk-icon>` : t}<slot></slot></li>`)}</ol>
    </nav>`;
	}
};
a("bk-breadcrumbs", m);
export { m as BkBreadcrumbs };
