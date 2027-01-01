import { css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { dataChanged } from "../internal/same-data.js";
import { pressTrack } from "../internal/slider.js";
import { styleMap } from "../internal/style-map.js";
import { base, fieldStyles, fieldWidth } from "../internal/styles.js";

/** One value of a `<bk-input-dial>`. */
export interface DialOption {
  /** The value that the form submits. */
  value: string;
  /** The text on the strip and for screen readers (default: the value). */
  label?: string;
  /** A main step: it has a longer tick. */
  major?: boolean;
  /** A CSS colour. The strip then shows a line that runs through the colours of its values (a colour temperature). */
  color?: string;
}

const optionsConverter = {
  fromAttribute(text: string | null): DialOption[] {
    try {
      const list: unknown = JSON.parse(text ?? "[]");
      return Array.isArray(list) ? list.map((o) => (typeof o === "object" && o ? o as DialOption : { value: String(o) })) : [];
    } catch {
      return [];
    }
  },
};

/**
 * A dial: the user chooses one value of an ordered list. The values are on a strip that moves below a fixed mark, as on
 * a lens or a tuner. Use it for many steps with names of their own (1/60, 1/80, 1/100), where the neighbours help to
 * choose. For a number in a range use `<bk-input-slider>`. For a few choices use `<bk-segmented>`.
 *
 * ```html
 * <bk-input-dial label="Shutter" name="shutter" value="1/125"
 *   options='[{"value":"1/60","major":true},{"value":"1/80"},{"value":"1/100"},{"value":"1/125","major":true}]'></bk-input-dial>
 * ```
 *
 * - **Pointer**: the strip follows the finger or the mouse. After a quick swipe it rolls on and stops on a value. A
 *   press on a value chooses it. Escape during a drag returns to the value before the drag.
 * - **Wheel**: the wheel changes the value of the dial below the pointer, without a click: up is the next value, as with the
 *   arrow key. When the page scrolls and the dial comes below a pointer that rests, the page scrolls on.
 * - **Value**: `value` is the `value` of an option. Without a match the first option is the value.
 * - **Width**: the strip fills the width of its container and fades out at both ends.
 *
 * The element is form-associated. It submits `name=value`. It resets to the `value` attribute. A disabled `<fieldset>` disables it.
 *
 * @csspart field - Wrapper of label, control and hint.
 * @csspart label - The label.
 * @csspart control - The dial (`role="slider"`). It receives the focus.
 * @csspart strip - The strip with the values. It moves.
 * @csspart option - One value on the strip.
 * @csspart mark - The fixed mark in the middle.
 * @csspart hint - Hint text.
 * @cssprop --bk-input-dial-height - Height of the dial (default from `size`: 1.5 × --bk-control-sm|md|lg).
 * @cssprop --bk-input-dial-step - Distance between two values (default --bk-space-16).
 * @cssprop --bk-input-dial-bg - Background (default transparent).
 * @cssprop --bk-input-dial-radius - Corners (default --bk-radius-md).
 * @cssprop --bk-input-dial-color - Text colour of the values (default --bk-text-muted).
 * @cssprop --bk-input-dial-font-size - Text size of the values (default --bk-type-small).
 * @cssprop --bk-input-dial-active - Colour of the chosen value and of the mark (default --bk-accent-text).
 * @cssprop --bk-input-dial-tick - Colour of the ticks (default --bk-line-strong).
 * @cssprop --bk-input-dial-major-tick - Colour of the ticks of the main steps (default --bk-text-muted).
 * @cssprop --bk-input-dial-mark-width - Width of the mark (default --bk-indicator-width).
 * @cssprop --bk-input-dial-fade - Part of the width where the strip fades out, at each end (default 18%).
 * @fires {Event} input - While the value changes.
 * @fires {Event} change - When the user commits a change: on release of a drag, on a press on a value, on each key press and on each step of the wheel.
 *
 * @keyboard ←, → - The value before or after. The arrows follow the writing direction.
 * @keyboard ↓, ↑ - The value before or after.
 * @keyboard PageDown, PageUp - Five values back or forward.
 * @keyboard Home, End - The first or the last value.
 * @keyboard Escape - During a drag: return to the value before the drag.
 * @a11y WAI-ARIA APG slider: the dial is `role="slider"`. `aria-valuetext` is the label of the value. The strip is hidden from screen readers.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control. Replaces the `hint` text.
 * @tag bk-input-dial
 */
export class BkInputDial extends FormControl {
  static properties = {
    ...FormControl.properties,
    value: {},
    options: { converter: optionsConverter, hasChanged: dataChanged },
    label: {},
    hint: {},
    size: { reflect: true, useDefault: true },
  };

  /** The `value` of the chosen option. */
  declare value: string;
  /** The values in their order: `{ value, label?, major?, color? }`. In HTML, pass the array as JSON. */
  declare options: DialOption[];
  /** Visible label. Also the accessible name. */
  declare label: string;
  /** Help text below the dial. */
  declare hint: string;
  /** Height of the dial: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";

  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue: string | undefined;

  constructor() {
    super();
    this.value = "";
    this.options = [];
    this.label = "";
    this.hint = "";
    this.size = "md";
  }

  connectedCallback() {
    super.connectedCallback();
    this.defaultValue ??= this.getAttribute("value") ?? undefined;
  }

  static styles = [base, fieldStyles, fieldWidth, css`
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
  private get index() {
    return Math.max(0, this.options.findIndex((o) => o.value === this.value));
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if ((changed.has("value") || changed.has("options")) && this.options.length) this.value = this.options[this.index].value;
  }

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".dial") ?? null;
  }

  protected computeValidity() {
    return { flags: {}, message: "" };
  }

  protected formValue() {
    return this.value;
  }

  protected resetValue() {
    this.value = this.defaultValue ?? "";
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  blur() {
    this.control?.blur();
  }

  /** Moves `n` values forward. Fires no events, like the native `stepUp()`. */
  stepUp(n = 1) { this.go(this.index + n); }
  /** Moves `n` values back. Fires no events, like the native `stepDown()`. */
  stepDown(n = 1) { this.go(this.index - n); }

  private clamp(i: number) {
    return Math.min(this.options.length - 1, Math.max(0, i));
  }

  private go(i: number) {
    const next = this.options[this.clamp(Math.round(i))]?.value;
    if (next === undefined || next === this.value) return false;
    this.value = next;
    return true;
  }

  private goFromUser(i: number) {
    if (!this.go(i)) return false;
    emit(this, "input");
    return true;
  }

  private onKeydown(e: KeyboardEvent) {
    if (this.isDisabled || this.dragging || e.ctrlKey || e.altKey || e.metaKey) return;
    const i = this.index, forward = this.matches(":dir(rtl)") ? -1 : 1;
    const to = { ArrowRight: i + forward, ArrowLeft: i - forward, ArrowUp: i + 1, ArrowDown: i - 1, PageUp: i + 5, PageDown: i - 5, Home: 0, End: this.options.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (this.goFromUser(to)) emit(this, "change");
  }

  /** The way of a touchpad that is not a whole step yet, in px. */
  private rolled = 0;

  /** The user moved the pointer on the dial. A dial that the page scrolls below a resting pointer gets no such move. */
  private aimed = false;

  private onPointermove(e: PointerEvent) {
    if (e.movementX || e.movementY) this.aimed = true;
  }

  private onPointerleave() {
    this.aimed = false;
    this.rolled = 0;
  }

  /** The wheel belongs to the dial that the user points at or that has the focus, so a dial never stops a page that scrolls. */
  private onWheel(e: WheelEvent) {
    if (this.isDisabled || this.dragging || e.ctrlKey || e.metaKey || !(this.aimed || this.shadowRoot!.activeElement === e.currentTarget)) return;
    e.preventDefault();
    const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    // Up and to the end are forward. Shift turns the wheel sideways in some browsers: the wheel itself keeps its direction.
    const forward = sideways && !e.shiftKey ? (this.matches(":dir(rtl)") ? -e.deltaX : e.deltaX) : -(sideways ? e.deltaX : e.deltaY);
    const way = e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? forward : forward * 40;
    if (!way) return;
    if (way * this.rolled < 0) this.rolled = 0;
    this.rolled += way;
    // A notch of a mouse is about 100 px and one step. A touchpad sends small parts: they add up.
    if (Math.abs(this.rolled) < 50) return;
    const steps = Math.sign(this.rolled) * Math.max(1, Math.round(Math.abs(this.rolled) / 100));
    this.rolled = 0;
    if (this.goFromUser(this.index + steps)) emit(this, "change");
  }

  private dragging = false;

  private onPointerdown(e: PointerEvent) {
    if (e.button !== 0 || this.isDisabled || this.dragging || !this.options.length) return;
    const dial = e.currentTarget as HTMLElement;
    const strip = dial.querySelector<HTMLElement>(".strip")!;
    const pressed = (e.target as HTMLElement).closest<HTMLElement>(".option");
    e.preventDefault();
    // One read of the layout at the start of the drag.
    const step = strip.firstElementChild!.getBoundingClientRect().width || 1;
    const sign = this.matches(":dir(rtl)") ? 1 : -1;
    const before = this.value, from = this.index, last = this.options.length - 1;
    let x0 = e.clientX, at = from, moved = false, track: [number, number][] = [];
    const place = (i: number) => strip.style.setProperty("--_bk-input-dial-at", String(i));
    pressTrack(e, dial, false, {
      start: (x) => {
        x0 = x;
        this.control?.focus({ preventScroll: true });
        this.dragging = true;
      },
      move: (x) => {
        if (!moved && Math.abs(x - x0) < 3) return;
        moved = true;
        strip.classList.remove("rolls");
        strip.classList.add("held");
        at = from + (sign * (x - x0)) / step;
        track = [...track.slice(-4), [performance.now(), at]];
        // Past the ends, the strip follows at a third of the way.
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
          const [a, z] = [track[0], track.at(-1)!];
          const fresh = performance.now() - z[0] < 60 && z[0] > a[0];
          const speed = fresh ? (z[1] - a[1]) / (z[0] - a[0]) : 0;
          strip.classList.toggle("rolls", Math.abs(speed) > 0.004);
          this.goFromUser(at + Math.min(6, Math.max(-6, speed * 140)));
        } else if (pressed) this.goFromUser([...strip.querySelectorAll(".option")].indexOf(pressed));
        place(this.index);
        if (!cancelled && this.value !== before) emit(this, "change");
      },
    });
  }

  updated(changed: PropertyValues) {
    super.updated(changed);
    if (!this.dragging && (changed.has("value") || changed.has("options"))) {
      this.renderRoot.querySelector<HTMLElement>(".strip")?.style.setProperty("--_bk-input-dial-at", String(this.index));
    }
  }

  private strip() {
    const colors = this.options.filter((o) => o.color).map((o) => o.color);
    const current = this.index;
    return html`<div class="view" aria-hidden="true"><div class="strip" part="strip">
      ${this.options.map((o, i) => html`<span class="option ${i === current ? "current" : ""} ${o.major ? "major" : ""}" part="option">${o.label ?? o.value}</span>`)}
      ${colors.length > 1 ? html`<span class="colors" style=${styleMap({ "--_bk-input-dial-colors": colors.join(", ") })}></span>` : nothing}
    </div></div>`;
  }

  render() {
    const i = this.index, chosen = this.options[i];
    const error = this.validationText, hint = this.fieldHint(this.hint);
    return fieldTemplate({
      label: this.label, hint, error, labelFor: "dial",
      control: html`<div id="dial" class="dial" part="control" role="slider" tabindex=${this.isDisabled ? "-1" : "0"}
        aria-labelledby=${this.label ? "label" : nothing} aria-label=${this.label ? nothing : this.forwardedName ?? nothing}
        aria-describedby=${describedBy(hint, error) ?? nothing} aria-disabled=${this.isDisabled ? "true" : nothing}
        aria-valuemin="0" aria-valuemax=${Math.max(0, this.options.length - 1)} aria-valuenow=${i} aria-valuetext=${chosen?.label ?? chosen?.value ?? ""}
        @keydown=${this.onKeydown} @pointerdown=${this.onPointerdown} @wheel=${this.onWheel}
        @pointermove=${this.onPointermove} @pointerleave=${this.onPointerleave}>${this.strip()}<span class="mark" part="mark"></span></div>`,
    });
  }
}

define("bk-input-dial", BkInputDial);

declare global {
  interface HTMLElementTagNameMap { "bk-input-dial": BkInputDial; }
}
