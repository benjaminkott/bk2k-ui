import { p as e, t, u as n } from "./chunks/define-D5nfJz_H.js";
import { i as r, n as i } from "./chunks/anchor-Dbe8msvi.js";
import { BkMenu as a } from "./bk-menu.js";
// dist/components/bk-menu-context.js
var o = 500, s = 10, c = /* @__PURE__ */ new WeakSet(), l = class t extends a {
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
	keyOpenedAt = -Infinity;
	press;
	suppressClickUntil = 0;
	constructor() {
		super(), this.disabled = !1, this.fallbackNameKey = "contextMenu", this.sheet = "never", this.addEventListener("click", (e) => {
			performance.now() > this.suppressClickUntil || (this.suppressClickUntil = 0, e.preventDefault(), e.stopImmediatePropagation());
		}, { capture: !0 }), this.addEventListener("contextmenu", (e) => {
			this.panel && e.composedPath().includes(this.panel) && e.preventDefault();
		});
	}
	static styles = [...a.styles, e`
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
		let i = r();
		if (this.open) {
			this.skipFocusRestore = !0;
			let e = new Promise((e) => this.addEventListener("close", e, { once: !0 }));
			this.hide(), await e;
		} else this.returnTo = i instanceof HTMLElement && i !== document.body ? i : null;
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
		let e = r();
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
	onContextMenu(e) {
		if (this.disabled || e.defaultPrevented || (e.preventDefault(), performance.now() - this.keyOpenedAt < 1e3)) return;
		let n = t.eventTarget(e);
		this.press ? this.press.long = !0 : this.showAt(e.clientX, e.clientY, n);
	}
	onKeydown(e) {
		if (this.disabled || e.defaultPrevented || e.key !== "ContextMenu" && (e.key !== "F10" || !e.shiftKey || e.ctrlKey || e.altKey || e.metaKey)) return;
		let n = t.eventTarget(e);
		if (!n) return;
		e.preventDefault(), e.stopPropagation(), this.keyOpenedAt = performance.now();
		let r = n.getBoundingClientRect(), i = this.getBoundingClientRect();
		this.openAt({
			x: r.left - i.left,
			y: r.top - i.top,
			width: r.width,
			height: r.height
		}, n, "keyboard");
	}
	onPressStart(e) {
		if (this.cancelPress(), this.disabled || e.pointerType !== "touch" || !e.isPrimary || c.has(e)) return;
		c.add(e);
		let n = t.eventTarget(e);
		if (!n) return;
		let r = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			target: n,
			long: !1,
			timer: setTimeout(() => r.long = !0, o)
		};
		this.press = r;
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
		return n`<div class="target" part="target" @contextmenu=${this.onContextMenu} @keydown=${this.onKeydown}
        @pointerdown=${this.onPressStart} @pointermove=${this.onPressMove} @pointerup=${this.onPressEnd} @pointercancel=${this.onPressEnd}>
        <slot name="target"></slot>
      </div><span class="anchor" aria-hidden="true"></span>`;
	}
};
t("bk-menu-context", l);
export { l as BkMenuContext };
