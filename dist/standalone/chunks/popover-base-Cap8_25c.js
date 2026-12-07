import { a as e, n as t, t as n, u as r } from "./lit-D8x-qXgH.js";
import { t as i } from "./if-defined-z_20pBRr.js";
import { c as a, i as o, n as s, o as c, s as l, t as u, u as d } from "./anchor-CNX3nt2F.js";
import { n as f, t as p } from "./command-DsBfHD9-.js";
import { c as m, l as h, t as g } from "./i18n-D71puL-b.js";
import { i as _, r as v } from "./events-CslF_ewR.js";
import { n as y, t as b } from "./sheet-BFSt2x3d.js";
import { b as x, t as S, y as C } from "./styles-DasXxGNe.js";
// dist/internal/popover-base.js
h("en", "internal/popover-base", {
	close: "Close",
	content: "Content",
	dialog: "Dialog",
	menu: "Menu"
}), m("internal/popover-base", { de: () => import("./popover-base--B69vqWu.js") }), f();
var w = class extends n {
	static properties = {
		open: {
			type: Boolean,
			reflect: !0
		},
		placement: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		htmlFor: { attribute: "for" },
		sheet: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new g(this);
	fallbackNameKey = "dialog";
	trigger = null;
	popupRole = "dialog";
	openFocus = "content";
	stopAnchor;
	forTarget = null;
	openAtPointerDown = !1;
	restoreFocus = !1;
	skipFocusRestore = !1;
	get defaultSheet() {
		return "auto";
	}
	constructor() {
		super(), this.open = !1, this.placement = "bottom-start", this.sheet = this.defaultSheet, this.addEventListener("command", (e) => this.onCommand(e));
	}
	static styles = [
		S,
		x,
		C,
		y,
		r`
    :host { display: inline-block; vertical-align: middle; }
    /* A container can let the trigger fill its row: bk-nav sets grid for a menu among its items. */
    .anchor { display: var(--_bk-popover-anchor-display, inline-flex); vertical-align: middle; max-width: 100%; }
    .panel {
      --_bk-popup-bg: var(--bk-popover-bg);
      --_bk-popup-fg: var(--bk-popover-fg);
      --_bk-popup-border: var(--bk-popover-border);
      --_bk-popup-radius: var(--bk-popover-radius);
      --_bk-popup-shadow: var(--bk-popover-shadow);
      --_bk-popup-padding: var(--bk-popover-padding, var(--bk-space-3));
      --_bk-popup-offset: var(--bk-popover-offset);
      --_bk-popup-max-width: var(--bk-popover-max-width, var(--bk-popup-width-lg));
      --_bk-popup-max-height: var(--bk-popover-max-height, var(--bk-popup-height-lg));
      width: max-content;
      font-size: var(--bk-popover-font-size, var(--bk-text-md)); line-height: var(--bk-line-height-body);
    }
    .panel:focus { outline: none; }
    /* The bottom sheet: below --bk-sheet-below the panel rises from the bottom edge over a scrim. */
    .sheet-handle { display: none; }
    .panel[data-sheet]:popover-open { display: flex; flex-direction: column; }
    .panel[data-sheet] > :not(.sheet-handle) { min-block-size: 0; }
    .panel[data-sheet] .sheet-handle {
      flex: none; display: grid; place-items: center; min-block-size: var(--bk-target-min); margin-block-start: calc(-1 * var(--bk-space-2));
      cursor: grab; touch-action: none; user-select: none;
    }
    .sheet-handle::before {
      content: ""; inline-size: var(--bk-space-10); block-size: var(--bk-space-1); border-radius: var(--bk-radius-full);
      background: var(--bk-popover-sheet-handle-color, var(--bk-line-strong));
    }
    .panel[data-sheet].dragging { transition: none; }
  `
	];
	get panel() {
		return this.renderRoot?.querySelector(".panel") ?? null;
	}
	get anchorEl() {
		return this.renderRoot?.querySelector(".anchor") ?? null;
	}
	show() {
		this.open = !0;
	}
	hide() {
		this.open = !1;
	}
	toggle(e) {
		this.open = e ?? !this.open;
	}
	resolveFor() {
		let e = this.htmlFor ? this.getRootNode().getElementById?.(this.htmlFor) ?? null : null;
		e !== this.forTarget && (this.unlistenFor(), this.forTarget = e, e ? (e.addEventListener("pointerdown", this.onForPointerDown), e.addEventListener("click", this.onForClick), e.addEventListener("keydown", this.onForKeydown), e.addEventListener("pointerenter", this.onForEnter), e.addEventListener("pointerleave", this.onForLeave), this.trigger = e) : this.trigger && !this.trigger.assignedSlot && (this.trigger = null), this.syncTrigger());
	}
	unlistenFor() {
		let e = this.forTarget;
		e && (e.removeEventListener("pointerdown", this.onForPointerDown), e.removeEventListener("click", this.onForClick), e.removeEventListener("keydown", this.onForKeydown), e.removeEventListener("pointerenter", this.onForEnter), e.removeEventListener("pointerleave", this.onForLeave), a(e, {
			haspopup: null,
			expanded: null,
			controls: null
		}), this.forTarget = null);
	}
	onForPointerDown = () => this.onTriggerPointerDown();
	onForClick = (e) => this.onTriggerClick(e);
	onForKeydown = (e) => {
		this.onTriggerKeydown(e), this.escape(e);
	};
	onForEnter = (e) => this.onHoverPointer("trigger", !0, e);
	onForLeave = (e) => this.onHoverPointer("trigger", !1, e);
	connectedCallback() {
		super.connectedCallback(), this.htmlFor && this.resolveFor();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unlistenFor(), this.onClosed(), this.stopAnchor?.(), this.stopAnchor = void 0;
	}
	onSheetDown(e) {
		let t = this.panel;
		if (!t || e.button !== 0) return;
		let n = e.clientY, r = e.timeStamp;
		t.classList.add("dragging");
		let i = 0, a = (r) => {
			r.pointerId === e.pointerId && (i = Math.max(0, r.clientY - n), t.style.translate = `0 ${i}px`);
		}, o = (n) => {
			if (n.pointerId !== e.pointerId) return;
			window.removeEventListener("pointermove", a), window.removeEventListener("pointerup", o), window.removeEventListener("pointercancel", o), t.classList.remove("dragging");
			let s = i > 24 && i / Math.max(1, n.timeStamp - r) > .5, c = i > t.offsetHeight / 3;
			n.type === "pointerup" && (s || c) && this.hide(), t.style.translate = "";
		};
		window.addEventListener("pointermove", a), window.addEventListener("pointerup", o), window.addEventListener("pointercancel", o);
	}
	commandSource = null;
	commandPointerOpen;
	onCommandPointerDown = () => this.commandPointerOpen = this.open;
	onCommand(e) {
		let { command: t, source: n } = p(e), r = {
			"--show": "show",
			"show-popover": "show",
			"--hide": "hide",
			"hide-popover": "hide",
			"--toggle": "toggle",
			"toggle-popover": "toggle"
		}[t];
		if (!r) return;
		n && (!this.trigger || this.trigger === this.commandSource) && n !== this.forTarget && this.adoptCommandSource(n);
		let i = this.commandPointerOpen ?? this.open, a = this.commandPointerOpen === void 0;
		if (this.commandPointerOpen = void 0, r === "hide" || r === "toggle" && i) return this.hide();
		this.commandSource && d(this.commandSource) || (this.openFocus = a ? "first" : "panel", this.show());
	}
	adoptCommandSource(e) {
		this.commandSource !== e && (this.commandSource?.removeEventListener("pointerdown", this.onCommandPointerDown), this.commandSource && a(this.commandSource, {
			haspopup: null,
			expanded: null,
			controls: null
		}), this.commandSource = e, this.trigger = e, e.addEventListener("pointerdown", this.onCommandPointerDown));
	}
	updated(e) {
		if (super.updated(e), (e.has("htmlFor") || e.has("open") && this.open && this.htmlFor) && this.resolveFor(), !e.has("open")) return;
		let t = this.panel;
		if (t && this.isConnected) {
			if (this.open && !t.matches(":popover-open")) {
				this.skipFocusRestore = !1;
				let e = !this.manual && b(t, this.sheet);
				this.manual && t.removeAttribute("data-sheet"), e && (t.style.marginTop = "");
				try {
					t.showPopover(this.trigger ? { source: this.trigger } : void 0);
				} catch {
					t.showPopover();
				}
				if (this.stopAnchor?.(), this.stopAnchor = void 0, !e) {
					let e = this.forTarget ?? this.virtualAnchor() ?? this.commandSource ?? this.anchorEl;
					this.stopAnchor = u(t, e, {
						placement: this.placement,
						offset: c(t)
					});
				}
				this.syncTrigger(), this.onOpened(), this.manual || this.focusOnOpen(this.openFocus), this.openFocus = "content";
			} else !this.open && t.matches(":popover-open") && (t.hidePopover(), this.syncTrigger());
			this.open || this.onClosed();
		}
	}
	get manual() {
		return !1;
	}
	get triggerPassive() {
		return !1;
	}
	virtualAnchor() {
		return null;
	}
	onHoverPointer(e, t, n) {}
	onOpened() {}
	onClosed() {}
	focusOnOpen(e) {
		let t = [...this.querySelectorAll("*")].filter((e) => !this.trigger?.contains(e));
		for (let e of [...t.filter((e) => e.hasAttribute("autofocus")), ...t]) if (!(e.getAttribute("tabindex") === "-1" || e.disabled) && (e.focus({ preventScroll: !0 }), s(e, o()))) return;
	}
	syncTrigger() {
		let e = this.trigger;
		if (!e) return;
		let t = this.panel?.querySelector("slot:not([name])")?.assignedElements() ?? null;
		this.triggerPassive ? a(e, {
			haspopup: null,
			expanded: null,
			controls: null,
			details: t
		}) : a(e, {
			haspopup: this.popupRole,
			expanded: this.open,
			controls: t,
			details: null
		});
		let n = this.panel;
		n && "ariaLabelledByElements" in n && (n.ariaLabelledByElements = this.label ? null : [e]);
	}
	async onTriggerSlot(e) {
		let t = e.target.assignedElements()[0] ?? null;
		this.forTarget || t === this.trigger || (this.trigger && a(this.trigger, {
			haspopup: null,
			expanded: null,
			controls: null
		}), this.trigger = t, this.requestUpdate(), await l(t), this.trigger === t && this.syncTrigger());
	}
	onTriggerPointerDown() {
		this.openAtPointerDown = this.open;
	}
	onTriggerClick(e) {
		if (this.triggerPassive || !this.trigger || !e.composedPath().includes(this.trigger)) return;
		let t = e.detail > 0 ? this.openAtPointerDown : this.open;
		this.openAtPointerDown = !1, t ? this.hide() : d(this.trigger) || (this.openFocus = e.detail === 0 ? "first" : "panel", this.show());
	}
	get focusReturn() {
		return this.trigger;
	}
	focusInPanel() {
		let e = o();
		return s(this, e) && !s(this.trigger, e);
	}
	onTriggerKeydown(e) {}
	onPanelKeydown(e) {}
	escape(e) {
		e.key !== "Escape" || e.defaultPrevented || e.isComposing || !this.open || this.manual || (e.preventDefault(), this.hide());
	}
	onBeforeToggle(e) {
		e.newState === "closed" && (this.restoreFocus = !this.skipFocusRestore && this.focusInPanel(), this.skipFocusRestore = !1);
	}
	onToggle(e) {
		if (e.newState === "open") {
			v(this, "open"), _(this, !0);
			return;
		}
		this.stopAnchor?.(), this.stopAnchor = void 0, this.open &&= !1, this.syncTrigger();
		let t = this.focusReturn;
		this.restoreFocus && !s(t, o()) && t?.focus(), this.restoreFocus = !1, v(this, "close"), _(this, !1);
	}
	get panelPart() {
		return "panel";
	}
	renderAnchor() {
		return e`<span class="anchor" part="anchor" @pointerdown=${this.onTriggerPointerDown} @click=${this.onTriggerClick}
        @pointerenter=${(e) => this.onHoverPointer("trigger", !0, e)} @pointerleave=${(e) => this.onHoverPointer("trigger", !1, e)}
        @keydown=${(e) => {
			this.onTriggerKeydown(e), this.escape(e);
		}}><slot name="trigger" @slotchange=${this.onTriggerSlot}></slot></span>`;
	}
	render() {
		return e`${this.renderAnchor()}
      <div class="panel" part=${this.panelPart} popover=${this.manual ? "manual" : "auto"} role=${this.popupRole} tabindex="-1"
          aria-label=${i(this.label || (this.trigger ? void 0 : this.i18n.t(this.fallbackNameKey)))} aria-orientation=${this.popupRole === "menu" ? "vertical" : t}
          @beforetoggle=${this.onBeforeToggle} @toggle=${this.onToggle} @keydown=${(e) => {
			this.onPanelKeydown(e), this.escape(e);
		}}
          @pointerenter=${(e) => this.onHoverPointer("panel", !0, e)} @pointerleave=${(e) => this.onHoverPointer("panel", !1, e)}
          @mousedown=${(e) => this.onPanelMouseDown(e)}>
        <div class="sheet-handle" aria-hidden="true" @pointerdown=${this.onSheetDown}></div>
        ${this.renderPanel()}
      </div>
      ${this.renderExtra()}`;
	}
	onPanelMouseDown(e) {}
	renderExtra() {
		return t;
	}
	renderPanel() {
		return e`<slot></slot>`;
	}
};
export { w as t };
