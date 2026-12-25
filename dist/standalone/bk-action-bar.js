import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/slots-Cd1uug7b.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-C2e-ppTw.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/define-C1_30Ewy.js";
import { r } from "./chunks/events-CslF_ewR.js";
import { c, l, t as o } from "./chunks/i18n-PfFKELlG.js";
import { t as s } from "./chunks/scroll-CM_RS1CY.js";
import { t as e } from "./chunks/styles-BFPFCrrC.js";
import "./bk-button.js";
import "./chunks/close-Bk0WdZF6.js";
// dist/i18n/parts/load/components/bk-action-bar.js
l("en", "components/bk-action-bar", {
	clear: "Clear",
	clearSelection: "Clear selection",
	close: "Close",
	selectedCount: "{count} selected",
	selectionActions: "Actions for the selection"
}), c("components/bk-action-bar", { de: () => import("./chunks/bk-action-bar-BJO9T52H.js") });
// dist/components/bk-action-bar.js
var d = class extends t {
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
	i18n = new o(this);
	internals = this.attachInternals();
	last = 0;
	opener = null;
	area = null;
	constructor() {
		super(), this.count = 0, this.sticky = !1, this.addEventListener("focusin", this.onFocusIn);
	}
	connectedCallback() {
		super.connectedCallback(), this.observeArea();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.area?.removeEventListener("focusin", this.onAreaFocus), this.area = null;
	}
	static styles = [e, u`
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
      inset-block-end: calc(var(--bk-action-bar-sticky-offset, var(--bk-space-4)) + var(--bk-safe-bottom) + var(--bk-keyboard-inset) + var(--_bk-shell-app-bottom, 0px));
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
	willUpdate(a) {
		super.willUpdate(a), this.count > 0 && (this.last = this.count), this.internals.states[this.count > 0 ? "add" : "delete"]("shown");
	}
	updated(a) {
		a.has("sticky") && this.observeArea(), a.has("count") && this.count <= 0 && this.returnFocus();
	}
	observeArea() {
		this.area?.removeEventListener("focusin", this.onAreaFocus), this.area = this.sticky && this.isConnected ? this.parentElement : null, this.area?.addEventListener("focusin", this.onAreaFocus);
	}
	onFocusIn = (a) => {
		let n = a.relatedTarget;
		n instanceof HTMLElement && n !== this && !this.contains(n) && (this.opener = n);
	};
	async returnFocus() {
		let a = this.opener;
		this.opener = null, a && this.matches(":focus-within") && (await a.updateComplete, this.count <= 0 && a.isConnected && this.matches(":focus-within") && a.focus({ preventScroll: !0 }));
	}
	onAreaFocus = (a) => {
		let n = a.target;
		if (this.count <= 0 || !(n instanceof Element) || this.contains(n) || !n.matches(":focus-visible, :focus-within")) return;
		let t = a.composedPath()[0];
		t instanceof Element && t.matches(":focus-visible") && requestAnimationFrame(() => {
			if (this.count <= 0 || !this.isConnected || !n.isConnected) return;
			let a = this.getBoundingClientRect(), t = n.getBoundingClientRect(), u = parseFloat(getComputedStyle(this.renderRoot.querySelector(".bar")).paddingTop) || 0;
			t.bottom > a.top - u && t.top < a.bottom && s(n, a.top - u);
		});
	};
	clear() {
		r(this, "close");
	}
	render() {
		if (!this.last && !this.sticky) return n;
		let t = new Intl.NumberFormat(this.i18n.locale).format(this.last);
		return a`<div class="bar" part="base" role="group" aria-label=${this.label || this.i18n.t("selectionActions")}>
      <span class="count" part="count">${this.i18n.t("selectedCount", { count: t })}</span>
      <div class="actions"><slot></slot></div>
      <bk-button part="clear" variant="ghost" size="sm" icon="close" label=${this.clearLabel || this.i18n.t("clearSelection")}
        @click=${this.clear}></bk-button>
    </div>`;
	}
};
i("bk-action-bar", d);
export { d as BkActionBar };
