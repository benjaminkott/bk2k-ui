import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/slots-KIBWtW6G.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-CQXAArPQ.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-CoBb_GtV.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-DLf_4gxE.js";
import { r as a } from "./chunks/events-CslF_ewR.js";
import { c as o, l as s, t as c } from "./chunks/i18n-C25ICsGB.js";
import { t as l } from "./chunks/styles-R5Ao6OjN.js";
import "./bk-button.js";
import "./chunks/close-CcDDKPf9.js";
// dist/i18n/parts/load/components/bk-action-bar.js
s("en", "components/bk-action-bar", {
	clear: "Clear",
	clearSelection: "Clear selection",
	close: "Close",
	selectedCount: "{count} selected",
	selectionActions: "Actions for the selection"
}), o("components/bk-action-bar", { de: () => import("./chunks/bk-action-bar-Ci90CVqz.js") });
// dist/components/bk-action-bar.js
var u = class extends n {
	static properties = {
		count: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		clearLabel: { attribute: "clear-label" },
		label: {}
	};
	i18n = new c(this);
	internals = this.attachInternals();
	last = 0;
	constructor() {
		super(), this.count = 0;
	}
	static styles = [l, r`
    :host {
      display: none; max-inline-size: 100%; vertical-align: middle;
      opacity: 0; translate: 0 var(--bk-action-bar-offset, var(--bk-space-2));
      transition: opacity var(--bk-duration-fast), translate var(--bk-duration-fast), display var(--bk-duration-fast) allow-discrete;
    }
    :host(:state(shown)) { display: inline-block; opacity: 1; translate: 0 0; }
    @starting-style { :host(:state(shown)) { opacity: 0; translate: 0 var(--bk-action-bar-offset, var(--bk-space-2)); } }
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
	clear() {
		a(this, "close");
	}
	render() {
		if (!this.last) return t;
		let n = new Intl.NumberFormat(this.i18n.locale).format(this.last);
		return e`<div class="bar" part="base" role="group" aria-label=${this.label || this.i18n.t("selectionActions")}>
      <span class="count" part="count">${this.i18n.t("selectedCount", { count: n })}</span>
      <div class="actions"><slot></slot></div>
      <bk-button part="clear" variant="ghost" size="sm" icon="close" label=${this.clearLabel || this.i18n.t("clearSelection")}
        @click=${this.clear}></bk-button>
    </div>`;
	}
};
i("bk-action-bar", u);
export { u as BkActionBar };
