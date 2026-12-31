import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/slots-C2tjcZWf.js";
import "./chunks/first-focus-BWNeTXOY.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/sheet-CVqtdLeR.js";
import "./chunks/styles-BzahBZEO.js";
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
import { a, r } from "./chunks/anchor-Dv7Zhfv4.js";
import { t as i } from "./chunks/define-DhPnT8na.js";
import { t as n } from "./chunks/bk-menu-BIsqSV3Z.js";
import "./chunks/keyboard-BhYZd5Hm.js";
import { c } from "./chunks/i18n-CZhU98gG.js";
// dist/i18n/parts/en/components/bk-menu-context.js
c("en", "components/bk-menu-context", {
	close: "Close",
	contextMenu: "Context menu"
});
// dist/components/bk-menu-context.js
var s = 500, o = 10, l = /* @__PURE__ */ new WeakSet(), u = class i extends n {
	static properties = {
		...n.properties,
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	contextTarget = null;
	returnTo = null;
	placed = !1;
	keyOpenedAt = -1e400;
	press;
	suppressClickUntil = 0;
	get defaultSheet() {
		return "never";
	}
	constructor() {
		super(), this.disabled = !1, this.fallbackNameKey = "contextMenu", this.addEventListener("click", (e) => {
			performance.now() > this.suppressClickUntil || (this.suppressClickUntil = 0, e.preventDefault(), e.stopImmediatePropagation());
		}, { capture: !0 }), this.addEventListener("contextmenu", (e) => {
			this.panel && e.composedPath().includes(this.panel) && e.preventDefault();
		});
	}
	static styles = [...n.styles, t`
    :host { display: block; position: relative; vertical-align: baseline; }
    :host(:not([disabled])) { -webkit-touch-callout: none; }
    .target { display: block; }
    /* The point or box the menu opens at, placed by showAt() and the keyboard. */
    .anchor { position: absolute; display: block; inset-block-start: 0; inset-inline-start: 0; inline-size: 0; block-size: 0; pointer-events: none; }
    .panel[data-at="pointer"] { --_bk-popup-offset: var(--bk-menu-context-offset, 0); }
  `];
	get items() {
		return super.items.filter((e) => {
			let t = e;
			for (; t.parentElement && t.parentElement !== this;) t = t.parentElement;
			return t.slot !== "target";
		});
	}
	get point() {
		return this.renderRoot?.querySelector(".anchor") ?? null;
	}
	async showAt(e, t, a = null) {
		let r = this.getBoundingClientRect();
		await this.openAt({
			x: e - r.left,
			y: t - r.top,
			width: 0,
			height: 0
		}, a, "pointer");
	}
	async openAt(e, t, r) {
		if (this.disabled) return;
		let i = a();
		if (this.open) {
			this.skipFocusRestore = !0;
			let e = new Promise((e) => this.addEventListener("close", e, { once: !0 }));
			this.hide(), await e;
		} else this.returnTo = i instanceof HTMLElement && i !== document.body ? i : null;
		await this.updateComplete;
		let n = this.point.style;
		n.insetInlineStart = "auto", n.left = `${e.x}px`, n.top = `${e.y}px`, n.width = `${e.width}px`, n.height = `${e.height}px`, this.panel.dataset.at = r, this.contextTarget = t, this.placed = !0, this.openFocus = r === "keyboard" ? "first" : "panel", this.show();
	}
	updated(e) {
		if (e.has("open") && this.open && !this.placed) {
			let e = this.point?.style;
			if (e) for (let t of [
				"left",
				"top",
				"width",
				"height",
				"inset-inline-start"
			]) e.removeProperty(t);
			this.panel && (this.panel.dataset.at = "keyboard");
		}
		e.has("open") && this.open && (this.placed = !1), e.has("disabled") && this.disabled && this.open && this.hide(), super.updated(e);
	}
	get focusReturn() {
		return this.returnTo;
	}
	focusInPanel() {
		let e = a();
		return r(this, e) && !this.inTarget(e);
	}
	inTarget(e) {
		let t = this.renderRoot?.querySelector(".target");
		for (let a of t?.querySelector("slot")?.assignedElements({ flatten: !0 }) ?? []) if (r(a, e)) return !0;
		return !1;
	}
	static eventTarget(e) {
		return e.target instanceof Element ? e.target : null;
	}
	onContextMenu(e) {
		if (this.disabled || e.defaultPrevented || (e.preventDefault(), performance.now() - this.keyOpenedAt < 1e3)) return;
		let t = i.eventTarget(e);
		this.press ? this.press.long = !0 : this.showAt(e.clientX, e.clientY, t);
	}
	onKeydown(e) {
		if (this.disabled || e.defaultPrevented || e.key !== "ContextMenu" && (e.key !== "F10" || !e.shiftKey || e.ctrlKey || e.altKey || e.metaKey)) return;
		let t = i.eventTarget(e);
		if (!t) return;
		e.preventDefault(), e.stopPropagation(), this.keyOpenedAt = performance.now();
		let a = t.getBoundingClientRect(), r = this.getBoundingClientRect();
		this.openAt({
			x: a.left - r.left,
			y: a.top - r.top,
			width: a.width,
			height: a.height
		}, t, "keyboard");
	}
	onPressStart(e) {
		if (this.cancelPress(), this.disabled || e.pointerType !== "touch" || !e.isPrimary || l.has(e)) return;
		l.add(e);
		let t = i.eventTarget(e);
		if (!t) return;
		let a = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			target: t,
			long: !1,
			timer: setTimeout(() => a.long = !0, s)
		};
		this.press = a;
	}
	onPressMove(e) {
		let t = this.press;
		t && t.id === e.pointerId && !t.long && Math.hypot(e.clientX - t.x, e.clientY - t.y) > o && this.cancelPress();
	}
	onPressEnd(e) {
		let t = this.press;
		t && t.id === e.pointerId && (this.cancelPress(), t.long && (this.suppressClickUntil = performance.now() + 600, setTimeout(() => this.showAt(t.x, t.y, t.target))));
	}
	cancelPress() {
		this.press && clearTimeout(this.press.timer), this.press = void 0;
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.cancelPress();
	}
	renderAnchor() {
		return e`<div class="target" part="target" @contextmenu=${this.onContextMenu} @keydown=${this.onKeydown}
        @pointerdown=${this.onPressStart} @pointermove=${this.onPressMove} @pointerup=${this.onPressEnd} @pointercancel=${this.onPressEnd}>
        <slot name="target"></slot>
      </div><span class="anchor" aria-hidden="true"></span>`;
	}
};
i("bk-menu-context", u);
export { u as BkMenuContext };
