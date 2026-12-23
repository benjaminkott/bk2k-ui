import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/command-rZlbOYA9.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/sheet-Bmfw20qP.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/popover-base-D8paZPxD.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/shortcuts-B95c3xJg.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/bk-icon-S07KCBiH.js";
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
import "./bk-menu-item.js";
import "./bk-menu-label.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-divider.js";
import "./bk-menu-list.js";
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
import "./chunks/search-Chl_61WE.js";
import "./chunks/stop-BcX0bdO0.js";
import "./chunks/visibility-CJ-I0AYq.js";
import "./chunks/visibility-off-BhBOA_mj.js";
import "./chunks/bk-input-text-Cxm3jutJ.js";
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
import "./chunks/match-DAlKN8fk.js";
import "./chunks/options-CC4ffUE9.js";
import "./chunks/scroll-CoHdMkkf.js";
import { a as e, u as t } from "./chunks/lit-DhzMfPbw.js";
import { i as n, n as r } from "./chunks/anchor-CTm-xIGo.js";
import { t as i } from "./chunks/define-C0eNrWwq.js";
import { BkMenu as a } from "./bk-menu.js";
import "./chunks/keyboard-C9VW1h89.js";
import { c as o, l as s } from "./chunks/i18n-Bmm0-lrE.js";
// dist/i18n/parts/load/components/bk-menu-context.js
s("en", "components/bk-menu-context", {
	close: "Close",
	contextMenu: "Context menu"
}), o("components/bk-menu-context", { de: () => import("./chunks/bk-menu-context-CkUBUYU_.js") });
// dist/components/bk-menu-context.js
var c = 500, l = 10, u = /* @__PURE__ */ new WeakSet(), d = class i extends a {
	static properties = {
		...a.properties,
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
	static styles = [...a.styles, t`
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
	async showAt(e, t, n = null) {
		let r = this.getBoundingClientRect();
		await this.openAt({
			x: e - r.left,
			y: t - r.top,
			width: 0,
			height: 0
		}, n, "pointer");
	}
	async openAt(e, t, r) {
		if (this.disabled) return;
		let i = n();
		if (this.open) {
			this.skipFocusRestore = !0;
			let e = new Promise((e) => this.addEventListener("close", e, { once: !0 }));
			this.hide(), await e;
		} else this.returnTo = i instanceof HTMLElement && i !== document.body ? i : null;
		await this.updateComplete;
		let a = this.point.style;
		a.insetInlineStart = "auto", a.left = `${e.x}px`, a.top = `${e.y}px`, a.width = `${e.width}px`, a.height = `${e.height}px`, this.panel.dataset.at = r, this.contextTarget = t, this.placed = !0, this.openFocus = r === "keyboard" ? "first" : "panel", this.show();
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
		let e = n();
		return r(this, e) && !this.inTarget(e);
	}
	inTarget(e) {
		let t = this.renderRoot?.querySelector(".target");
		for (let n of t?.querySelector("slot")?.assignedElements({ flatten: !0 }) ?? []) if (r(n, e)) return !0;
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
		let n = t.getBoundingClientRect(), r = this.getBoundingClientRect();
		this.openAt({
			x: n.left - r.left,
			y: n.top - r.top,
			width: n.width,
			height: n.height
		}, t, "keyboard");
	}
	onPressStart(e) {
		if (this.cancelPress(), this.disabled || e.pointerType !== "touch" || !e.isPrimary || u.has(e)) return;
		u.add(e);
		let t = i.eventTarget(e);
		if (!t) return;
		let n = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			target: t,
			long: !1,
			timer: setTimeout(() => n.long = !0, c)
		};
		this.press = n;
	}
	onPressMove(e) {
		let t = this.press;
		t && t.id === e.pointerId && !t.long && Math.hypot(e.clientX - t.x, e.clientY - t.y) > l && this.cancelPress();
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
i("bk-menu-context", d);
export { d as BkMenuContext };
