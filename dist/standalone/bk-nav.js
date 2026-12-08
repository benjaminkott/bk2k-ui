import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-zb0NIjWy.js";
import "./chunks/resolve-length-CoBb_GtV.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/host-vars-DTKbhBPu.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/external-AspOV3Hn.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/state-D6tbJjnn.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/group-RW5fFMy-.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-CbD8c8_C.js";
import { c as i, l as a, t as o } from "./chunks/i18n-C25ICsGB.js";
import { t as s } from "./chunks/styles-R5Ao6OjN.js";
import { navLook as c } from "./bk-nav-item.js";
import "./bk-nav-group.js";
import "./bk-nav-divider.js";
// dist/i18n/parts/load/components/bk-nav.js
a("en", "components/bk-nav", { mainNavigation: "Main navigation" }), i("components/bk-nav", { de: () => import("./chunks/bk-nav-wTa7hgOE.js") });
// dist/components/bk-nav.js
var l = class extends t {
	static properties = {
		label: {},
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		collapsed: { type: Boolean },
		drawer: {
			type: Boolean,
			attribute: !1
		}
	};
	get horizontal() {
		return this.orientation === "horizontal" && !this.drawer;
	}
	get rail() {
		return this.collapsed && !this.horizontal && !this.drawer;
	}
	i18n = new o(this);
	internals = this.attachInternals();
	checkTimer;
	iconTimer;
	iconsWarned = !1;
	get landmarkName() {
		return this.label || this.i18n.t("mainNavigation");
	}
	constructor() {
		super(), this.label = "", this.collapsed = !1, this.orientation = "vertical", this.variant = "underline", this.drawer = !1;
	}
	static styles = [s, n`
    :host { display: block; }
    .list { display: flex; flex-direction: column; gap: var(--bk-nav-gap, var(--bk-row-spacing)); margin: 0; padding: 0; }
    /* A menu among the items (an appearance menu) is one row: its bk-nav-item trigger fills the row like the items. */
    ::slotted(bk-menu) { display: block; --_bk-popover-anchor-display: grid; }
    /* A fixed box (from bk-shell-app): the nav centres the items in it from the first frame, so they stay put while the rail animates. */
    :host(:state(collapsed):not([orientation="horizontal"]):not(:state(drawer))) .list { align-items: center; inline-size: var(--bk-nav-rail-size, 100%); }
    :host([orientation="horizontal"]:not(:state(drawer))) .list {
      flex-direction: row; align-items: center; gap: var(--bk-nav-horizontal-gap, var(--bk-space-2));
    }
    /* The variants hand the mark of the current item to the items and groups of the row (they read it only when horizontal). */
    :host([variant="pills"]), :host([variant="solid"]), :host([variant="text"]) { --_bk-nav-mark-bar: none; }
    :host([variant="pills"]) {
      --_bk-nav-mark-bg: var(--bk-nav-pill-bg, var(--bk-accent-soft)); --_bk-nav-mark-fg: var(--bk-nav-pill-fg, var(--bk-accent-text));
      --_bk-nav-mark-radius: var(--bk-nav-pill-radius, var(--bk-radius-full));
    }
    :host([variant="solid"]) {
      --_bk-nav-mark-bg: var(--bk-nav-solid-bg, var(--bk-accent-solid)); --_bk-nav-mark-fg: var(--bk-nav-solid-fg, var(--bk-on-accent));
    }
    :host([variant="text"]) { --_bk-nav-mark-fg: var(--bk-nav-text-fg, var(--bk-accent-text)); }
  `];
	willUpdate(e) {
		super.willUpdate(e);
		for (let e of ["collapsed", "drawer"]) this[e] ? this.internals.states.add(e) : this.internals.states.delete(e);
	}
	updated(e) {
		super.updated(e), (e.has("collapsed") || e.has("orientation") || e.has("drawer")) && this.syncLook(), e.has("label") && this.checkName(), e.has("collapsed") && this.checkIcons();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.checkTimer), clearTimeout(this.iconTimer);
	}
	checkIcons() {
		this.iconsWarned || (clearTimeout(this.iconTimer), this.iconTimer = setTimeout(() => {
			if (!this.isConnected || this.iconsWarned || this.horizontal) return;
			let e = this.closest("bk-shell-app > [slot]")?.getAttribute("slot") ?? "";
			if (!this.collapsed && ![
				"sidebar-header",
				"sidebar",
				"sidebar-footer"
			].includes(e)) return;
			let t = [...this.querySelectorAll("bk-nav-item")].filter((e) => !e.icon && !e.querySelector(":scope > [slot=\"start\"]") && !e.parentElement?.closest("bk-nav-group[icon]"));
			if (!t.length) return;
			this.iconsWarned = !0;
			let [n, r, i] = t.length === 1 ? [
				"item has",
				"it shows",
				"its"
			] : [
				"items have",
				"they show",
				"their"
			];
			console.warn(`<bk-nav>: ${t.length} ${n} no icon; in the rail ${r} the first letter of ${i} label. Give each item an icon.`, t);
		}, 100));
	}
	checkName() {
		clearTimeout(this.checkTimer), this.checkTimer = setTimeout(() => {
			if (!this.isConnected) return;
			let e = this.landmarkName, t = [...document.querySelectorAll("bk-nav")].filter((t) => t.landmarkName === e);
			t.length < 2 || t[0] !== this || u.has(e) || (u.add(e), console.warn(`bk-nav: ${t.length} navigation landmarks are named "${e}". Give each <bk-nav> its own label.`, t));
		}, 100);
	}
	syncLook() {
		for (let e of this.querySelectorAll("bk-nav-item, bk-nav-group, bk-nav-divider")) e.localName === "bk-nav-divider" ? Object.assign(e, { horizontal: this.horizontal }) : Object.assign(e, c(e));
	}
	onSlot = () => {
		this.syncLook(), this.checkIcons();
	};
	render() {
		return e`<nav part="nav" aria-label=${this.label || this.i18n.t("mainNavigation")}>
      <div class="list" part="list" role="list"><slot @slotchange=${this.onSlot}></slot></div>
    </nav>`;
	}
}, u = /* @__PURE__ */ new Set();
r("bk-nav", l);
export { l as BkNav };
