import { css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { choiceMediaStyles } from "../internal/choice-media.js";
import { base } from "../internal/styles.js";
import { ToggleControl, checkboxSize } from "../internal/toggle-control.js";
import "./bk-icon.js";
import "../icons/set/check.js";
import "../icons/set/remove.js";
class BkCheckbox extends ToggleControl {
  static properties = {
    ...ToggleControl.properties,
    indeterminate: { type: Boolean, reflect: true }
  };
  constructor() {
    super();
    this.indeterminate = false;
  }
  static styles = [base, ToggleControl.toggleStyles, css`
    :host {
      --_bk-checkbox-box: ${checkboxSize.md};
      --_bk-choice-media-padding: var(--bk-checkbox-card-padding, var(--bk-space-3)); --_bk-choice-media-gap: var(--bk-checkbox-card-gap, var(--bk-space-3));
      --_bk-choice-media-radius: var(--bk-checkbox-card-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      --_bk-choice-media-selected: var(--bk-checkbox-card-selected-border, var(--bk-accent-solid));
      --_bk-choice-media-hover: var(--bk-checkbox-card-hover, var(--bk-hover)); --_bk-choice-media-pressed: var(--bk-checkbox-card-pressed, var(--bk-pressed));
      --_bk-choice-media-ratio: var(--bk-checkbox-media-ratio, auto); --_bk-choice-media-fit: var(--bk-checkbox-media-fit, cover);
      --_bk-choice-media-bg: var(--bk-checkbox-media-bg, transparent); --_bk-choice-media-inset: var(--bk-checkbox-media-inset, var(--bk-space-2));
      --_bk-choice-media-mark: var(--bk-checkbox-bg, var(--bk-surface));
    }
    :host([size="sm"]) { --_bk-checkbox-box: ${checkboxSize.sm}; }
    :host([size="lg"]) { --_bk-checkbox-box: ${checkboxSize.lg}; }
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
  `, choiceMediaStyles];
  willUpdate(changed) {
    super.willUpdate(changed);
    const s = this.internals.states;
    s.has("card") && this.slots.has("media") ? s.add("media") : s.delete("media");
  }
  /** The picture of a card. A text names the box: the picture beside it is decoration. */
  renderMedia(labelled) {
    return html`<span class="media" part="media" aria-hidden=${labelled ? "true" : nothing}><slot name="media"></slot></span>`;
  }
  updated(changed) {
    super.updated(changed);
    const input = this.control;
    if (input)
      input.indeterminate = this.indeterminate;
  }
  onInput(e) {
    this.indeterminate = false;
    super.onInput(e);
  }
  onChange(e) {
    this.indeterminate = false;
    super.onChange(e);
  }
  renderIndicator(input) {
    const icon = this.indeterminate ? "remove" : this.checked ? "check" : "";
    return html`<span class="indicator mark" part="box">${input}${icon ? html`<bk-icon name=${icon}></bk-icon>` : nothing}</span>`;
  }
}
define("bk-checkbox", BkCheckbox);
export {
  BkCheckbox
};
//# sourceMappingURL=bk-checkbox.js.map
