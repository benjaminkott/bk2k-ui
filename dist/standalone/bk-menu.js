import "./chunks/tokens-B-dk20vn.js";
import "./chunks/command-DroMwB4P.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/sheet-Cq4aw3kI.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/shortcuts-DSDQJ3EG.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./bk-kbd.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/external-Cdc4yXet.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/menu-BZBIsRxP.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-divider.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/counter-bf8MWQdA.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/dictation-DfJjPFry.js";
import "./chunks/late-BamYK50P.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-Cv5oJjUT.js";
import "./chunks/text-field-BPU5gf4L.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/hue-BGQ_SqsS.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import "./bk-status-dot.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import { a as e, n, u } from "./chunks/lit-CE6ENMV5.js";
import { t } from "./chunks/if-defined-Jy3ojgpy.js";
import { i, n as a, u as o } from "./chunks/anchor-C2IuVVOp.js";
import { i as s, t as h } from "./chunks/define-Bsyxro1s.js";
import { t as g } from "./chunks/slots-Czs52KPS.js";
import { t as p } from "./chunks/popover-base-Cc4mOS0M.js";
import { BkMenuItem as d } from "./bk-menu-item.js";
import { BkMenuLabel as f } from "./bk-menu-label.js";
import "./bk-menu-list.js";
import "./chunks/bk-input-text-D6gLJV-J.js";
import "./chunks/bk-icon-DfJsbqp7.js";
import "./chunks/options-DRo51mf9.js";
import { r } from "./chunks/scroll-BpNiWY0n.js";
import "./chunks/search-JvoKTUkt.js";
import { r as m } from "./chunks/match-BR7lDvXv.js";
import { c, l } from "./chunks/i18n-CkStqZHT.js";
// dist/i18n/parts/load/components/bk-menu.js
l("en", "components/bk-menu", {
	close: "Close",
	content: "Content",
	dialog: "Dialog",
	menu: "Menu",
	menuFilter: "Filter",
	menuNoMatches: "No matches"
}), c("components/bk-menu", { de: () => import("./chunks/bk-menu-yFcb5Rv2.js") });
// dist/components/bk-menu.js
var _ = "bk-menu, bk-menu-context", v = class extends p {
	static properties = {
		...p.properties,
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
	slots = new g(this);
	internals = this.attachInternals();
	filtered = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.variant = "list", this.filter = !1, this.query = "", this.popupRole = "menu", this.fallbackNameKey = "menu", this.addEventListener("close", this.clearFilter), this.addEventListener("select", (e) => {
			this.list && e.composedPath().includes(this.list) && queueMicrotask(() => {
				e.defaultPrevented || this.close(!0);
			});
		});
	}
	static styles = [...p.styles, u`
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
		let n = e.composedPath().find((e) => e instanceof d);
		return n && n.closest(_) === this ? n : void 0;
	}
	focusOnOpen(e) {
		let n = this.filterField;
		if (n && e !== "last") {
			n.focus({ preventScroll: !0 });
			return;
		}
		let u = this.items.filter((e) => !e.disabled && !e.hidden);
		if (u.some((e) => !e.hasUpdated)) {
			Promise.all(u.map((e) => e.updateComplete)).then(() => this.open && this.focusOnOpen(e));
			return;
		}
		let t = u.find((e) => e.type === "radio" && e.checked), i = e === "first" || e === "content" ? t ?? u[0] : e === "last" ? u.at(-1) : void 0;
		i ? (i.focus({ preventScroll: !0 }), i === t && r(t, this)) : this.panel?.focus({ preventScroll: !0 });
	}
	onTriggerKeydown(e) {
		if (e.key !== "ArrowDown" && e.key !== "ArrowUp" || !this.trigger || !e.composedPath().includes(this.trigger) || !this.open && o(this.trigger)) return;
		e.preventDefault();
		let n = e.key === "ArrowDown" ? "first" : "last";
		this.open ? this.focusOnOpen(n) : (this.openFocus = n, this.show());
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
		let n = this.i18n.locale, u = (u) => m(u, e, n), t = (e) => {
			e.hidden || (e.hidden = !0, this.filtered.add(e));
		}, i = [...this.children].filter((e) => !e.slot), a = "";
		for (let e of i) e instanceof f ? a = e.text : e.localName === "bk-menu-divider" ? a = "" : e instanceof d && !u(`${e.text} ${e.descriptionText} ${a}`) && t(e);
		for (let e of this.items) !i.includes(e) && !u(`${e.text} ${e.descriptionText}`) && t(e);
		i.forEach((e, n) => {
			if (e.localName !== "bk-menu-label" && e.localName !== "bk-menu-divider") return;
			let u = i.slice(n + 1), a = u.findIndex((e) => e.localName === "bk-menu-label" || e.localName === "bk-menu-divider");
			(a < 0 ? u : u.slice(0, a)).some((e) => !e.hidden) && e.localName !== "bk-menu-divider" || t(e);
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
		let n = this.itemFromEvent(e);
		n && !n.disabled && !a(n, i()) && n.focus({ preventScroll: !0 });
	}
	onPointerLeave() {
		this.focusInPanel() && this.panel?.focus({ preventScroll: !0 });
	}
	firstUpdated() {
		let e = this.panel;
		e.addEventListener("pointermove", (e) => this.onPointerMove(e), { passive: !0 }), e.addEventListener("pointerleave", () => this.onPointerLeave(), { passive: !0 });
	}
	renderPanel() {
		let u = this.filterLabel || this.i18n.t("menuFilter"), i = this.filter && this.query.trim() && !this.visibleItems().length;
		return e`<div class="header" part="header" ?hidden=${!this.slots.has("header")}><slot name="header"></slot></div>
      ${this.filter ? e`<div class="filter" part="filter">
        <bk-input-text type="search" size="sm" aria-label=${u} placeholder=${u} autocomplete="off"
          @input=${this.onFilterInput} @keydown=${this.onFilterKeydown}><bk-icon slot="start" name="search"></bk-icon></bk-input-text></div>` : n}
      <bk-menu-list part="list" role=${t(this.filter ? void 0 : "none")} label=${t(this.filter && this.label || void 0)} variant=${t(this.variant === "tiles" ? "tiles" : void 0)}><slot></slot></bk-menu-list>
      ${i ? e`<div class="empty" role="status">${this.i18n.t("menuNoMatches")}</div>` : n}
      <div class="footer" part="footer" ?hidden=${!this.slots.has("footer")}><slot name="footer"></slot></div>`;
	}
};
h("bk-menu", v);
export { v as BkMenu };
