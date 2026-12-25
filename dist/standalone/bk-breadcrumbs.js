import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { a as r, t as e } from "./chunks/define-C1_30Ewy.js";
import { c, l, t as f } from "./chunks/i18n-PfFKELlG.js";
import { t as s } from "./chunks/styles-BFPFCrrC.js";
import "./chunks/bk-icon-C2e-ppTw.js";
import { i, n as d, o, t as p } from "./chunks/link--LWXu_Hm.js";
import "./chunks/chevron-right-C5EFg70Y.js";
// dist/i18n/parts/load/components/bk-breadcrumbs.js
l("en", "components/bk-breadcrumbs", { breadcrumb: "Breadcrumb" }), c("components/bk-breadcrumbs", { de: () => import("./chunks/bk-breadcrumbs-BtGnZvoJ.js") });
// dist/components/bk-breadcrumbs.js
var m = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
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
	i18n = new f(this);
	observer = r(() => this.readItems());
	hrefs = r(() => this.resolveCrumbs());
	marked;
	constructor() {
		super(), new p(this), this.label = "", this.separator = "chevron-right", this.nowrap = !1, this.items = [], this.addEventListener("click", this.onClick);
	}
	onClick = (a) => {
		let n = d(a);
		n?.parentElement === this && i(n, a);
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
		o(this.items.filter((a) => a instanceof HTMLAnchorElement)), this.hrefs.takeRecords();
	}
	readItems() {
		this.items = [...this.children];
	}
	static styles = [s, u`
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
	updated(a) {
		super.updated(a);
		let n = this.renderRoot.querySelectorAll("slot");
		this.items.forEach((a, t) => n[t]?.assign(a)), this.resolveCrumbs();
		let t = this.items.at(-1);
		this.marked && (this.marked !== t || this.items.some((a) => a !== this.marked && a.hasAttribute("aria-current"))) && (this.marked.removeAttribute("aria-current"), this.marked = void 0), t && !this.items.some((a) => a.hasAttribute("aria-current")) && (t.setAttribute("aria-current", "page"), this.marked = t);
	}
	render() {
		return a`<nav aria-label=${this.label || this.i18n.t("breadcrumb")}>
      <ol part="list">${this.items.map((t, u) => a`<li>${u > 0 ? a`<bk-icon class="sep" part="separator" name=${this.separator}></bk-icon>` : n}<slot></slot></li>`)}</ol>
    </nav>`;
	}
};
e("bk-breadcrumbs", m);
export { m as BkBreadcrumbs };
