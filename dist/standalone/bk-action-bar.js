import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-Ck7O1K0a.js";
import { K as e, Y as o, _ as n, c, ct as i, it as a, t, tt as s } from "./chunks/base-BmP-RTiA.js";
import { v as r } from "./chunks/state-C5jUTwtS.js";
import { t as l } from "./chunks/focus-clear-refvjOt8.js";
import "./chunks/common-CB91Ehn2.js";
// dist/i18n/parts/en/components/bk-action-bar.js
c("en", "components/bk-action-bar", {
	clear: "Clear",
	clearSelection: "Clear selection",
	close: "Close",
	selectedCount: "{count} selected",
	selectionActions: "Actions for the selection"
});
// dist/components/bk-action-bar.js
var u = class extends o {
	static properties = {
		count: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		clearLabel: { attribute: "clear-label" },
		label: {},
		sticky: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new t(this);
	internals = this.attachInternals();
	last = 0;
	opener = null;
	clearFocus = new l(() => {
		let e = this.renderRoot.querySelector(".bar");
		return this.count > 0 && e ? {
			element: this,
			edge: "bottom",
			gap: parseFloat(getComputedStyle(e).paddingTop) || 0
		} : null;
	});
	constructor() {
		super(), this.count = 0, this.sticky = !1, this.addEventListener("focusin", this.onFocusIn);
	}
	connectedCallback() {
		super.connectedCallback(), this.observeArea();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.clearFocus.observe(null);
	}
	static styles = [n, i`
    :host {
      display: none; max-inline-size: 100%; vertical-align: middle;
      opacity: 0; translate: 0 var(--bk-action-bar-offset, var(--bk-space-2));
      transition: opacity var(--bk-duration-fast), translate var(--bk-duration-fast), display var(--bk-duration-fast) allow-discrete;
    }
    :host(:state(shown)) { display: inline-block; opacity: 1; translate: 0 0; }
    @starting-style { :host(:state(shown)) { opacity: 0; translate: 0 var(--bk-action-bar-offset, var(--bk-space-2)); } }
    /* The bar keeps its box at 0: the collection does not move, and the end of the page stays where it is. */
    :host([sticky]) {
      display: block; visibility: hidden; position: sticky; z-index: var(--bk-z-sticky);
      inset-block-end: calc(var(--bk-action-bar-sticky-offset, var(--bk-space-4)) + var(--bk-safe-bottom) + var(--bk-keyboard-inset) + var(--bk-shell-app-sticky-bottom, 0px));
      inline-size: fit-content; margin-inline: auto; align-self: center; justify-self: center;
      transition: opacity var(--bk-duration-fast), visibility var(--bk-duration-fast);
    }
    :host([sticky]:state(shown)) { visibility: visible; }
    /* It fades without a move: a move would make the page longer while the bar is hidden at its end. */
    :host([sticky]) { translate: none; }
    @starting-style { :host([sticky]:state(shown)) { translate: none; } }
    .bar {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-action-bar-gap, var(--bk-space-2));
      padding: var(--bk-action-bar-padding, var(--bk-space-1-5));
      background: var(--bk-action-bar-bg, var(--bk-layer-overlay-bg));
      border: var(--bk-border-width) solid var(--bk-action-bar-border, var(--bk-layer-overlay-border));
      border-radius: var(--bk-action-bar-radius, var(--bk-radius-container, var(--bk-radius-md)));
      box-shadow: var(--bk-action-bar-shadow, var(--bk-layer-overlay-shadow));
      backdrop-filter: var(--bk-action-bar-backdrop, none); -webkit-backdrop-filter: var(--bk-action-bar-backdrop, none);
      color: var(--bk-action-bar-fg, var(--bk-text)); font-size: var(--bk-action-bar-font-size, var(--bk-type-small));
    }
    .count { padding-inline: var(--bk-space-2); font-variant-numeric: tabular-nums; font-weight: var(--bk-weight-medium); white-space: nowrap; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-action-bar-gap, var(--bk-space-2)); }
    @media (forced-colors: active) { .bar { border-color: CanvasText; } }
  `];
	willUpdate(e) {
		super.willUpdate(e), this.count > 0 && (this.last = this.count), this.internals.states[this.count > 0 ? "add" : "delete"]("shown");
	}
	updated(e) {
		e.has("sticky") && this.observeArea(), e.has("count") && this.count <= 0 && this.returnFocus();
	}
	observeArea() {
		this.clearFocus.observe(this.sticky && this.isConnected ? this.parentElement : null);
	}
	onFocusIn = (e) => {
		let o = e.relatedTarget;
		o instanceof HTMLElement && o !== this && !this.contains(o) && (this.opener = o);
	};
	async returnFocus() {
		let e = this.opener;
		this.opener = null, e && this.matches(":focus-within") && (await e.updateComplete, this.count <= 0 && e.isConnected && this.matches(":focus-within") && e.focus({ preventScroll: !0 }));
	}
	clear() {
		r(this, "close");
	}
	render() {
		if (!this.last && !this.sticky) return s;
		let e = new Intl.NumberFormat(this.i18n.locale).format(this.last);
		return a`<div class="bar" part="base" role="group" aria-label=${this.label || this.i18n.t("selectionActions")}>
      <span class="count" part="count">${this.i18n.t("selectedCount", { count: e })}</span>
      <div class="actions"><slot></slot></div>
      <bk-button part="clear" variant="ghost" size="sm" icon="close" label=${this.clearLabel || this.i18n.t("clearSelection")}
        @click=${this.clear}></bk-button>
    </div>`;
	}
};
e("bk-action-bar", u);
export { u as BkActionBar };
