import "./chunks/tokens-oFJsUuMP.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { a as r, t as i } from "./chunks/define-CbD8c8_C.js";
import { t as a } from "./chunks/styles-3vLLuSM_.js";
import "./bk-divider.js";
// dist/components/bk-toolbar.js
var o = "button, a[href], input, select, textarea, [tabindex]:not(slot), [contenteditable]:not([contenteditable=false])", s = /^(?:text|search|url|tel|email|password|number|date|time|datetime-local|month|week)$/, c = class extends t {
	static properties = {
		label: {},
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	internals = this.attachInternals();
	active = null;
	observer = r(() => this.syncItems());
	constructor() {
		super(), this.label = "", this.orientation = "horizontal", this.variant = "plain", this.internals.role = "toolbar", this.addEventListener("keydown", this.onKeydown), this.addEventListener("focusin", this.onFocusin);
	}
	connectedCallback() {
		super.connectedCallback(), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"disabled",
				"disabled-reason",
				"hidden"
			]
		}), this.syncItems();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	static styles = [a, n`
    :host { display: block; }
    .row {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-toolbar-gap, var(--bk-space-1));
    }
    :host([orientation="vertical"]) { display: inline-block; vertical-align: top; }
    :host([orientation="vertical"]) .row { flex-direction: column; flex-wrap: nowrap; }
    /* Dividers run across the row, from edge to edge of the controls. */
    ::slotted(bk-divider) { align-self: stretch; margin-inline: var(--bk-toolbar-divider-spacing, var(--bk-space-1)); }
    :host([orientation="vertical"]) ::slotted(bk-divider) { margin-inline: 0; margin-block: var(--bk-toolbar-divider-spacing, var(--bk-space-1)); }
    :host([variant="floating"]) { display: inline-block; vertical-align: middle; max-inline-size: 100%; }
    :host([variant="floating"]) .row {
      padding: var(--bk-toolbar-padding, var(--bk-space-1));
      background: var(--bk-toolbar-bg, var(--bk-layer-overlay-bg));
      border: var(--bk-border-width) solid var(--bk-toolbar-border, var(--bk-layer-overlay-border));
      border-radius: var(--bk-toolbar-radius, var(--bk-radius-container, var(--bk-radius-md)));
      box-shadow: var(--bk-toolbar-shadow, var(--bk-layer-overlay-shadow));
      backdrop-filter: var(--bk-toolbar-backdrop, none); -webkit-backdrop-filter: var(--bk-toolbar-backdrop, none);
    }
    @media (forced-colors: active) { :host([variant="floating"]) .row { border-color: CanvasText; } }
  `];
	willUpdate(e) {
		super.willUpdate(e), this.internals.ariaLabel = this.label || null, this.internals.ariaOrientation = this.orientation === "vertical" ? "vertical" : "horizontal";
	}
	updated(e) {
		if (super.updated(e), e.has("orientation")) for (let e of this.children) e.localName === "bk-divider" && e.requestUpdate();
	}
	get items() {
		let e = [], t = (n) => {
			for (let r of n.children) r instanceof HTMLElement && !r.hidden && r.localName !== "bk-divider" && (l(r) ? u(r) || e.push(r) : t(r));
		};
		return t(this), e;
	}
	syncItems(e) {
		e && (this.active = e);
		let t = this.items, n = this.active && t.includes(this.active) ? this.active : t[0] ?? null;
		for (let e of t) e.tabIndex = e === n ? 0 : -1;
		for (let e of this.querySelectorAll(":not(:defined)")) customElements.whenDefined(e.localName).then(() => this.syncItems());
	}
	focus(e) {
		let t = this.items;
		(this.active && t.includes(this.active) ? this.active : t[0])?.focus(e);
	}
	itemOf(e) {
		let t = this.items;
		return e.composedPath().find((e) => t.includes(e)) ?? null;
	}
	onFocusin = (e) => {
		let t = this.itemOf(e);
		t && t !== this.active && this.syncItems(t);
	};
	onKeydown = (e) => {
		if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
		let t = e.composedPath()[0];
		if (t instanceof HTMLElement && (t.isContentEditable || t.localName === "textarea" || t instanceof HTMLInputElement && s.test(t.type))) return;
		let n = this.itemOf(e);
		if (!n) return;
		let r = this.orientation === "vertical", i = this.matches(":dir(rtl)"), a = r ? "ArrowDown" : i ? "ArrowLeft" : "ArrowRight", o = r ? "ArrowUp" : i ? "ArrowRight" : "ArrowLeft", c = this.items, l = c.indexOf(n), u = e.key === a ? c[(l + 1) % c.length] : e.key === o ? c[(l - 1 + c.length) % c.length] : e.key === "Home" ? c[0] : e.key === "End" ? c[c.length - 1] : null;
		u && (e.preventDefault(), this.syncItems(u), u.focus());
	};
	render() {
		return e`<div class="row" part="base"><slot @slotchange=${() => this.syncItems()}></slot></div>`;
	}
};
function l(e) {
	return !!e.shadowRoot?.delegatesFocus || e.matches(o);
}
function u(e) {
	return e.matches(":disabled") ? !0 : e.disabled === !0 && !e.getAttribute("disabled-reason");
}
i("bk-toolbar", c);
export { c as BkToolbar };
