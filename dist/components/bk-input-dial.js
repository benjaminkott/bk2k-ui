import { css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { dataChanged } from "../internal/same-data.js";
import { pressTrack } from "../internal/slider.js";
import { styleMap } from "../internal/style-map.js";
import { base, fieldStyles, fieldWidth } from "../internal/styles.js";
import { answerProperties, answerStyles, ValueAnswer } from "../internal/value-answer.js";
import { WheelSteps } from "../internal/wheel.js";
import "#bk/i18n/parts/en/components/bk-input-dial.js";
import "#bk/i18n/parts/de/components/bk-input-dial.js";
const optionsConverter = {
  fromAttribute(text) {
    try {
      const list = JSON.parse(text ?? "[]");
      return Array.isArray(list) ? list.map((o) => typeof o === "object" && o ? o : { value: String(o) }) : [];
    } catch {
      return [];
    }
  }
};
class BkInputDial extends FormControl {
  static properties = {
    ...FormControl.properties,
    value: {},
    options: { converter: optionsConverter, hasChanged: dataChanged },
    label: {},
    hint: {},
    size: { reflect: true, useDefault: true },
    ...answerProperties
  };
  i18n = new LocalizeController(this);
  answer = new ValueAnswer(this);
  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue;
  constructor() {
    super();
    this.value = "";
    this.options = [];
    this.label = "";
    this.hint = "";
    this.size = "md";
    this.pending = false;
    this.refused = "";
  }
  connectedCallback() {
    super.connectedCallback();
    this.defaultValue ??= this.getAttribute("value") ?? void 0;
  }
  static styles = [base, fieldStyles, fieldWidth, answerStyles, css`
    :host { display: block; min-inline-size: 0; --_bk-input-dial-h: var(--bk-input-dial-height, calc(1.5 * var(--bk-control-md))); --_bk-input-dial-dir: 1; }
    :host([size="sm"]) { --_bk-input-dial-h: var(--bk-input-dial-height, calc(1.5 * var(--bk-control-sm))); }
    :host([size="lg"]) { --_bk-input-dial-h: var(--bk-input-dial-height, calc(1.5 * var(--bk-control-lg))); }
    :host(:dir(rtl)) { --_bk-input-dial-dir: -1; }
    .dial {
      --_bk-input-dial-w: var(--bk-input-dial-step, var(--bk-space-16));
      position: relative; block-size: var(--_bk-input-dial-h); overflow: clip; cursor: ew-resize; touch-action: pan-y; user-select: none; -webkit-user-select: none;
      background: var(--bk-input-dial-bg, transparent); border-radius: var(--bk-input-dial-radius, var(--bk-radius-md));
      -webkit-tap-highlight-color: transparent;
    }
    .dial:focus { outline: none; }
    .dial:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .dial[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    .view {
      --_bk-input-dial-fade: var(--bk-input-dial-fade, 18%);
      position: absolute; inset: 0;
      mask: linear-gradient(90deg, transparent, currentColor var(--_bk-input-dial-fade), currentColor calc(100% - var(--_bk-input-dial-fade)), transparent);
    }
    /* The strip starts in the middle. It moves by whole values, and during a drag by the part of a value too. */
    .strip {
      position: absolute; inset-block: 0; inset-inline-start: 50%; display: flex;
      translate: calc(var(--_bk-input-dial-dir) * -1 * (var(--_bk-input-dial-at, 0) + 0.5) * var(--_bk-input-dial-w)) 0;
      transition: translate var(--bk-duration-fast) var(--bk-ease);
    }
    .strip.held { transition: none; }
    .strip.rolls { transition: translate var(--bk-duration-slow) var(--bk-ease-enter); }
    .option {
      position: relative; flex: none; inline-size: var(--_bk-input-dial-w); text-align: center; white-space: nowrap;
      font-size: var(--bk-input-dial-font-size, var(--bk-type-small)); line-height: round(calc(var(--_bk-input-dial-h) * 0.6), 1px); font-variant-numeric: tabular-nums;
      color: var(--bk-input-dial-color, var(--bk-text-muted)); transition: color var(--bk-duration-fast);
    }
    @media (hover: hover) { .dial:not([aria-disabled="true"]) .option:hover { color: var(--bk-text); } }
    .option.current { color: var(--bk-input-dial-active, var(--bk-accent-text)); font-weight: var(--bk-weight-semibold); }
    .option.refused { color: var(--bk-input-dial-refused-color, var(--bk-danger-text)); text-decoration: line-through; }
    .option::after, .mark {
      content: ""; position: absolute; inset-block-end: round(calc(var(--_bk-input-dial-h) * 0.14), 1px);
      inset-inline-start: round(calc((100% - var(--_bk-input-dial-line)) / 2), 1px); inline-size: var(--_bk-input-dial-line);
    }
    .option::after { --_bk-input-dial-line: var(--bk-border-width); block-size: round(calc(var(--_bk-input-dial-h) * 0.14), 1px); background: var(--bk-input-dial-tick, var(--bk-line-strong)); }
    .option.major::after { block-size: round(calc(var(--_bk-input-dial-h) * 0.22), 1px); background: var(--bk-input-dial-major-tick, var(--bk-text-muted)); }
    .mark {
      --_bk-input-dial-line: var(--bk-input-dial-mark-width, var(--bk-indicator-width));
      block-size: round(calc(var(--_bk-input-dial-h) * 0.3), 1px); border-radius: var(--bk-radius-full);
      background: var(--bk-input-dial-active, var(--bk-accent-text)); pointer-events: none;
    }
    .colors { position: absolute; inset-inline: 0; inset-block-end: 0; block-size: var(--bk-space-1); background: linear-gradient(to right, var(--_bk-input-dial-colors)); }
    :host(:dir(rtl)) .colors { background: linear-gradient(to left, var(--_bk-input-dial-colors)); }
    @media (forced-colors: active) { .option::after { background: CanvasText; } .mark { background: Highlight; } .option.current { color: Highlight; } .colors { forced-color-adjust: none; } }
  `];
  /** The place of the value in `options`. */
  get index() {
    return Math.max(0, this.options.findIndex((o) => o.value === this.value));
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if ((changed.has("value") || changed.has("options")) && this.options.length)
      this.value = this.options[this.index].value;
    const text = (value) => this.options.find((o) => o.value === value)?.label ?? value;
    this.answer.update(changed, this.i18n, () => ({ label: this.label || this.forwardedName || "", refused: text(this.refused), value: text(this.value) }));
  }
  get control() {
    return this.renderRoot?.querySelector(".dial") ?? null;
  }
  computeValidity() {
    return { flags: {}, message: "" };
  }
  formValue() {
    return this.value;
  }
  resetValue() {
    this.value = this.defaultValue ?? "";
  }
  restoreValue(state) {
    this.value = state;
  }
  focus(options) {
    this.control?.focus(options);
  }
  blur() {
    this.control?.blur();
  }
  /** Moves `n` values forward. Fires no events, like the native `stepUp()`. */
  stepUp(n = 1) {
    this.go(this.index + n);
  }
  /** Moves `n` values back. Fires no events, like the native `stepDown()`. */
  stepDown(n = 1) {
    this.go(this.index - n);
  }
  clamp(i) {
    return Math.min(this.options.length - 1, Math.max(0, i));
  }
  go(i) {
    const next = this.options[this.clamp(Math.round(i))]?.value;
    if (next === void 0 || next === this.value)
      return false;
    this.value = next;
    return true;
  }
  goFromUser(i) {
    if (!this.go(i))
      return false;
    emit(this, "input");
    return true;
  }
  onKeydown(e) {
    if (this.isDisabled || this.dragging || e.ctrlKey || e.altKey || e.metaKey)
      return;
    const i = this.index, forward = this.matches(":dir(rtl)") ? -1 : 1;
    const to = { ArrowRight: i + forward, ArrowLeft: i - forward, ArrowUp: i + 1, ArrowDown: i - 1, PageUp: i + 5, PageDown: i - 5, Home: 0, End: this.options.length - 1 }[e.key];
    if (to === void 0)
      return;
    e.preventDefault();
    if (this.goFromUser(to))
      emit(this, "change");
  }
  wheel = new WheelSteps();
  onWheel(e) {
    if (this.isDisabled || this.dragging)
      return;
    const steps = this.wheel.take(e);
    if (steps && this.goFromUser(this.index + steps))
      emit(this, "change");
  }
  dragging = false;
  onPointerdown(e) {
    if (e.button !== 0 || this.isDisabled || this.dragging || !this.options.length)
      return;
    const dial = e.currentTarget;
    const strip = dial.querySelector(".strip");
    const pressed = e.target.closest(".option");
    e.preventDefault();
    const step = strip.firstElementChild.getBoundingClientRect().width || 1;
    const sign = this.matches(":dir(rtl)") ? 1 : -1;
    const before = this.value, from = this.index, last = this.options.length - 1;
    let x0 = e.clientX, at = from, moved = false, track = [];
    const place = (i) => strip.style.setProperty("--_bk-input-dial-at", String(i));
    pressTrack(e, dial, false, {
      start: (x) => {
        x0 = x;
        this.control?.focus({ preventScroll: true });
        this.dragging = true;
      },
      move: (x) => {
        if (!moved && Math.abs(x - x0) < 3)
          return;
        moved = true;
        strip.classList.remove("rolls");
        strip.classList.add("held");
        at = from + sign * (x - x0) / step;
        track = [...track.slice(-4), [performance.now(), at]];
        place(at < 0 ? at / 3 : at > last ? last + (at - last) / 3 : at);
        this.goFromUser(at);
      },
      end: (cancelled) => {
        this.dragging = false;
        strip.classList.remove("held");
        if (cancelled) {
          if (this.value !== before) {
            this.value = before;
            emit(this, "input");
          }
        } else if (moved) {
          const [a, z] = [track[0], track.at(-1)];
          const fresh = performance.now() - z[0] < 60 && z[0] > a[0];
          const speed = fresh ? (z[1] - a[1]) / (z[0] - a[0]) : 0;
          strip.classList.toggle("rolls", Math.abs(speed) > 4e-3);
          this.goFromUser(at + Math.min(6, Math.max(-6, speed * 140)));
        } else if (pressed)
          this.goFromUser([...strip.querySelectorAll(".option")].indexOf(pressed));
        place(this.index);
        if (!cancelled && this.value !== before)
          emit(this, "change");
      }
    });
  }
  updated(changed) {
    super.updated(changed);
    if (!this.dragging && (changed.has("value") || changed.has("options"))) {
      this.renderRoot.querySelector(".strip")?.style.setProperty("--_bk-input-dial-at", String(this.index));
    }
  }
  strip() {
    const colors = this.options.filter((o) => o.color).map((o) => o.color);
    const current = this.index;
    return html`<div class="view" aria-hidden="true"><div class="strip" part="strip">
      ${this.options.map((o, i) => html`<span class="option ${i === current ? `current ${this.answer.waits ? "waits" : ""}` : ""} ${this.refused && o.value === this.refused ? "refused" : ""} ${o.major ? "major" : ""}" part="option">${o.label ?? o.value}</span>`)}
      ${colors.length > 1 ? html`<span class="colors" style=${styleMap({ "--_bk-input-dial-colors": colors.join(", ") })}></span>` : nothing}
    </div></div>`;
  }
  render() {
    const i = this.index, chosen = this.options[i];
    const error = this.validationText, hint = this.fieldHint(this.hint);
    return fieldTemplate({
      label: this.label,
      hint,
      error,
      labelFor: "dial",
      control: html`<div id="dial" class="dial" part="control" role="slider" tabindex=${this.isDisabled ? "-1" : "0"}
        aria-labelledby=${this.label ? "label" : nothing} aria-label=${this.label ? nothing : this.forwardedName ?? nothing}
        aria-describedby=${describedBy(hint, error) ?? nothing} aria-disabled=${this.isDisabled ? "true" : nothing} aria-busy=${this.pending ? "true" : nothing}
        aria-valuemin="0" aria-valuemax=${Math.max(0, this.options.length - 1)} aria-valuenow=${i} aria-valuetext=${chosen?.label ?? chosen?.value ?? ""}
        @keydown=${this.onKeydown} @pointerdown=${this.onPointerdown} @wheel=${this.onWheel}
        @pointermove=${this.wheel.move} @pointerleave=${this.wheel.leave}>${this.strip()}<span class="mark" part="mark"></span></div>`
    });
  }
}
define("bk-input-dial", BkInputDial);
export {
  BkInputDial
};
//# sourceMappingURL=bk-input-dial.js.map
