import "./chunks/tokens-DZe6--6p.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/command-DroMwB4P.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/slots-B2mLhZkm.js";
import "./chunks/state-CaskPMOf.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/scope-7dKdJXhm.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DqHvZ77_.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-D4RNoI7p.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./bk-button.js";
import "./chunks/layout-DFw2MQFo.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/drag-indicator-DBBsHP0I.js";
import { a as e, u as t } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as i } from "./chunks/i18n-CJ1dZMON.js";
import { t as a } from "./chunks/define-YpwY4h7N.js";
import { r } from "./chunks/events-CslF_ewR.js";
import { t as s } from "./chunks/bk-dialog-Dk6hZ2zZ.js";
// dist/i18n/parts/load/components/bk-drawer.js
l("en", "components/bk-drawer", {
	cancel: "Cancel",
	dialog: "Dialog",
	resizeSheet: "Drag or tap to resize. Drag down to close."
}), c("components/bk-drawer", { de: () => import("./chunks/bk-drawer-Fes4mbOj.js") });
// dist/components/bk-drawer.js
var n = 8, o = class extends s {
	static properties = {
		...Object.fromEntries(Object.entries(s.properties).filter(([e]) => ![
			"floating",
			"resizable",
			"persistKey",
			"moveLabel",
			"resizeLabel",
			"sheet"
		].includes(e))),
		placement: {
			reflect: !0,
			useDefault: !0
		},
		swipe: {
			type: Boolean,
			reflect: !0
		}
	};
	i18nDrawer = new i(this);
	handle;
	detents = [];
	sheetHeight = 0;
	drag;
	constructor() {
		super(), this.placement = "end", this.swipe = !1;
	}
	get nonModal() {
		return !1;
	}
	get sheetAllowed() {
		return !1;
	}
	get sheetOn() {
		return this.swipe && this.placement === "bottom";
	}
	static styles = [...s.styles, t`
    :host { --_bk-drawer-size: var(--bk-drawer-size, var(--bk-drawer-size-md)); --_bk-drawer-r: var(--bk-drawer-radius, var(--bk-radius-xl)); }
    :host([size="sm"]) { --_bk-drawer-size: var(--bk-drawer-size, var(--bk-drawer-size-sm)); }
    :host([size="lg"]) { --_bk-drawer-size: var(--bk-drawer-size, var(--bk-drawer-size-lg)); }
    :host([size="full"]) { --_bk-drawer-size: 100vmax; } /* capped to the viewport below */

    dialog {
      --_bk-drawer-from: 100% 0;
      margin: 0; max-width: none; max-height: none; border-radius: 0;
      opacity: 1; scale: 1; translate: var(--_bk-drawer-from);
      transition: translate var(--bk-duration) var(--bk-ease),
        overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    dialog[open] { opacity: 1; scale: 1; translate: 0 0; }
    @starting-style { dialog[open] { opacity: 1; scale: 1; translate: var(--_bk-drawer-from); } }

    :host([placement="start"]) dialog, :host(:is([placement="end"], :not([placement]))) dialog {
      width: min(var(--_bk-drawer-size), 100%); height: 100dvh; inset-block: 0;
    }
    /* Safe areas: the drawer pads itself on the edge it touches, so content never sits under a notch or a home bar.
       At the top it keeps clear of the window controls of an app window on its side. */
    :host(:is([placement="end"], :not([placement]))) dialog { padding-inline-end: var(--bk-safe-end); padding-block-start: var(--bk-window-controls-end); }
    :host([placement="start"]) dialog { padding-inline-start: var(--bk-safe-start); padding-block-start: var(--bk-window-controls-start); }
    :host(:is([placement="end"], :not([placement])):dir(rtl)) dialog { padding-inline-end: var(--bk-safe-start); padding-block-start: var(--bk-window-controls-start); }
    :host([placement="start"]:dir(rtl)) dialog { padding-inline-start: var(--bk-safe-end); padding-block-start: var(--bk-window-controls-end); }
    :host([placement="top"]) dialog { padding-block-start: max(var(--bk-safe-top), var(--bk-window-controls-start), var(--bk-window-controls-end)); }
    :host([placement="bottom"]) dialog { padding-block-end: var(--bk-safe-bottom); }
    :host(:is([placement="end"], :not([placement]))) dialog {
      inset-inline: auto 0; border-start-start-radius: var(--_bk-drawer-r); border-end-start-radius: var(--_bk-drawer-r);
    }
    :host([placement="start"]) dialog {
      --_bk-drawer-from: -100% 0;
      inset-inline: 0 auto; border-start-end-radius: var(--_bk-drawer-r); border-end-end-radius: var(--_bk-drawer-r);
    }
    :host(:is([placement="end"], :not([placement])):dir(rtl)) dialog { --_bk-drawer-from: -100% 0; }
    :host([placement="start"]:dir(rtl)) dialog { --_bk-drawer-from: 100% 0; }

    :host([placement="top"]) dialog, :host([placement="bottom"]) dialog {
      width: 100%; height: min(var(--_bk-drawer-size), 100dvh); inset-inline: 0;
    }
    :host([placement="bottom"]) dialog {
      --_bk-drawer-from: 0 100%;
      inset-block: auto 0; border-start-start-radius: var(--_bk-drawer-r); border-start-end-radius: var(--_bk-drawer-r);
    }
    :host([placement="top"]) dialog {
      --_bk-drawer-from: 0 -100%;
      inset-block: 0 auto; border-end-start-radius: var(--_bk-drawer-r); border-end-end-radius: var(--_bk-drawer-r);
    }

    /* The bottom sheet: the handle, and a height that follows the gesture. */
    :host([swipe][placement="bottom"]) dialog {
      transition: translate var(--bk-duration) var(--bk-ease), height var(--bk-duration) var(--bk-ease),
        overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    :host([swipe][placement="bottom"]) dialog.dragging { transition: translate var(--bk-duration) var(--bk-ease), overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete; }
    .handle {
      flex: none; display: grid; place-items: center; min-block-size: var(--bk-target-min); cursor: grab; touch-action: none; user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    .handle[hidden] { display: none; }
    .handle::before {
      content: ""; inline-size: var(--bk-drawer-handle-width, var(--bk-space-10)); block-size: var(--bk-drawer-handle-height, var(--bk-space-1));
      border-radius: var(--bk-radius-full); background: var(--bk-drawer-handle-color, var(--bk-line-strong));
    }
    .handle:focus { outline: none; }
    .handle:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    dialog.dragging .handle { cursor: grabbing; }
    :host([swipe][placement="bottom"]) .header { touch-action: none; }
    /* Reads --bk-drawer-detents as px: grid tracks resolve lengths and percentages. */
    .probe { position: fixed; inset: 0 auto auto 0; inline-size: 0; block-size: 100dvh; display: grid; visibility: hidden; pointer-events: none; grid-template-rows: var(--bk-drawer-detents, 50% 90%); }
    @media (prefers-reduced-motion: reduce) {
      :host([swipe][placement="bottom"]) dialog { transition: translate var(--bk-duration) var(--bk-ease), overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete; }
    }
  `];
	readDetents() {
		let e = this.renderRoot.querySelector(".probe"), t = e ? getComputedStyle(e).gridTemplateRows.split(" ").map(parseFloat).filter((e) => e > 0) : [];
		return this.detents = (t.length ? t : [innerHeight / 2]).map((e) => Math.min(e, innerHeight)).sort((e, t) => e - t), this.detents;
	}
	get sheetDialog() {
		return this.renderRoot.querySelector("dialog");
	}
	setSheet(e) {
		this.sheetHeight = e, this.sheetDialog?.style.setProperty("height", `${e}px`), this.handle?.setAttribute("aria-valuenow", String(Math.round(e / innerHeight * 100)));
	}
	render() {
		return e`${super.render()}<div class="probe" aria-hidden="true"></div>`;
	}
	updated(e) {
		if (super.updated(e), this.handle?.setAttribute("aria-label", this.i18nDrawer.t("resizeSheet")), !(e.has("swipe") || e.has("placement") || e.has("open"))) return;
		let t = this.sheetDialog;
		if (t) {
			if (!this.handle) {
				let e = document.createElement("div");
				e.className = "handle", e.setAttribute("part", "handle"), e.setAttribute("role", "separator"), e.setAttribute("aria-orientation", "horizontal"), e.setAttribute("aria-valuemin", "0"), e.setAttribute("aria-valuemax", "100"), e.tabIndex = 0, e.addEventListener("pointerdown", (e) => this.onDown(e)), e.addEventListener("keydown", (e) => this.onHandleKey(e)), this.handle = e, t.prepend(e), t.querySelector(".header")?.addEventListener("pointerdown", (e) => this.onDown(e));
			}
			this.handle.hidden = !this.sheetOn, this.handle.setAttribute("aria-label", this.i18nDrawer.t("resizeSheet")), this.sheetOn ? this.open && (e.has("open") || e.has("swipe") || e.has("placement")) && this.setSheet(this.readDetents()[0]) : t.style.removeProperty("height");
		}
	}
	onDown(e) {
		if (!this.sheetOn || e.button !== 0 || this.drag || e.target.closest?.("button, bk-button, a, input")) return;
		let t = this.sheetDialog;
		this.readDetents(), this.drag = {
			id: e.pointerId,
			y: e.clientY,
			h: this.sheetHeight || t.offsetHeight,
			moves: [{
				t: e.timeStamp,
				y: e.clientY
			}],
			onHandle: e.currentTarget === this.handle
		}, t.classList.add("dragging");
		let c = (e) => {
			let t = this.drag;
			if (!t || e.pointerId !== t.id) return;
			t.moves.push({
				t: e.timeStamp,
				y: e.clientY
			}), t.moves.length > 6 && t.moves.shift();
			let c = this.detents[this.detents.length - 1];
			this.setSheet(Math.max(0, Math.min(c, t.h - (e.clientY - t.y))));
		}, l = (e) => {
			let i = this.drag;
			i && e.pointerId === i.id && (window.removeEventListener("pointermove", c), window.removeEventListener("pointerup", l), window.removeEventListener("pointercancel", l), this.drag = void 0, t.classList.remove("dragging"), i.onHandle && e.type === "pointerup" && i.moves.every((e) => Math.abs(e.y - i.y) < n) ? this.step() : this.release(i.moves));
		};
		window.addEventListener("pointermove", c), window.addEventListener("pointerup", l), window.addEventListener("pointercancel", l);
	}
	step() {
		let e = this.detents, t = e.reduce((t, c, l) => Math.abs(c - this.sheetHeight) < Math.abs(e[t] - this.sheetHeight) ? l : t, 0);
		this.setSheet(e[(t + 1) % e.length]);
	}
	release(e) {
		let t = e[0], c = e[e.length - 1], l = c.t - t.t >= 16 ? (c.y - t.y) / (c.t - t.t) : 0, i = this.sheetHeight - l * 120;
		if (i < this.detents[0] / 2 && this.dismissible && r(this, "cancel", !0)) {
			this.close("swipe");
			return;
		}
		let a = this.detents.reduce((e, t) => Math.abs(t - i) < Math.abs(e - i) ? t : e);
		this.setSheet(a);
	}
	onHandleKey(e) {
		if (!this.sheetOn) return;
		let t = this.readDetents(), c = t.reduce((e, c, l) => Math.abs(c - this.sheetHeight) < Math.abs(t[e] - this.sheetHeight) ? l : e, 0), l = e.key === "ArrowUp" ? Math.min(t.length - 1, c + 1) : e.key === "ArrowDown" ? Math.max(0, c - 1) : e.key === "Home" ? 0 : e.key === "End" ? t.length - 1 : -1;
		l < 0 || (e.preventDefault(), this.setSheet(t[l]));
	}
};
a("bk-drawer", o);
export { o as BkDrawer };
