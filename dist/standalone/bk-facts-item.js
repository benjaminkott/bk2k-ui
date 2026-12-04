import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-CPJ_o_GO.js";
import { t as i } from "./chunks/slots-CS9tU4ID.js";
import { t as a } from "./chunks/styles-Bz8F79EW.js";
// dist/components/bk-facts-item.js
var o = class extends n {
	static properties = {
		label: {},
		wide: {
			type: Boolean,
			reflect: !0
		}
	};
	constructor() {
		super(), this.label = "", this.wide = !1, this.attachInternals().role = "listitem";
	}
	static styles = [a, t`
    :host {
      display: var(--_bk-facts-display, grid); flex-wrap: wrap; align-content: start; min-width: 0;
      gap: var(--bk-facts-item-gap, var(--bk-space-1)) var(--_bk-facts-col-gap, 0px);
      padding-block: var(--_bk-facts-pad, 0px); align-items: baseline;
    }
    .label { flex: var(--_bk-facts-label-flex, none); min-inline-size: 0; }
    .value { flex: var(--_bk-facts-value-flex, none); }
    .actions { flex: none; display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); justify-self: start; }
    .actions[hidden] { display: none; }
    :host([wide]) { grid-column: 1 / -1; }
    .label { font-size: var(--bk-facts-item-label-size, var(--bk-label-size, var(--bk-text-xs))); font-weight: var(--bk-label-weight, inherit); text-transform: var(--bk-label-transform, none); letter-spacing: var(--bk-label-tracking, normal); line-height: var(--bk-line-height-heading); font-family: var(--bk-font-label, inherit); color: var(--bk-facts-item-label-fg, var(--bk-label-color, var(--bk-text-muted))); }
    .value { min-width: 0; font-size: var(--bk-facts-item-value-size, var(--bk-type-body)); line-height: var(--bk-line-height-body); color: var(--bk-facts-item-value-fg, var(--bk-text)); overflow-wrap: anywhere; }
  `];
	slots = new i(this);
	render() {
		return e`<div class="label" part="label"><slot name="label">${this.label}</slot></div>
      <div class="value" part="value"><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>`;
	}
};
r("bk-facts-item", o);
export { o as BkFactsItem };
