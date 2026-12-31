import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/slots-C2tjcZWf.js";
import "./chunks/first-focus-BWNeTXOY.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/sheet-CVqtdLeR.js";
import "./chunks/popover-base-CfC-Ox0b.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-B8wE5OBX.js";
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
import "./bk-menu-item.js";
import "./bk-menu-label.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-divider.js";
import "./bk-menu-list.js";
import "./chunks/late-BS7koCCb.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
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
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./bk-skeleton.js";
import "./chunks/match-DS3rgT72.js";
import "./chunks/options-_h3PQJcd.js";
import "./chunks/scroll-hck0Kpe9.js";
import "./chunks/search-JvoKTUkt.js";
import { a as e, u as t } from "./chunks/lit-CE6ENMV5.js";
import { i, s, t as n } from "./chunks/define-DhPnT8na.js";
import { c, t as o } from "./chunks/i18n-CZhU98gG.js";
import { t as r } from "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-menu-BIsqSV3Z.js";
// dist/i18n/parts/en/components/bk-menu-bar.js
c("en", "components/bk-menu-bar", {
	close: "Close",
	menuBar: "Menu bar"
});
// dist/components/bk-menu-bar.js
var a = class extends i {
	static properties = { label: {} };
	i18n = new o(this);
	internals = this.attachInternals();
	active = null;
	observer = s(() => this.syncItems());
	constructor() {
		super(), this.label = "", this.internals.role = "menubar", this.addEventListener("keydown", this.onKeydown), this.addEventListener("focusin", this.onFocusin), this.addEventListener("open", this.onOpen, !0), this.addEventListener("close", this.onClose, !0);
	}
	connectedCallback() {
		super.connectedCallback(), this.observer.observe(this, {
			childList: !0,
			attributes: !0,
			attributeFilter: ["disabled", "hidden"],
			subtree: !0
		}), this.syncItems();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	static styles = [r, t`
    :host { display: block; }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-menu-bar-gap, var(--bk-space-1)); }
    /* The open title looks pressed. */
    ::slotted(bk-menu[open]) { --bk-button-ghost-bg: var(--bk-hover); }
  `];
	willUpdate(e) {
		super.willUpdate(e), this.internals.ariaLabel = this.label || this.i18n.t("menuBar");
	}
	get menus() {
		return [...this.children].filter((e) => e.localName === "bk-menu" && !e.hidden);
	}
	titleOf(e) {
		return e.querySelector(":scope > [slot=\"trigger\"]");
	}
	get titles() {
		return this.menus.map((e) => this.titleOf(e)).filter((e) => !!e && !e.hasAttribute("disabled"));
	}
	menuOf(e) {
		return this.menus.find((t) => this.titleOf(t) === e);
	}
	get openMenu() {
		return this.menus.find((e) => e.open);
	}
	syncItems(e) {
		e && (this.active = e);
		let t = this.titles, i = this.active && t.includes(this.active) ? this.active : t[0] ?? null;
		for (let e of t) {
			e.getAttribute("role") !== "menuitem" && e.setAttribute("role", "menuitem");
			let t = e === i ? 0 : -1;
			e.tabIndex !== t && (e.tabIndex = t);
		}
		for (let e of this.menus) e.getAttribute("role") !== "none" && e.setAttribute("role", "none");
		for (let e of this.querySelectorAll(":not(:defined)")) customElements.whenDefined(e.localName).then(() => this.syncItems());
	}
	focus(e) {
		let t = this.titles;
		(this.active && t.includes(this.active) ? this.active : t[0])?.focus(e);
	}
	titleFromEvent(e) {
		let t = this.titles;
		return e.composedPath().find((e) => t.includes(e)) ?? null;
	}
	onFocusin = (e) => {
		let t = this.titleFromEvent(e);
		t && t !== this.active && this.syncItems(t);
	};
	armed = !1;
	onOpen = () => {
		this.armed = !0;
	};
	onClose = () => {
		setTimeout(() => {
			this.armed = !!this.openMenu;
		}, 0);
	};
	switchTo(e, t) {
		let i = this.titleOf(e), s = this.openMenu;
		s !== e && (i?.focus(), i && this.syncItems(i), s?.hide(), t ? e.show() : (e.show(), queueMicrotask(() => i?.focus())));
	}
	onKeydown = (e) => {
		if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
		let t = this.matches(":dir(rtl)"), i = t ? "ArrowLeft" : "ArrowRight", s = t ? "ArrowRight" : "ArrowLeft", n = this.menus.filter((e) => {
			let t = this.titleOf(e);
			return !!t && !t.hasAttribute("disabled");
		});
		if (!n.length) return;
		let c = this.titleFromEvent(e);
		if (!c) {
			let t = this.openMenu;
			if (!t || e.key !== i && e.key !== s) return;
			e.preventDefault();
			let c = n.indexOf(t);
			this.switchTo(n[(c + (e.key === i ? 1 : -1) + n.length) % n.length], !0);
			return;
		}
		let o = this.titles, r = o.indexOf(c), a = e.key === i ? o[(r + 1) % o.length] : e.key === s ? o[(r - 1 + o.length) % o.length] : e.key === "Home" ? o[0] : e.key === "End" ? o[o.length - 1] : null;
		if (a) {
			if (e.preventDefault(), this.openMenu) {
				let e = this.menuOf(a);
				e && this.switchTo(e, !0);
			} else this.syncItems(a), a.focus();
		}
	};
	onPointerOver = (e) => {
		if (e.pointerType === "touch" || !this.armed) return;
		let t = this.titleFromEvent(e), i = this.menuOf(t);
		i && !i.open && t && !t.hasAttribute("disabled") && this.switchTo(i, !1);
	};
	render() {
		return e`<div class="row" part="base" @pointerover=${this.onPointerOver}><slot @slotchange=${() => this.syncItems()}></slot></div>`;
	}
};
n("bk-menu-bar", a);
export { a as BkMenuBar };
