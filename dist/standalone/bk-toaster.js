import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/repeat-ByxgYpeK.js";
import { t as o } from "./chunks/i18n-1ETkcsDi.js";
import { p as s, t as c } from "./chunks/styles-DGcyDZbc.js";
import "./bk-button.js";
import "./bk-toast.js";
// dist/components/bk-toaster.js
var l = 1, u = class extends e {
	static properties = {
		position: { reflect: !0 },
		items: { state: !0 }
	};
	timers = /* @__PURE__ */ new Map();
	paused = !1;
	i18n = new o(this);
	constructor() {
		super(), this.position = "bottom-end", this.items = [];
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("popover", "manual"), this.setAttribute("role", "region"), this.hasAttribute("aria-label") || this.setAttribute("aria-label", this.i18n.t("notifications")), this.addEventListener("pointerenter", this.pause), this.addEventListener("pointerleave", this.resume), this.addEventListener("focusin", this.pause), this.addEventListener("focusout", this.resume);
	}
	pause = () => {
		if (!this.paused) {
			this.paused = !0;
			for (let e of this.timers.values()) clearTimeout(e.handle), e.remaining -= Date.now() - e.started;
		}
	};
	resume = (e) => {
		let t = e?.relatedTarget;
		if (!(e?.type === "focusout" && t && (this.contains(t) || this.shadowRoot.contains(t))) && this.paused) {
			this.paused = !1;
			for (let [e, t] of this.timers) this.arm(e, t.remaining);
		}
	};
	arm(e, t) {
		let n = {
			remaining: t,
			started: Date.now(),
			handle: void 0
		};
		this.paused || (n.handle = setTimeout(() => this.hide(e), t)), this.timers.set(e, n);
	}
	static styles = [
		c,
		s,
		t`
    :host {
      position: fixed; inset: auto; margin: 0; padding: 0; border: 0; background: none; overflow: visible;
      display: flex; flex-direction: column; gap: var(--bk-toaster-gap, var(--bk-space-2)); pointer-events: none;
      --_o: var(--bk-toaster-offset, var(--bk-space-4));
      bottom: var(--_o); right: var(--_o); width: min(var(--bk-toast-width, var(--bk-popup-width-lg)), calc(100vw - 2 * var(--_o)));
    }
    :host(:not(:popover-open)) { display: none; }
    :host([position^="top"]) { bottom: auto; top: var(--_o); flex-direction: column-reverse; }
    :host([position$="start"]) { right: auto; left: var(--_o); }
    :host([position$="center"]) { right: auto; left: 50%; translate: -50% 0; }

    /* The overlay surface of one toast; the content is a <bk-toast>. */
    .toast {
      pointer-events: auto;
      padding: var(--bk-toast-padding, var(--bk-space-3) var(--bk-space-3) var(--bk-space-3) var(--bk-space-4));
      background: var(--bk-toast-bg, var(--bk-layer-overlay-bg)); color: var(--bk-toast-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-toast-border, var(--bk-layer-overlay-border)); border-radius: var(--bk-toast-radius, var(--bk-radius-lg));
      box-shadow: var(--bk-toast-shadow, var(--bk-layer-overlay-shadow));
      transition: opacity var(--bk-duration) var(--bk-ease), translate var(--bk-duration) var(--bk-ease);
      @starting-style { opacity: 0; translate: 0 var(--bk-space-2); }
    }
    .toast.leaving { opacity: 0; translate: 0 var(--bk-space-2); }
    @media (prefers-reduced-motion: reduce) { .toast, .toast.leaving { translate: none; } }
    @media (forced-colors: active) { .toast { border-color: CanvasText; } }
  `
	];
	show(e, t = {}) {
		let n = {
			id: l++,
			message: e,
			...t
		};
		this.items = [...this.items, n], this.matches(":popover-open") || this.showPopover();
		let r = t.duration ?? (t.tone === "danger" ? 8e3 : 5e3);
		return r > 0 && this.arm(n.id, r), this.announce(n), () => this.hide(n.id);
	}
	async announce(e) {
		await this.updateComplete;
		let t = this.renderRoot.querySelector(e.tone === "danger" ? "#assertive" : "#polite");
		t && (t.textContent = "", requestAnimationFrame(() => t.textContent = [e.heading, e.message].filter(Boolean).join(": ")));
	}
	hide(e) {
		clearTimeout(this.timers.get(e)?.handle), this.timers.delete(e), this.items = this.items.map((t) => t.id === e ? {
			...t,
			leaving: !0
		} : t), setTimeout(() => {
			this.items = this.items.filter((t) => t.id !== e), !this.items.length && this.matches(":popover-open") && this.hidePopover();
		}, 200);
	}
	render() {
		return n`<div class="sr-only" id="polite" role="status" aria-live="polite"></div>
      <div class="sr-only" id="assertive" role="alert" aria-live="assertive"></div>
      ${this.renderToasts()}`;
	}
	renderToasts() {
		return a(this.items, (e) => e.id, (e) => n`<div class="toast ${e.leaving ? "leaving" : ""}" part="toast">
      <bk-toast tone=${e.tone ?? "neutral"} heading=${e.heading ?? ""} icon=${e.icon === !1 ? "none" : e.icon || r} dismissible
          @cancel=${(t) => {
			t.preventDefault(), this.hide(e.id);
		}}>
        ${e.message}
        ${e.action ? n`<bk-button slot="actions" size="sm" variant="ghost" @click=${() => {
			e.action.onClick(), this.hide(e.id);
		}}>${e.action.label}</bk-button>` : r}
      </bk-toast>
    </div>`);
	}
};
i("bk-toaster", u);
function d(e, t) {
	let n = document.querySelector("bk-toaster");
	return n || (n = document.createElement("bk-toaster"), document.body.append(n)), n.show(e, t);
}
export { u as BkToaster, d as toast };
