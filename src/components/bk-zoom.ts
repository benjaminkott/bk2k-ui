import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { parseNumber, snapToStep } from "../internal/number.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-input-slider.js";
import "./bk-input-text.js";
import type { BkInputText } from "./bk-input-text.js";
import type { BkInputSlider } from "./bk-input-slider.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/zoom-in.js";
import "../icons/set/zoom-out.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-zoom.js";
import "#bk/i18n/parts/de/components/bk-zoom.js";
import "#bk/i18n/parts/load/components/bk-zoom.js";
// end of texts

/** Rounds away the float noise of sums of steps (0.1 + 0.2). */
const tidy = (n: number) => Math.round(n * 1e6) / 1e6;

/**
 * A zoom control: a button to zoom out, a slider, a button to zoom in and the zoom level in percent.
 * It controls the zoom of a view that the app draws: a map, a canvas, a document, a picture.
 *
 * ```html
 * <bk-zoom value="1" min="0.25" max="4"></bk-zoom>
 * <bk-zoom orientation="vertical"></bk-zoom>
 * ```
 *
 * **The value** is a factor: `1` is 100 %. The slider moves in `step`, counted from `min`. The buttons set the next multiple of
 * `increment` (from 1.1 the zoom-in button sets 1.25, not 1.35). The step is additive: there is no multiplicative step (a factor
 * of 1.25 for each press). Use a `toLevel` and `fromLevel` pair with `increment` for a logarithmic scale. The component clamps the value to
 * `min` and `max`. At a limit, the button for that direction is off but stays focusable and shows the reason.
 *
 * **Orientation.** `horizontal` (default) puts the controls in a row: zoom out, slider, zoom in, level.
 * `vertical` puts them in a column, as on a map: zoom in at the top, the slider (low at the bottom), zoom out
 * and the level at the bottom.
 *
 * **Editable.** `editable` turns the printed level into a small field. The user types a level ("150" or "150 %") and
 * presses Enter or leaves the field; Escape restores the level. The component clamps the level to `min` and `max`.
 * Text that is not a number stays in the field, and the field shows "Enter a valid zoom level in percent." and is
 * invalid until the user types again or presses Escape. The value does not change, and the zoom fires no event.
 * Empty text restores the level.
 *
 * **A value that is not a factor.** When the app stores another number (a camera distance as a position from 0 to 1),
 * `toLevel` turns the value into the zoom factor and `fromLevel` turns a factor back into the value. The level, the
 * text of the slider and the field show the factor in percent; `value`, `min`, `max`, `step` and `increment` stay in
 * the units of the app. `toLevel` must increase when the value increases.
 *
 * ```js
 * zoom.toLevel = (t) => 0.4 * 10 ** t;          // 0 → 40 %, 1 → 400 %
 * zoom.fromLevel = (level) => Math.log10(level / 0.4);
 * ```
 *
 * **Compact.** `variant="compact"` has no slider: zoom out, the level and zoom in, for a small floating bar over a
 * picture. The level is then a polite live region. The `end` slot contains more controls after them, for example a button
 * that fits the picture.
 *
 * The control has no surface. Over a map or a canvas, put it in a `<bk-toolbar variant="floating">` or in a
 * container. The app applies the zoom in `input` (live, while the user drags) or in `change`.
 *
 * i18n keys: `zoom` (the name of the group), `zoomIn`, `zoomOut`, `zoomLevel` (the name of the slider),
 * `zoomAtMax`, `zoomAtMin`, `zoomInvalid` (the error of the field).
 *
 * @csspart base - The row or column of the controls.
 * @csspart zoom-in - The button that zooms in.
 * @csspart zoom-out - The button that zooms out.
 * @csspart slider - The `bk-input-slider`.
 * @csspart value - The zoom level in percent (with `editable`: the `bk-input-text` of the level).
 * @slot end - More controls after the zoom controls, for example a "Fit" button.
 * @cssprop --bk-zoom-gap - Space between the controls (default --bk-space-1).
 * @cssprop --bk-zoom-length - Length of the slider (default 4 × the control height of `size`).
 * @cssprop --bk-zoom-value-color - Colour of the zoom level (default --bk-text-muted).
 * @cssprop --bk-zoom-value-size - Font size of the zoom level (default --bk-type-small).
 * @cssprop --bk-zoom-value-min-width - Smallest width of the zoom level, so that the row does not change its width (default 5ch).
 * @cssprop --bk-zoom-input-width - Width of the field of `editable` (default the control height of `size` plus 4ch).
 * A press on a button fires `input` and then `change`, both for the one press, like a key on a native range. Apply the zoom in one of them.
 * @fires {Event} input - While the value changes: on a drag of the slider, on a key, on a button, on a commit of the field.
 * @fires {Event} change - When a change is committed: on release of a drag, on a key, on a button, on Enter or blur in the field.
 *
 * @keyboard Tab - Move between the zoom-out button, the slider and the zoom-in button.
 * @keyboard ↓, ↑ - On the slider: zoom out or in by `step`.
 * @keyboard ←, → - On the slider: zoom out or in by `step`; the arrows follow the writing direction in a row.
 * @keyboard PageDown, PageUp - On the slider: zoom out or in by 10% of the range.
 * @keyboard Home, End - On the slider: go to `min` or `max`.
 * @keyboard Enter, Space - On a button: zoom out or in by `increment`.
 * @keyboard Enter - In the field of `editable`: set the typed level.
 * @keyboard Escape - In the field of `editable`: restore the level and remove the error.
 * @a11y The host is a `group` named by `label` (default i18n `zoom`). The slider is an APG slider named by i18n `zoomLevel`; its value text is the level in percent. The buttons have the names `zoomOut` and `zoomIn`. The printed level is hidden from assistive technology: the slider announces it. With `variant="compact"` (no slider) the level is a polite live region. With `editable` the level is a text field named by i18n `zoomLevel`.
 * @tag bk-zoom
 */
