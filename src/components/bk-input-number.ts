import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { parseNumber, snapToStep, stepDecimals, stepFormat } from "../internal/number.js";
import { TextField } from "../internal/text-field.js";
import "./bk-icon.js";
import { submitOnEnter } from "../internal/submit.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/add.js";
import "../icons/set/remove.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-number.js";
import "#bk/i18n/parts/de/components/bk-input-number.js";
import "#bk/i18n/parts/load/components/bk-input-number.js";
// end of texts

/**
 * A number field: a text field for a number with − and + buttons inside the box.
 *
 * Follows the WAI-ARIA spinbutton pattern: the field is `role="spinbutton"` with `aria-valuenow`/`min`/`max`/
 * `valuetext`; the buttons are for the pointer and are not in the tab order.
 *
 * - **Keyboard**: ArrowUp/ArrowDown change the value by `step`, PageUp/PageDown by 10 steps,
 *   Home/End go to `min`/`max` (when set).
 * - **Typing**: the field accepts the number in the locale's format ("1.234,5" in German). On commit
 *   (blur or Enter) the field clamps the value to `min`/`max`, snaps it to `step` and prints it with
 *   `Intl.NumberFormat`; for text that is not a number, the field restores the last value.
 * - **Value**: a string like the native number input (`""` when empty; `valueAsNumber` returns the
 *   number, NaN when empty). The form receives the plain number ("1234.5"), not the formatted text.
 *
 * Form-associated: `name`, `required`, reset, a disabled `<fieldset>` and `<label for>` work as on
 * a native input. Fires `input` when an edit or a step changes the value, `change` when a value is committed.
 *
 * Units and currency: `prefix` and `suffix` show short fixed text next to the number (`€`,
 * `mm`, `kg`). The text is not part of the value; screen readers read it in the field
 * description. With a suffix the number aligns to the end, next to its unit; with only a prefix
 * it aligns to the start. `clearable` shows a clear button while the field has a value (not in
 * the tab order; Backspace and Delete empty the field from the keyboard). These are the shared
 * text field extras of `bk-input-text`.
 *
 * `scrub` lets the user change the value by dragging the label sideways, like in a design tool: every
 * few pixels to the right raise the value by one `step`, and to the left lower it by one step (the pointer locks while the user drags).
 * `input` fires on every step, `change` when the drag ends. The arrow keys and the buttons are the way
 * to change the value without a drag. A click on the label still focuses the field. It needs a `label`.
 *
 * `steppers="none"` hides the − and + buttons, for a dense panel. The field gets the padding of a text field and
 * no space for the buttons. The arrow keys, PageUp/PageDown, `scrub` and the spinbutton role stay. The default is `auto`.
 *
 * `aria-label` and `aria-description` on the host go to the inner field (id references such as
 * `aria-describedby` cannot cross the shadow root). The field reads them when it renders.
 *
 * @slot start - Content in the box before the number, for example a `<bk-icon>`.
 * @slot end - Content in the box after the number, for example a `<bk-button variant="ghost">`. For a unit use `suffix`.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The label.
 * @csspart box - The bordered box.
 * @csspart input - The native `<input>` (`role="spinbutton"`).
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart decrement - The − button (not with `steppers="none"`).
 * @csspart increment - The + button (not with `steppers="none"`).
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-number-align - Alignment of the number (default center; end with a `suffix`, start with only a `prefix`).
 * @cssprop --bk-input-number-font-size - Text size (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-number-padding - Space between the box edge and the buttons, or the text with `steppers="none"` (default --bk-field-button-inset, else --bk-space-0|1|1-5 by size).
 * @cssprop --bk-input-number-button-size - Size of the − and + buttons (default: box height minus the padding).
 * @cssprop --bk-input-number-button-radius - Corners of the buttons (default: the radius of the box minus the border and the padding, so the corners are concentric).
 * @cssprop --bk-input-number-button-fg - Icon colour of the buttons (default --bk-text-muted).
 * @cssprop --bk-input-number-button-hover - Button background on hover (default --bk-hover).
 * @cssprop --bk-input-number-button-pressed - Button background while pressed (default --bk-pressed).
 * @cssprop --bk-field-* - Shared field tokens (see `bk-input-text`): bg, fg, border, border-hover, border-focus, focus-ring, radius, border-width, height-{sm|md|lg}, placeholder, disabled-bg, label-*, hint-color, error-color, affix-color, button-* (the clear button).
 * @cssprop --bk-field-label-width - Width of the label column with `label-position="start"` (default --bk-measure-min). A long label wraps.
 * @cssprop --bk-field-label-gap - Gap between the label column and the control with `label-position="start"` (default --bk-space-3).
 * @fires {Event} input - When an edit or a step changes the value, and when the field is cleared. Typed text that results in the same value (above `max` while the value is `max`) fires no event.
 * @fires {Event} change - When a value is committed: blur or Enter after typing, every step, clearing.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-number
 * @keyboard ↑, ↓ - Increase or decrease by `step`.
 * @keyboard PageUp, PageDown - Increase or decrease by 10 steps.
 * @keyboard Home, End - Go to `min` or `max`, where set.
 * @keyboard Enter - Commit the text (fires `change`); in a form, submit it.
 * @a11y WAI-ARIA APG spinbutton: the input has `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext` (the formatted value with its unit). The stepper buttons are out of the tab order: the arrow keys do the same. `scrub` is a pointer extra.
 */
