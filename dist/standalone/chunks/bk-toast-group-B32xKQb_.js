import { a as e, l as t, n, t as r } from "./lit-CWIsG8Ds.js";
import { t as i } from "./repeat-BctwW-UL.js";
import { t as a } from "./define-nYcWf8OA.js";
import { t as o } from "./i18n-CHlNIJFG.js";
import { n as s } from "./announcer-haFcvqbe.js";
import { r as c } from "./events-DQ4e9cPN.js";
import { t as l, x as u } from "./styles-QDmRJ8kG.js";
import "../bk-button.js";
import "../bk-spinner.js";
import "../bk-toast.js";
import "./notifications-BeOyqamh.js";
// dist/internal/viewport.js
var d = 0, f;
function p() {
	if (typeof window > "u" || !window.visualViewport) return () => {};
	d++ || (f = m(window.visualViewport));
	let e = !1;
	return () => {
		e || (e = !0, --d || (f?.(), f = void 0));
	};
}
function m(e) {
	let t = document.documentElement, n = 0, r = () => {
		n = 0;
		let r = Math.max(0, Math.round(window.innerHeight - e.height - e.offsetTop));
		t.style.setProperty("--bk-keyboard-inset", `${r}px`);
	}, i = () => {
		n ||= requestAnimationFrame(r);
	};
	return e.addEventListener("resize", i), e.addEventListener("scroll", i), r(), () => {
		e.removeEventListener("resize", i), e.removeEventListener("scroll", i), cancelAnimationFrame(n), t.style.removeProperty("--bk-keyboard-inset");
	};
}
// dist/components/bk-toast-group.js
var h = 1, g = class extends r {
	static properties = {
		position: { reflect: !0 },
		stacked: {
			type: Boolean,
			reflect: !0
		},
		items: { state: !0 }
	};
	timers = /* @__PURE__ */ new Map();
	holds = /* @__PURE__ */ new Set();
	stopKeyboard;
	home;
	i18n = new o(this);
	constructor() {
		super(), this.position = "bottom-end", this.stacked = !1, this.items = [];
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("popover", "manual"), this.setAttribute("role", "region"), this.hasAttribute("aria-label") || this.setAttribute("aria-label", this.i18n.t("notifications")), this.addEventListener("pointerenter", this.onPointerEnter), this.addEventListener("pointerleave", this.onPointerLeave), this.addEventListener("focusin", this.onFocusIn), this.addEventListener("focusout", this.onFocusOut), document.addEventListener("visibilitychange", this.onVisibility), document.hidden && this.hold("hidden"), this.stopKeyboard = p();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), document.removeEventListener("visibilitychange", this.onVisibility), this.stopKeyboard?.(), this.stopKeyboard = void 0, this.holds.clear();
	}
	relocate() {
		let e = s(), t = e ? e.getRootNode().host ?? e : void 0, n = e && t !== e ? t : e;
		n && n !== this.parentNode ? (this.home ||= {
			parent: this.parentNode,
			next: this.nextSibling
		}, e.addEventListener("close", () => this.restore(), { once: !0 }), t?.addEventListener("close", () => this.restore(), { once: !0 }), n.append(this)) : !n && this.home && this.restore();
	}
	restore() {
		let e = this.home;
		e && this.isConnected && (this.home = void 0, (e.parent.isConnected ? e.parent : document.body).insertBefore(this, e.next?.parentNode === e.parent ? e.next : null), this.items.length && this.showPopover());
	}
	hold(e) {
		let t = this.holds.size > 0;
		if (this.holds.add(e), (e === "pointer" || e === "focus") && this.toggleAttribute("data-expanded", !0), !t) for (let e of this.timers.values()) clearTimeout(e.handle), e.remaining -= Date.now() - e.started;
	}
	release(e) {
		if (this.holds.delete(e), this.toggleAttribute("data-expanded", this.holds.has("pointer") || this.holds.has("focus")), !this.holds.size) for (let [e, t] of this.timers) this.arm(e, t.remaining);
	}
	onPointerEnter = () => this.hold("pointer");
	onPointerLeave = () => this.release("pointer");
	onFocusIn = () => this.hold("focus");
	onFocusOut = (e) => {
		let t = e.relatedTarget;
		t && (this.contains(t) || this.shadowRoot.contains(t)) || this.release("focus");
	};
	onVisibility = () => document.hidden ? this.hold("hidden") : this.release("hidden");
	arm(e, t) {
		let n = {
			remaining: t,
			started: Date.now(),
			handle: void 0
		};
		this.holds.size || (n.handle = setTimeout(() => this.hide(e), t)), this.timers.set(e, n);
	}
	static styles = [
		l,
		u,
		t`
    :host {
      position: fixed; inset: auto; margin: 0; padding: 0; border: 0; background: none; overflow: visible;
      display: flex; flex-direction: column; gap: var(--bk-toast-group-gap, var(--bk-space-2)); pointer-events: none;
      --_bk-toast-group-o: var(--bk-toast-group-offset, var(--bk-space-4)); --_bk-toast-group-dir: -1;
      /* Off the edge, the notch and the keyboard. */
      inset-block-end: calc(var(--_bk-toast-group-o) + var(--bk-safe-bottom) + var(--bk-keyboard-inset)); inset-inline-end: calc(var(--_bk-toast-group-o) + var(--bk-safe-end));
      width: min(var(--bk-toast-width, var(--bk-popup-width-lg)), calc(100vw - 2 * var(--_bk-toast-group-o) - var(--bk-safe-start) - var(--bk-safe-end)));
    }
    :host(:not(:popover-open)) { display: none; }
    :host([position^="top"]) { inset-block-end: auto; inset-block-start: calc(var(--_bk-toast-group-o) + var(--bk-safe-top)); flex-direction: column-reverse; --_bk-toast-group-dir: 1; }
    :host([position$="start"]) { inset-inline-end: auto; inset-inline-start: calc(var(--_bk-toast-group-o) + var(--bk-safe-start)); }
    :host([position$="center"]) { inset-inline: 0; margin-inline: auto; }
    /* A deck: all toasts share one cell, the older ones are smaller and peek out behind the newest. It opens (the normal
       column) while the pointer or the focus is on it. */
    :host([stacked]:not([data-expanded])) { display: grid; }
    :host([stacked]:not([data-expanded])) .toast {
      grid-area: 1 / 1; align-self: end; z-index: calc(10 - var(--_bk-toast-group-depth, 0)); transform-origin: bottom center;
      transform: translateY(calc(var(--_bk-toast-group-dir) * var(--_bk-toast-group-depth, 0) * var(--bk-toast-stack-offset, var(--bk-space-2)))) scale(calc(1 - var(--_bk-toast-group-depth, 0) * var(--bk-toast-stack-scale, 0.05)));
    }
    :host([stacked][position^="top"]:not([data-expanded])) .toast { align-self: start; transform-origin: top center; }
    :host([stacked]:not([data-expanded])) .toast[data-deep] { opacity: 0; pointer-events: none; }

    /* The overlay surface of one toast; the content is a <bk-toast>. */
    .toast {
      pointer-events: auto;
      padding: var(--bk-toast-padding, var(--bk-space-3) var(--bk-space-3) var(--bk-space-3) var(--bk-space-4));
      background: var(--bk-toast-bg, var(--bk-layer-overlay-bg)); color: var(--bk-toast-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-toast-border, var(--bk-layer-overlay-border)); border-radius: var(--bk-toast-radius, var(--bk-radius-lg));
      box-shadow: var(--bk-toast-shadow, var(--bk-layer-overlay-shadow));
      touch-action: pan-y;
      transition: opacity var(--bk-duration) var(--bk-ease), translate var(--bk-duration) var(--bk-ease), transform var(--bk-duration) var(--bk-ease);
      @starting-style { opacity: 0; translate: 0 var(--bk-space-2); }
    }
    .toast.leaving { opacity: 0; translate: 0 var(--bk-space-2); }
    .toast.dragging { transition: none; }
    @media (prefers-reduced-motion: reduce) { .toast, .toast.leaving { translate: none; transition: none; } }
    @media (forced-colors: active) { .toast { border-color: CanvasText; } }
  `
	];
	defaultDuration(e) {
		return e.duration ?? (e.loading || e.action ? 0 : e.tone === "danger" ? 8e3 : 5e3);
	}
	show(e, t = {}) {
		let n = {
			id: h++,
			message: e,
			...t
		};
		this.items = [...this.items, n], this.relocate(), this.matches(":popover-open") || this.showPopover();
		let r = this.defaultDuration(t);
		r > 0 && this.arm(n.id, r), this.announce(n);
		let i = n.id, a = (() => this.hide(i));
		return a.id = i, a.close = () => this.hide(i), a.update = (e, t) => this.updateToast(i, e, t), a;
	}
	updateToast(e, t, n = {}) {
		let r = this.items.find((t) => t.id === e);
		if (!r || r.leaving) return;
		let i = {
			...r,
			loading: !1,
			action: void 0,
			...n,
			id: e,
			message: t
		};
		this.items = this.items.map((t) => t.id === e ? i : t), clearTimeout(this.timers.get(e)?.handle), this.timers.delete(e);
		let a = this.defaultDuration({
			...n,
			tone: i.tone,
			loading: i.loading
		});
		a > 0 && this.arm(e, a), this.announce(i);
	}
	async announce(e) {
		await this.updateComplete;
		let t = this.renderRoot.querySelector(e.tone === "danger" ? "#assertive" : "#polite");
		t && (t.textContent = "", requestAnimationFrame(() => t.textContent = [e.heading, e.message].filter(Boolean).join(": ")));
	}
	hide(e) {
		if (!this.items.some((t) => t.id === e && !t.leaving)) return;
		clearTimeout(this.timers.get(e)?.handle), this.timers.delete(e), this.items = this.items.map((t) => t.id === e ? {
			...t,
			leaving: !0
		} : t);
		let t = this.renderRoot.querySelector(`.toast[data-id="${e}"] bk-toast`);
		t && c(t, "close"), setTimeout(() => {
			this.items = this.items.filter((t) => t.id !== e), !this.items.length && this.matches(":popover-open") && this.hidePopover();
		}, 200);
	}
	render() {
		return e`<div class="sr-only" id="polite" role="status" aria-live="polite"></div>
      <div class="sr-only" id="assertive" role="alert" aria-live="assertive"></div>
      ${this.renderToasts()}`;
	}
	renderToasts() {
		let t = this.items.filter((e) => !e.leaving);
		return i(this.items, (e) => e.id, (r) => {
			let i = r.leaving ? 0 : t.length - 1 - t.indexOf(r);
			return e`<div class="toast ${r.leaving ? "leaving" : ""}" part="toast" data-id=${r.id} style=${`--_bk-toast-group-depth:${i}`} ?data-deep=${i > 2}
        @pointerdown=${this.swipeStart} @pointermove=${this.swipeMove} @pointerup=${this.swipeEnd} @pointercancel=${this.swipeEnd}>
      <bk-toast tone=${r.tone ?? "neutral"} heading=${r.heading ?? ""} icon=${r.icon === !1 || r.loading ? "none" : r.icon || n} dismissible
          @cancel=${(e) => {
				e.preventDefault(), this.hide(r.id);
			}}>
        ${r.loading ? e`<bk-spinner slot="icon" aria-hidden="true"></bk-spinner>` : n}${r.message}
        ${r.action ? e`<bk-button slot="actions" size="sm" variant="ghost" @click=${() => {
				r.action.onClick(), this.hide(r.id);
			}}>${r.action.label}</bk-button>` : n}
      </bk-toast>
    </div>`;
		});
	}
	swipe;
	get swipeSide() {
		let e = getComputedStyle(this).direction === "rtl";
		return (this.position.endsWith("end") ? 1 : this.position.endsWith("start") ? -1 : 0) * (e ? -1 : 1);
	}
	swipeStart = (e) => {
		if (e.pointerType === "mouse" || !e.isPrimary) return;
		let t = e.currentTarget;
		this.swipe = {
			el: t,
			id: Number(t.dataset.id),
			x: e.clientX,
			y: e.clientY,
			dx: 0,
			active: !1,
			pointer: e.pointerId
		};
	};
	swipeMove = (e) => {
		let t = this.swipe;
		if (!t || e.pointerId !== t.pointer) return;
		let n = e.clientX - t.x;
		if (!t.active) {
			if (Math.abs(n) < 8 || Math.abs(n) < Math.abs(e.clientY - t.y)) return;
			t.active = !0;
			try {
				t.el.setPointerCapture(e.pointerId);
			} catch {}
			t.el.classList.add("dragging"), this.hold("swipe");
		}
		let r = this.swipeSide;
		t.dx = r ? Math.max(0, n * r) * r : n, t.el.style.translate = `${t.dx}px 0`, t.el.style.opacity = String(1 - Math.min(Math.abs(t.dx) / (t.el.offsetWidth || 1), 1) * .6);
	};
	swipeEnd = (e) => {
		let t = this.swipe;
		if (!t || e.pointerId !== t.pointer || (this.swipe = void 0, !t.active)) return;
		t.el.classList.remove("dragging"), this.release("swipe");
		let { width: n } = t.el.getBoundingClientRect(), r = Math.min(n * .4, _(this));
		e.type === "pointerup" && Math.abs(t.dx) >= r ? (t.el.style.translate = `${Math.sign(t.dx) * (n + 24)}px 0`, t.el.style.opacity = "0", this.hide(t.id)) : (t.el.style.translate = "", t.el.style.opacity = "");
	};
};
function _(e) {
	let t = document.createElement("span");
	t.style.cssText = "position: absolute; visibility: hidden; pointer-events: none", e.shadowRoot.appendChild(t), t.style.marginLeft = "var(--bk-toast-swipe-distance, var(--bk-space-16))";
	let n = parseFloat(getComputedStyle(t).marginLeft);
	return t.remove(), Number.isFinite(n) && n > 0 ? n : 64;
}
a("bk-toast-group", g);
function v(e, t) {
	let n = document.querySelector("bk-toast-group");
	return n || (n = document.createElement("bk-toast-group"), document.body.append(n)), n.show(e, t);
}
v.promise = (e, t, n) => {
	let r = v(t.loading, {
		...n,
		loading: !0
	});
	return e.then((e) => r.update(typeof t.success == "function" ? t.success(e) : t.success, {
		tone: "success",
		loading: !1
	}), (e) => r.update(typeof t.error == "function" ? t.error(e) : t.error, {
		tone: "danger",
		loading: !1
	})), e;
};
export { v as n, p as r, g as t };
