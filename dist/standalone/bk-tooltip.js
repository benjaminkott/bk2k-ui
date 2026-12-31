import "./chunks/tokens-B-dk20vn.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/i18n-B_REup1t.js";
import { a as e, n as t, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as r } from "./chunks/define-DGRS8iyw.js";
import { a, o, s, u as c } from "./chunks/anchor-D-2u6MTc.js";
import { t as l } from "./chunks/styles-BzahBZEO.js";
import { n, u as d } from "./chunks/shortcuts-CDgliryp.js";
import "./bk-kbd.js";
// dist/components/bk-tooltip.js
var f = 100, p = 300, m = null, h = 0, g = (e) => e instanceof Element ? e.getAttribute("aria-hidden") === "true" ? "" : [...e.childNodes].map(g).join("") : e.nodeType === Node.TEXT_NODE ? e.textContent ?? "" : "", _ = class extends i {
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
	static styles = [l, u`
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
		this.target && o(this.target).getAttribute("aria-expanded") === "true" || (clearTimeout(this.showTimer), clearTimeout(this.hideTimer), this.open = !0);
	}
	hide() {
		clearTimeout(this.showTimer), clearTimeout(this.hideTimer), this.open = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.resolveTarget();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.hide(), this.unbind(), this.stopAnchor?.(), this.stopAnchor = void 0, document.removeEventListener("keydown", this.onDocKeydown, !0), m === this && (m = null);
	}
	firstUpdated() {
		this.resolveTarget();
	}
	updated(e) {
		if (e.has("for") && this.resolveTarget(), (e.has("content") || e.has("shortcut")) && this.target && this.describe(), !e.has("open")) return;
		let t = this.tip;
		if (t && this.isConnected) {
			if (this.open && !t.matches(":popover-open")) {
				m && m !== this && m.hide(), m = this;
				let e = this.for ? this.target : this.anchorEl;
				e ? this.stopAnchor = c(t, e, {
					placement: this.placement,
					offset: "var(--bk-tooltip-offset, var(--bk-space-1-5))"
				}) : t.showPopover(), document.addEventListener("keydown", this.onDocKeydown, !0);
			} else !this.open && t.matches(":popover-open") && (t.hidePopover(), this.stopAnchor?.(), this.stopAnchor = void 0, document.removeEventListener("keydown", this.onDocKeydown, !0), h = Date.now(), m === this && (m = null));
		}
	}
	resolveTarget() {
		let e = null;
		e = this.for ? this.getRootNode().getElementById?.(this.for) ?? null : this.renderRoot?.querySelector("slot:not([name])")?.assignedElements()[0] ?? null;
		let t = this.for ? e : this.anchorEl;
		if (e === this.target && t === this.listenEl) return;
		this.unbind(), this.target = e, this.listenEl = e ? t : null;
		let u = this.listenEl;
		u && (u.addEventListener("pointerenter", this.onEnter), u.addEventListener("pointerleave", this.onLeave), u.addEventListener("pointerdown", this.onPointerDown), u.addEventListener("keydown", this.onTargetKeydown), u.addEventListener("focusin", this.onFocusIn), u.addEventListener("focusout", this.onFocusOut)), e && s(e).then(() => this.target === e && this.describe());
	}
	unbind() {
		let e = this.listenEl;
		if (e && (e.removeEventListener("pointerenter", this.onEnter), e.removeEventListener("pointerleave", this.onLeave), e.removeEventListener("pointerdown", this.onPointerDown), e.removeEventListener("keydown", this.onTargetKeydown), e.removeEventListener("focusin", this.onFocusIn), e.removeEventListener("focusout", this.onFocusOut)), this.described) {
			let { el: e, forwarding: t, description: u, title: i } = this.described;
			t ? e.forwardAria({
				description: null,
				hideTitle: !1
			}) : (e.ariaDescription = u, i !== null && e.setAttribute("title", i)), this.described = null;
		}
		this.listenEl = null, this.target = null;
	}
	get text() {
		let e = [...this.children].filter((e) => e.slot === "content").map(g).join(" ");
		return (this.content || e).replace(/\s+/g, " ").trim();
	}
	describe() {
		if (!this.target) return;
		let e = this.target, t = o(e), u = typeof e.forwardAria == "function", i = u ? e : t;
		this.described && this.described.el === i || (this.described = {
			el: i,
			forwarding: u,
			description: t.ariaDescription,
			title: t.getAttribute("title")
		}, u || t.removeAttribute("title"));
		let r = this.text, a = (t.getAttribute("aria-label") ?? "").trim(), s = r && r.toLowerCase() !== a.toLowerCase() ? r : u ? null : this.described.description;
		u ? e.forwardAria({
			description: s,
			hideTitle: !0
		}) : t.ariaDescription = s, this.shortcut && d(this.shortcut) && t.setAttribute("aria-keyshortcuts", n(this.shortcut));
	}
	onEnter = (e) => {
		if (e.pointerType === "touch" || (clearTimeout(this.hideTimer), this.open)) return;
		clearTimeout(this.showTimer);
		let t = Date.now() - h < p || m !== null && m !== this;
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
		].includes(e.key) && this.target && o(this.target).hasAttribute("aria-haspopup") && this.hide();
	};
	onFocusIn = () => {
		a()?.matches(":focus-visible") && this.show();
	};
	onFocusOut = () => this.hide();
	onDocKeydown = (e) => {
		e.key === "Escape" && this.open && (e.preventDefault(), this.hide());
	};
	scheduleHide() {
		clearTimeout(this.hideTimer), this.hideTimer = setTimeout(() => this.hide(), f);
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
r("bk-tooltip", _);
export { _ as BkTooltip };
