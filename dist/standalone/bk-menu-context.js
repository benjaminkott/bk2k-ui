import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/first-focus-BWNeTXOY.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/sheet-cM8QaBrB.js";
import "./chunks/popover-base-ydYDYvvm.js";
import "./chunks/parts-Dij-JSZL.js";
import "./bk-menu-item.js";
import "./bk-menu-label.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-divider.js";
import "./bk-menu-list.js";
import "./chunks/hue-D0axTeYX.js";
import "./bk-status-dot.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-BRBqYx2-.js";
import "./chunks/options-hw-b8Pkl.js";
import { K as e, c as t, ct as n, it as r } from "./chunks/base-s3v2ML2a.js";
import { H as i, W as a } from "./chunks/common-_JV9Pund.js";
import { t as o } from "./chunks/bk-menu-dcihBUdy.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
// dist/i18n/parts/en/components/bk-menu-context.js
t("en", "components/bk-menu-context", {
	close: "Close",
	contextMenu: "Context menu"
});
// dist/components/bk-menu-context.js
var s = 500, c = 10, l = /* @__PURE__ */ new WeakSet(), u = class e extends o {
	static properties = {
		...o.properties,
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
	static styles = [...o.styles, n`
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
	async openAt(e, t, n) {
		if (this.disabled) return;
		let r = a();
		if (this.open) {
			this.skipFocusRestore = !0;
			let e = new Promise((e) => this.addEventListener("close", e, { once: !0 }));
			this.hide(), await e;
		} else this.returnTo = r instanceof HTMLElement && r !== document.body ? r : null;
		await this.updateComplete;
		let i = this.point.style;
		i.insetInlineStart = "auto", i.left = `${e.x}px`, i.top = `${e.y}px`, i.width = `${e.width}px`, i.height = `${e.height}px`, this.panel.dataset.at = n, this.contextTarget = t, this.placed = !0, this.openFocus = n === "keyboard" ? "first" : "panel", this.show();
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
		return i(this, e) && !this.inTarget(e);
	}
	inTarget(e) {
		let t = this.renderRoot?.querySelector(".target");
		for (let n of t?.querySelector("slot")?.assignedElements({ flatten: !0 }) ?? []) if (i(n, e)) return !0;
		return !1;
	}
	static eventTarget(e) {
		return e.target instanceof Element ? e.target : null;
	}
	onContextMenu(t) {
		if (this.disabled || t.defaultPrevented || (t.preventDefault(), performance.now() - this.keyOpenedAt < 1e3)) return;
		let n = e.eventTarget(t);
		this.press ? this.press.long = !0 : this.showAt(t.clientX, t.clientY, n);
	}
	onKeydown(t) {
		if (this.disabled || t.defaultPrevented || t.key !== "ContextMenu" && (t.key !== "F10" || !t.shiftKey || t.ctrlKey || t.altKey || t.metaKey)) return;
		let n = e.eventTarget(t);
		if (!n) return;
		t.preventDefault(), t.stopPropagation(), this.keyOpenedAt = performance.now();
		let r = n.getBoundingClientRect(), i = this.getBoundingClientRect();
		this.openAt({
			x: r.left - i.left,
			y: r.top - i.top,
			width: r.width,
			height: r.height
		}, n, "keyboard");
	}
	onPressStart(t) {
		if (this.cancelPress(), this.disabled || t.pointerType !== "touch" || !t.isPrimary || l.has(t)) return;
		l.add(t);
		let n = e.eventTarget(t);
		if (!n) return;
		let r = {
			id: t.pointerId,
			x: t.clientX,
			y: t.clientY,
			target: n,
			long: !1,
			timer: setTimeout(() => r.long = !0, s)
		};
		this.press = r;
	}
	onPressMove(e) {
		let t = this.press;
		t && t.id === e.pointerId && !t.long && Math.hypot(e.clientX - t.x, e.clientY - t.y) > c && this.cancelPress();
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
		return r`<div class="target" part="target" @contextmenu=${this.onContextMenu} @keydown=${this.onKeydown}
        @pointerdown=${this.onPressStart} @pointermove=${this.onPressMove} @pointerup=${this.onPressEnd} @pointercancel=${this.onPressEnd}>
        <slot name="target"></slot>
      </div><span class="anchor" aria-hidden="true"></span>`;
	}
};
e("bk-menu-context", u);
export { u as BkMenuContext };
