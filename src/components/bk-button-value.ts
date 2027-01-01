import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { controlsList, type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { emitDetail } from "../internal/events.js";
import { base, srOnly } from "../internal/styles.js";
import { answerProperties, answerStyles, ValueAnswer } from "../internal/value-answer.js";
import { WheelSteps } from "../internal/wheel.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-button-value.js";
import "#bk/i18n/parts/de/components/bk-button-value.js";
// end of texts

/** The detail of `step` of a `<bk-button-value>`. */
export interface ValueStepDetail {
  /** How many values to go: positive is forward (the wheel up), negative is back. */
  steps: number;
}

/**
 * A button that shows a value under its name. A click chooses the value to change, for example with a `<bk-input-dial>` or in
 * a popover. Use a row of them for the settings of a device: each setting shows its value and opens its control.
 *
 * ```html
 * <bk-button-value label="Shutter" value="1/125" pressed></bk-button-value>
 * <bk-button-value label="ISO" value="400" note="Auto" readonly></bk-button-value>
 * ```
 *
 * `pressed` marks the value that the control below changes. Set it in the `click` listener. `readonly` shows a value that the
 * user cannot change now, for example one that the device sets itself. It can still get the focus, so a screen
 * reader reads it.
 *
 * With `steppable` the user also turns the mouse wheel on the button to change its value, without a click. The button fires `step`
 * with the number of steps. Set the new `value`, and set `pressed`, so the control below shows the same setting. Offer the
 * values in a control too: a keyboard and a finger have no wheel.
 *
 * **A device that answers later.** Show the new `value` at once and set `pending` until the device has it: a dotted line under the value
 * says so, and a short wait shows nothing. When the device does not take the value, set `value` back and `refused` to the text of the refused
 * one ("f/2.8"): it replaces the name, struck through as on the dial, and nothing moves. Clear it with the next change. `<bk-input-dial>` has the
 * same two attributes.
 *
 * i18n keys: `valueRefused`, `valueRefusedStays`.
 *
 * For a command use `<bk-button>`. For a value without an action use `<bk-stat>` or `<bk-facts>`.
 *
 * @csspart control - The native button.
 * @csspart label - The name of the value.
 * @csspart value - The value.
 * @csspart refused - The text of a refused value.
 * @cssprop --bk-button-value-label-color - Colour of the name (default --bk-text-muted).
 * @cssprop --bk-button-value-refused-color - Colour of the text of a refused value (default --bk-danger-text).
 * @cssprop --bk-button-value-label-size - Text size of the name (default --bk-text-xs).
 * @cssprop --bk-button-value-color - Colour of the value (default --bk-text).
 * @cssprop --bk-button-value-size - Text size of the value (default from `size`: --bk-type-body, --bk-type-h3, --bk-type-h1).
 * @cssprop --bk-button-value-weight - Weight of the value (default --bk-weight-medium).
 * @cssprop --bk-button-value-active - Colour of both while `pressed` (default --bk-accent-text).
 * @cssprop --bk-button-value-hover - Tint under the pointer (default --bk-hover).
 * @cssprop --bk-button-value-active-bg - Tint while the user presses it (default --bk-pressed).
 * @cssprop --bk-button-value-radius - Corners (default --bk-radius-control).
 * @cssprop --bk-button-value-padding - Space above and below the text (default --bk-space-1-5).
 * @fires {CustomEvent<ValueStepDetail>} step - With `steppable`: the user turned the wheel on the button.
 * @a11y A native button. Its name is the label, the note and the value. `pressed` sets `aria-pressed`. `readonly` sets `aria-disabled`: the button keeps the focus and does nothing. `pending` sets `aria-busy`. A screen reader announces a refused value and the value that stays.
 * @tag bk-button-value
 */
export class BkButtonValue extends BkElement implements AriaForwarding {
  static shadowRootOptions: ShadowRootInit = { ...BkElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    label: {},
    value: {},
    note: {},
    pressed: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    steppable: { type: Boolean },
    size: { reflect: true, useDefault: true },
    align: { reflect: true, useDefault: true },
    ...answerProperties,
  };

  /** The name of the value. */
  declare label: string;
  /** The value as text. */
  declare value: string;
  /** A short text after the name ("Auto"). */
  declare note: string | undefined;
  /** The value that the user changes now. */
  declare pressed: boolean;
  /** Shows the value, and a click does nothing. */
  declare readonly: boolean;
  /** Switches the button off. */
  declare disabled: boolean;
  /** The mouse wheel on the button fires `step`. */
  declare steppable: boolean;
  /** Text size of the value: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Side of the text: `start` (default), `center`, `end`. In a row, the last button with `end` closes the edge. */
  declare align: "start" | "center" | "end";

  /** The device does not have the value yet. */
  declare pending: boolean;
  /** The value that the device refused, as text. The button shows it struck through in place of the name. */
  declare refused: string;

  private i18n = new LocalizeController(this);
  private answer = new ValueAnswer(this);
  private forwarded: TriggerAria = {};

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
    this.pending = false;
    this.refused = "";
  }

  static styles = [base, srOnly, answerStyles, css`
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
    /* Over the name, without a width of its own: the columns of a row stay. */
    .refused { grid-area: 1 / 1; inline-size: 0; display: flex; font-size: var(--bk-button-value-label-size, var(--bk-text-xs)); line-height: var(--bk-line-height-body); color: var(--bk-button-value-refused-color, var(--bk-danger-text)); white-space: nowrap; }
    :host([align="center"]) .refused { justify-content: center; }
    :host([align="end"]) .refused { justify-content: end; }
    .control.no .label { grid-area: 1 / 1; opacity: 0; }
    .control.no .value { grid-row: 2; }
    .value { font-size: var(--_bk-button-value-size); line-height: var(--bk-line-height-tight); font-weight: var(--bk-button-value-weight, var(--bk-weight-medium)); letter-spacing: var(--bk-tracking-heading); color: var(--bk-button-value-color, var(--bk-text)); white-space: nowrap; font-variant-numeric: tabular-nums; transition: color var(--bk-duration-fast); }
    :host([size="sm"]) .value { letter-spacing: normal; }
    :host([pressed]) :is(.label, .value) { color: var(--bk-button-value-active, var(--bk-accent-text)); }
    :host([readonly]) .control { cursor: default; }
    :host([readonly]) .value { color: var(--bk-text-muted); }
    @media (forced-colors: active) { :host([pressed]) :is(.label, .value) { color: Highlight; } }
  `];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.answer.update(changed, this.i18n, () => ({ label: this.label, refused: this.refused, value: this.value }));
  }

  forwardAria(aria: TriggerAria) {
    const given = Object.fromEntries(Object.entries(aria).filter(([, v]) => v !== undefined));
    this.forwarded = { ...this.forwarded, ...given };
    this.requestUpdate();
  }

  /** Clicks the inner button, so a click from a script obeys the same states as a click of the user. */
  click() {
    this.renderRoot?.querySelector<HTMLElement>(".control")?.click();
  }

  private onClick(e: Event) {
    if (!this.readonly) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }

  private wheel = new WheelSteps();

  private onWheel(e: WheelEvent) {
    if (!this.steppable || this.readonly || this.disabled) return;
    const steps = this.wheel.take(e);
    if (steps) emitDetail<ValueStepDetail>(this, "step", { steps });
  }

  render() {
    const f = this.forwarded, popup = f.haspopup != null || f.expanded != null;
    return html`<button class="control ${this.refused ? "no" : ""}" part="control" type="button" ?disabled=${this.disabled} aria-disabled=${this.readonly ? "true" : nothing} aria-busy=${this.pending ? "true" : nothing}
      aria-pressed=${popup ? nothing : String(this.pressed)} aria-haspopup=${ifDefined(f.haspopup ?? undefined)} aria-expanded=${ifDefined(f.expanded == null ? undefined : String(f.expanded))}
      .ariaControlsElements=${controlsList(f.controls)} aria-description=${ifDefined(f.description ?? undefined)}
      @click=${this.onClick} @wheel=${this.onWheel} @pointermove=${this.wheel.move} @pointerleave=${this.wheel.leave}><span class="label" part="label">${this.label}${this.note ? html` ${this.note}` : nothing}</span>${this.refused ? html` <span class="refused" part="refused"><s aria-hidden="true">${this.refused}</s><span class="sr-only">${this.i18n.t("valueRefused", { value: this.refused })}</span></span>` : nothing} <span class="value ${this.answer.waits ? "waits" : ""}" part="value">${this.value}</span></button>`;
  }
}

define("bk-button-value", BkButtonValue);

declare global {
  interface HTMLElementTagNameMap { "bk-button-value": BkButtonValue; }
}
