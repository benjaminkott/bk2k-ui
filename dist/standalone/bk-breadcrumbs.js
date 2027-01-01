import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, Q as i, Y as n, _ as r, c, ct as a, et as o, it as d, t, tt as l } from "./chunks/base-DaKMC_vQ.js";
import "./chunks/common-B4VP6NqQ.js";
import { c as p, f, s, u } from "./chunks/state-C5jUTwtS.js";
import "./chunks/icons-shared-BTLH2kHh.js";
// dist/i18n/parts/en/components/bk-breadcrumbs.js
c("en", "components/bk-breadcrumbs", { breadcrumb: "Breadcrumb" });
// dist/components/bk-breadcrumbs.js
var m = class extends n {
	static shadowRootOptions = {
		...o.shadowRootOptions,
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
	i18n = new t(this);
	observer = i(() => this.readItems());
	hrefs = i(() => this.resolveCrumbs());
	marked;
	constructor() {
		super(), new s(this), this.label = "", this.separator = "chevron-right", this.nowrap = !1, this.items = [], this.addEventListener("click", this.onClick);
	}
	onClick = (e) => {
		let i = p(e);
		i?.parentElement === this && u(i, e);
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
	static styles = [r, a`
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
		let i = this.renderRoot.querySelectorAll("slot");
		this.items.forEach((e, n) => i[n]?.assign(e)), this.resolveCrumbs();
		let n = this.items.at(-1);
		this.marked && (this.marked !== n || this.items.some((e) => e !== this.marked && e.hasAttribute("aria-current"))) && (this.marked.removeAttribute("aria-current"), this.marked = void 0), n && !this.items.some((e) => e.hasAttribute("aria-current")) && (n.setAttribute("aria-current", "page"), this.marked = n);
	}
	render() {
		return d`<nav aria-label=${this.label || this.i18n.t("breadcrumb")}>
      <ol part="list">${this.items.map((e, i) => d`<li>${i > 0 ? d`<bk-icon class="sep" part="separator" name=${this.separator}></bk-icon>` : l}<slot></slot></li>`)}</ol>
    </nav>`;
	}
};
e("bk-breadcrumbs", m);
export { m as BkBreadcrumbs };
