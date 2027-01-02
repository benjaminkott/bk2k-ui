import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import { X as e, _ as r, at as d, c, et as i, lt as p, nt as o, q as s, t } from "./chunks/base-BHYrK8c5.js";
import { ct as l } from "./chunks/common-DByvcmBg.js";
import { D as u } from "./chunks/parts-wdcVs4U-.js";
import { n, t as f } from "./chunks/scroll-edges-CynFWf01.js";
import { a } from "./chunks/bk-nav-item-AI-3yGzj.js";
import "./bk-nav-group.js";
import "./bk-nav-divider.js";
// dist/i18n/parts/en/components/bk-nav.js
c("en", "components/bk-nav", { mainNavigation: "Main navigation" });
// dist/components/bk-nav.js
var m = class extends e {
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
	i18n = new t(this);
	internals = this.attachInternals();
	checkTimer;
	iconTimer;
	iconsWarned = !1;
	sizes = i(() => this.measure());
	layout = new l(this, () => this.measure());
	scrolls = !1;
	get landmarkName() {
		return this.label || this.i18n.t("mainNavigation");
	}
	constructor() {
		super(), this.label = "", this.collapsed = !1, this.stacked = !1, this.orientation = "vertical", this.variant = "underline", this.drawer = !1;
	}
	static styles = [
		r,
		f,
		p`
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
		let e = this.renderRoot.querySelector(".list"), r = !!e && this.horizontal && e.scrollWidth > e.clientWidth + 1;
		return r === this.scrolls ? () => {} : () => this.setScrolls(r);
	}
	setScrolls(e) {
		this.scrolls = e, e ? this.internals.states.add("scrolls") : this.internals.states.delete("scrolls");
		let r = e ? this.querySelector(":scope > [current], :scope > bk-nav-group:has([current])") : null;
		r && u(r, this);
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
			let r = [...this.querySelectorAll("bk-nav-item")].filter((e) => !e.icon && !e.querySelector(":scope > [slot=\"start\"]") && !e.parentElement?.closest("bk-nav-group[icon]"));
			if (!r.length) return;
			this.iconsWarned = !0;
			let [d, c, i] = r.length === 1 ? [
				"item has",
				"it shows",
				"its"
			] : [
				"items have",
				"they show",
				"their"
			];
			console.warn(`<bk-nav>: ${r.length} ${d} no icon; in the rail ${c} the first letter of ${i} label. Give each item an icon.`, r);
		}, 100));
	}
	checkName() {
		clearTimeout(this.checkTimer), this.checkTimer = setTimeout(() => {
			if (!this.isConnected) return;
			let e = this.landmarkName, r = [...document.querySelectorAll("bk-nav")].filter((r) => r.landmarkName === e);
			r.length < 2 || r[0] !== this || h.has(e) || (h.add(e), console.warn(`bk-nav: ${r.length} navigation landmarks are named "${e}". Give each <bk-nav> its own label.`, r));
		}, 100);
	}
	syncLook() {
		for (let e of this.querySelectorAll("bk-nav-item, bk-nav-group, bk-nav-divider")) if (e.localName === "bk-nav-divider") Object.assign(e, { horizontal: this.horizontal });
		else if (e.localName === "bk-nav-item") Object.assign(e, a(e));
		else {
			let { collapsed: r, horizontal: d } = a(e);
			Object.assign(e, {
				collapsed: r,
				horizontal: d
			});
		}
	}
	onSlot = () => {
		this.syncLook(), this.checkIcons(), this.measure();
	};
	render() {
		return d`<nav part="nav" class="bk-edges" aria-label=${this.label || this.i18n.t("mainNavigation")}>
      <div class="list bk-edges-viewport" part="list" role="list"><slot @slotchange=${this.onSlot}></slot></div>
      ${this.horizontal ? n("inline") : o}
    </nav>`;
	}
}, h = /* @__PURE__ */ new Set();
s("bk-nav", m);
export { m as BkNav };
