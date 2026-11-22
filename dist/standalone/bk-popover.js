import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/if-defined-V0NKH5eD.js";
import { a as o, c as s, n as c, o as l, r as u, s as d, t as f } from "./chunks/anchor-C9wLKZen.js";
import { t as p } from "./chunks/i18n-1ETkcsDi.js";
import { i as m, r as h } from "./chunks/events-DQ4e9cPN.js";
import { d as g, f as _, t as v } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-popover.js
var y = class extends e {
	static properties = {
		open: {
			type: Boolean,
			reflect: !0
		},
		placement: { reflect: !0 },
		label: {}
	};
	i18n = new p(this);
	fallbackNameKey = "dialog";
	trigger = null;
	popupRole = "dialog";
	openFocus = "content";
	stopAnchor;
	openAtPointerDown = !1;
	restoreFocus = !1;
	skipFocusRestore = !1;
	constructor() {
		super(), this.open = !1, this.placement = "bottom-start";
	}
	static styles = [
		v,
		_,
		g,
		t`
    :host { display: inline-block; vertical-align: middle; }
    .anchor { display: inline-flex; vertical-align: middle; max-width: 100%; }
    .panel {
      --_popup-bg: var(--bk-popover-bg);
      --_popup-fg: var(--bk-popover-fg);
      --_popup-border: var(--bk-popover-border);
      --_popup-radius: var(--bk-popover-radius);
      --_popup-shadow: var(--bk-popover-shadow);
      --_popup-padding: var(--bk-popover-padding, var(--bk-space-3));
      --_popup-offset: var(--bk-popover-offset);
      --_popup-max-width: var(--bk-popover-max-width, var(--bk-popup-width-lg));
      --_popup-max-height: var(--bk-popover-max-height, var(--bk-popup-height-lg));
      width: max-content;
      font-size: var(--bk-popover-font-size, var(--bk-text-md)); line-height: var(--bk-leading);
    }
    .panel:focus { outline: none; }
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
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopAnchor?.(), this.stopAnchor = void 0;
	}
	updated(e) {
		if (super.updated(e), !e.has("open")) return;
		let t = this.panel;
		if (t && this.isConnected) {
			if (this.open && !t.matches(":popover-open")) {
				this.skipFocusRestore = !1;
				try {
					t.showPopover(this.trigger ? { source: this.trigger } : void 0);
				} catch {
					t.showPopover();
				}
				this.stopAnchor?.(), this.stopAnchor = f(t, this.anchorEl, {
					placement: this.placement,
					offset: o(t)
				}), this.syncTrigger(), this.focusOnOpen(this.openFocus), this.openFocus = "content";
			} else !this.open && t.matches(":popover-open") && (t.hidePopover(), this.syncTrigger());
		}
	}
	focusOnOpen(e) {
		let t = [...this.querySelectorAll("*")].filter((e) => !this.trigger?.contains(e));
		for (let e of [...t.filter((e) => e.hasAttribute("autofocus")), ...t]) if (!(e.getAttribute("tabindex") === "-1" || e.disabled) && (e.focus({ preventScroll: !0 }), c(e, u()))) return;
	}
	syncTrigger() {
		let e = this.trigger;
		if (!e) return;
		d(e, {
			haspopup: this.popupRole,
			expanded: this.open
		});
		let t = this.panel;
		t && "ariaLabelledByElements" in t && (t.ariaLabelledByElements = this.label ? null : [e]);
	}
	async onTriggerSlot(e) {
		let t = e.target.assignedElements()[0] ?? null;
		t !== this.trigger && (this.trigger && d(this.trigger, {
			haspopup: null,
			expanded: null
		}), this.trigger = t, this.requestUpdate(), await l(t), this.trigger === t && this.syncTrigger());
	}
	onTriggerPointerDown() {
		this.openAtPointerDown = this.open;
	}
	onTriggerClick(e) {
		if (!this.trigger || !e.composedPath().includes(this.trigger)) return;
		let t = e.detail > 0 ? this.openAtPointerDown : this.open;
		this.openAtPointerDown = !1, t ? this.hide() : s(this.trigger) || (this.openFocus = e.detail === 0 ? "first" : "panel", this.show());
	}
	get focusReturn() {
		return this.trigger;
	}
	focusInPanel() {
		let e = u();
		return c(this, e) && !c(this.trigger, e);
	}
	onTriggerKeydown(e) {}
	onPanelKeydown(e) {}
	onBeforeToggle(e) {
		e.newState === "closed" && (this.restoreFocus = !this.skipFocusRestore && this.focusInPanel(), this.skipFocusRestore = !1);
	}
	onToggle(e) {
		if (e.newState === "open") {
			h(this, "open"), m(this, !0);
			return;
		}
		this.stopAnchor?.(), this.stopAnchor = void 0, this.open &&= !1, this.syncTrigger();
		let t = this.focusReturn;
		this.restoreFocus && !c(t, u()) && t?.focus(), this.restoreFocus = !1, h(this, "close"), m(this, !1);
	}
	get panelPart() {
		return "panel";
	}
	renderAnchor() {
		return n`<span class="anchor" part="anchor" @pointerdown=${this.onTriggerPointerDown} @click=${this.onTriggerClick}
        @keydown=${(e) => this.onTriggerKeydown(e)}><slot name="trigger" @slotchange=${this.onTriggerSlot}></slot></span>`;
	}
	render() {
		return n`${this.renderAnchor()}
      <div class="panel" part=${this.panelPart} popover="auto" role=${this.popupRole} tabindex="-1"
          aria-label=${a(this.label || (this.trigger ? void 0 : this.i18n.t(this.fallbackNameKey)))} aria-orientation=${this.popupRole === "menu" ? "vertical" : r}
          @beforetoggle=${this.onBeforeToggle} @toggle=${this.onToggle} @keydown=${(e) => this.onPanelKeydown(e)}>
        ${this.renderPanel()}
      </div>`;
	}
	renderPanel() {
		return n`<slot></slot>`;
	}
};
i("bk-popover", y);
export { y as BkPopover };
