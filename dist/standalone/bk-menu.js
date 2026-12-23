import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/command-rZlbOYA9.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/sheet-Bmfw20qP.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/shortcuts-B95c3xJg.js";
import "./chunks/registry-CABGb7ur.js";
import "./bk-kbd.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/check-Bjv5OWln.js";
import "./chunks/chevron-right-Bzx5RJhM.js";
import "./chunks/close-ARPw07wz.js";
import "./chunks/description-D14tq06x.js";
import "./chunks/external-C2e7NaNp.js";
import "./chunks/label-Cuj7cYQj.js";
import "./chunks/menu-CGA_d85t.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-divider.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/live-Cp7PpI3U.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/counter-x-tcrjcZ.js";
import "./chunks/announcer-6tMlCOq1.js";
import "./chunks/dictation-BC6kj0Z7.js";
import "./chunks/late-DPCOhvZi.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/form-control-DprpWYED.js";
import "./chunks/text-field-CKVEMEuH.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/mic-CPhzOPNU.js";
import "./chunks/stop-BcX0bdO0.js";
import "./chunks/visibility-CJ-I0AYq.js";
import "./chunks/visibility-off-BhBOA_mj.js";
import "./chunks/host-vars-B8vg3QrR.js";
import "./chunks/hue-Di9wAlus.js";
import "./chunks/info-Cb2yzy2W.js";
import "./chunks/warning-Bdzw586k.js";
import "./bk-status-dot.js";
import "./chunks/image-DcNEJc8Y.js";
import "./chunks/person-CMs4L3gV.js";
import "./chunks/remove-BfjZtp2L.js";
import "./chunks/schedule-D9xA-iaL.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import { a as e, n as t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { t as r } from "./chunks/if-defined-Cl56BkEC.js";
import { i, n as a, u as o } from "./chunks/anchor-CTm-xIGo.js";
import { i as s, t as c } from "./chunks/define-C0eNrWwq.js";
import { t as l } from "./chunks/slots-BtFY2vtW.js";
import { t as u } from "./chunks/popover-base-D8paZPxD.js";
import { BkMenuItem as d } from "./bk-menu-item.js";
import { BkMenuLabel as f } from "./bk-menu-label.js";
import "./bk-menu-list.js";
import "./chunks/bk-input-text-Cxm3jutJ.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./chunks/options-CC4ffUE9.js";
import { t as p } from "./chunks/scroll-CoHdMkkf.js";
import { r as m } from "./chunks/match-DAlKN8fk.js";
import "./chunks/search-Chl_61WE.js";
import { c as h, l as g } from "./chunks/i18n-Bmm0-lrE.js";
// dist/i18n/parts/load/components/bk-menu.js
g("en", "components/bk-menu", {
	close: "Close",
	content: "Content",
	dialog: "Dialog",
	menu: "Menu",
	menuFilter: "Filter",
	menuNoMatches: "No matches"
}), h("components/bk-menu", { de: () => import("./chunks/bk-menu-B9iwFxQ1.js") });
// dist/components/bk-menu.js
var _ = "bk-menu, bk-menu-context", v = class extends u {
	static properties = {
		...u.properties,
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
	slots = new l(this);
	internals = this.attachInternals();
	filtered = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.variant = "list", this.filter = !1, this.query = "", this.popupRole = "menu", this.fallbackNameKey = "menu", this.addEventListener("close", this.clearFilter), this.addEventListener("select", (e) => {
			this.list && e.composedPath().includes(this.list) && queueMicrotask(() => {
				e.defaultPrevented || this.close(!0);
			});
		});
	}
	static styles = [...u.styles, n`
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
		return [...s(this)?.querySelectorAll("bk-menu-item") ?? []].filter((e) => e.closest(_) === this && !e.parentElement?.closest("bk-menu-item"));
	}
	itemFromEvent(e) {
		let t = e.composedPath().find((e) => e instanceof d);
		return t && t.closest(_) === this ? t : void 0;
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
		let r = n.find((e) => e.type === "radio" && e.checked), i = e === "first" || e === "content" ? r ?? n[0] : e === "last" ? n.at(-1) : void 0;
		i ? (i.focus({ preventScroll: !0 }), i === r && p(r, this)) : this.panel?.focus({ preventScroll: !0 });
	}
	onTriggerKeydown(e) {
		if (e.key !== "ArrowDown" && e.key !== "ArrowUp" || !this.trigger || !e.composedPath().includes(this.trigger) || !this.open && o(this.trigger)) return;
		e.preventDefault();
		let t = e.key === "ArrowDown" ? "first" : "last";
		this.open ? this.focusOnOpen(t) : (this.openFocus = t, this.show());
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
		let t = this.i18n.locale, n = (n) => m(n, e, t), r = (e) => {
			e.hidden || (e.hidden = !0, this.filtered.add(e));
		}, i = [...this.children].filter((e) => !e.slot), a = "";
		for (let e of i) e instanceof f ? a = e.text : e.localName === "bk-menu-divider" ? a = "" : e instanceof d && !n(`${e.text} ${e.descriptionText} ${a}`) && r(e);
		for (let e of this.items) !i.includes(e) && !n(`${e.text} ${e.descriptionText}`) && r(e);
		i.forEach((e, t) => {
			if (e.localName !== "bk-menu-label" && e.localName !== "bk-menu-divider") return;
			let n = i.slice(t + 1), a = n.findIndex((e) => e.localName === "bk-menu-label" || e.localName === "bk-menu-divider");
			(a < 0 ? n : n.slice(0, a)).some((e) => !e.hidden) && e.localName !== "bk-menu-divider" || r(e);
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
		if (d.pointerInTransit(e)) return;
		let t = this.itemFromEvent(e);
		t && !t.disabled && !a(t, i()) && t.focus({ preventScroll: !0 });
	}
	onPointerLeave() {
		this.focusInPanel() && this.panel?.focus({ preventScroll: !0 });
	}
	firstUpdated() {
		let e = this.panel;
		e.addEventListener("pointermove", (e) => this.onPointerMove(e), { passive: !0 }), e.addEventListener("pointerleave", () => this.onPointerLeave(), { passive: !0 });
	}
	renderPanel() {
		let n = this.filterLabel || this.i18n.t("menuFilter"), i = this.filter && this.query.trim() && !this.visibleItems().length;
		return e`<div class="header" part="header" ?hidden=${!this.slots.has("header")}><slot name="header"></slot></div>
      ${this.filter ? e`<div class="filter" part="filter">
        <bk-input-text type="search" size="sm" aria-label=${n} placeholder=${n} autocomplete="off"
          @input=${this.onFilterInput} @keydown=${this.onFilterKeydown}><bk-icon slot="start" name="search"></bk-icon></bk-input-text></div>` : t}
      <bk-menu-list part="list" role=${r(this.filter ? void 0 : "none")} label=${r(this.filter && this.label || void 0)} variant=${r(this.variant === "tiles" ? "tiles" : void 0)}><slot></slot></bk-menu-list>
      ${i ? e`<div class="empty" role="status">${this.i18n.t("menuNoMatches")}</div>` : t}
      <div class="footer" part="footer" ?hidden=${!this.slots.has("footer")}><slot name="footer"></slot></div>`;
	}
};
c("bk-menu", v);
export { v as BkMenu };
