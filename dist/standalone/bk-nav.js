import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-4h4PQF9W.js";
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
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { o as i, t as a } from "./chunks/define-DLf_4gxE.js";
import { c as o, l as s, t as c } from "./chunks/i18n-C25ICsGB.js";
import { t as l } from "./chunks/styles-R5Ao6OjN.js";
import { t as u } from "./chunks/scroll-CoHdMkkf.js";
import { n as d, t as f } from "./chunks/scroll-edges-D9rrQ8CO.js";
import { navLook as p } from "./bk-nav-item.js";
import "./bk-nav-group.js";
import "./bk-nav-divider.js";
// dist/i18n/parts/load/components/bk-nav.js
s("en", "components/bk-nav", { mainNavigation: "Main navigation" }), o("components/bk-nav", { de: () => import("./chunks/bk-nav-wTa7hgOE.js") });
// dist/components/bk-nav.js
var m = class extends n {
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
	i18n = new c(this);
	internals = this.attachInternals();
	checkTimer;
	iconTimer;
	iconsWarned = !1;
	sizes = i(() => this.measure());
	scrolls = !1;
	get landmarkName() {
		return this.label || this.i18n.t("mainNavigation");
	}
	constructor() {
		super(), this.label = "", this.collapsed = !1, this.orientation = "vertical", this.variant = "underline", this.drawer = !1;
	}
	static styles = [
		l,
		f,
		r`
    :host {
      display: block;
      --_bk-scroll-edges-size: var(--bk-nav-scroll-fade-size, var(--bk-space-8));
    }
    nav { position: relative; }
    .list { display: flex; flex-direction: column; gap: var(--bk-nav-gap, var(--bk-row-spacing)); margin: 0; padding: 0; }
    /* A menu among the items (an appearance menu) is one row: its bk-nav-item trigger fills the row like the items. */
    ::slotted(bk-menu) { display: block; --_bk-popover-anchor-display: grid; }
    /* A fixed box (from bk-shell-app): the nav centres the items in it from the first frame, so they stay put while the rail animates. */
    :host(:state(collapsed):not([orientation="horizontal"]):not(:state(drawer))) .list { align-items: center; inline-size: var(--bk-nav-rail-size, 100%); }
    :host([orientation="horizontal"]:not(:state(drawer))) .list {
      flex-direction: row; align-items: center; gap: var(--bk-nav-horizontal-gap, var(--bk-space-2));
    }
    /* A row wider than its container scrolls sideways. The padding below keeps the underline of the current item in the
       scroll box; the negative margin keeps the height of the row. */
    :host(:state(scrolls)) .list {
      --_bk-nav-room: calc(var(--bk-nav-horizontal-indicator-offset, var(--_bk-nav-indicator-offset, var(--bk-space-3))) + var(--bk-nav-horizontal-indicator-width, var(--bk-indicator-width)));
      overflow-x: auto; overflow-y: hidden; scrollbar-width: none; overscroll-behavior-inline: contain;
      padding-block-end: var(--_bk-nav-room); margin-block-end: calc(-1 * var(--_bk-nav-room));
    }
    :host(:state(scrolls)) .list::-webkit-scrollbar { display: none; }
    /* A row that does not scroll has no fade: the mask would clip the focus ring of an item at the edge. */
    :host(:not(:state(scrolls))) .list { mask-image: none; }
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
  `
	];
	willUpdate(e) {
		super.willUpdate(e);
		for (let e of ["collapsed", "drawer"]) this[e] ? this.internals.states.add(e) : this.internals.states.delete(e);
	}
	firstUpdated() {
		let e = this.renderRoot.querySelector(".list");
		e && this.sizes.observe(e);
	}
	connectedCallback() {
		super.connectedCallback();
		let e = this.renderRoot?.querySelector(".list");
		e && this.sizes.observe(e);
	}
	measure() {
		let e = this.renderRoot.querySelector(".list"), t = !!e && this.horizontal && e.scrollWidth > e.clientWidth + 1;
		if (t === this.scrolls) return;
		this.scrolls = t, t ? this.internals.states.add("scrolls") : this.internals.states.delete("scrolls");
		let n = t ? this.querySelector(":scope > [current], :scope > bk-nav-group:has([current])") : null;
		n && u(n, this);
	}
	updated(e) {
		super.updated(e), (e.has("orientation") || e.has("drawer")) && this.measure(), (e.has("collapsed") || e.has("orientation") || e.has("drawer")) && this.syncLook(), e.has("label") && this.checkName(), e.has("collapsed") && this.checkIcons();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.checkTimer), clearTimeout(this.iconTimer), this.sizes.disconnect();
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
			t.length < 2 || t[0] !== this || h.has(e) || (h.add(e), console.warn(`bk-nav: ${t.length} navigation landmarks are named "${e}". Give each <bk-nav> its own label.`, t));
		}, 100);
	}
	syncLook() {
		for (let e of this.querySelectorAll("bk-nav-item, bk-nav-group, bk-nav-divider")) e.localName === "bk-nav-divider" ? Object.assign(e, { horizontal: this.horizontal }) : Object.assign(e, p(e));
	}
	onSlot = () => {
		this.syncLook(), this.checkIcons(), this.measure();
	};
	render() {
		return e`<nav part="nav" class="bk-edges" aria-label=${this.label || this.i18n.t("mainNavigation")}>
      <div class="list bk-edges-viewport" part="list" role="list"><slot @slotchange=${this.onSlot}></slot></div>
      ${this.horizontal ? d("inline") : t}
    </nav>`;
	}
}, h = /* @__PURE__ */ new Set();
a("bk-nav", m);
export { m as BkNav };