export class BkInputNumber extends TextField {
  static properties = {
    ...TextField.properties,
    value: {},
    min: { type: Number },
    max: { type: Number },
    step: {},
    placeholder: {},
    readonly: { type: Boolean, reflect: true },
    scrub: { type: Boolean, reflect: true },
    steppers: { reflect: true, useDefault: true },
    enterKeyHint: { attribute: "enterkeyhint" },
    formatOptions: { attribute: false, hasChanged: dataChanged },
    decreaseLabel: { attribute: "decrease-label" },
    increaseLabel: { attribute: "increase-label" },
    text: { state: true },
  };

  /** The value as a plain number string ("1234.5"), `""` when empty. */
  declare value: string;
  /** Lowest allowed value. */
  declare min: number | undefined;
  /** Highest allowed value. */
  declare max: number | undefined;
  /** Step of the buttons and arrow keys; typed values snap to it (default "1"; "any" does not snap). */
  declare step: string;
  /** Hint text that shows while the field is empty. */
  declare placeholder: string | undefined;
  /** The user cannot change the value, but can still focus and select it. */
  declare readonly: boolean;
  /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint` (`enter`, `done`, `go`, `next`, `previous`, `search`, `send`). */
  declare enterKeyHint: string;
  /** `auto` shows the − and + buttons (default); `none` hides them. The keys and `scrub` still work. */
  declare steppers: "auto" | "none";
  /** A drag on the label changes the value (see the class description). */
  declare scrub: boolean;
  /**
   * Intl.NumberFormat options for the printed number (grouping, unit, currency, percent); parsing ignores the extra text
   * and reads a percent as a fraction ("80" → 0.8). An amount groups its thousands ("4.500 €"): a currency or a unit, or a
   * field with `prefix` or `suffix`. A plain number groups from five digits on ("12.345"), not below ("2026"); `useGrouping` changes that.
   * The field shows as many decimals as `step` has ("140,0" with `step="0.1"`). `{ minimumFractionDigits: 0 }` shows only
   * the decimals that the value needs ("140", "230,1").
   */
  declare formatOptions: Intl.NumberFormatOptions | undefined;
  /** Accessible name of the − button (default i18n `decrease`). */
  declare decreaseLabel: string | undefined;
  /** Accessible name of the + button (default i18n `increase`). */
  declare increaseLabel: string | undefined;
  /** The text in the field; differs from the formatted value while the user types. */
  private declare text: string;

  /** Initial value, restored on form reset. The default is the `value` attribute. */
  defaultValue = "";

  private editing = false;
  /** The value at the last commit, so `change` only fires for a real change. */
  private committed = "";
  /** The value after the last typed character. Another value while the user types comes from the app. */
  private lastInput = "";

  constructor() {
    super();
    this.value = "";
    this.step = "1";
    this.readonly = false;
    this.scrub = false;
    this.steppers = "auto";
    this.enterKeyHint = "";
    this.text = "";
    this.addEventListener("pointerdown", this.onScrubStart);
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue) this.defaultValue = this.getAttribute("value") ?? "";
  }

  static styles = [TextField.styles, css`
    :host { --_bk-input-number-h: var(--bk-field-height-md, var(--bk-control-md)); --_bk-text-field-font-size: var(--bk-input-number-font-size); }
    :host([size="sm"]) { --_bk-input-number-h: var(--bk-field-height-sm, var(--bk-control-sm)); }
    :host([size="lg"]) { --_bk-input-number-h: var(--bk-field-height-lg, var(--bk-control-lg)); }
    .box, :host([size]) .box { padding-inline: var(--bk-input-number-padding, var(--_bk-control-box-inset)); gap: var(--bk-space-1); }
    :host([steppers="none"]) .box, :host([steppers="none"][size]) .box { padding-inline: var(--bk-input-number-padding, var(--bk-field-padding-md, var(--bk-space-3))); }
    :host([steppers="none"][size="sm"]) .box { padding-inline: var(--bk-input-number-padding, var(--bk-field-padding-sm, var(--bk-space-2))); }
    :host([steppers="none"][size="lg"]) .box { padding-inline: var(--bk-input-number-padding, var(--bk-field-padding-lg, var(--bk-space-4))); }
    input { font-variant-numeric: tabular-nums; text-align: var(--bk-input-number-align, center); }
    /* A unit sits next to the number: the number moves to the side of its suffix (or prefix). */
    .box.affix-start input { text-align: var(--bk-input-number-align, start); }
    .box.affix-end input { text-align: var(--bk-input-number-align, end); }
    .step {
      --_bk-interactive-hover: var(--bk-input-number-button-hover, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-input-number-button-pressed, var(--bk-pressed));
      --_bk-text-field-size: var(--bk-input-number-button-size, calc(var(--_bk-input-number-h) - 2 * var(--bk-input-number-padding, var(--_bk-control-box-inset)) - 2 * var(--_bk-control-box-bw)));
      flex: none; display: grid; place-items: center; width: var(--_bk-text-field-size); height: var(--_bk-text-field-size); padding: 0; margin: 0; border: 0;
      border-radius: var(--bk-input-number-button-radius, max(0px, calc(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--_bk-control-box-bw) - var(--bk-input-number-padding, var(--_bk-control-box-inset))))); background: transparent;
      color: var(--bk-input-number-button-fg, var(--bk-text-muted)); font: inherit;
    }
    .step bk-icon { --bk-icon-size: var(--_bk-control-icon); }
    .step { position: relative; }
    .step::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    :host([disabled]) .step, :host([readonly]) .step { pointer-events: none; }
    :host([scrub]:not([disabled]):not([readonly])) .label { cursor: ew-resize; touch-action: none; user-select: none; }
    ::slotted([slot="start"]), ::slotted([slot="end"]) { --bk-icon-size: var(--_bk-control-icon); }
    @media (forced-colors: active) { .step { color: ButtonText; } .step:disabled { color: GrayText; } }
  `];

  protected get control() {
    return this.renderRoot?.querySelector<HTMLInputElement>("input") ?? null;
  }

  private get native() {
    return this.control;
  }

  private get stepSize() {
    const n = Number(this.step);
    return this.step === "any" || !(n > 0) ? 0 : n;
  }

  private get lo() { return this.min ?? -Infinity; }
  private get hi() { return this.max ?? Infinity; }

  /** The value as a number; NaN when empty. Setting it sets `value`. */
  get valueAsNumber() { return this.value === "" ? Number.NaN : Number(this.value); }
  set valueAsNumber(n: number) { this.value = Number.isFinite(n) ? String(n) : ""; }

  /** The value printed for the locale (what the field shows when it is not edited). */
  get valueText() {
    const n = this.valueAsNumber;
    if (Number.isNaN(n)) return "";
    // A percent prints the value × 100: its decimals are those of the scaled step and value.
    const scale = (x: number) => (this.formatOptions?.style === "percent" ? Number((x * 100).toPrecision(12)) : x);
    const decimals = Math.max(stepDecimals(scale(this.stepSize)), stepDecimals(Math.abs(scale(n))));
    const precision = this.stepSize > 0 ? { minimumFractionDigits: stepDecimals(scale(this.stepSize)), maximumFractionDigits: decimals } : stepFormat(0, 10);
    // An amount groups its thousands as in a table or a stat ("4.500 €"): a currency or a unit in `formatOptions`, or a
    // `prefix` or `suffix` (a sign such as € or %). A plain number groups from five digits on ("1.234.567,891"), so a
    // year or a code stays as it is ("2026"). `formatOptions.useGrouping` decides for both. The field reads the groups back.
    const amount = this.formatOptions?.style === "currency" || this.formatOptions?.style === "unit" || !!this.prefixText || !!this.suffixText;
    return new Intl.NumberFormat(this.i18n.locale, { useGrouping: amount ? "auto" : "min2", ...precision, ...this.formatOptions }).format(n);
  }

  willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (!this.editing && (changed.has("value") || changed.has("step") || changed.has("formatOptions"))) this.text = this.valueText;
    if (!this.editing && changed.has("value")) this.committed = this.value;
  }

  protected formValue() {
    return this.value === "" ? null : this.value;
  }

  protected resetValue() {
    this.editing = false;
    this.value = this.defaultValue;
    this.text = this.valueText;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected computeValidity() {
    const t = this.i18n.t.bind(this.i18n);
    if (this.editing && this.text.trim() && Number.isNaN(this.parse(this.text))) {
      return { flags: { badInput: true }, message: t("invalidValue") };
    }
    if (this.required && this.value === "") return { flags: { valueMissing: true }, message: t("valueRequired") };
    return { flags: {}, message: "" };
  }

  focus(options?: FocusOptions) {
    this.native?.focus(options);
  }

  blur() {
    this.native?.blur();
  }

  /** Selects the text in the field. */
  select() {
    this.native?.select();
  }

  /** Raises the value by `n` steps, like the native stepUp(); fires no events. */
  stepUp(n = 1) { this.stepBy(n); }
  /** Lowers the value by `n` steps, like the native stepDown(); fires no events. */
  stepDown(n = 1) { this.stepBy(-n); }

  /** Reads typed text as a number; with `style: "percent"` the typed number is a percent of 1. */
  private parse(text: string) {
    const n = parseNumber(text, this.i18n.locale);
    return this.formatOptions?.style === "percent" ? Number((n / 100).toPrecision(12)) : n;
  }

  private sanitize(n: number) {
    return snapToStep(n, this.lo, this.hi, this.stepSize);
  }

  private stepBy(n: number) {
    this.editing = false;
    const step = this.stepSize || 1;
    // Empty counts as 0, like a native number input. A value off the step grid goes to the next
    // grid value in the direction of the step (5 with step 2: up to 6, down to 4).
    const current = Number.isNaN(this.valueAsNumber) ? 0 : this.valueAsNumber;
    const origin = Number.isFinite(this.lo) ? this.lo : 0;
    const k = (current - origin) / step;
    const index = (n > 0 ? Math.floor(k + 1e-9) : Math.ceil(k - 1e-9)) + n;
    this.value = String(this.sanitize(origin + index * step));
  }

  /** Sets the value from a user action; fires `input` and `change` when it changed. */
  private userSet(next: () => void) {
    if (this.isDisabled || this.readonly) return;
    const before = this.value;
    this.commitText(false);
    next();
    this.text = this.valueText;
    if (this.value !== before) emit(this, "input");
    if (this.value !== this.committed) {
      this.committed = this.value;
      emit(this, "change");
    }
  }

  /** Pixels of drag for one step. */
  private static scrubDistance = 4;

  /** A drag that starts on the label of a `scrub` field. */
  private onScrubStart = (e: PointerEvent) => {
    const label = e.composedPath()[0] as HTMLElement | undefined;
    if (!this.scrub || e.button !== 0 || !label?.matches?.("label.label") || !this.changeable) return;
    let moved = 0;
    let carry = 0;
    let dragging = false;
    // The value at the start of the drag: the last committed one (typed text that is not committed yet counts as a change).
    const start = this.committed;
    try { label.setPointerCapture(e.pointerId); } catch { /* a pointer that is gone */ }
    const move = (m: PointerEvent) => {
      moved += Math.abs(m.movementX);
      if (!dragging && moved < BkInputNumber.scrubDistance) return;
      if (!dragging) {
        dragging = true;
        this.commitText(false);
        void (label.requestPointerLock?.() as Promise<void> | undefined)?.catch?.(() => {});
      }
      carry += m.movementX;
      const n = Math.trunc(carry / BkInputNumber.scrubDistance);
      if (!n) return;
      carry -= n * BkInputNumber.scrubDistance;
      const was = this.value;
      this.stepBy(n);
      this.text = this.valueText;
      if (this.value !== was) emit(this, "input");
    };
    const end = () => {
      label.removeEventListener("pointermove", move);
      label.removeEventListener("pointerup", end);
      label.removeEventListener("pointercancel", end);
      if (document.pointerLockElement === label) document.exitPointerLock();
      if (!dragging) return;
      // The click that ends a drag does not focus the field.
      label.addEventListener("click", (c) => c.preventDefault(), { once: true, capture: true });
      // stepBy() leaves the editing mode, so willUpdate already moved `committed` to the value: compare with the start.
      this.committed = this.value;
      if (this.value !== start) emit(this, "change");
    };
    label.addEventListener("pointermove", move);
    label.addEventListener("pointerup", end);
    label.addEventListener("pointercancel", end);
  };

  /** Turns the typed text into the value: clamped, snapped and printed. */
  private commitText(announce: boolean) {
    if (!this.editing) return;
    this.editing = false;
    const text = this.text.trim();
    const n = this.parse(text);
    const before = this.value;
    if (!text) this.value = "";
    else if (!Number.isNaN(n)) this.value = String(this.sanitize(n));
    this.text = this.valueText;
    if (!announce) return;
    if (this.value !== before) emit(this, "input");
    if (this.value !== this.committed) {
      this.committed = this.value;
      emit(this, "change");
    }
  }

  private onInput(e: Event) {
    // The host fires its own `input`, only when the value changes: text that gives the same value (a number
    // above `max` while the value is `max`, a trailing zero) fires none. The value follows the text, clamped to
    // `min` and `max`; the commit snaps it to `step`.
    e.stopPropagation();
    this.editing = true;
    this.text = (e.target as HTMLInputElement).value;
    const before = this.value;
    const n = this.parse(this.text);
    if (!this.text.trim()) this.value = "";
    else if (!Number.isNaN(n)) this.value = String(Math.min(this.hi, Math.max(this.lo, n)));
    this.lastInput = this.value;
    if (this.value !== before) emit(this, "input");
  }

  /**
   * The browser sends no native change when the user restores the old text. The editing ends here then. A value that the
   * app set meanwhile stays, and the field shows it.
   */
  private onBlur() {
    if (!this.editing) return;
    if (this.value === this.lastInput) return this.commitText(true);
    this.editing = false;
    this.text = this.valueText;
    this.committed = this.value;
  }

  private onChange(e: Event) {
    // The native change does not leave the shadow root; the host fires its own after the commit.
    e.stopPropagation();
    this.commitText(true);
  }

  private onKeydown(e: KeyboardEvent) {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case "ArrowUp": this.userSet(() => this.stepBy(1)); break;
      case "ArrowDown": this.userSet(() => this.stepBy(-1)); break;
      case "PageUp": this.userSet(() => this.stepBy(10)); break;
      case "PageDown": this.userSet(() => this.stepBy(-10)); break;
      case "Home":
        if (this.min === undefined) return;
        this.userSet(() => (this.value = String(this.sanitize(this.lo))));
        break;
      case "End":
        if (this.max === undefined) return;
        this.userSet(() => (this.value = String(this.sanitize(this.hi))));
        break;
      case "Enter":
        this.commitText(true);
        submitOnEnter(e, this.internals.form);
        return;
      default: return;
    }
    e.preventDefault();
  }

  protected get filled() {
    return this.value !== "" || !!this.text.trim();
  }

  protected get changeable() {
    return super.changeable && !this.readonly;
  }

  protected emptyValue() {
    this.editing = false;
    this.value = "";
    this.text = "";
    this.committed = "";
  }

  render() {
    const desc = this.descriptionIds();
    const ariaLabel = this.label ? undefined : this.forwardedName;
    const n = this.valueAsNumber;
    const has = !Number.isNaN(n);
    const disabled = this.isDisabled;
    const inert = disabled || this.readonly;
    const atMin = has && this.min !== undefined && n <= this.min;
    const atMax = has && this.max !== undefined && n >= this.max;
    const integer = this.stepSize > 0 && Number.isInteger(this.stepSize) && (this.min ?? -1) >= 0;
    const steppers = this.steppers !== "none";
    const align = this.suffixText ? "affix-end" : this.prefixText ? "affix-start" : "";
    return this.renderField(html`<div class="${this.boxClass} ${align}" part="box">
        ${steppers ? html`<button class="step interactive" part="decrement" type="button" tabindex="-1"
          aria-label=${this.decreaseLabel || this.i18n.t("decrease")} ?disabled=${inert || atMin}
          @pointerdown=${this.keepFocus} @click=${() => this.userSet(() => this.stepBy(-1))}><bk-icon name="remove"></bk-icon></button>` : nothing}
        ${this.renderStart()}
        ${this.renderPrefix()}
        <input part="input" id="control" type="text" role="spinbutton" autocomplete="off" spellcheck="false"
          inputmode=${integer ? "numeric" : "decimal"} enterkeyhint=${ifDefined(this.enterKeyHint || undefined)} .value=${live(this.text)} placeholder=${ifDefined(this.placeholder)}
          ?disabled=${disabled} ?readonly=${this.readonly} ?required=${this.required}
          aria-valuenow=${ifDefined(has ? n : undefined)} aria-valuetext=${ifDefined(has ? this.valueText : undefined)}
          aria-valuemin=${ifDefined(this.min)} aria-valuemax=${ifDefined(this.max)}
          aria-invalid=${this.showInvalid ? "true" : "false"} aria-describedby=${ifDefined(desc)} aria-label=${ifDefined(ariaLabel)}
          aria-description=${ifDefined(this.getAttribute("aria-description") || undefined)}
          @input=${this.onInput} @change=${this.onChange} @blur=${this.onBlur} @keydown=${this.onKeydown} />
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${this.renderEnd()}
        ${steppers ? html`<button class="step interactive" part="increment" type="button" tabindex="-1"
          aria-label=${this.increaseLabel || this.i18n.t("increase")} ?disabled=${inert || atMax}
          @pointerdown=${this.keepFocus} @click=${() => this.userSet(() => this.stepBy(1))}><bk-icon name="add"></bk-icon></button>` : nothing}
      </div>`);
  }
}

define("bk-input-number", BkInputNumber);

declare global {
  interface HTMLElementTagNameMap { "bk-input-number": BkInputNumber; }
}
