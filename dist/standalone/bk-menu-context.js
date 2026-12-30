import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/slots-Czs52KPS.js";
import "./chunks/command-DroMwB4P.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/sheet-Cq4aw3kI.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/popover-base-Cc4mOS0M.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/shortcuts-DSDQJ3EG.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DfJsbqp7.js";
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
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/bk-input-text-D6gLJV-J.js";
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
import "./chunks/match-BR7lDvXv.js";
import "./chunks/options-DRo51mf9.js";
import "./chunks/scroll-BpNiWY0n.js";
import { a as e, u as t } from "./chunks/lit-CE6ENMV5.js";
import { i, n } from "./chunks/anchor-C2IuVVOp.js";
import { t as r } from "./chunks/define-Bsyxro1s.js";
import { BkMenu as a } from "./bk-menu.js";
import "./chunks/keyboard-BhYZd5Hm.js";
import { c, l } from "./chunks/i18n-CkStqZHT.js";
// dist/i18n/parts/load/components/bk-menu-context.js
l("en", "components/bk-menu-context", {
	close: "Close",
	contextMenu: "Context menu"
}), c("components/bk-menu-context", { de: () => import("./chunks/bk-menu-context-CnGe9cTb.js") });
// dist/components/bk-menu-context.js
var o = 500, s = 10, u = /* @__PURE__ */ new WeakSet(), d = class r extends a {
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
	async showAt(e, t, i = null) {
		let n = this.getBoundingClientRect();
		await this.openAt({
			x: e - n.left,
			y: t - n.top,
			width: 0,
			height: 0
		}, i, "pointer");
	}
	async openAt(e, t, n) {
		if (this.disabled) return;
		let r = i();
		if (this.open) {
			this.skipFocusRestore = !0;
			let e = new Promise((e) => this.addEventListener("close", e, { once: !0 }));
			this.hide(), await e;
		} else this.returnTo = r instanceof HTMLElement && r !== document.body ? r : null;
		await this.updateComplete;
		let a = this.point.style;
		a.insetInlineStart = "auto", a.left = `${e.x}px`, a.top = `${e.y}px`, a.width = `${e.width}px`, a.height = `${e.height}px`, this.panel.dataset.at = n, this.contextTarget = t, this.placed = !0, this.openFocus = n === "keyboard" ? "first" : "panel", this.show();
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
		let e = i();
		return n(this, e) && !this.inTarget(e);
	}
	inTarget(e) {
		let t = this.renderRoot?.querySelector(".target");
		for (let i of t?.querySelector("slot")?.assignedElements({ flatten: !0 }) ?? []) if (n(i, e)) return !0;
		return !1;
	}
	static eventTarget(e) {
		return e.target instanceof Element ? e.target : null;
	}
	onContextMenu(e) {
		if (this.disabled || e.defaultPrevented || (e.preventDefault(), performance.now() - this.keyOpenedAt < 1e3)) return;
		let t = r.eventTarget(e);
		this.press ? this.press.long = !0 : this.showAt(e.clientX, e.clientY, t);
	}
	onKeydown(e) {
		if (this.disabled || e.defaultPrevented || e.key !== "ContextMenu" && (e.key !== "F10" || !e.shiftKey || e.ctrlKey || e.altKey || e.metaKey)) return;
		let t = r.eventTarget(e);
		if (!t) return;
		e.preventDefault(), e.stopPropagation(), this.keyOpenedAt = performance.now();
		let i = t.getBoundingClientRect(), n = this.getBoundingClientRect();
		this.openAt({
			x: i.left - n.left,
			y: i.top - n.top,
			width: i.width,
			height: i.height
		}, t, "keyboard");
	}
	onPressStart(e) {
		if (this.cancelPress(), this.disabled || e.pointerType !== "touch" || !e.isPrimary || u.has(e)) return;
		u.add(e);
		let t = r.eventTarget(e);
		if (!t) return;
		let i = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			target: t,
			long: !1,
			timer: setTimeout(() => i.long = !0, o)
		};
		this.press = i;
	}
	onPressMove(e) {
		let t = this.press;
		t && t.id === e.pointerId && !t.long && Math.hypot(e.clientX - t.x, e.clientY - t.y) > s && this.cancelPress();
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
r("bk-menu-context", d);
export { d as BkMenuContext };
