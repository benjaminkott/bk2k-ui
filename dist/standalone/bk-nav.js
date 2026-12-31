import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/slots-C2tjcZWf.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/external-Cdc4yXet.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/state-C-udOcvX.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import { a as e, n, u } from "./chunks/lit-CE6ENMV5.js";
import { c, i, t } from "./chunks/define-DhPnT8na.js";
import { t as o } from "./chunks/layout-C9YVmIWa.js";
import { c as s, t as a } from "./chunks/i18n-CZhU98gG.js";
import { t as l } from "./chunks/styles-BzahBZEO.js";
import { r } from "./chunks/scroll-hck0Kpe9.js";
import { n as d, t as f } from "./chunks/scroll-edges-Dpcgj097.js";
import { navLook as p } from "./bk-nav-item.js";
import "./bk-nav-group.js";
import "./bk-nav-divider.js";
// dist/i18n/parts/en/components/bk-nav.js
s("en", "components/bk-nav", { mainNavigation: "Main navigation" });
// dist/components/bk-nav.js
var m = class extends i {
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
		stacked: {
			type: Boolean,
			reflect: !0
		},
		drawer: {
			type: Boolean,
			attribute: !1
		}
	};
	get horizontal() {
		return this.orientation === "horizontal" && !this.drawer;
	}
	get rail() {
		return this.collapsed && !this.stackedLook && !this.horizontal && !this.drawer;
	}
	get stackedLook() {
		return this.stacked && !this.drawer;
	}
	i18n = new a(this);
	internals = this.attachInternals();
	checkTimer;
	iconTimer;
	iconsWarned = !1;
	sizes = c(() => this.measure());
	layout = new o(this, () => this.measure());
	scrolls = !1;
	get landmarkName() {
		return this.label || this.i18n.t("mainNavigation");
	}
	constructor() {
		super(), this.label = "", this.collapsed = !1, this.stacked = !1, this.orientation = "vertical", this.variant = "underline", this.drawer = !1;
	}
	static styles = [
		l,
		f,
		u`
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
    :host([stacked]:not(:state(drawer))) { --_bk-nav-mark-bar: none; --_bk-nav-mark-bg: var(--bk-nav-item-current-bg, var(--bk-current-bg)); }
    :host([stacked]:not([orientation="horizontal"]):not(:state(drawer))) { inline-size: var(--bk-nav-stacked-width, calc(var(--bk-space-16) + var(--bk-space-2) + 48 * (var(--bk-text-px) - 1px))); }
    :host([stacked]) .list { gap: var(--bk-nav-gap, var(--bk-space-1)); }
    :host([stacked][orientation="horizontal"]:not(:state(drawer))) .list { align-items: stretch; }
    :host([stacked][orientation="horizontal"]:not(:state(drawer))) ::slotted(bk-nav-item) { flex: 1 1 0; min-inline-size: min-content; }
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
		let e = this.renderRoot.querySelector(".list"), n = !!e && this.horizontal && e.scrollWidth > e.clientWidth + 1;
		return n === this.scrolls ? () => {} : () => this.setScrolls(n);
	}
	setScrolls(e) {
		this.scrolls = e, e ? this.internals.states.add("scrolls") : this.internals.states.delete("scrolls");
		let n = e ? this.querySelector(":scope > [current], :scope > bk-nav-group:has([current])") : null;
		n && r(n, this);
	}
	updated(e) {
		super.updated(e), (e.has("orientation") || e.has("drawer")) && this.layout.request(), (e.has("collapsed") || e.has("stacked") || e.has("orientation") || e.has("drawer")) && this.syncLook(), e.has("label") && this.checkName(), e.has("collapsed") && this.checkIcons();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.checkTimer), clearTimeout(this.iconTimer), this.sizes.disconnect();
	}
	checkIcons() {
		this.iconsWarned || (clearTimeout(this.iconTimer), this.iconTimer = setTimeout(() => {
			if (!this.isConnected || this.iconsWarned || this.horizontal) return;
			let e = this.closest("bk-shell-app > [slot]")?.getAttribute("slot") ?? "";
			if (this.closest("bk-shell-app[sidebar-fixed]") || !this.collapsed && ![
				"sidebar-header",
				"sidebar",
				"sidebar-footer"
			].includes(e)) return;
			let n = [...this.querySelectorAll("bk-nav-item")].filter((e) => !e.icon && !e.querySelector(":scope > [slot=\"start\"]") && !e.parentElement?.closest("bk-nav-group[icon]"));
			if (!n.length) return;
			this.iconsWarned = !0;
			let [u, c, i] = n.length === 1 ? [
				"item has",
				"it shows",
				"its"
			] : [
				"items have",
				"they show",
				"their"
			];
			console.warn(`<bk-nav>: ${n.length} ${u} no icon; in the rail ${c} the first letter of ${i} label. Give each item an icon.`, n);
		}, 100));
	}
	checkName() {
		clearTimeout(this.checkTimer), this.checkTimer = setTimeout(() => {
			if (!this.isConnected) return;
			let e = this.landmarkName, n = [...document.querySelectorAll("bk-nav")].filter((n) => n.landmarkName === e);
			n.length < 2 || n[0] !== this || h.has(e) || (h.add(e), console.warn(`bk-nav: ${n.length} navigation landmarks are named "${e}". Give each <bk-nav> its own label.`, n));
		}, 100);
	}
	syncLook() {
		for (let e of this.querySelectorAll("bk-nav-item, bk-nav-group, bk-nav-divider")) if (e.localName === "bk-nav-divider") Object.assign(e, { horizontal: this.horizontal });
		else if (e.localName === "bk-nav-item") Object.assign(e, p(e));
		else {
			let { collapsed: n, horizontal: u } = p(e);
			Object.assign(e, {
				collapsed: n,
				horizontal: u
			});
		}
	}
	onSlot = () => {
		this.syncLook(), this.checkIcons(), this.measure();
	};
	render() {
		return e`<nav part="nav" class="bk-edges" aria-label=${this.label || this.i18n.t("mainNavigation")}>
      <div class="list bk-edges-viewport" part="list" role="list"><slot @slotchange=${this.onSlot}></slot></div>
      ${this.horizontal ? d("inline") : n}
    </nav>`;
	}
}, h = /* @__PURE__ */ new Set();
t("bk-nav", m);
export { m as BkNav };
