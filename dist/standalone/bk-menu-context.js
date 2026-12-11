import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/slots-KIBWtW6G.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/sheet-BFSt2x3d.js";
import "./chunks/styles-R5Ao6OjN.js";
import "./chunks/popover-base-4Zow1MQ8.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-CQXAArPQ.js";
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
import "./chunks/form-control-D2cms1F3.js";
import "./chunks/text-field-Dme1Jil3.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/search-Cm9mOqRy.js";
import "./chunks/visibility-DFNni3bx.js";
import "./chunks/visibility-off-urFZQ4oB.js";
import "./chunks/bk-input-text-72ktbGoK.js";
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
import "./chunks/options-Db1QT79W.js";
import "./chunks/scroll-CB6-StUs.js";
import { a as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { i as n, n as r } from "./chunks/anchor-CNX3nt2F.js";
import { t as i } from "./chunks/define-DLf_4gxE.js";
import { BkMenu as a } from "./bk-menu.js";
import "./chunks/keyboard-Cq9klEyN.js";
import { c as o, l as s } from "./chunks/i18n-C25ICsGB.js";
// dist/i18n/parts/load/components/bk-menu-context.js
s("en", "components/bk-menu-context", {
	close: "Close",
	contextMenu: "Context menu"
}), o("components/bk-menu-context", { de: () => import("./chunks/bk-menu-context-Cc1kBhlZ.js") });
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
