import "./chunks/tokens-DG-CTQUZ.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-CWjK4kmD.js";
import { t as i } from "./chunks/styles-R5Ao6OjN.js";
// dist/components/bk-drop-target.js
function a(e) {
	return `receiving-${e.toLowerCase().replace(/[^a-z0-9-]/g, "-")}`;
}
var o = 1e3, s = class extends t {
	static properties = {
		accept: {},
		effect: {},
		scope: {
			reflect: !0,
			useDefault: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	internals = this.attachInternals();
	depth = 0;
	types = [];
	stale;
	constructor() {
		super(), this.accept = "", this.effect = "move", this.scope = "self", this.disabled = !1, this.addEventListener("dragenter", this.onEnter), this.addEventListener("dragover", this.onOver), this.addEventListener("dragleave", this.onLeave), this.addEventListener("drop", this.onDrop);
	}
	static styles = [i, n`
    :host { display: block; }
    :host(:state(receiving)) {
      outline: var(--bk-drop-target-width, 2px) dashed var(--bk-drop-target-color, var(--bk-accent-solid));
      outline-offset: var(--bk-drop-target-offset, var(--bk-focus-offset));
      border-radius: var(--bk-drop-target-radius, var(--bk-radius-container, var(--bk-radius-lg)));
    }
    @media (forced-colors: active) { :host(:state(receiving)) { outline-color: Highlight; } }

    /* scope="page": the host takes no space; the overlay lies in the top layer over the whole page. */
    :host([scope="page"]) { display: contents; }
    :host([scope="page"]:state(receiving)) { outline: none; }
    .overlay {
      position: fixed; inset: 0; width: auto; height: auto; max-width: none; max-height: none; margin: 0; border: 0;
      padding: var(--bk-space-section);
      display: grid; place-items: center;
      background: var(--bk-drop-target-overlay-bg, var(--bk-scrim));
      backdrop-filter: var(--bk-drop-target-overlay-blur, var(--bk-blur-scrim));
      color: inherit;
      opacity: 0;
      transition: opacity var(--bk-duration-fast) var(--bk-ease-enter), overlay var(--bk-duration-fast) allow-discrete, display var(--bk-duration-fast) allow-discrete;
    }
    .overlay:not(:popover-open) { display: none; }
    .overlay:popover-open { opacity: 1; }
    @starting-style { .overlay:popover-open { opacity: 0; } }
    .overlay::backdrop { display: none; }
    .panel {
      max-width: var(--bk-measure-md, 40rem);
      padding: var(--bk-drop-target-panel-padding, var(--bk-space-8));
      border: var(--bk-drop-target-width, 2px) dashed var(--bk-drop-target-color, var(--bk-accent-solid));
      border-radius: var(--bk-drop-target-panel-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      background: var(--bk-drop-target-panel-bg, var(--bk-layer-modal-bg));
      color: var(--bk-drop-target-panel-fg, var(--bk-text));
      box-shadow: var(--bk-drop-target-panel-shadow, var(--bk-layer-modal-shadow));
      font-size: var(--bk-drop-target-panel-font-size, var(--bk-text-lg)); font-weight: var(--bk-weight-semibold);
      line-height: var(--bk-line-height-body); text-align: center;
    }
    @media (prefers-reduced-motion: reduce) { .overlay { transition: none; } }
    @media (forced-colors: active) { .overlay { background: Canvas; } .panel { border-color: Highlight; } }
  `];
	get page() {
		return this.scope === "page";
	}
	matched(e) {
		let t = [...e.dataTransfer?.types ?? []], n = this.accept.split(/[\s,]+/).filter(Boolean).map((e) => e.toLowerCase());
		return n.length ? t.filter((e) => n.includes(e.toLowerCase())) : t;
	}
	acceptsType(e) {
		return e.dataTransfer ? !this.accept.trim() || this.matched(e).length > 0 : !1;
	}
	takes(e) {
		return !this.disabled && this.acceptsType(e);
	}
	refuse(e) {
		return !this.disabled || !this.acceptsType(e) ? !1 : (e.preventDefault(), e.dataTransfer.dropEffect = "none", !0);
	}
	get receivingTypes() {
		return this.types;
	}
	receive(e) {
		this.session(!!e);
		let t = this.internals.states, n = e ?? [];
		if (t.has("receiving") === !!e && n.length === this.types.length && n.every((e, t) => e === this.types[t])) return;
		for (let e of this.types) t.delete(a(e));
		this.types = n;
		for (let e of n) t.add(a(e));
		e ? t.add("receiving") : t.delete("receiving");
		let r = this.renderRoot.querySelector(".overlay");
		if (r && "showPopover" in r) {
			let t = r.matches(":popover-open");
			e && !t ? r.showPopover() : !e && t && r.hidePopover();
		}
	}
	end = () => {
		this.depth = 0, this.receive(null);
	};
	onKey = (e) => {
		e.key === "Escape" && this.end();
	};
	session(e) {
		if (clearTimeout(this.stale), this.stale = e ? setTimeout(this.end, o) : void 0, e === this.listening) return;
		this.listening = e;
		let t = e ? document.addEventListener.bind(document) : document.removeEventListener.bind(document);
		t("drop", this.onAnyDrop, !0), t("dragend", this.end, !0), t("keydown", this.onKey, !0);
	}
	listening = !1;
	onAnyDrop = (e) => {
		e.composedPath().includes(this) || queueMicrotask(this.end);
	};
	onEnter = (e) => {
		!this.page && this.takes(e) && (e.preventDefault(), this.depth++, this.receive(this.matched(e)));
	};
	onOver = (e) => {
		this.page || !this.refuse(e) && this.takes(e) && (e.preventDefault(), e.dataTransfer.dropEffect = this.effect, this.receive(this.matched(e)));
	};
	onLeave = (e) => {
		!this.page && this.takes(e) && (this.depth = Math.max(0, this.depth - 1), this.depth || this.receive(null));
	};
	onDrop = (e) => {
		this.refuse(e) ? e.stopImmediatePropagation() : this.takes(e) && (e.preventDefault(), this.end());
	};
	onPageEnter = (e) => {
		this.takes(e) && (e.preventDefault(), this.depth++, this.receive(this.matched(e)));
	};
	onPageOver = (e) => {
		this.takes(e) && (e.preventDefault(), e.dataTransfer.dropEffect = this.effect, this.receive(this.matched(e)));
	};
	onPageLeave = (e) => {
		this.takes(e) && (this.depth = Math.max(0, this.depth - 1), this.depth || this.receive(null));
	};
	onPageDrop = (e) => {
		this.takes(e) && !e.composedPath().includes(this) && (e.preventDefault(), e.stopPropagation(), this.end(), this.dispatchEvent(new DragEvent("drop", {
			dataTransfer: e.dataTransfer,
			bubbles: !0,
			composed: !0,
			cancelable: !0,
			clientX: e.clientX,
			clientY: e.clientY,
			shiftKey: e.shiftKey,
			ctrlKey: e.ctrlKey,
			altKey: e.altKey,
			metaKey: e.metaKey
		})));
	};
	pageOn = !1;
	listenPage(e) {
		if (e === this.pageOn) return;
		this.pageOn = e;
		let t = e ? document.addEventListener.bind(document) : document.removeEventListener.bind(document);
		t("dragenter", this.onPageEnter, !0), t("dragover", this.onPageOver, !0), t("dragleave", this.onPageLeave, !0), t("drop", this.onPageDrop, !0);
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.listenPage(this.page);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.listenPage(!1), this.end();
	}
	updated() {
		this.listenPage(this.page && this.isConnected), this.disabled && this.end();
	}
	render() {
		return this.page ? e`<div class="overlay" part="overlay" popover="manual"><div class="panel" part="panel"><slot></slot></div></div>` : e`<slot></slot>`;
	}
};
r("bk-drop-target", s);
export { s as BkDropTarget, a as receivingState };
