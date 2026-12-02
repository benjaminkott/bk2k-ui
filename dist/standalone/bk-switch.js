import { p as e, s as t, t as n, u as r } from "./chunks/define-D5nfJz_H.js";
import { t as i } from "./chunks/i18n-CzvfUhTl.js";
import { t as a } from "./chunks/styles-D8KtnTo9.js";
import { t as o } from "./chunks/toggle-control-CzZUC8Ej.js";
// dist/components/bk-switch.js
var s = class extends o {
	static properties = {
		...o.properties,
		stateLabels: {
			type: Boolean,
			attribute: "state-labels",
			reflect: !0
		}
	};
	i18n = new i(this);
	constructor() {
		super(), this.stateLabels = !1;
	}
	static styles = [
		a,
		o.toggleStyles,
		e`
    :host {
      --_bk-switch-h: var(--bk-switch-height, var(--bk-switch-height-md, var(--bk-icon-md)));
      --_bk-switch-w: var(--bk-switch-width, var(--bk-switch-width-md, calc(1.8 * var(--_bk-switch-h))));
    }
    :host([size="sm"]) {
      --_bk-switch-h: var(--bk-switch-height, var(--bk-switch-height-sm, var(--bk-icon-sm)));
      --_bk-switch-w: var(--bk-switch-width, var(--bk-switch-width-sm, calc(1.8 * var(--_bk-switch-h))));
    }
    :host([size="lg"]) {
      --_bk-switch-h: var(--bk-switch-height, var(--bk-switch-height-lg, var(--bk-icon-lg)));
      --_bk-switch-w: var(--bk-switch-width, var(--bk-switch-width-lg, calc(1.8 * var(--_bk-switch-h))));
    }
    :host([state-labels]) {
      --_bk-switch-w: var(--bk-switch-width, var(--bk-switch-width-labelled, calc(2.6 * var(--_bk-switch-h))));
    }
    .indicator {
      --_bk-switch-inset: var(--bk-switch-inset, var(--bk-space-0));
      flex: none; width: var(--_bk-switch-w); height: var(--_bk-switch-h); border-radius: var(--bk-radius-full);
      background: var(--bk-switch-track, var(--bk-line-mid)); box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-switch-border, var(--bk-line-strong));
      transition: background-color var(--bk-duration) var(--bk-ease);
    }
    .thumb {
      position: absolute; top: var(--_bk-switch-inset); inset-inline-start: var(--_bk-switch-inset);
      width: calc(var(--_bk-switch-h) - 2 * var(--_bk-switch-inset)); height: calc(var(--_bk-switch-h) - 2 * var(--_bk-switch-inset));
      border-radius: 50%; background: var(--bk-switch-thumb, var(--bk-thumb)); box-shadow: var(--bk-switch-thumb-shadow, var(--bk-shadow-control));
      transition: translate var(--bk-duration) var(--bk-ease);
    }
    @media (hover: hover) { :host(:not([disabled]):not(:state(disabled)):not([checked])) label:hover .indicator { box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-switch-border-hover, var(--bk-line-hover)); } }
    :host(:not([disabled]):not(:state(disabled))) label:active .thumb { scale: 0.9; }
    :host([invalid]) .indicator, :host(:state(invalid)) .indicator { box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-danger-solid); }
    .state {
      position: absolute; inset-block: 0; inset-inline-end: calc(var(--_bk-switch-h) / 3); display: grid; align-items: center;
      font-size: var(--bk-switch-state-size, var(--bk-text-2xs)); font-weight: var(--bk-switch-state-weight, var(--bk-weight-semibold));
      line-height: 1; color: var(--bk-switch-state-fg, var(--bk-text)); user-select: none; pointer-events: none;
    }
    :host([checked]) .state { inset-inline-end: auto; inset-inline-start: calc(var(--_bk-switch-h) / 3); color: var(--bk-switch-state-fg-on, var(--bk-on-accent)); }
    :host([checked]) .indicator { background: var(--bk-switch-track-on, var(--bk-accent-fill)); box-shadow: none; }
    @media (hover: hover) { :host([checked]:not([disabled]):not(:state(disabled))) label:hover .indicator { background: var(--bk-switch-track-on-hover, var(--bk-accent-fill-hover)); } }
    :host([checked]) .thumb { translate: calc(var(--_bk-switch-w) - var(--_bk-switch-h)) 0; }
    :host([checked]:dir(rtl)) .thumb { translate: calc(var(--_bk-switch-h) - var(--_bk-switch-w)) 0; }
  `
	];
	inputAttrs() {
		return { role: "switch" };
	}
	renderIndicator() {
		let e = this.stateLabels ? r`<span class="state" part="state" aria-hidden="true">${this.i18n.t(this.checked ? "switchOn" : "switchOff")}</span>` : t;
		return r`<span class="indicator" part="track">${e}<span class="thumb" part="thumb"></span></span>`;
	}
};
n("bk-switch", s);
export { s as BkSwitch };
