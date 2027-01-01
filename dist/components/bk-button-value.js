import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { controlsList } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { emitDetail } from "../internal/events.js";
import { base } from "../internal/styles.js";
import { WheelSteps } from "../internal/wheel.js";
class BkButtonValue extends BkElement {
  static shadowRootOptions = { ...BkElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    label: {},
    value: {},
    note: {},
    pressed: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    steppable: { type: Boolean },
    size: { reflect: true, useDefault: true },
    align: { reflect: true, useDefault: true }
  };
  forwarded = {};
  constructor() {
    super();
    this.label = "";
    this.value = "";
    this.pressed = false;
    this.readonly = false;
    this.disabled = false;
    this.steppable = false;
    this.size = "md";
    this.align = "start";
  }
  static styles = [base, css`
    :host { display: inline-block; min-inline-size: 0; --_bk-button-value-size: var(--bk-button-value-size, var(--bk-type-h3)); }
    :host([size="sm"]) { --_bk-button-value-size: var(--bk-button-value-size, var(--bk-type-body)); }
    :host([size="lg"]) { --_bk-button-value-size: var(--bk-button-value-size, var(--bk-type-h1)); }
    .control {
      position: relative; display: grid; justify-items: start; align-content: center; gap: var(--bk-space-0); inline-size: 100%; min-inline-size: var(--bk-target-min); min-block-size: var(--bk-target-min);
      margin: 0; padding: var(--bk-button-value-padding, var(--bk-space-1-5)) 0; border: 0; background: none; font: inherit; color: inherit; text-align: start; cursor: pointer; -webkit-tap-highlight-color: transparent;
    }
    /* The text stands on the edge of its column. The tint and the focus ring reach over it, by at most half the gap of a row. */
    .control::before { content: ""; position: absolute; inset: 0 calc(-1 * var(--bk-space-1)); border-radius: var(--bk-button-value-radius, var(--bk-radius-control, var(--bk-radius-md))); transition: background-color var(--bk-duration-fast); }
    .control > * { position: relative; }
    @media (hover: hover) { .control:hover:not(:disabled, [aria-disabled="true"])::before { background: var(--bk-button-value-hover, var(--bk-hover)); } }
    .control:active:not(:disabled, [aria-disabled="true"])::before { background: var(--bk-button-value-active-bg, var(--bk-pressed)); }
    .control:focus { outline: none; }
    .control:focus-visible::before { outline: var(--bk-focus-ring); outline-offset: 0; }
    .control:disabled { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host([align="center"]) .control { justify-items: center; text-align: center; }
    :host([align="end"]) .control { justify-items: end; text-align: end; }
    .label { font-size: var(--bk-button-value-label-size, var(--bk-text-xs)); line-height: var(--bk-line-height-body); color: var(--bk-button-value-label-color, var(--bk-text-muted)); white-space: nowrap; transition: color var(--bk-duration-fast); }
    .value { font-size: var(--_bk-button-value-size); line-height: var(--bk-line-height-tight); font-weight: var(--bk-button-value-weight, var(--bk-weight-medium)); letter-spacing: var(--bk-tracking-heading); color: var(--bk-button-value-color, var(--bk-text)); white-space: nowrap; font-variant-numeric: tabular-nums; transition: color var(--bk-duration-fast); }
    :host([size="sm"]) .value { letter-spacing: normal; }
    :host([pressed]) :is(.label, .value) { color: var(--bk-button-value-active, var(--bk-accent-text)); }
    :host([readonly]) .control { cursor: default; }
    :host([readonly]) .value { color: var(--bk-text-muted); }
    @media (forced-colors: active) { :host([pressed]) :is(.label, .value) { color: Highlight; } }
  `];
  forwardAria(aria) {
    const given = Object.fromEntries(Object.entries(aria).filter(([, v]) => v !== void 0));
    this.forwarded = { ...this.forwarded, ...given };
    this.requestUpdate();
  }
  /** Clicks the inner button, so a click from a script obeys the same states as a click of the user. */
  click() {
    this.renderRoot?.querySelector(".control")?.click();
  }
  onClick(e) {
    if (!this.readonly)
      return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }
  wheel = new WheelSteps();
  onWheel(e) {
    if (!this.steppable || this.readonly || this.disabled)
      return;
    const steps = this.wheel.take(e);
    if (steps)
      emitDetail(this, "step", { steps });
  }
  render() {
    const f = this.forwarded, popup = f.haspopup != null || f.expanded != null;
    return html`<button class="control" part="control" type="button" ?disabled=${this.disabled} aria-disabled=${this.readonly ? "true" : nothing}
      aria-pressed=${popup ? nothing : String(this.pressed)} aria-haspopup=${ifDefined(f.haspopup ?? void 0)} aria-expanded=${ifDefined(f.expanded == null ? void 0 : String(f.expanded))}
      .ariaControlsElements=${controlsList(f.controls)} aria-description=${ifDefined(f.description ?? void 0)}
      @click=${this.onClick} @wheel=${this.onWheel} @pointermove=${this.wheel.move} @pointerleave=${this.wheel.leave}><span class="label" part="label">${this.label}${this.note ? html` ${this.note}` : nothing}</span> <span class="value" part="value">${this.value}</span></button>`;
  }
}
define("bk-button-value", BkButtonValue);
export {
  BkButtonValue
};
//# sourceMappingURL=bk-button-value.js.map
