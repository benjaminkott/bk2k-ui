import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./message-DVlhqJ5-.js";
import { K as e, Y as t, _ as n, c as r, ct as d, it as a, t as f, tt as s, z as c } from "./base-BmP-RTiA.js";
import { t as l } from "./common-CB91Ehn2.js";
import { t as h } from "./repeat-YNNYmT_0.js";
import { i, o, v } from "./state-C5jUTwtS.js";
import { t as m } from "./viewport-Bv__tJQx.js";
import { u } from "./parts-Ck7O1K0a.js";
import "../bk-toast.js";
import "./icons-shared-CPoecUeC.js";
// dist/internal/late/bk-toast-group.js
var g = { "bk-progress": () => import("../bk-progress.js") };
// dist/i18n/parts/en/components/bk-toast-group.js
r("en", "components/bk-toast-group", {
	close: "Close",
	more: "More",
	notifications: "Notifications",
	progress: "Progress",
	toastsMore: {
		one: "{count} more notification",
		other: "{count} more notifications"
	}
});
// dist/components/bk-toast-group.js
var _ = 1, p = new u(g, "bk-progress"), y = (e) => !!e.loading || e.progress !== void 0, b = 1e3, x = class extends t {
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
	i18n = new f(this);
	lastOutside;
	returnTo;
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.role = "region", this.position = "bottom-end", this.stacked = !1, this.max = 5, this.items = [];
	}
	willUpdate(e) {
		super.willUpdate(e), this.internals.ariaLabel = this.i18n.t("notifications");
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("popover", "manual"), this.addEventListener("pointerenter", this.onPointerEnter), this.addEventListener("pointerleave", this.onPointerLeave), this.addEventListener("focusin", this.onFocusIn), this.addEventListener("focusout", this.onFocusOut), document.addEventListener("focusout", this.onDocumentFocusOut, !0), document.addEventListener("visibilitychange", this.onVisibility), document.hidden && this.hold("hidden"), this.stopKeyboard = m(), this.stopModals = o(this.followModals);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), document.removeEventListener("visibilitychange", this.onVisibility), document.removeEventListener("focusout", this.onDocumentFocusOut, !0), this.stopKeyboard?.(), this.stopKeyboard = void 0, this.stopModals?.(), this.stopModals = void 0, this.holds.clear(), this.home?.parent.isConnected && this.parentNode && !this.isConnected && this.restore();
	}
	followModals = () => {
		this.isConnected && (this.items.length || this.home) && (this.relocate(), this.items.length && !this.matches(":popover-open") && this.showPopover());
	};
	relocate() {
		let e = i(), t = e ? e.getRootNode().host ?? e : void 0, n = e && t !== e ? t : e;
		n && n !== this.parentNode ? (this.home ||= {
			parent: this.parentNode,
			next: this.nextSibling
		}, e.addEventListener("close", this.followModals, { once: !0 }), t?.addEventListener("close", this.followModals, { once: !0 }), n.append(this)) : !n && this.home && this.restore();
	}
	restore() {
		let e = this.home;
		e && this.parentNode && (this.home = void 0, (e.parent.isConnected ? e.parent : document.body).insertBefore(this, e.next?.parentNode === e.parent ? e.next : null), this.items.length && this.showPopover());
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
	onFocusIn = (e) => {
		let t = e.relatedTarget;
		t && (this.contains(t) || this.shadowRoot.contains(t)) || (this.returnTo = t ? this.lastOutside : void 0), this.hold("focus");
	};
	onDocumentFocusOut = (e) => {
		let t = e.composedPath();
		t.includes(this) || (this.lastOutside = t[0]);
	};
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
		n,
		c,
		d`
    :host {
      position: fixed; inset: auto; margin: 0; padding: 0; border: 0; background: none; overflow: visible;
      display: flex; flex-direction: column; gap: var(--bk-toast-group-gap, var(--bk-space-2)); pointer-events: none;
      /* Only the toasts take the pointer: between them, the title bar of an app window still drags the window. */
      -webkit-app-region: initial; app-region: initial;
      --_bk-toast-group-o: var(--bk-toast-group-offset, var(--bk-space-4)); --_bk-toast-group-dir: -1;
      /* Off the edge, a fixed control of the app, the notch and the keyboard. */
      inset-block-end: calc(var(--_bk-toast-group-o) + var(--bk-toast-group-bottom, 0px) + var(--bk-safe-bottom) + var(--bk-keyboard-inset)); inset-inline-end: calc(var(--_bk-toast-group-o) + var(--bk-safe-end));
      width: min(var(--bk-toast-width, var(--bk-popup-width-lg)), calc(100vw - 2 * var(--_bk-toast-group-o) - var(--bk-safe-start) - var(--bk-safe-end)));
    }
    :host(:not(:popover-open)) { display: none; }
    :host([position^="top"]) { inset-block-end: auto; inset-block-start: calc(var(--_bk-toast-group-o) + var(--bk-safe-top)); flex-direction: column-reverse; --_bk-toast-group-dir: 1; }
    :host([position$="start"]) { inset-inline-end: auto; inset-inline-start: calc(var(--_bk-toast-group-o) + var(--bk-safe-start)); }
    /* In a corner: below the window controls of an app window. */
    :host(:is([position="top-start"], [position="top-end"])) { inset-block-start: calc(var(--_bk-toast-group-o) + max(var(--bk-safe-top), var(--bk-window-controls-start), var(--bk-window-controls-end))); }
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
    .toast, .more { -webkit-app-region: no-drag; app-region: no-drag; }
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
    /* The bar is the bottom edge of the toast. The spinner shows the work, so the bar needs no band. */
    bk-spinner { font-size: var(--bk-icon-md); }
    /* The task is done: the bar fills up in the colour of success and goes, and the check mark comes in. */
    .toast.ended .progress { animation: bar-end var(--bk-duration-slow) var(--bk-ease) var(--bk-duration-slow) forwards; }
    @keyframes bar-end { to { opacity: 0; } }
    .toast.ended bk-toast::part(icon) { animation: icon-in var(--bk-duration-slow) var(--bk-ease); }
    @keyframes icon-in { from { opacity: 0; scale: 0.4; } }
    @media (prefers-reduced-motion: reduce) { .toast.ended bk-toast::part(icon) { animation: none; } }
    .toast.bar { position: relative; overflow: clip; }
    .progress { position: absolute; inset-inline: 0; inset-block-end: 0; --bk-progress-radius: 0px; --bk-progress-height: var(--bk-space-1); --bk-progress-band: transparent; }
    @media (prefers-reduced-motion: reduce) { .toast, .toast.leaving { translate: none; transition: none; } }
    @media (forced-colors: active) { .toast { border-color: CanvasText; } }
  `
	];
	defaultDuration(e) {
		return e.duration ?? (y(e) || e.action || e.actions?.length ? 0 : e.tone === "danger" ? 8e3 : 5e3);
	}
	show(e, t = {}) {
		let n = t.duplicate || y(t) ? void 0 : this.items.find((n) => this.equal(n, e, t));
		if (n) return this.repeatToast(n, e, t);
		let r = {
			id: _++,
			message: e,
			...t
		};
		this.items = [...this.items, r], this.limit(r.id), this.relocate(), this.matches(":popover-open") || this.showPopover();
		let d = this.defaultDuration(t);
		return d > 0 && this.arm(r.id, d), this.announce(r), this.handle(r.id);
	}
	equal(e, t, n) {
		return !e.leaving && !y(e) && e.message === t && (e.tone ?? "neutral") === (n.tone ?? "neutral") && (e.heading ?? "") === (n.heading ?? "") && JSON.stringify(this.actionsOf(e).map((e) => e.label)) === JSON.stringify(this.actionsOf(n).map((e) => e.label));
	}
	actionsOf(e) {
		return [...e.action ? [e.action] : [], ...e.actions ?? []];
	}
	repeatToast(e, t, n) {
		let r = {
			...e,
			action: void 0,
			actions: void 0,
			dismissible: void 0,
			...n,
			id: e.id,
			message: t
		};
		this.items = this.items.map((t) => t.id === e.id ? r : t), clearTimeout(this.timers.get(e.id)?.handle), this.timers.delete(e.id);
		let d = this.defaultDuration(r);
		return d > 0 && this.arm(e.id, d), this.announceRepeat(r), this.handle(e.id);
	}
	handle(e) {
		let t = (() => this.hide(e));
		return t.id = e, t.close = () => this.hide(e), t.progress = (t, n) => {
			let r = this.items.find((t) => t.id === e);
			!r || r.leaving || r.progress === t && (n ?? r.message) === r.message || (this.items = this.items.map((r) => r.id === e ? {
				...r,
				progress: t,
				message: n ?? r.message
			} : r));
		}, t.update = (t, n) => this.updateToast(e, t, n), t;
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
		let { silent: d, ...a } = n, f = {
			...r,
			loading: !1,
			progress: void 0,
			action: void 0,
			actions: void 0,
			...a,
			id: e,
			message: t
		};
		f.ended = r.progress !== void 0 && f.progress === void 0 && f.tone === "success";
		let s = this.hasFocus(e);
		if (this.items = this.items.map((t) => t.id === e ? f : t), !d || a.duration !== void 0) {
			clearTimeout(this.timers.get(e)?.handle), this.timers.delete(e);
			let t = this.defaultDuration({
				...a,
				tone: f.tone,
				loading: f.loading,
				progress: f.progress
			});
			t > 0 && this.arm(e, t);
		}
		d || this.announce(f), s && this.updateComplete.then(() => {
			!this.hasFocus(e) && document.activeElement === document.body && this.giveBackFocus();
		});
	}
	barEnded(e) {
		this.items = this.items.map((t) => t.id === e ? {
			...t,
			ended: !1
		} : t);
	}
	hasFocus(e) {
		return !!this.renderRoot.querySelector(`.toast[data-id="${e}"]:focus-within`);
	}
	giveBackFocus() {
		this.returnTo?.isConnected && this.returnTo.focus({ preventScroll: !0 });
	}
	keepFocus = (e) => {
		e.composedPath().some((e) => e instanceof Element && e.localName === "bk-button") && e.preventDefault();
	};
	act(e, t) {
		this.items.some((t) => t.id === e && !t.leaving) && (t.onClick(), this.hide(e));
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
		clearTimeout(this.timers.get(e)?.handle), this.timers.delete(e), this.hasFocus(e) && this.giveBackFocus(), this.items = this.items.map((t) => t.id === e ? {
			...t,
			leaving: !0
		} : t);
		let t = this.renderRoot.querySelector(`.toast[data-id="${e}"] bk-toast`);
		t && v(t, "close"), setTimeout(() => {
			this.items = this.items.filter((t) => t.id !== e), !this.items.length && this.matches(":popover-open") && this.hidePopover();
		}, 200);
	}
	renderParts() {
		return this.items.some((e) => e.progress !== void 0) ? p.start() : void 0;
	}
	render() {
		return a`<div class="sr-only" id="polite" role="status" aria-live="polite"></div>
      <div class="sr-only" id="assertive" role="alert" aria-live="assertive"></div>
      ${this.renderToasts()}`;
	}
	renderToasts() {
		let e = this.items.filter((e) => !e.leaving), t = Math.max(0, e.length - this.cap), n = e.slice(t), r = this.items.filter((e) => e.leaving || n.includes(e));
		return a`${t ? a`<div class="more" part="more">${this.i18n.t("toastsMore", { count: t })}</div>` : s}
      ${h(r, (e) => e.id, (e) => {
			let t = e.leaving ? 0 : n.length - 1 - n.indexOf(e);
			return a`<div class="toast ${e.leaving ? "leaving" : ""} ${e.progress === void 0 && !e.ended ? "" : "bar"} ${e.ended ? "ended" : ""}" part="toast" data-id=${e.id} style=${l({ "--_bk-toast-group-depth": String(t) })} ?data-deep=${t > 2}
        @mousedown=${this.keepFocus}
        @pointerdown=${e.dismissible === !1 ? s : this.swipeStart} @pointermove=${this.swipeMove} @pointerup=${this.swipeEnd} @pointercancel=${this.swipeEnd}>
      <bk-toast tone=${e.tone ?? "neutral"} heading=${e.heading ?? ""} icon=${e.icon === !1 || y(e) ? "none" : e.icon || s} ?dismissible=${e.dismissible !== !1}
          @cancel=${(t) => {
				t.preventDefault(), this.hide(e.id);
			}}>
        ${y(e) ? a`<bk-spinner slot="icon" aria-hidden="true"></bk-spinner>` : s}${e.message}
        ${this.actionsOf(e).map((t) => a`<bk-button slot="actions" size="sm" variant=${t.variant ?? "ghost"} @click=${() => this.act(e.id, t)}>${t.label}</bk-button>`)}
      </bk-toast>
      ${e.progress === void 0 && !e.ended ? s : a`<bk-progress class="progress" part="progress" size="sm" hide-label running label=${e.heading || e.message} max="1"
        tone=${e.ended ? "success" : "accent"} aria-hidden=${e.ended ? "true" : s} @animationend=${(t) => {
				t.animationName === "bar-end" && this.barEnded(e.id);
			}}
        .value=${e.ended ? 1 : e.progress ?? void 0}></bk-progress>`}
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
		let { width: n } = t.el.getBoundingClientRect(), r = Math.min(n * .4, function(e) {
			let t = document.createElement("span");
			t.style.cssText = "position: absolute; visibility: hidden; pointer-events: none", e.shadowRoot.appendChild(t), t.style.marginLeft = "var(--bk-toast-swipe-distance, var(--bk-space-16))";
			let n = parseFloat(getComputedStyle(t).marginLeft);
			return t.remove(), Number.isFinite(n) && n > 0 ? n : 64;
		}(this));
		e.type === "pointerup" && Math.abs(t.dx) >= r ? (t.el.style.translate = `${Math.sign(t.dx) * (n + 24)}px 0`, t.el.style.opacity = "0", this.hide(t.id)) : (t.el.style.translate = "", t.el.style.opacity = "");
	};
};
function S(e, t) {
	let n = document.querySelector("bk-toast-group");
	return n || (n = document.createElement("bk-toast-group"), document.body.append(n)), n.show(e, t);
}
e("bk-toast-group", x), S.promise = (e, t, n) => {
	let r = S(t.loading, {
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
export { S as n, x as t };
