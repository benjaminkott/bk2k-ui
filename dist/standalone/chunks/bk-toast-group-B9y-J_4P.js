import "./directive-CwRgozUW.js";
import "./directive-helpers-BWELZlCh.js";
import "./tokens-DG-CTQUZ.js";
import "./if-defined-z_20pBRr.js";
import "./link-B4wBIz9J.js";
import "./loading-B37QBUkv.js";
import "./slots-DN_l7IzC.js";
import "./anchor-CNX3nt2F.js";
import "./registry-BTiSxoP0.js";
import "./bk-icon-DJmsIw8J.js";
import "./resolve-length-CoBb_GtV.js";
import "./shortcuts-D7-yA44n.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./submit-BjBGB8OW.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./label-cokyRPHN.js";
import "./check-circle-DYcaKS5n.js";
import "./error-BWRRZUg8.js";
import "./info-DxwIeCXS.js";
import "./warning-BxRrPipZ.js";
import "./message-T-CB1ZA7.js";
import "./close-CcDDKPf9.js";
import { a as e, n as t, t as n, u as r } from "./lit-D8x-qXgH.js";
import { t as i } from "./style-map-BMvn17E7.js";
import { t as a } from "./repeat-Dxf3qZZl.js";
import { t as o } from "./define-CWjK4kmD.js";
import { c as s, l as c, t as l } from "./i18n-C25ICsGB.js";
import { i as u, n as d } from "./announcer-6tMlCOq1.js";
import { r as f } from "./events-CslF_ewR.js";
import { C as p, t as m } from "./styles-R5Ao6OjN.js";
import "../bk-button.js";
import "../bk-spinner.js";
import "../bk-toast.js";
import "./notifications-BeOyqamh.js";
// dist/internal/viewport.js
var h = 0, g;
function _() {
	if (typeof window > "u" || !window.visualViewport) return () => {};
	h++ || (g = v(window.visualViewport));
	let e = !1;
	return () => {
		e || (e = !0, --h || (g?.(), g = void 0));
	};
}
function v(e) {
	let t = new CSSStyleSheet();
	document.adoptedStyleSheets = [...document.adoptedStyleSheets, t];
	let n = 0, r = -1, i = () => {
		n = 0;
		let i = Math.max(0, Math.round(window.innerHeight - e.height - e.offsetTop));
		i !== r && (r = i, t.replaceSync(`:root { --bk-keyboard-inset: ${i}px; }`));
	}, a = () => {
		n ||= requestAnimationFrame(i);
	};
	return e.addEventListener("resize", a), e.addEventListener("scroll", a), i(), () => {
		e.removeEventListener("resize", a), e.removeEventListener("scroll", a), cancelAnimationFrame(n), document.adoptedStyleSheets = document.adoptedStyleSheets.filter((e) => e !== t);
	};
}
// dist/i18n/parts/load/components/bk-toast-group.js
c("en", "components/bk-toast-group", {
	close: "Close",
	more: "More",
	notifications: "Notifications",
	toastsMore: {
		one: "{count} more notification",
		other: "{count} more notifications"
	}
}), s("components/bk-toast-group", { de: () => import("./bk-toast-group-B6A52ub7.js") });
// dist/components/bk-toast-group.js
var y = 1, b = 1e3, x = class extends n {
	static properties = {
		position: {
			reflect: !0,
			useDefault: !0
		},
		stacked: {
			type: Boolean,
			reflect: !0
		},
		max: { type: Number },
		items: { state: !0 }
	};
	timers = /* @__PURE__ */ new Map();
	holds = /* @__PURE__ */ new Set();
	stopKeyboard;
	stopModals;
	home;
	i18n = new l(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.role = "region", this.position = "bottom-end", this.stacked = !1, this.max = 5, this.items = [];
	}
	willUpdate(e) {
		super.willUpdate(e), this.internals.ariaLabel = this.i18n.t("notifications");
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("popover", "manual"), this.addEventListener("pointerenter", this.onPointerEnter), this.addEventListener("pointerleave", this.onPointerLeave), this.addEventListener("focusin", this.onFocusIn), this.addEventListener("focusout", this.onFocusOut), document.addEventListener("visibilitychange", this.onVisibility), document.hidden && this.hold("hidden"), this.stopKeyboard = _(), this.stopModals = u(() => {
			this.isConnected && this.items.length && (this.relocate(), this.matches(":popover-open") || this.showPopover());
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), document.removeEventListener("visibilitychange", this.onVisibility), this.stopKeyboard?.(), this.stopKeyboard = void 0, this.stopModals?.(), this.stopModals = void 0, this.holds.clear();
	}
	relocate() {
		let e = d(), t = e ? e.getRootNode().host ?? e : void 0, n = e && t !== e ? t : e;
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
		m,
		p,
		r`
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
    /* The line of the toasts that wait over max, at the end of the oldest toasts. A closed deck hides it. */
    .more {
      pointer-events: auto; align-self: center; padding: var(--bk-space-1-5) var(--bk-space-3);
      background: var(--bk-toast-bg, var(--bk-layer-overlay-bg)); color: var(--bk-toast-more-fg, var(--bk-text-muted));
      border: var(--bk-border-width) solid var(--bk-toast-border, var(--bk-layer-overlay-border)); border-radius: var(--bk-radius-full);
      box-shadow: var(--bk-toast-shadow, var(--bk-layer-overlay-shadow));
      font-size: var(--bk-text-sm); line-height: var(--bk-line-height-body);
    }
    @media (forced-colors: active) { .more { border-color: CanvasText; } }
    :host([stacked]:not([data-expanded])) .more { display: none; }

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
		let n = t.duplicate || t.loading ? void 0 : this.items.find((n) => this.equal(n, e, t));
		if (n) return this.repeatToast(n, e, t);
		let r = {
			id: y++,
			message: e,
			...t
		};
		this.items = [...this.items, r], this.limit(r.id), this.relocate(), this.matches(":popover-open") || this.showPopover();
		let i = this.defaultDuration(t);
		return i > 0 && this.arm(r.id, i), this.announce(r), this.handle(r.id);
	}
	equal(e, t, n) {
		return !e.leaving && !e.loading && e.message === t && (e.tone ?? "neutral") === (n.tone ?? "neutral") && (e.heading ?? "") === (n.heading ?? "") && e.action?.label === n.action?.label;
	}
	repeatToast(e, t, n) {
		let r = {
			...e,
			...n,
			id: e.id,
			message: t
		};
		this.items = this.items.map((t) => t.id === e.id ? r : t), clearTimeout(this.timers.get(e.id)?.handle), this.timers.delete(e.id);
		let i = this.defaultDuration(r);
		return i > 0 && this.arm(e.id, i), this.announceRepeat(r), this.handle(e.id);
	}
	handle(e) {
		let t = (() => this.hide(e));
		return t.id = e, t.close = () => this.hide(e), t.update = (t, n) => this.updateToast(e, t, n), t;
	}
	get cap() {
		return this.max >= 1 ? Math.floor(this.max) : 1e400;
	}
	limit(e) {
		let t = this.items.filter((e) => !e.leaving), n = t.length - this.cap;
		for (let r of t) {
			if (n <= 0) break;
			r.id !== e && this.defaultDuration(r) !== 0 && (this.hide(r.id), n--);
		}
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
		let t = [e.heading, e.message].filter(Boolean).join(": ");
		this.lastAnnounced = {
			text: t,
			at: Date.now()
		}, await this.updateComplete;
		let n = this.renderRoot.querySelector(e.tone === "danger" ? "#assertive" : "#polite");
		n && (n.textContent = "", requestAnimationFrame(() => n.textContent = t));
	}
	lastAnnounced = {
		text: "",
		at: 0
	};
	repeatTimers = /* @__PURE__ */ new Map();
	announceRepeat(e) {
		let t = [e.heading, e.message].filter(Boolean).join(": "), n = this.lastAnnounced.text === t ? this.lastAnnounced.at + b - Date.now() : 0;
		n <= 0 ? this.announce(e) : this.repeatTimers.has(t) || this.repeatTimers.set(t, setTimeout(() => {
			this.repeatTimers.delete(t);
			let n = this.items.find((t) => t.id === e.id && !t.leaving);
			n && this.announce(n);
		}, n));
	}
	hide(e) {
		if (!this.items.some((t) => t.id === e && !t.leaving)) return;
		clearTimeout(this.timers.get(e)?.handle), this.timers.delete(e), this.items = this.items.map((t) => t.id === e ? {
			...t,
			leaving: !0
		} : t);
		let t = this.renderRoot.querySelector(`.toast[data-id="${e}"] bk-toast`);
		t && f(t, "close"), setTimeout(() => {
			this.items = this.items.filter((t) => t.id !== e), !this.items.length && this.matches(":popover-open") && this.hidePopover();
		}, 200);
	}
	render() {
		return e`<div class="sr-only" id="polite" role="status" aria-live="polite"></div>
      <div class="sr-only" id="assertive" role="alert" aria-live="assertive"></div>
      ${this.renderToasts()}`;
	}
	renderToasts() {
		let n = this.items.filter((e) => !e.leaving), r = Math.max(0, n.length - this.cap), o = n.slice(r), s = this.items.filter((e) => e.leaving || o.includes(e));
		return e`${r ? e`<div class="more" part="more">${this.i18n.t("toastsMore", { count: r })}</div>` : t}
      ${a(s, (e) => e.id, (n) => {
			let r = n.leaving ? 0 : o.length - 1 - o.indexOf(n);
			return e`<div class="toast ${n.leaving ? "leaving" : ""}" part="toast" data-id=${n.id} style=${i({ "--_bk-toast-group-depth": String(r) })} ?data-deep=${r > 2}
        @pointerdown=${this.swipeStart} @pointermove=${this.swipeMove} @pointerup=${this.swipeEnd} @pointercancel=${this.swipeEnd}>
      <bk-toast tone=${n.tone ?? "neutral"} heading=${n.heading ?? ""} icon=${n.icon === !1 || n.loading ? "none" : n.icon || t} dismissible
          @cancel=${(e) => {
				e.preventDefault(), this.hide(n.id);
			}}>
        ${n.loading ? e`<bk-spinner slot="icon" aria-hidden="true"></bk-spinner>` : t}${n.message}
        ${n.action ? e`<bk-button slot="actions" size="sm" variant="ghost" @click=${() => {
				n.action.onClick(), this.hide(n.id);
			}}>${n.action.label}</bk-button>` : t}
      </bk-toast>
    </div>`;
		})}`;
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
		let { width: n } = t.el.getBoundingClientRect(), r = Math.min(n * .4, S(this));
		e.type === "pointerup" && Math.abs(t.dx) >= r ? (t.el.style.translate = `${Math.sign(t.dx) * (n + 24)}px 0`, t.el.style.opacity = "0", this.hide(t.id)) : (t.el.style.translate = "", t.el.style.opacity = "");
	};
};
function S(e) {
	let t = document.createElement("span");
	t.style.cssText = "position: absolute; visibility: hidden; pointer-events: none", e.shadowRoot.appendChild(t), t.style.marginLeft = "var(--bk-toast-swipe-distance, var(--bk-space-16))";
	let n = parseFloat(getComputedStyle(t).marginLeft);
	return t.remove(), Number.isFinite(n) && n > 0 ? n : 64;
}
o("bk-toast-group", x);
function C(e, t) {
	let n = document.querySelector("bk-toast-group");
	return n || (n = document.createElement("bk-toast-group"), document.body.append(n)), n.show(e, t);
}
C.promise = (e, t, n) => {
	let r = C(t.loading, {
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
export { C as n, _ as r, x as t };
