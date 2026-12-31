import "./chunks/tokens-B-dk20vn.js";
import { a as e, u } from "./chunks/lit-CE6ENMV5.js";
import { i, s, t } from "./chunks/define-DhPnT8na.js";
import { t as a } from "./chunks/styles-BzahBZEO.js";
import "./bk-divider.js";
// dist/components/bk-toolbar.js
var o = "button, a[href], input, select, textarea, [tabindex]:not(slot), [contenteditable]:not([contenteditable=false])", r = /^(?:text|search|url|tel|email|password|number|date|time|datetime-local|month|week)$/, c = class extends i {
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
	observer = s(() => this.syncItems());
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
	static styles = [a, u`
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
		let e = [], u = (i) => {
			for (let s of i.children) s instanceof HTMLElement && !s.hidden && s.localName !== "bk-divider" && (l(s) ? n(s) || e.push(s) : u(s));
		};
		return u(this), e;
	}
	syncItems(e) {
		e && (this.active = e);
		let u = this.items, i = this.active && u.includes(this.active) ? this.active : u[0] ?? null;
		for (let e of u) e.tabIndex = e === i ? 0 : -1;
		for (let e of this.querySelectorAll(":not(:defined)")) customElements.whenDefined(e.localName).then(() => this.syncItems());
	}
	focus(e) {
		let u = this.items;
		(this.active && u.includes(this.active) ? this.active : u[0])?.focus(e);
	}
	itemOf(e) {
		let u = this.items;
		return e.composedPath().find((e) => u.includes(e)) ?? null;
	}
	onFocusin = (e) => {
		let u = this.itemOf(e);
		u && u !== this.active && this.syncItems(u);
	};
	onKeydown = (e) => {
		if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
		let u = e.composedPath()[0];
		if (u instanceof HTMLElement && (u.isContentEditable || u.localName === "textarea" || u instanceof HTMLInputElement && r.test(u.type))) return;
		let i = this.itemOf(e);
		if (!i) return;
		let s = this.orientation === "vertical", t = this.matches(":dir(rtl)"), a = s ? "ArrowDown" : t ? "ArrowLeft" : "ArrowRight", o = s ? "ArrowUp" : t ? "ArrowRight" : "ArrowLeft", c = this.items, l = c.indexOf(i), n = e.key === a ? c[(l + 1) % c.length] : e.key === o ? c[(l - 1 + c.length) % c.length] : e.key === "Home" ? c[0] : e.key === "End" ? c[c.length - 1] : null;
		n && (e.preventDefault(), this.syncItems(n), n.focus());
	};
	render() {
		return e`<div class="row" part="base"><slot @slotchange=${() => this.syncItems()}></slot></div>`;
	}
};
function l(e) {
	return !!e.shadowRoot?.delegatesFocus || e.matches(o);
}
function n(e) {
	return e.matches(":disabled") ? !0 : e.disabled === !0 && !e.getAttribute("disabled-reason");
}
t("bk-toolbar", c);
export { c as BkToolbar };
