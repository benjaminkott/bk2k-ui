import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/field-DkBkSgJI.js";
import "./chunks/i18n-C25ICsGB.js";
import "./chunks/form-control-D2cms1F3.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-DLf_4gxE.js";
import { t as a } from "./chunks/slots-KIBWtW6G.js";
import { t as o } from "./chunks/styles-R5Ao6OjN.js";
import { n as s } from "./chunks/toggle-control-ayHNInda.js";
// dist/components/bk-radio.js
var c = class extends n {
	static properties = {
		value: {
			reflect: !0,
			useDefault: !0
		},
		description: {},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		checked: {
			type: Boolean,
			reflect: !0
		},
		variant: { reflect: !0 }
	};
	internals;
	slots = new a(this);
	constructor() {
		super(), this.internals = this.attachInternals(), this.internals.role = "radio", this.value = "", this.description = "", this.disabled = !1, this.checked = !1;
	}
	setGroupState(e) {
		let t = this.internals.states;
		e.readonly ? t.add("readonly") : t.delete("readonly"), e.card ? t.add("card") : t.delete("card"), e.invalid ? t.add("invalid") : t.delete("invalid"), e.groupDisabled ? t.add("disabled") : t.delete("disabled");
		for (let n of ["sm", "lg"]) n === e.size ? t.add(n) : t.delete(n);
		this.internals.ariaDisabled = e.groupDisabled || this.disabled ? "true" : null;
	}
	static styles = [o, r`
    :host {
      --_bk-radio-size: var(--bk-radio-size, ${s.md});
      --_bk-toggle-control-fs: var(--bk-text-md);
      --_bk-radio-card-pad: var(--bk-radio-card-padding-md, var(--bk-space-3));
      --_bk-radio-line: var(--bk-field-height-md, var(--bk-control-md));
      display: flex; min-width: 0; outline: none; cursor: pointer; -webkit-tap-highlight-color: transparent;
    }
    :host(:state(sm)) { --_bk-radio-size: var(--bk-radio-size, ${s.sm}); --_bk-toggle-control-fs: var(--bk-type-small); --_bk-radio-card-pad: var(--bk-radio-card-padding-sm, var(--bk-space-2)); --_bk-radio-line: var(--bk-field-height-sm, var(--bk-control-sm)); }
    :host(:state(lg)) { --_bk-radio-size: var(--bk-radio-size, ${s.lg}); --_bk-toggle-control-fs: var(--bk-type-lead); --_bk-radio-card-pad: var(--bk-radio-card-padding-lg, var(--bk-space-4)); --_bk-radio-line: var(--bk-field-height-lg, var(--bk-control-lg)); }
    :host([disabled]), :host(:state(disabled)) { cursor: not-allowed; }
    :host(:state(readonly)) { cursor: default; }
    .base {
      flex: 1; display: flex; align-items: flex-start; gap: var(--bk-radio-gap, var(--bk-space-inline)); min-width: 0;
      position: relative; min-height: var(--bk-space-6); padding-block: var(--bk-space-0);
      color: var(--bk-radio-fg, var(--bk-text)); font-size: var(--_bk-toggle-control-fs);
      /* Whole pixels, so the circle does not stand on half a pixel (see toggle-control.ts). */
      line-height: var(--bk-line-height-tight);
      user-select: none;
    }
    /* In a row of form controls (bk-form-row) the radio is as high as a field, with the circle on its middle line (see toggle-control.ts). */
    .base {
      min-height: max(var(--bk-space-6), calc(var(--_bk-form-row-toggle, 0) * var(--_bk-radio-line)));
      padding-block-start: max(var(--bk-space-0), calc(var(--_bk-form-row-toggle, 0) * round(down, calc((var(--_bk-radio-line) - 1lh) / 2 - 1px), 1px)));
    }
    .base::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, max(calc(-1 * var(--bk-space-1)), calc((100% - var(--bk-target-min)) / 2))); }
    :host([disabled]) .base, :host(:state(disabled)) .base { opacity: var(--bk-disabled-opacity); }
    .control {
      flex: none; display: grid; place-items: center; width: var(--_bk-radio-size); height: var(--_bk-radio-size);
      /* The circle centres on the first line of the label (the 1px is the padding of .text). */
      margin-top: round(calc((round(up, calc(var(--_bk-toggle-control-fs) * var(--bk-leading-tight)), 1px) - var(--_bk-radio-size)) / 2 + 1px), 1px);
      border-radius: var(--bk-radius-full);
      background: var(--bk-radio-bg, var(--bk-surface)); border: var(--bk-border-width) solid var(--bk-radio-border, var(--bk-line-strong)); box-shadow: var(--bk-shadow-control);
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast);
    }
    .control::after {
      content: ""; width: var(--bk-radio-dot-size, calc(var(--_bk-radio-size) * 0.4)); height: var(--bk-radio-dot-size, calc(var(--_bk-radio-size) * 0.4));
      border-radius: var(--bk-radius-full); background: var(--bk-radio-checked-fg, var(--bk-on-accent)); scale: 0;
      transition: scale var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) {
      :host(:not([disabled]):not(:state(disabled)):not(:state(readonly)):not([checked]):hover) .control { border-color: var(--bk-radio-border-hover, var(--bk-line-hover)); }
    }
    :host(:not([disabled]):not(:state(disabled)):not(:state(readonly)):active) .control { background-color: var(--bk-radio-pressed-bg, var(--bk-pressed)); }
    :host([checked]) .control { background: var(--bk-radio-checked-bg, var(--bk-accent-solid)); border-color: var(--bk-radio-checked-bg, var(--bk-accent-solid)); }
    :host([checked]) .control::after { scale: 1; }
    @media (hover: hover) {
      :host([checked]:not([disabled]):not(:state(disabled)):not(:state(readonly)):hover) .control {
        background-color: var(--bk-radio-checked-hover-bg, var(--bk-accent-hover)); border-color: var(--bk-radio-checked-hover-bg, var(--bk-accent-hover));
      }
    }
    :host([checked]:not([disabled]):not(:state(disabled)):not(:state(readonly)):active) .control {
      background-color: var(--bk-radio-checked-pressed-bg, var(--bk-accent-active)); border-color: var(--bk-radio-checked-pressed-bg, var(--bk-accent-active));
    }
    :host(:state(invalid)) .control { border-color: var(--bk-danger-solid); }
    :host(:focus-visible) .control { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .text { flex: 1; display: grid; gap: var(--bk-space-0); min-width: 0; padding-top: 1px; }
    .description { font-size: var(--bk-text-xs); color: var(--bk-radio-description-fg, var(--bk-text-muted)); }
    .start, .end { display: flex; align-items: center; flex: none; }

    /* Choice card */
    :host(:state(card)) .base {
      align-items: center; gap: var(--bk-radio-card-gap, var(--bk-space-3)); padding: var(--_bk-radio-card-pad);
      background: var(--bk-radio-card-bg, var(--bk-surface));
      border: var(--bk-border-width) solid var(--bk-radio-card-border, var(--bk-line));
      border-radius: var(--bk-radio-card-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast);
    }
    :host(:state(card)) .control { order: 1; margin-top: 0; }
    :host(:state(card)) .end { order: 2; }
    :host(:state(card)) [part="label"] { font-weight: var(--bk-radio-card-label-weight, var(--bk-weight-medium)); }
    :host(:state(card)) .description { font-size: var(--bk-type-small); }
    @media (hover: hover) {
      :host(:state(card):not([checked]):not([disabled]):not(:state(disabled)):not(:state(readonly)):hover) .base { background: var(--bk-radio-card-hover, var(--bk-hover)); }
    }
    :host(:state(card):not([checked]):not([disabled]):not(:state(disabled)):not(:state(readonly)):active) .base { background: var(--bk-radio-card-pressed, var(--bk-pressed)); }
    :host(:state(card)[checked]) .base {
      background: var(--bk-radio-card-selected-bg, var(--bk-accent-soft));
      border-color: var(--bk-radio-card-selected-border, var(--bk-accent-solid));
    }
    :host(:state(card):state(invalid)) .base { border-color: var(--bk-danger-solid); }
    /* The card is the focused part: the ring goes around it, not around the circle. */
    :host(:state(card):focus-visible) .control { outline: none; }
    :host(:state(card):focus-visible) .base { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

    @media (forced-colors: active) {
      .control { border-color: CanvasText; }
      :host([checked]) .control { forced-color-adjust: none; background: Highlight; border-color: Highlight; }
      :host([checked]) .control::after { background: HighlightText; }
      :host(:state(card)) .base { border-color: CanvasText; }
      :host(:state(card)[checked]) .base { border-color: Highlight; }
    }
  `];
	willUpdate(e) {
		e.has("checked") && (this.internals.ariaChecked = String(this.checked)), e.has("disabled") && this.disabled && (this.internals.ariaDisabled = "true"), e.has("description") && (this.internals.ariaDescription = this.description || null);
	}
	render() {
		return e`<span class="base" part="base">
      <span class="control" part="control"></span>
      <span class="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>
      <span class="text">
        <span part="label"><slot></slot></span>
        ${this.description ? e`<span class="description" part="description" aria-hidden="true">${this.description}</span>` : t}
      </span>
      <span class="end" ?hidden=${!this.slots.has("end")}><slot name="end"></slot></span>
    </span>`;
	}
};
i("bk-radio", c);
export { c as BkRadio };
