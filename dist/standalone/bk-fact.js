import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-fact.js
var a = class extends e {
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
	static styles = [i, t`
    :host { display: grid; align-content: start; gap: var(--bk-fact-gap, var(--bk-space-1)); min-width: 0; }
    :host([wide]) { grid-column: 1 / -1; }
    .label { font-size: var(--bk-fact-label-size, var(--bk-label-size, var(--bk-text-xs))); font-weight: var(--bk-label-weight, inherit); text-transform: var(--bk-label-transform, none); letter-spacing: var(--bk-label-tracking, normal); line-height: var(--bk-leading-heading); color: var(--bk-fact-label-fg, var(--bk-label-color, var(--bk-text-muted))); }
    .value { min-width: 0; font-size: var(--bk-fact-value-size, var(--bk-type-body)); line-height: var(--bk-leading-body); color: var(--bk-fact-value-fg, var(--bk-text)); overflow-wrap: anywhere; }
  `];
	render() {
		return n`<div class="label" part="label"><slot name="label">${this.label}</slot></div>
      <div class="value" part="value"><slot></slot></div>`;
	}
};
r("bk-fact", a);
export { a as BkFact };
