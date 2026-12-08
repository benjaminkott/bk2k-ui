import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/i18n-C25ICsGB.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { a as i, i as a, s as o, t as s } from "./chunks/anchor-CNX3nt2F.js";
import { t as c } from "./chunks/define-CbD8c8_C.js";
import { i as l } from "./chunks/resolve-length-CoBb_GtV.js";
import { t as u } from "./chunks/styles-3vLLuSM_.js";
import { l as d, t as f } from "./chunks/shortcuts-D7-yA44n.js";
import "./bk-kbd.js";
// dist/components/bk-tooltip.js
var p = 100, m = 300, h = null, g = 0, _ = (e) => e instanceof Element ? e.getAttribute("aria-hidden") === "true" ? "" : [...e.childNodes].map(_).join("") : e.nodeType === Node.TEXT_NODE ? e.textContent ?? "" : "", v = class extends n {
	static properties = {
		content: {},
		shortcut: {},
		for: { reflect: !0 },
		placement: {
			reflect: !0,
			useDefault: !0
		},
		delay: { type: Number },
		open: {
			type: Boolean,
			reflect: !0
		}
	};
	target = null;
	listenEl = null;
	described = null;
	showTimer;
	hideTimer;
	stopAnchor;
	constructor() {
		super(), this.content = "", this.placement = "top", this.delay = 400, this.open = !1;
	}
	static styles = [u, r`
    :host { display: inline-flex; vertical-align: middle; }
    :host([for]) { display: contents; }
    :host([for]) .anchor { display: none; }
    .anchor { display: inline-flex; max-width: 100%; }
    .tip {
      box-sizing: border-box; margin: 0; padding: var(--bk-tooltip-padding, var(--bk-space-1) var(--bk-space-2)); width: max-content;
      max-width: min(var(--bk-tooltip-max-width, var(--bk-popup-width-sm)), calc(100vw - 2 * var(--bk-space-2))); overflow: visible;
      background: var(--bk-tooltip-bg, var(--bk-text)); color: var(--bk-tooltip-fg, var(--bk-surface));
      border: var(--bk-border-width) solid transparent; border-radius: var(--bk-tooltip-radius, var(--bk-radius-sm));
      box-shadow: var(--bk-tooltip-shadow, var(--bk-layer-overlay-shadow));
      font-family: var(--bk-font); font-size: var(--bk-tooltip-font-size, var(--bk-text-xs));
      font-weight: var(--bk-tooltip-font-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-tight);
      text-align: start; overflow-wrap: break-word; white-space: normal;
      --_bk-tooltip-from: 0 var(--bk-space-0);
      opacity: 0; translate: var(--_bk-tooltip-from);
      transition: opacity var(--bk-duration-fast) var(--bk-ease), translate var(--bk-duration-fast) var(--bk-ease),
        overlay var(--bk-duration-fast) allow-discrete, display var(--bk-duration-fast) allow-discrete;
    }
    .keys { margin-inline-start: var(--bk-space-1-5); vertical-align: middle; --bk-kbd-bg: transparent; --bk-kbd-fg: inherit; --bk-kbd-border: currentColor; }
    .tip[data-side="bottom"] { --_bk-tooltip-from: 0 calc(-1 * var(--bk-space-0)); }
    .tip[data-side="left"] { --_bk-tooltip-from: var(--bk-space-0) 0; }
    .tip[data-side="right"] { --_bk-tooltip-from: calc(-1 * var(--bk-space-0)) 0; }
    .tip:popover-open { opacity: 1; translate: 0 0; }
    @starting-style { .tip:popover-open { opacity: 0; translate: var(--_bk-tooltip-from); } }
    @media (forced-colors: active) { .tip { border-color: CanvasText; } }
  `];
	get tip() {
		return this.renderRoot?.querySelector(".tip") ?? null;
	}
	get anchorEl() {
		return this.renderRoot?.querySelector(".anchor") ?? null;
	}
	show() {
		this.target && i(this.target).getAttribute("aria-expanded") === "true" || (clearTimeout(this.showTimer), clearTimeout(this.hideTimer), this.open = !0);
	}
	hide() {
		clearTimeout(this.showTimer), clearTimeout(this.hideTimer), this.open = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.resolveTarget();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.hide(), this.unbind(), this.stopAnchor?.(), this.stopAnchor = void 0, document.removeEventListener("keydown", this.onDocKeydown, !0), h === this && (h = null);
	}
	firstUpdated() {
		this.resolveTarget();
	}
	updated(e) {
		if (e.has("for") && this.resolveTarget(), (e.has("content") || e.has("shortcut")) && this.target && this.describe(), !e.has("open")) return;
		let t = this.tip;
		if (t && this.isConnected) {
			if (this.open && !t.matches(":popover-open")) {
				h && h !== this && h.hide(), h = this, t.showPopover();
				let e = this.for ? this.target : this.anchorEl;
				e && (this.stopAnchor = s(t, e, {
					placement: this.placement,
					offset: l(t, "var(--bk-tooltip-offset, var(--bk-space-1-5))", 6)
				})), document.addEventListener("keydown", this.onDocKeydown, !0);
			} else !this.open && t.matches(":popover-open") && (t.hidePopover(), this.stopAnchor?.(), this.stopAnchor = void 0, document.removeEventListener("keydown", this.onDocKeydown, !0), g = Date.now(), h === this && (h = null));
		}
	}
	resolveTarget() {
		let e = null;
		e = this.for ? this.getRootNode().getElementById?.(this.for) ?? null : this.renderRoot?.querySelector("slot:not([name])")?.assignedElements()[0] ?? null;
		let t = this.for ? e : this.anchorEl;
		if (e === this.target && t === this.listenEl) return;
		this.unbind(), this.target = e, this.listenEl = e ? t : null;
		let n = this.listenEl;
		n && (n.addEventListener("pointerenter", this.onEnter), n.addEventListener("pointerleave", this.onLeave), n.addEventListener("pointerdown", this.onPointerDown), n.addEventListener("keydown", this.onTargetKeydown), n.addEventListener("focusin", this.onFocusIn), n.addEventListener("focusout", this.onFocusOut)), e && o(e).then(() => this.target === e && this.describe());
	}
	unbind() {
		let e = this.listenEl;
		if (e && (e.removeEventListener("pointerenter", this.onEnter), e.removeEventListener("pointerleave", this.onLeave), e.removeEventListener("pointerdown", this.onPointerDown), e.removeEventListener("keydown", this.onTargetKeydown), e.removeEventListener("focusin", this.onFocusIn), e.removeEventListener("focusout", this.onFocusOut)), this.described) {
			let { el: e, forwarding: t, description: n, title: r } = this.described;
			t ? e.forwardAria({
				description: null,
				hideTitle: !1
			}) : (e.ariaDescription = n, r !== null && e.setAttribute("title", r)), this.described = null;
		}
		this.listenEl = null, this.target = null;
	}
	get text() {
		let e = [...this.children].filter((e) => e.slot === "content").map(_).join(" ");
		return (this.content || e).replace(/\s+/g, " ").trim();
	}
	describe() {
		if (!this.target) return;
		let e = this.target, t = i(e), n = typeof e.forwardAria == "function", r = n ? e : t;
		this.described && this.described.el === r || (this.described = {
			el: r,
			forwarding: n,
			description: t.ariaDescription,
			title: t.getAttribute("title")
		}, n || t.removeAttribute("title"));
		let a = this.text, o = (t.getAttribute("aria-label") ?? "").trim(), s = a && a.toLowerCase() !== o.toLowerCase() ? a : n ? null : this.described.description;
		n ? e.forwardAria({
			description: s,
			hideTitle: !0
		}) : t.ariaDescription = s, this.shortcut && d(this.shortcut) && t.setAttribute("aria-keyshortcuts", f(this.shortcut));
	}
	onEnter = (e) => {
		if (e.pointerType === "touch" || (clearTimeout(this.hideTimer), this.open)) return;
		clearTimeout(this.showTimer);
		let t = Date.now() - g < m || h !== null && h !== this;
		this.showTimer = setTimeout(() => this.show(), t ? 0 : this.delay);
	};
	onLeave = (e) => {
		e.pointerType !== "touch" && (clearTimeout(this.showTimer), this.scheduleHide());
	};
	onPointerDown = () => this.hide();
	onTargetKeydown = (e) => {
		[
			"Enter",
			" ",
			"ArrowDown",
			"ArrowUp"
		].includes(e.key) && this.target && i(this.target).hasAttribute("aria-haspopup") && this.hide();
	};
	onFocusIn = () => {
		a()?.matches(":focus-visible") && this.show();
	};
	onFocusOut = () => this.hide();
	onDocKeydown = (e) => {
		e.key === "Escape" && this.open && (e.preventDefault(), this.hide());
	};
	scheduleHide() {
		clearTimeout(this.hideTimer), this.hideTimer = setTimeout(() => this.hide(), p);
	}
	onTipEnter = () => clearTimeout(this.hideTimer);
	onTipLeave = () => this.scheduleHide();
	render() {
		return e`<span class="anchor" part="anchor"><slot @slotchange=${() => this.resolveTarget()}></slot></span>
      <div class="tip" part="tooltip" popover="manual" role="tooltip" @pointerenter=${this.onTipEnter} @pointerleave=${this.onTipLeave}>
        <slot name="content" @slotchange=${() => this.describe()}>${this.content}</slot>${this.shortcut ? e`<bk-kbd class="keys" size="sm" keys=${d(this.shortcut) ? this.shortcut : t} shortcut=${d(this.shortcut) ? t : this.shortcut} aria-hidden="true"></bk-kbd>` : t}
      </div>`;
	}
};
c("bk-tooltip", v);
export { v as BkTooltip };
