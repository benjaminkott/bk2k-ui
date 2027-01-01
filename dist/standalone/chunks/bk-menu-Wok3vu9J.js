import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import "./first-focus-BWNeTXOY.js";
import "./command-DsBfHD9-.js";
import "./sheet-BkJSr1YI.js";
import "./typeahead-CTUSPo-a.js";
import "./../bk-menu-divider.js";
import "./hue-BPCeYutM.js";
import "./../bk-status-dot.js";
import "./../bk-avatar.js";
import "./../bk-skeleton.js";
import { K as e, W as t, Z as n, c, ct as i, it as a, tt as o } from "./base-DaKMC_vQ.js";
import { H as s, W as g, X as l, st as h } from "./common-YuB8hGS8.js";
import { t as d } from "./popover-base-BoiC4Esv.js";
import { BkMenuItem as f } from "../bk-menu-item.js";
import { BkMenuLabel as p } from "../bk-menu-label.js";
import "../bk-menu-list.js";
import { D as m, u } from "./parts-QQiPdDw7.js";
import "./options-dTcLJYVD.js";
import { r } from "./match-DCJuSjhR.js";
import "./icons-shared-BTLH2kHh.js";
// dist/internal/late/bk-menu.js
var _ = { "bk-input-text": () => import("../bk-input-text.js") };
// dist/i18n/parts/en/components/bk-menu.js
c("en", "components/bk-menu", {
	close: "Close",
	content: "Content",
	dialog: "Dialog",
	menu: "Menu",
	menuFilter: "Filter",
	menuNoMatches: "No matches"
});
// dist/components/bk-menu.js
var v = new u(_, "bk-input-text"), y = "bk-menu, bk-menu-context", b = class extends d {
	static properties = {
		...d.properties,
		variant: {
			reflect: !0,
			useDefault: !0
		},
		filter: {
			type: Boolean,
			reflect: !0
		},
		filterLabel: { attribute: "filter-label" },
		query: { state: !0 }
	};
	slots = new t(this);
	internals = this.attachInternals();
	filtered = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.variant = "list", this.filter = !1, this.query = "", this.popupRole = "menu", this.fallbackNameKey = "menu", this.addEventListener("close", this.clearFilter), this.addEventListener("select", (e) => {
			this.list && e.composedPath().includes(this.list) && queueMicrotask(() => {
				e.defaultPrevented || this.close(!0);
			});
		});
	}
	static styles = [...d.styles, i`
    .panel {
      --_bk-popup-bg: var(--bk-menu-bg);
      --_bk-popup-fg: var(--bk-menu-fg);
      --_bk-popup-border: var(--bk-menu-border);
      --_bk-popup-radius: var(--bk-menu-radius, var(--_bk-popup-row-radius));
      --_bk-popup-shadow: var(--bk-menu-shadow);
      --_bk-popup-padding: var(--bk-menu-padding);
      --_bk-popup-offset: var(--bk-menu-offset);
      --_bk-popup-max-width: var(--bk-menu-max-width, var(--bk-popup-width-md));
      /* As tall as the room in the window: within its anchor area (position-area) 100% is the room on the side it
         opens to, less the gap to the trigger and a margin to the edge; it opens on the side with more room. */
      --_bk-popup-max-height: var(--bk-menu-max-height, calc(100% - var(--_bk-popup-offset, var(--bk-space-1)) - var(--bk-space-2)));
      position-try-order: most-height;
      min-width: var(--bk-menu-min-width, var(--bk-popup-min-width));
      /* Dividers run from panel edge to panel edge. */
      --_bk-menu-bleed: var(--bk-menu-padding, var(--bk-space-1));
    }
    /* Items with a second line can grow wider before they wrap (the panel stays as wide as its content). */
    :host(:state(described)) .panel {
      --_bk-popup-max-width: var(--bk-menu-max-width, var(--bk-popup-width-xl));
    }
    /* Tiles take the width their row needs; the viewport still bounds it. */
    :host([variant="tiles"]) .panel { --_bk-popup-max-width: var(--bk-menu-max-width, 100vw); }
    /* The panel is a column: header, filter, the items (they scroll), footer. */
    .panel:popover-open { display: flex; flex-direction: column; overflow: hidden; }
    /* The list scrolls from panel edge to panel edge, so a bleeding divider stays inside it and
       never makes it scroll sideways. */
    bk-menu-list {
      flex: 1 1 auto; min-height: 0; overflow: auto; overscroll-behavior: contain;
      margin-inline: calc(-1 * var(--_bk-menu-bleed)); padding-inline: var(--_bk-menu-bleed);
    }
    /* A section heading stays in view while its items scroll under it, on the panel's background. */
    ::slotted(bk-menu-label) {
      position: sticky; inset-block-start: 0; z-index: 1;
      background: var(--bk-menu-bg, var(--bk-layer-overlay-bg));
    }
    .filter { flex: none; padding-block-end: var(--bk-space-1); }
    .filter bk-input-text { inline-size: 100%; }
    .empty { padding: var(--bk-space-2) var(--bk-row-pad-inline); color: var(--bk-text-muted); font-size: var(--bk-text-sm); }
    .footer {
      flex: none; margin: var(--bk-space-1) calc(-1 * var(--_bk-menu-bleed)) calc(-1 * var(--_bk-menu-bleed));
      /* The footer's content starts where the labels and the items of the list start. */
      padding: var(--bk-space-2) calc(var(--bk-row-pad-inline) + var(--_bk-menu-bleed)); border-top: var(--bk-border-width) solid var(--bk-menu-footer-border, var(--bk-line));
      /* The label of a field in the footer reads like the section labels of the list. */
      --bk-field-label-size: var(--bk-menu-label-size, var(--bk-group-label-size, var(--bk-text-xs)));
      --bk-field-label-weight: var(--bk-menu-label-weight, var(--bk-group-label-weight, var(--bk-label-weight, var(--bk-weight-medium))));
      --bk-field-label-color: var(--bk-menu-label-color, var(--bk-group-label-color, var(--bk-text-muted)));
    }
    .footer[hidden] { display: none; }
    .header {
      flex: none; min-width: 0; margin: calc(-1 * var(--_bk-menu-bleed)) calc(-1 * var(--_bk-menu-bleed)) var(--bk-space-1);
      /* The header's content starts where the labels and the items of the list start. */
      padding: var(--bk-space-2) calc(var(--bk-row-pad-inline) + var(--_bk-menu-bleed));
      border-bottom: var(--bk-border-width) solid var(--bk-menu-header-border, var(--bk-line));
    }
    .header[hidden] { display: none; }
  `];
	get panelPart() {
		return "menu";
	}
	get list() {
		return this.renderRoot?.querySelector("bk-menu-list") ?? null;
	}
	get items() {
		return [...n(this)?.querySelectorAll("bk-menu-item") ?? []].filter((e) => e.closest(y) === this && !e.parentElement?.closest("bk-menu-item"));
	}
	itemFromEvent(e) {
		let t = e.composedPath().find((e) => e instanceof f);
		return t && t.closest(y) === this ? t : void 0;
	}
	focusOnOpen(e) {
		let t = this.filterField;
		if (t && e !== "last") {
			t.focus({ preventScroll: !0 });
			return;
		}
		let n = this.items.filter((e) => !e.disabled && !e.hidden);
		if (n.some((e) => !e.hasUpdated)) {
			Promise.all(n.map((e) => e.updateComplete)).then(() => this.open && this.focusOnOpen(e));
			return;
		}
		let c = n.find((e) => e.type === "radio" && e.checked), i = e === "first" || e === "content" ? c ?? n[0] : e === "last" ? n.at(-1) : void 0;
		i ? (i.focus({ preventScroll: !0 }), i === c && m(c, this)) : this.panel?.focus({ preventScroll: !0 });
	}
	onTriggerKeydown(e) {
		if (e.key !== "ArrowDown" && e.key !== "ArrowUp" || !this.trigger || !e.composedPath().includes(this.trigger) || !this.open && l(this.trigger)) return;
		e.preventDefault();
		let t = e.key === "ArrowDown" ? "first" : "last";
		this.open ? this.focusOnOpen(t) : (this.openFocus = t, this.show());
	}
	renderParts() {
		return this.filter ? v.start() : void 0;
	}
	get filterField() {
		return this.filter ? this.renderRoot?.querySelector(".filter bk-input-text") ?? null : null;
	}
	visibleItems() {
		return this.items.filter((e) => !e.disabled && !e.hidden);
	}
	applyFilter(e) {
		this.query = e;
		for (let e of this.filtered) e.hidden = !1;
		if (this.filtered.clear(), !e.trim()) return;
		let t = this.i18n.locale, n = (n) => r(n, e, t), c = (e) => {
			e.hidden || (e.hidden = !0, this.filtered.add(e));
		}, i = [...this.children].filter((e) => !e.slot), a = "";
		for (let e of i) e instanceof p ? a = e.text : e.localName === "bk-menu-divider" ? a = "" : e instanceof f && !n(`${e.text} ${e.descriptionText} ${a}`) && c(e);
		for (let e of this.items) !i.includes(e) && !n(`${e.text} ${e.descriptionText}`) && c(e);
		i.forEach((e, t) => {
			if (e.localName !== "bk-menu-label" && e.localName !== "bk-menu-divider") return;
			let n = i.slice(t + 1), a = n.findIndex((e) => e.localName === "bk-menu-label" || e.localName === "bk-menu-divider");
			(a < 0 ? n : n.slice(0, a)).some((e) => !e.hidden) && e.localName !== "bk-menu-divider" || c(e);
		});
	}
	onFilterInput = (e) => this.applyFilter(e.target.value ?? "");
	onFilterKeydown = (e) => {
		e.key === "ArrowDown" ? (e.preventDefault(), e.stopPropagation(), this.visibleItems()[0]?.focus()) : e.key === "Enter" && (e.preventDefault(), e.stopPropagation(), this.visibleItems().find((e) => !e.inactive)?.click());
	};
	clearFilter = () => {
		if (!this.filter) return;
		this.applyFilter("");
		let e = this.filterField;
		e && (e.value = "");
	};
	willUpdate(e) {
		super.willUpdate(e), e.has("filter") && (this.popupRole = this.filter ? "dialog" : "menu"), this.items.some((e) => !!e.description || !!e.querySelector(":scope > [slot=\"description\"]")) ? this.internals.states.add("described") : this.internals.states.delete("described");
	}
	onPanelKeydown(e) {
		if (!(this.filterField && e.composedPath().includes(this.filterField) && e.key !== "Escape" && e.key !== "Tab")) {
			if (this.filter && e.key === "ArrowUp" && this.itemFromEvent(e) === this.visibleItems()[0]) e.preventDefault(), this.filterField?.focus();
			else switch (e.key) {
				case "Escape":
					if (e.defaultPrevented || e.isComposing) break;
					e.preventDefault(), this.close(!0);
					break;
				case "Tab":
					this.skipFocusRestore = !0, this.hide();
					break;
				default: this.list?.handleKeydown(e);
			}
		}
	}
	close(e) {
		this.skipFocusRestore = !0, this.hide(), e && this.focusReturn?.focus();
	}
	onPointerMove(e) {
		if (f.pointerInTransit(e)) return;
		let t = this.itemFromEvent(e);
		t && !t.disabled && !s(t, g()) && t.focus({ preventScroll: !0 });
	}
	onPointerLeave() {
		this.focusInPanel() && this.panel?.focus({ preventScroll: !0 });
	}
	firstUpdated(e) {
		super.firstUpdated(e);
		let t = this.panel;
		t.addEventListener("pointermove", (e) => this.onPointerMove(e), { passive: !0 }), t.addEventListener("pointerleave", () => this.onPointerLeave(), { passive: !0 });
	}
	renderPanel() {
		let e = this.filterLabel || this.i18n.t("menuFilter"), t = this.filter && this.query.trim() && !this.visibleItems().length;
		return a`<div class="header" part="header" ?hidden=${!this.slots.has("header")}><slot name="header"></slot></div>
      ${this.filter ? a`<div class="filter" part="filter">
        <bk-input-text type="search" size="sm" aria-label=${e} placeholder=${e} autocomplete="off"
          @input=${this.onFilterInput} @keydown=${this.onFilterKeydown}><bk-icon slot="start" name="search"></bk-icon></bk-input-text></div>` : o}
      <bk-menu-list part="list" role=${h(this.filter ? void 0 : "none")} label=${h(this.filter && this.label || void 0)} variant=${h(this.variant === "tiles" ? "tiles" : void 0)}><slot></slot></bk-menu-list>
      ${t ? a`<div class="empty" role="status">${this.i18n.t("menuNoMatches")}</div>` : o}
      <div class="footer" part="footer" ?hidden=${!this.slots.has("footer")}><slot name="footer"></slot></div>`;
	}
};
e("bk-menu", b);
export { b as t };
