import { f as e, l as t, t as n } from "./chunks/define-DuHOzgPA.js";
import { t as r } from "./chunks/styles-DGcyDZbc.js";
import { t as i } from "./chunks/toggle-control-C5UYUjmP.js";
// dist/components/bk-switch.js
var a = class extends i {
	static styles = [
		r,
		i.toggleStyles,
		e`
    :host {
      --_h: var(--bk-switch-height, var(--bk-switch-height-md, var(--bk-icon-md)));
      --_w: var(--bk-switch-width, var(--bk-switch-width-md, calc(1.8 * var(--_h))));
    }
    :host([size="sm"]) {
      --_h: var(--bk-switch-height, var(--bk-switch-height-sm, var(--bk-icon-sm)));
      --_w: var(--bk-switch-width, var(--bk-switch-width-sm, calc(1.8 * var(--_h))));
    }
    :host([size="lg"]) {
      --_h: var(--bk-switch-height, var(--bk-switch-height-lg, var(--bk-icon-lg)));
      --_w: var(--bk-switch-width, var(--bk-switch-width-lg, calc(1.8 * var(--_h))));
    }
    .indicator {
      --_inset: var(--bk-switch-inset, var(--bk-space-0));
      flex: none; width: var(--_w); height: var(--_h); border-radius: var(--bk-radius-full);
      background: var(--bk-switch-track, var(--bk-line-mid)); box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-switch-border, transparent);
      transition: background-color var(--bk-duration) var(--bk-ease);
    }
    .thumb {
      position: absolute; top: var(--_inset); inset-inline-start: var(--_inset);
      width: calc(var(--_h) - 2 * var(--_inset)); height: calc(var(--_h) - 2 * var(--_inset));
      border-radius: 50%; background: var(--bk-switch-thumb, var(--bk-thumb)); box-shadow: var(--bk-switch-thumb-shadow, var(--bk-shadow-control));
      transition: translate var(--bk-duration) var(--bk-ease);
    }
    @media (hover: hover) { :host(:not([disabled]):not(:state(disabled)):not([checked])) label:hover .indicator { box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-switch-border-hover, var(--bk-line-hover)); } }
    :host(:not([disabled]):not(:state(disabled))) label:active .thumb { scale: 0.9; }
    :host([invalid]) .indicator, :host(:state(invalid)) .indicator { box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-danger-solid); }
    :host([checked]) .indicator { background: var(--bk-switch-track-on, var(--bk-accent-fill)); box-shadow: none; }
    @media (hover: hover) { :host([checked]:not([disabled]):not(:state(disabled))) label:hover .indicator { background: var(--bk-switch-track-on-hover, var(--bk-accent-fill-hover)); } }
    :host([checked]) .thumb { translate: calc(var(--_w) - var(--_h)) 0; }
    :host([checked]:dir(rtl)) .thumb { translate: calc(var(--_h) - var(--_w)) 0; }
  `
	];
	inputAttrs() {
		return { role: "switch" };
	}
	renderIndicator() {
		return t`<span class="indicator" part="track"><span class="thumb" part="thumb"></span></span>`;
	}
};
n("bk-switch", a);
export { a as BkSwitch };
