import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/field-DkBkSgJI.js";
import "./chunks/slots-KIBWtW6G.js";
import "./chunks/form-control-D2cms1F3.js";
import { a as e, n as t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { c as r, l as i, t as a } from "./chunks/i18n-C25ICsGB.js";
import { t as o } from "./chunks/define-DLf_4gxE.js";
import { t as s } from "./chunks/styles-R5Ao6OjN.js";
import { t as c } from "./chunks/toggle-control-ayHNInda.js";
// dist/i18n/parts/load/components/bk-switch.js
i("en", "components/bk-switch", {
	switchOff: "Off",
	switchOn: "On"
}), r("components/bk-switch", { de: () => import("./chunks/bk-switch-BLHoAHnX.js") });
// dist/components/bk-switch.js
var l = class extends c {
	static properties = {
		...c.properties,
		stateLabels: {
			type: Boolean,
			attribute: "state-labels",
			reflect: !0
		}
	};
	i18n = new a(this);
	constructor() {
		super(), this.stateLabels = !1;
	}
	static styles = [
		s,
		c.toggleStyles,
		n`
    :host {
      --_bk-switch-h: var(--bk-switch-height, var(--bk-switch-height-md, var(--bk-icon-md)));
      --_bk-switch-w: var(--bk-switch-width, var(--bk-switch-width-md, calc(1.8 * var(--_bk-switch-h))));
    }
    /*
     * The track is centred on the first line of the label, in whole pixels (the 1px is the padding of .text).
     * A track that is higher than the line starts at the top of the label (see toggle-control.ts).
     */
    :host {
      --_bk-switch-top: max(0px, round(calc((1lh - var(--_bk-switch-h)) / 2 + 1px), 1px));
      --_bk-toggle-control-centre: calc(var(--_bk-switch-top) + var(--_bk-switch-h) / 2);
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
      /* Round at the default --bk-radius-scale; a look with sharper corners makes the track and the thumb squarer. */
      --_bk-switch-radius: var(--bk-switch-radius, calc(var(--_bk-switch-h) / 2 * min(1, var(--bk-radius-scale))));
      flex: none; width: var(--_bk-switch-w); height: var(--_bk-switch-h); margin-top: var(--_bk-switch-top); border-radius: var(--_bk-switch-radius);
      background: var(--bk-switch-track, var(--bk-line-mid)); box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-switch-border, var(--bk-line-strong));
      transition: background-color var(--bk-duration) var(--bk-ease);
    }
    /*
     * While the user presses the switch, the knob stretches toward the other end (--_bk-switch-stretch), as
     * the knob of a slider grows while held. A knob that is on keeps its end and stretches inward.
     * The knob moves with inset-inline-start, not with translate: a transform paints between the pixels, and
     * the knob then sits off the centre of a track that stands on half a pixel.
     */
    .thumb {
      --_bk-switch-stretch: 0px;
      position: absolute; top: var(--_bk-switch-inset); inset-inline-start: var(--_bk-switch-inset);
      width: calc(var(--_bk-switch-h) - 2 * var(--_bk-switch-inset) + var(--_bk-switch-stretch)); height: calc(var(--_bk-switch-h) - 2 * var(--_bk-switch-inset));
      border-radius: max(0px, calc(var(--_bk-switch-radius) - var(--_bk-switch-inset))); background: var(--bk-switch-thumb, var(--bk-thumb)); box-shadow: var(--bk-switch-thumb-shadow, var(--bk-shadow-control));
      transition: inset-inline-start var(--bk-duration) var(--bk-ease), width var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) { :host(:not([disabled]):not(:state(disabled)):not([checked])) label:hover .indicator { box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-switch-border-hover, var(--bk-line-hover)); } }
    :host(:not([disabled]):not(:state(disabled))) label:active .thumb { --_bk-switch-stretch: calc(var(--bk-switch-thumb-stretch, 0.3) * var(--_bk-switch-h)); }
    :host([invalid]) .indicator, :host(:state(invalid)) .indicator { box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-danger-solid); }
    .state {
      position: absolute; inset-block: 0; inset-inline-end: calc(var(--_bk-switch-h) / 3); display: grid; align-items: center;
      font-size: var(--bk-switch-state-size, var(--bk-text-2xs)); font-weight: var(--bk-switch-state-weight, var(--bk-weight-semibold));
      line-height: 1; color: var(--bk-switch-state-fg, var(--bk-text)); user-select: none; pointer-events: none;
    }
    :host([checked]) .state { inset-inline-end: auto; inset-inline-start: calc(var(--_bk-switch-h) / 3); color: var(--bk-switch-state-fg-on, var(--bk-on-accent)); }
    :host([checked]) .indicator { background: var(--bk-switch-track-on, var(--bk-accent-fill)); box-shadow: none; }
    @media (hover: hover) { :host([checked]:not([disabled]):not(:state(disabled))) label:hover .indicator { background: var(--bk-switch-track-on-hover, var(--bk-accent-fill-hover)); } }
    :host([checked]) .thumb { inset-inline-start: calc(var(--_bk-switch-w) - var(--_bk-switch-h) + var(--_bk-switch-inset) - var(--_bk-switch-stretch)); }
  `
	];
	inputAttrs() {
		return { role: "switch" };
	}
	renderIndicator(n) {
		let r = this.stateLabels ? e`<span class="state" part="state" aria-hidden="true">${this.i18n.t(this.checked ? "switchOn" : "switchOff")}</span>` : t;
		return e`<span class="indicator" part="track">${n}${r}<span class="thumb" part="thumb"></span></span>`;
	}
};
o("bk-switch", l);
export { l as BkSwitch };
