import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/i18n-1ETkcsDi.js";
import { t as a } from "./chunks/styles-DGcyDZbc.js";
import { navLook as o } from "./bk-nav-item.js";
import "./bk-nav-group.js";
import "./bk-nav-divider.js";
// dist/components/bk-nav.js
var s = class extends e {
	static properties = {
		label: {},
		orientation: { reflect: !0 },
		collapsed: {
			type: Boolean,
			reflect: !0
		},
		drawer: {
			type: Boolean,
			reflect: !0
		},
		density: { reflect: !0 }
	};
	get horizontal() {
		return this.orientation === "horizontal" && !this.drawer;
	}
	get rail() {
		return this.collapsed && !this.horizontal && !this.drawer;
	}
	i18n = new i(this);
	constructor() {
		super(), this.label = "", this.collapsed = !1, this.orientation = "vertical", this.drawer = !1, this.density = "default";
	}
	static styles = [a, t`
    :host { display: block; --_nav-row-pad: var(--bk-row-pad-default); }
    :host([density="compact"]) { --_nav-row-pad: var(--bk-row-pad-compact); }
    :host([density="comfortable"]) { --_nav-row-pad: var(--bk-row-pad-comfortable); }
    .list { display: flex; flex-direction: column; gap: var(--bk-nav-gap, var(--bk-row-spacing)); margin: 0; padding: 0; }
    /* A fixed box (from bk-app-shell): the items are centred in it from the first frame, so they stay put while the rail animates. */
    :host([collapsed]:not([orientation="horizontal"]):not([drawer])) .list { align-items: center; inline-size: var(--bk-nav-rail-size, 100%); }
    :host([orientation="horizontal"]:not([drawer])) .list {
      flex-direction: row; align-items: center; gap: var(--bk-nav-horizontal-gap, var(--bk-space-1));
    }
  `];
	updated(e) {
		super.updated(e), (e.has("collapsed") || e.has("orientation") || e.has("drawer")) && this.syncLook();
	}
	syncLook() {
		for (let e of this.querySelectorAll("bk-nav-item, bk-nav-group, bk-nav-divider")) e.localName === "bk-nav-divider" ? Object.assign(e, { horizontal: this.horizontal }) : Object.assign(e, o(e));
	}
	render() {
		return n`<nav part="nav" aria-label=${this.label || this.i18n.t("mainNavigation")}>
      <div class="list" part="list" role="list"><slot @slotchange=${this.syncLook}></slot></div>
    </nav>`;
	}
};
r("bk-nav", s);
export { s as BkNav };