export class BkZoom extends BkElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    increment: { type: Number },
    orientation: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true },
    label: {},
    zoomInLabel: { attribute: "zoom-in-label" },
    zoomOutLabel: { attribute: "zoom-out-label" },
    editable: { type: Boolean, reflect: true },
    toLevel: { attribute: false },
    fromLevel: { attribute: false },
  };

  /** The zoom as a factor: `1` (default) is 100 %. Clamped to `min` and `max`. */
  declare value: number;
  /** The smallest zoom (default 0.25). */
  declare min: number;
  /** The largest zoom (default 4). */
  declare max: number;
  /** Granularity of the slider and its keys (default 0.05). */
  declare step: number;
  /** The buttons go to the next multiple of this value (default 0.25). */
  declare increment: number;
  /** `horizontal` (default): a row. `vertical`: a column with zoom in at the top. */
  declare orientation: "horizontal" | "vertical";
  /** `default`: buttons, slider and level. `compact`: zoom out, the level and zoom in, without a slider. */
  declare variant: "default" | "compact";
  /** Size of the buttons and the slider: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Turns all controls off. */
  declare disabled: boolean;
  /** Accessible name of the group (default from i18n `zoom`). */
  declare label: string | undefined;
  /** Accessible name of the zoom-in button (default from i18n `zoomIn`). */
  declare zoomInLabel: string | undefined;
  /** Accessible name of the zoom-out button (default from i18n `zoomOut`). */
  declare zoomOutLabel: string | undefined;
  /** The level is a field: the user types a level in percent and presses Enter. */
  declare editable: boolean;
  /** Turns the value into the zoom factor (`1` is 100 %), for a value that is not a factor. Unset: the value is the factor. */
  declare toLevel: ((value: number) => number) | undefined;
  /** Turns a zoom factor back into the value: the opposite of `toLevel`. */
  declare fromLevel: ((level: number) => number) | undefined;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();

  constructor() {
    super();
    this.value = 1;
    this.min = 0.25;
    this.max = 4;
    this.step = 0.05;
    this.increment = 0.25;
    this.orientation = "horizontal";
    this.variant = "default";
    this.size = "md";
    this.disabled = false;
    this.editable = false;
    this.internals.role = "group";
  }

  static styles = [base, srOnly, css`
    :host {
      display: inline-block; vertical-align: middle; max-inline-size: 100%;
      --_bk-zoom-h: var(--bk-control-md);
    }
    :host([size="sm"]) { --_bk-zoom-h: var(--bk-control-sm); }
    :host([size="lg"]) { --_bk-zoom-h: var(--bk-control-lg); }
    .base { display: flex; align-items: center; gap: var(--bk-zoom-gap, var(--bk-space-1)); }
    .slider { flex: 1 1 auto; min-inline-size: 0; inline-size: var(--bk-zoom-length, calc(4 * var(--_bk-zoom-h))); }
    .value {
      /* As high as a button: in a column the level keeps the same room to the edge as the buttons. */
      flex: none; display: inline-flex; align-items: center; justify-content: center; min-block-size: var(--_bk-zoom-h);
      min-inline-size: var(--bk-zoom-value-min-width, 5ch); text-align: center; font-variant-numeric: tabular-nums;
      font-size: var(--bk-zoom-value-size, var(--bk-type-small)); color: var(--bk-zoom-value-color, var(--bk-text-muted));
    }
    :host([disabled]) .value { opacity: var(--bk-disabled-opacity); }
    .input { flex: none; --bk-field-width: var(--bk-zoom-input-width, calc(var(--_bk-zoom-h) + 4ch)); }
    .input::part(input) { text-align: center; font-variant-numeric: tabular-nums; }
    :host([orientation="vertical"]) .base { flex-direction: column; }
    :host([orientation="vertical"]) .slider { inline-size: auto; --bk-input-slider-length: var(--bk-zoom-length, calc(4 * var(--_bk-zoom-h))); }
  `];

  private get lo() { return Math.min(this.min, this.max); }
  private get hi() { return Math.max(this.min, this.max); }

  private clamp(v: number) {
    return tidy(Math.min(this.hi, Math.max(this.lo, Number.isFinite(v) ? v : 1)));
  }

  willUpdate(changed: PropertyValues) {
    if (changed.has("value") || changed.has("min") || changed.has("max")) {
      const v = this.clamp(this.value);
      if (!Object.is(v, this.value)) this.value = v;
    }
    this.internals.ariaLabel = this.label || this.i18n.t("zoom");
    this.internals.ariaDisabled = this.disabled ? "true" : null;
  }

  /** The zoom level as text, in percent, formatted for the locale. */
  get valueText() {
    return this.format(this.value);
  }

  /** The zoom factor of a value: `toLevel`, else the value itself. */
  private level(v: number) {
    return this.toLevel ? this.toLevel(v) : v;
  }

  /** The value of a zoom factor: `fromLevel`, else the factor itself. */
  private fromFactor(level: number) {
    return this.fromLevel ? this.fromLevel(level) : level;
  }

  /** The level of a value as text, in percent. */
  private format = (v: number) =>
    new Intl.NumberFormat(this.i18n.locale, { style: "percent", maximumFractionDigits: 0 }).format(this.level(v));

  /**
   * The text of the slider. The slider snaps the value to `step`; at the position of the value it shows the level of
   * the value itself, so the slider and the field show the same level (150 %, not 149 %).
   */
  private sliderText(v: number) {
    return this.format(v === snapToStep(this.value, this.lo, this.hi, this.step) ? this.value : v);
  }

  /** Zooms in to the next multiple of `increment`, like a press on the zoom-in button; fires no events. */
  zoomIn() { this.value = this.clamp(this.next(1)); }
  /** Zooms out to the next multiple of `increment`, like a press on the zoom-out button; fires no events. */
  zoomOut() { this.value = this.clamp(this.next(-1)); }
  /** Sets the zoom to 100 %; fires no events. */
  reset() { this.value = this.clamp(this.fromFactor(1)); }

  /** The next multiple of `increment` in the direction `dir`. */
  private next(dir: 1 | -1) {
    const inc = this.increment > 0 ? this.increment : 0.25;
    const at = this.value / inc;
    return (dir > 0 ? Math.floor(at + 1e-6) + 1 : Math.ceil(at - 1e-6) - 1) * inc;
  }

  private press(dir: 1 | -1) {
    if (this.disabled) return;
    const before = this.value;
    if (dir > 0) this.zoomIn(); else this.zoomOut();
    if (this.value === before) return;
    emit(this, "input");
    emit(this, "change");
  }

  /** The events of the slider stop here; the zoom element fires its own. */
  private onSlider(e: Event, type: "input" | "change") {
    e.stopPropagation();
    const v = this.clamp((e.target as BkInputSlider).value);
    if (type === "input" && v === this.value) return;
    this.value = v;
    emit(this, type);
  }

  private get field() {
    return this.renderRoot.querySelector<BkInputText>(".input");
  }

  /** Sets the level typed in the field. Text without a number stays and shows the error; empty text restores the level. */
  private commitField() {
    const field = this.field;
    if (!field || this.disabled) return;
    const text = field.value.trim();
    const n = parseNumber(text, this.i18n.locale);
    if (text && !Number.isFinite(n)) {
      // The text stays, so the user can correct it; the field shows the error at once.
      field.setCustomValidity(this.i18n.t("zoomInvalid"));
      field.invalid = true;
      return;
    }
    this.clearError(field);
    const before = this.value;
    if (Number.isFinite(n)) this.value = this.clamp(this.fromFactor(n / 100));
    // The text shows the clamped level, also when the value did not change ("90 %" at the limit).
    field.value = this.format(this.value);
    if (this.value === before) return;
    emit(this, "input");
    emit(this, "change");
  }

  private clearError(field: BkInputText) {
    field.setCustomValidity("");
    field.invalid = false;
  }

  /** Typing removes the error of the last commit, as in `bk-input-color`. */
  private onFieldInput(e: Event) {
    e.stopPropagation();
    const field = e.currentTarget as BkInputText;
    if (field.invalid) this.clearError(field);
  }

  private onFieldKeydown(e: KeyboardEvent) {
    if (e.isComposing) return;
    const field = e.currentTarget as BkInputText;
    if (e.key === "Enter") {
      e.preventDefault();
      this.commitField();
    } else if (e.key === "Escape" && (field.value !== this.valueText || field.invalid)) {
      // Only a field with typed text takes the key; else it goes on (a dialog around the zoom closes).
      e.preventDefault();
      e.stopPropagation();
      field.value = this.valueText;
      this.clearError(field);
    }
  }

  render() {
    const t = this.i18n;
    const atMax = this.value >= this.hi, atMin = this.value <= this.lo;
    const zoomIn = html`<bk-button part="zoom-in" variant="ghost" size=${this.size} icon="zoom-in" label=${this.zoomInLabel || t.t("zoomIn")}
      ?disabled=${this.disabled} disabled-reason=${atMax && !this.disabled ? t.t("zoomAtMax") : nothing} @click=${() => this.press(1)}></bk-button>`;
    const zoomOut = html`<bk-button part="zoom-out" variant="ghost" size=${this.size} icon="zoom-out" label=${this.zoomOutLabel || t.t("zoomOut")}
      ?disabled=${this.disabled} disabled-reason=${atMin && !this.disabled ? t.t("zoomAtMin") : nothing} @click=${() => this.press(-1)}></bk-button>`;
    const vertical = this.orientation === "vertical";
    const slider = html`<bk-input-slider class="slider" part="slider" aria-label=${t.t("zoomLevel")} size=${this.size}
      orientation=${vertical ? "vertical" : "horizontal"} .min=${this.lo} .max=${this.hi} .step=${this.step} .value=${this.value}
      .valueFormatter=${(v: number) => this.sliderText(v)} ?disabled=${this.disabled}
      @input=${(e: Event) => this.onSlider(e, "input")} @change=${(e: Event) => this.onSlider(e, "change")}></bk-input-slider>`;
    const end = html`<slot name="end"></slot>`;
    const compact = this.variant === "compact";
    // The field: its own events stay inside; the zoom fires `input` and `change` on a commit.
    const field = this.editable
      ? html`<bk-input-text class="input" part="value" size=${this.size} inputmode="decimal" enterkeyhint="done" autocomplete="off"
          aria-label=${t.t("zoomLevel")} .value=${this.valueText} ?disabled=${this.disabled}
          @input=${this.onFieldInput} @change=${(e: Event) => { e.stopPropagation(); this.commitField(); }}
          @keydown=${this.onFieldKeydown}></bk-input-text>${compact ? html`<span class="sr-only" role="status">${this.valueText}</span>` : nothing}`
      : nothing;
    if (compact) {
      return html`<div class="base" part="base">${zoomOut}${field !== nothing ? field : html`<span class="value" part="value" role="status">${this.valueText}</span>`}${zoomIn}${end}</div>`;
    }
    const value = field !== nothing ? field : html`<span class="value" part="value" aria-hidden="true">${this.valueText}</span>`;
    return html`<div class="base" part="base">${vertical ? html`${zoomIn}${slider}${zoomOut}${value}` : html`${zoomOut}${slider}${zoomIn}${value}`}${end}</div>`;
  }
}

define("bk-zoom", BkZoom);

declare global {
  interface HTMLElementTagNameMap { "bk-zoom": BkZoom; }
}
