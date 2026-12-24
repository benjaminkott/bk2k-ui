import "./chunks/tokens-Chigt90c.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/slots-BZFhndBA.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-oxJRSr-w.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-3aSRGntl.js";
import "./chunks/shortcuts-CE-5UvY5.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/define-BakTEp2d.js";
import { r } from "./chunks/events-CslF_ewR.js";
import { c, l, t as o } from "./chunks/i18n-D3y5_9G0.js";
import { t as s } from "./chunks/styles-X0gPQvC3.js";
import "./bk-button.js";
import "./chunks/close-Bk0WdZF6.js";
// dist/i18n/parts/load/components/bk-action-bar.js
l("en", "components/bk-action-bar", {
	clear: "Clear",
	clearSelection: "Clear selection",
	close: "Close",
	selectedCount: "{count} selected",
	selectionActions: "Actions for the selection"
}), c("components/bk-action-bar", { de: () => import("./chunks/bk-action-bar-Bid-0Xdq.js") });
// dist/components/bk-action-bar.js
var e = class extends t {
	static properties = {
		count: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		clearLabel: { attribute: "clear-label" },
		label: {}
	};
	i18n = new o(this);
	internals = this.attachInternals();
	last = 0;
	constructor() {
		super(), this.count = 0;
	}
	static styles = [s, u`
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
	willUpdate(a) {
		super.willUpdate(a), this.count > 0 && (this.last = this.count), this.internals.states[this.count > 0 ? "add" : "delete"]("shown");
	}
	clear() {
		r(this, "close");
	}
	render() {
		if (!this.last) return n;
		let t = new Intl.NumberFormat(this.i18n.locale).format(this.last);
		return a`<div class="bar" part="base" role="group" aria-label=${this.label || this.i18n.t("selectionActions")}>
      <span class="count" part="count">${this.i18n.t("selectedCount", { count: t })}</span>
      <div class="actions"><slot></slot></div>
      <bk-button part="clear" variant="ghost" size="sm" icon="close" label=${this.clearLabel || this.i18n.t("clearSelection")}
        @click=${this.clear}></bk-button>
    </div>`;
	}
};
i("bk-action-bar", e);
export { e as BkActionBar };
