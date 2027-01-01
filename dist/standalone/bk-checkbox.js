import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-Dij-JSZL.js";
import { K as e, _ as a, ct as o, it as r, tt as i } from "./chunks/base-s3v2ML2a.js";
import { t } from "./chunks/choice-media-uT4aGjhy.js";
import { n, t as s } from "./chunks/toggle-control-CeOegglg.js";
import "./chunks/common-_JV9Pund.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
// dist/components/bk-checkbox.js
var c = class extends s {
	static properties = {
		...s.properties,
		indeterminate: {
			type: Boolean,
			reflect: !0
		}
	};
	constructor() {
		super(), this.indeterminate = !1;
	}
	static styles = [
		a,
		s.toggleStyles,
		o`
    :host {
      --_bk-checkbox-box: ${n.md};
      --_bk-choice-media-padding: var(--bk-checkbox-card-padding, var(--bk-space-3)); --_bk-choice-media-gap: var(--bk-checkbox-card-gap, var(--bk-space-3));
      --_bk-choice-media-radius: var(--bk-checkbox-card-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      --_bk-choice-media-selected: var(--bk-checkbox-card-selected-border, var(--bk-accent-solid));
      --_bk-choice-media-hover: var(--bk-checkbox-card-hover, var(--bk-hover)); --_bk-choice-media-pressed: var(--bk-checkbox-card-pressed, var(--bk-pressed));
      --_bk-choice-media-ratio: var(--bk-checkbox-media-ratio, auto); --_bk-choice-media-fit: var(--bk-checkbox-media-fit, cover);
      --_bk-choice-media-bg: var(--bk-checkbox-media-bg, transparent); --_bk-choice-media-inset: var(--bk-checkbox-media-inset, var(--bk-space-2));
      --_bk-choice-media-mark: var(--bk-checkbox-bg, var(--bk-surface));
    }
    :host([size="sm"]) { --_bk-checkbox-box: ${n.sm}; }
    :host([size="lg"]) { --_bk-checkbox-box: ${n.lg}; }
    .indicator {
      flex: none; display: grid; place-items: center;
      width: var(--_bk-checkbox-box); height: var(--_bk-checkbox-box); margin-top: round(calc((1lh - var(--_bk-checkbox-box)) / 2 + 1px), 1px);
      border-radius: var(--bk-checkbox-radius, var(--bk-radius-xs));
      background: var(--bk-checkbox-bg, var(--bk-surface)); border: var(--bk-border-width) solid var(--bk-checkbox-border, var(--bk-line-strong)); box-shadow: var(--bk-shadow-control);
      color: var(--bk-checkbox-checked-fg, var(--bk-on-accent));
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast);
    }
    @media (hover: hover) { :host(:not([disabled]):not(:state(disabled)):not(:state(readonly)):not([checked]):not([indeterminate])) label:hover .indicator { border-color: var(--bk-checkbox-border-hover, var(--bk-line-hover)); } }
    :host(:not([disabled]):not(:state(disabled)):not(:state(readonly))) label:active .indicator { background-color: var(--bk-checkbox-pressed-bg, var(--bk-pressed)); }
    @media (hover: hover) {
      :host(:not([disabled]):not(:state(disabled)):not(:state(readonly))[checked]) label:hover .indicator, :host(:not([disabled]):not(:state(disabled)):not(:state(readonly))[indeterminate]) label:hover .indicator {
        background-color: var(--bk-checkbox-checked-hover-bg, var(--bk-accent-hover)); border-color: var(--bk-checkbox-checked-hover-bg, var(--bk-accent-hover));
      }
    }
    :host(:not([disabled]):not(:state(disabled)):not(:state(readonly))[checked]) label:active .indicator, :host(:not([disabled]):not(:state(disabled)):not(:state(readonly))[indeterminate]) label:active .indicator {
      background-color: var(--bk-checkbox-checked-pressed-bg, var(--bk-accent-active)); border-color: var(--bk-checkbox-checked-pressed-bg, var(--bk-accent-active));
    }
    :host([checked]) .indicator, :host([indeterminate]) .indicator {
      background: var(--bk-checkbox-checked-bg, var(--bk-accent-solid)); border-color: var(--bk-checkbox-checked-bg, var(--bk-accent-solid));
    }
    :host([invalid]) .indicator, :host(:state(invalid)) .indicator { border-color: var(--bk-danger-solid); }
    bk-icon { --bk-icon-size: calc(var(--_bk-checkbox-box) - 2 * var(--bk-border-width)); }

    /* Choice card: the same box as a card radio, the check at the end. */
    :host(:state(card)) { display: flex; min-width: 0; }
    :host(:state(card)) label {
      flex: 1; align-items: center; gap: var(--bk-checkbox-card-gap, var(--bk-space-3)); min-width: 0;
      padding: var(--bk-checkbox-card-padding, var(--bk-space-3));
      background: var(--bk-checkbox-card-bg, var(--bk-surface));
      border: var(--bk-border-width) solid var(--bk-checkbox-card-border, var(--bk-line));
      border-radius: var(--bk-checkbox-card-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast);
    }
    :host(:state(card)) .text { flex: 1; min-width: 0; }
    :host(:state(card)) .indicator { order: 1; margin-top: 0; }
    :host(:state(card)) ::slotted([slot="end"]) { order: 2; }
    :host(:state(card)) [part="label"] { font-weight: var(--bk-checkbox-card-label-weight, var(--bk-weight-medium)); }
    @media (hover: hover) {
      :host(:state(card):not([checked]):not([disabled]):not(:state(disabled)):not(:state(readonly))) label:hover { background: var(--bk-checkbox-card-hover, var(--bk-hover)); }
    }
    :host(:state(card):not([checked]):not([disabled]):not(:state(disabled)):not(:state(readonly))) label:active { background: var(--bk-checkbox-card-pressed, var(--bk-pressed)); }
    :host(:state(card)[checked]) label {
      background: var(--bk-checkbox-card-selected-bg, var(--bk-accent-soft));
      border-color: var(--bk-checkbox-card-selected-border, var(--bk-accent-solid));
    }
    :host(:state(card):state(invalid)) label { border-color: var(--bk-danger-solid); }
    /* The card is the focused part: the ring goes around it, not around the box. */
    :host(:state(card)) .indicator:has(> input:focus-visible) { outline: none; }
    :host(:state(card)) label:has(input:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) {
      :host(:state(card)) label { border-color: CanvasText; }
      :host(:state(card)[checked]) label { border-color: Highlight; }
    }
  `,
		t
	];
	willUpdate(e) {
		super.willUpdate(e);
		let a = this.internals.states;
		a.has("card") && this.slots.has("media") ? a.add("media") : a.delete("media");
	}
	renderMedia(e) {
		return r`<span class="media" part="media" aria-hidden=${e ? "true" : i}><slot name="media"></slot></span>`;
	}
	updated(e) {
		super.updated(e);
		let a = this.control;
		a && (a.indeterminate = this.indeterminate);
	}
	onInput(e) {
		this.indeterminate = !1, super.onInput(e);
	}
	onChange(e) {
		this.indeterminate = !1, super.onChange(e);
	}
	renderIndicator(e) {
		let a = this.indeterminate ? "remove" : this.checked ? "check" : "";
		return r`<span class="indicator mark" part="box">${e}${a ? r`<bk-icon name=${a}></bk-icon>` : i}</span>`;
	}
};
e("bk-checkbox", c);
export { c as BkCheckbox };
