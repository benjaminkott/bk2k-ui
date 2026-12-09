import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/slots-DN_l7IzC.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/sheet-BFSt2x3d.js";
import "./chunks/popover-base-4Zow1MQ8.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-DJmsIw8J.js";
import "./bk-kbd.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/external-AspOV3Hn.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/menu-BTWBQt5u.js";
import "./bk-menu-item.js";
import "./bk-menu-label.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-divider.js";
import "./bk-menu-list.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-BWELZlCh.js";
import "./chunks/live-CgLyfc6z.js";
import "./chunks/style-map-BMvn17E7.js";
import "./chunks/field-DkBkSgJI.js";
import "./chunks/form-control-CKJwcKA3.js";
import "./chunks/text-field-DMWRd9wb.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/search-Cm9mOqRy.js";
import "./chunks/visibility-DFNni3bx.js";
import "./chunks/visibility-off-urFZQ4oB.js";
import "./chunks/bk-input-text-MET4cbG6.js";
import "./chunks/host-vars-DTKbhBPu.js";
import "./chunks/hue-vLbNdAEl.js";
import "./chunks/info-DxwIeCXS.js";
import "./chunks/warning-BxRrPipZ.js";
import "./bk-status-dot.js";
import "./chunks/image-t401521J.js";
import "./chunks/person-DE-elrsL.js";
import "./chunks/remove-3A4Fpn3J.js";
import "./chunks/schedule-DyvwyPft.js";
import "./bk-avatar.js";
import "./chunks/loading-B37QBUkv.js";
import "./bk-skeleton.js";
import "./chunks/match-LFjjftW5.js";
import "./chunks/options-e_v62wZj.js";
import "./chunks/scroll-CB6-StUs.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { c as r, l as i, t as a } from "./chunks/i18n-C25ICsGB.js";
import { a as o, t as s } from "./chunks/define-CWjK4kmD.js";
import { t as c } from "./chunks/styles-R5Ao6OjN.js";
import "./bk-menu.js";
// dist/i18n/parts/load/components/bk-menu-bar.js
i("en", "components/bk-menu-bar", {
	close: "Close",
	menuBar: "Menu bar"
}), r("components/bk-menu-bar", { de: () => import("./chunks/bk-menu-bar-nRJ1VRGx.js") });
// dist/components/bk-menu-bar.js
var l = class extends t {
	static properties = { label: {} };
	i18n = new a(this);
	internals = this.attachInternals();
	active = null;
	observer = o(() => this.syncItems());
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
	static styles = [c, n`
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
		let t = this.titles, n = this.active && t.includes(this.active) ? this.active : t[0] ?? null;
		for (let e of t) {
			e.getAttribute("role") !== "menuitem" && e.setAttribute("role", "menuitem");
			let t = e === n ? 0 : -1;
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
		let n = this.titleOf(e), r = this.openMenu;
		r !== e && (n?.focus(), n && this.syncItems(n), r?.hide(), t ? e.show() : (e.show(), queueMicrotask(() => n?.focus())));
	}
	onKeydown = (e) => {
		if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
		let t = this.matches(":dir(rtl)"), n = t ? "ArrowLeft" : "ArrowRight", r = t ? "ArrowRight" : "ArrowLeft", i = this.menus.filter((e) => {
			let t = this.titleOf(e);
			return !!t && !t.hasAttribute("disabled");
		});
		if (!i.length) return;
		let a = this.titleFromEvent(e);
		if (!a) {
			let t = this.openMenu;
			if (!t || e.key !== n && e.key !== r) return;
			e.preventDefault();
			let a = i.indexOf(t);
			this.switchTo(i[(a + (e.key === n ? 1 : -1) + i.length) % i.length], !0);
			return;
		}
		let o = this.titles, s = o.indexOf(a), c = e.key === n ? o[(s + 1) % o.length] : e.key === r ? o[(s - 1 + o.length) % o.length] : e.key === "Home" ? o[0] : e.key === "End" ? o[o.length - 1] : null;
		if (c) {
			if (e.preventDefault(), this.openMenu) {
				let e = this.menuOf(c);
				e && this.switchTo(e, !0);
			} else this.syncItems(c), c.focus();
		}
	};
	onPointerOver = (e) => {
		if (e.pointerType === "touch" || !this.armed) return;
		let t = this.titleFromEvent(e), n = this.menuOf(t);
		n && !n.open && t && !t.hasAttribute("disabled") && this.switchTo(n, !1);
	};
	render() {
		return e`<div class="row" part="base" @pointerover=${this.onPointerOver}><slot @slotchange=${() => this.syncItems()}></slot></div>`;
	}
};
s("bk-menu-bar", l);
export { l as BkMenuBar };
