import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { live } from "lit/directives/live.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
import { parseColor, srgbToOklch, type Rgba } from "../internal/color/oklch.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { followPointer } from "../internal/slider.js";
import { base, interactive } from "../internal/styles.js";
import "./bk-icon-button.js";
import "./bk-input.js";
import "./bk-slider.js";
import "./bk-swatch.js";

/** Output format of a colour value. */
export type ColorFormat = "hex" | "rgb" | "oklch";
/** A swatch: a CSS colour, or a colour with a name (the accessible name of its button). */
export type ColorSwatch = string | { color: string; label?: string };
/** A colour in the HSV model of the area: hue 0–360, saturation, value (brightness) and alpha 0–1. */
export interface Hsva { h: number; s: number; v: number; a: number }

const KEYWORDS = new Set(["currentcolor", "inherit", "initial", "unset", "revert", "revert-layer"]);
let ctx: CanvasRenderingContext2D | null | undefined;
const clip = (n: number) => Math.min(1, Math.max(0, n));
const valid = (c: Rgba | null): c is Rgba => !!c && c.every((n) => Number.isFinite(n));
const clipped = (c: Rgba): Rgba => [clip(c[0]), clip(c[1]), clip(c[2]), clip(c[3])];

/**
 * Parses any CSS colour the browser knows (hex, `rgb()`, `hsl()`, `hwb()`, `oklch()`, `lab()`,
 * named colours, ...) to sRGB channels 0–1 and alpha. Out-of-gamut colours are clipped. Returns
 * null for text that is not a colour.
 */
export function parseCssColor(text: string): Rgba | null {
  const t = text.trim().toLowerCase();
  if (!t || KEYWORDS.has(t) || !CSS.supports("color", t)) return null;
  const direct = parseColor(t);
  if (valid(direct)) return clipped(direct);
  // The browser converts the rest: canvas serialises sRGB colours as hex or rgba().
  ctx ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.fillStyle = "#000";
  ctx.fillStyle = t;
  const serialised = parseColor(String(ctx.fillStyle));
  if (valid(serialised)) return clipped(serialised);
  // Wide-gamut spaces (lab(), color(display-p3 ...)): paint one pixel and read it back.
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255, a / 255];
}

const round = (n: number, digits: number) => String(Number(n.toFixed(digits)));
const byte = (n: number) => Math.round(clip(n) * 255);

/** Writes sRGB channels as a CSS colour in `format`. Alpha shows only when it is below 1. */
export function formatColor([r, g, b, a]: Rgba, format: ColorFormat = "hex"): string {
  const alpha = a < 1 ? round(a, 3) : "";
  if (format === "rgb") return `rgb(${byte(r)} ${byte(g)} ${byte(b)}${alpha ? ` / ${alpha}` : ""})`;
  if (format === "oklch") {
    const { l, c, h } = srgbToOklch([r, g, b, 1]);
    return `oklch(${round(l, 3)} ${round(c, 3)} ${c < 0.0005 ? "0" : round(h, 1)}${alpha ? ` / ${alpha}` : ""})`;
  }
  const hex = [r, g, b, ...(a < 1 ? [a] : [])].map((n) => byte(n).toString(16).padStart(2, "0")).join("");
  return `#${hex}`;
}

/** sRGB → HSV. Hue and saturation are undefined for greys (and saturation for black): `prev` keeps them. */
export function rgbToHsva([r, g, b, a]: Rgba, prev?: Hsva): Hsva {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = prev?.h ?? 0;
  if (d > 1e-6) {
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  const s = max > 1e-6 ? d / max : prev?.s ?? 0;
  return { h, s, v: max, a };
}

/** HSV → sRGB. */
export function hsvaToRgb({ h, s, v, a }: Hsva): Rgba {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [f(5), f(3), f(1), a];
}

/**
 * Normalises a colour value: parses it and writes it again in `format`. Without `alpha` the
 * colour becomes opaque. Empty or invalid text gives "".
 */
export function normalizeColor(value: string, format: ColorFormat, alpha: boolean): string {
  const c = value ? parseCssColor(value) : null;
  if (!c) return "";
  return formatColor(alpha ? c : [c[0], c[1], c[2], 1], format);
}

const swatchColor = (s: ColorSwatch) => (typeof s === "string" ? s : s.color);

/**
 * The content of a colour picker, inline: a saturation/brightness area, a hue slider, an optional
 * opacity slider, a text field for the value and optional swatches. `<bk-color-picker>` shows the
 * same panel in a popup; use the panel on its own where the choice stays on the page (an editor
 * sidebar, a theme form).
 *
 * - **Area**: a 2D slider (one `role="slider"` thumb with `aria-roledescription` "2D slider";
 *   `aria-valuetext` names both values). Saturation grows in the writing direction (to the left in
 *   right-to-left pages). ←/→ change the saturation (following the writing direction), ↑/↓ the brightness, by 1%;
 *   with Shift by 10%. PageUp/PageDown change the brightness by 10%, Home/End set the saturation
 *   to 0% or 100%. Press anywhere on the area to jump there, then drag; Escape during a drag
 *   restores the colour from before it.
 * - **Hue and opacity**: `<bk-slider>` elements with the slider keyboard; the tracks show the hue
 *   circle and the opacity ramp.
 * - **Text**: type any CSS colour (hex, `rgb()`, `hsl()`, `oklch()`, a colour name) and press
 *   Enter or leave the field. Text that is not a colour goes back to the current value.
 * - **Swatches**: `swatches` shows a radio group of colours (arrow keys move and pick).
 * - **Eyedropper**: a button that picks a colour from the screen, where the browser has the
 *   EyeDropper API.
 *
 * `value` is a CSS colour string in `format` (`hex`, `rgb` or `oklch`), "" for no colour. The panel
 * keeps the hue while the colour is grey, so dragging back to colour does not jump to red.
 *
 * @csspart area - The saturation/brightness area.
 * @csspart area-thumb - The thumb of the area (`role="slider"`), takes focus.
 * @csspart hue - The hue `<bk-slider>`.
 * @csspart alpha - The opacity `<bk-slider>`.
 * @csspart input - The `<bk-input>` with the value text.
 * @csspart swatches - The group of swatches.
 * @csspart swatch - Each swatch button.
 * @csspart eyedropper - The eyedropper button.
 * @cssprop --bk-color-panel-gap - Space between area, sliders, field and swatches (default --bk-space-3).
 * @cssprop --bk-color-panel-area-height - Height of the area (default 4 × --bk-control-lg).
 * @cssprop --bk-color-panel-area-radius - Corner radius of the area (default --bk-radius-sm).
 * @cssprop --bk-color-panel-thumb-size - Size of the area thumb (default --bk-icon-md).
 * @cssprop --bk-color-panel-thumb-border - Border colour of the area thumb and the slider thumbs (default --bk-thumb).
 * @cssprop --bk-color-panel-thumb-ring - Hairline around the thumbs, so they show on light colours (default --bk-line-strong).
 * @cssprop --bk-color-panel-thumb-hover - Halo around the area thumb on hover (default --bk-hover).
 * @cssprop --bk-color-panel-thumb-pressed - Halo around the area thumb while pressed or dragged (default --bk-pressed).
 * @cssprop --bk-color-panel-track-height - Thickness of the hue and opacity tracks (default --bk-space-3).
 * @cssprop --bk-color-panel-checker - Colour of the checkerboard behind transparent colours (default --bk-line-mid).
 * @cssprop --bk-color-panel-checker-size - Size of one checkerboard square (default --bk-space-1-5).
 * @cssprop --bk-color-panel-swatch-gap - Space between swatches (default --bk-space-1).
 * @cssprop --bk-color-panel-swatch-radius - Corner radius of the swatch buttons (default --bk-radius-sm).
 * @cssprop --bk-slider-* - The hue and opacity sliders read the `<bk-slider>` tokens for thumb and halo.
 * @fires input - While the colour changes (drag, keys, a typed value, a swatch, the eyedropper).
 * @fires change - When a change is committed: on release of a drag, on each key press, on a typed value, a swatch or the eyedropper.
 *
 * @tag bk-color-panel
 */
export class BkColorPanel extends LitElement {
  static properties = {
    value: {},
    format: { reflect: true },
    alpha: { type: Boolean, reflect: true },
    swatches: { attribute: false },
    disabled: { type: Boolean, reflect: true },
    label: {},
    color: { state: true },
    dragging: { state: true },
  };

  /** The colour as a CSS string in `format`; "" for no colour. */
  declare value: string;
  /** Format of `value`: `hex` (default; `#rrggbb`, `#rrggbbaa` with opacity), `rgb` or `oklch`. */
  declare format: ColorFormat;
  /** Shows the opacity slider; the value then keeps an alpha channel. */
  declare alpha: boolean;
  /** Colours to pick from: CSS colours, or `{ color, label }` with a name for the button. */
  declare swatches: ColorSwatch[];
  declare disabled: boolean;
  /** Accessible name of the panel (default: i18n `colorPicker`). */
  declare label: string;
  private declare color: Hsva;
  private declare dragging: boolean;

  private i18n = new LocalizeController(this);
  private readonly internals: ElementInternals;
  /** The value this panel wrote last: a value set from outside differs and is parsed again. */
  private written: string | undefined;
  /** The value before the current slider gesture. */
  private sliderStart: string | undefined;
  /** No colour: the value is "". */
  private empty = true;
  private eyedropper = typeof window !== "undefined" && "EyeDropper" in window;

  constructor() {
    super();
    this.value = "";
    this.format = "hex";
    this.alpha = false;
    this.swatches = [];
    this.disabled = false;
    this.label = "";
    this.color = { h: 0, s: 0, v: 0, a: 1 };
    this.dragging = false;
    this.internals = this.attachInternals();
    this.internals.role = "group";
  }

  static styles = [base, interactive, css`
    :host {
      display: grid; gap: var(--bk-color-panel-gap, var(--bk-space-3)); min-width: 0;
      --_thumb: var(--bk-color-panel-thumb-size, var(--bk-icon-md));
      --_thumb-border: var(--bk-color-panel-thumb-border, var(--bk-thumb));
      --_thumb-ring: var(--bk-color-panel-thumb-ring, var(--bk-line-strong));
      --_checker: repeating-conic-gradient(var(--bk-color-panel-checker, var(--bk-line-mid)) 0 25%, transparent 0 50%)
        0 0 / calc(2 * var(--bk-color-panel-checker-size, var(--bk-space-1-5))) calc(2 * var(--bk-color-panel-checker-size, var(--bk-space-1-5)));
    }
    /* The colour space is the content here: its gradients are model colours, not theme colours. */
    .area {
      position: relative; block-size: var(--bk-color-panel-area-height, calc(4 * var(--bk-control-lg)));
      border-radius: var(--bk-color-panel-area-radius, var(--bk-radius-sm));
      --_sat-dir: to right;
      background: linear-gradient(to top, black, transparent), linear-gradient(var(--_sat-dir), white, hsl(var(--_h) 100% 50%));
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--_thumb-ring);
      cursor: crosshair; touch-action: none; user-select: none; -webkit-tap-highlight-color: transparent;
      forced-color-adjust: none;
    }
    .thumb {
      --_hit: max(var(--_thumb), var(--bk-target-min));
      /* Saturation grows in the writing direction, like the hue and opacity tracks. */
      position: absolute; left: calc(var(--_s) * 100%); top: calc((1 - var(--_v)) * 100%);
      inline-size: var(--_hit); block-size: var(--_hit); translate: -50% -50%;
      display: grid; place-items: center; border-radius: var(--bk-radius-full); outline: none;
    }
    :host(:dir(rtl)) .area { --_sat-dir: to left; }
    :host(:dir(rtl)) .thumb { left: calc((1 - var(--_s)) * 100%); }
    .knob {
      inline-size: var(--_thumb); block-size: var(--_thumb); border-radius: var(--bk-radius-full);
      background: var(--_rgb); border: calc(2 * var(--bk-border-width)) solid var(--_thumb-border);
      box-shadow: 0 0 0 var(--bk-border-width) var(--_thumb-ring), 0 0 0 var(--bk-slider-halo, var(--bk-space-1)) var(--_ring, transparent), var(--bk-shadow-control);
      transition: box-shadow var(--bk-duration-fast);
    }
    @media (hover: hover) {
      :host(:not([disabled])) .area:hover .knob { --_ring: var(--bk-color-panel-thumb-hover, var(--bk-hover)); }
    }
    .thumb.dragging .knob, :host(:not([disabled])) .area:active .knob { --_ring: var(--bk-color-panel-thumb-pressed, var(--bk-pressed)); }
    .thumb:focus-visible .knob { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

    .sliders { display: flex; align-items: center; gap: var(--bk-space-inline); }
    .tracks { flex: 1; min-width: 0; display: grid; }
    bk-slider {
      --bk-slider-fill: transparent;
      --bk-slider-track-height: var(--bk-color-panel-track-height, var(--bk-space-3));
      --bk-slider-thumb-border: var(--_thumb-border);
      --bk-slider-thumb-shadow: 0 0 0 var(--bk-border-width) var(--_thumb-ring), var(--bk-shadow-control);
    }
    .hue {
      --bk-slider-thumb-bg: hsl(var(--_h) 100% 50%);
      --_hues: hsl(0 100% 50%), hsl(60 100% 50%), hsl(120 100% 50%), hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%);
      --bk-slider-track: linear-gradient(to right, var(--_hues));
    }
    :host(:dir(rtl)) .hue { --bk-slider-track: linear-gradient(to left, var(--_hues)); }
    .alpha {
      --bk-slider-thumb-bg: linear-gradient(var(--_rgba), var(--_rgba)), var(--_checker), var(--bk-thumb);
      --bk-slider-track: linear-gradient(to right, transparent, var(--_rgb)), var(--_checker), var(--bk-thumb);
    }
    :host(:dir(rtl)) .alpha { --bk-slider-track: linear-gradient(to left, transparent, var(--_rgb)), var(--_checker), var(--bk-thumb); }
    bk-input { font-variant-numeric: tabular-nums; }
    bk-input bk-swatch { --bk-swatch-size-sm: var(--bk-control-icon-sm); }

    .swatches { display: flex; flex-wrap: wrap; gap: var(--bk-color-panel-swatch-gap, var(--bk-space-1)); }
    .swatch {
      display: grid; place-items: center; padding: 0; margin: 0; border: 0; background: none; font: inherit;
      inline-size: var(--bk-target-min); block-size: var(--bk-target-min);
      border-radius: var(--bk-color-panel-swatch-radius, var(--bk-radius-sm));
      --_focus-offset: var(--bk-focus-offset-inset);
    }
    .swatch bk-swatch { --bk-swatch-size-sm: calc(var(--bk-target-min) - 2 * var(--bk-space-0)); pointer-events: none; }
    .swatch[aria-checked="true"] bk-swatch { --bk-swatch-ring: var(--bk-text); --bk-swatch-ring-width: calc(2 * var(--bk-border-width)); }

    :host([disabled]) .area, :host([disabled]) .swatches { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    @media (forced-colors: active) {
      .knob { border-color: Canvas; box-shadow: 0 0 0 var(--bk-border-width) CanvasText; }
      .thumb:focus-visible .knob { outline-color: Highlight; }
      .swatch[aria-checked="true"] { outline: calc(2 * var(--bk-border-width)) solid Highlight; }
    }
  `];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("label")) this.internals.ariaLabel = this.label || null;
    if (changed.has("value") && this.value !== this.written) {
      const c = this.value ? parseCssColor(this.value) : null;
      if (c) this.color = rgbToHsva(c, this.color);
      this.empty = !c;
    }
    if (changed.has("value") || changed.has("format") || changed.has("alpha")) {
      if (!this.alpha) this.color = { ...this.color, a: 1 };
      this.written = this.empty ? "" : formatColor(hsvaToRgb(this.color), this.format);
      this.value = this.written;
    }
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (!this.label) this.internals.ariaLabel = this.i18n.t("colorPicker");
  }

  /** Focuses the area thumb. */
  focus(options?: FocusOptions) {
    this.renderRoot?.querySelector<HTMLElement>(".thumb")?.focus(options);
  }

  /** The current colour as sRGB channels 0–1 and alpha. */
  get rgba(): Rgba {
    return hsvaToRgb(this.color);
  }

  /** Every focusable part, in order: area, sliders, field, eyedropper, swatches. */
  get tabStops(): HTMLElement[] {
    return [...(this.renderRoot?.querySelectorAll<HTMLElement>('.thumb, bk-slider, bk-input, bk-icon-button, .swatch[tabindex="0"]') ?? [])];
  }

  /** Sets the colour from user input; fires `input` when the value changed. */
  private setColor(next: Hsva) {
    const color = { ...next, s: clip(next.s), v: clip(next.v), a: this.alpha ? clip(next.a) : 1 };
    const value = formatColor(hsvaToRgb(color), this.format);
    this.color = color;
    this.empty = false;
    if (value === this.value) return false;
    this.written = value;
    this.value = value;
    emit(this, "input");
    return true;
  }

  private setRgba(c: Rgba) {
    return this.setColor(rgbToHsva(this.alpha ? c : [c[0], c[1], c[2], 1], this.color));
  }

  /* ---------- area ---------- */

  private onAreaKeydown(e: KeyboardEvent) {
    if (this.disabled || this.dragging) return;
    const step = e.shiftKey ? 0.1 : 0.01;
    const { s, v } = this.color;
    // Left and right follow the writing direction: in right-to-left pages saturation grows to the left.
    const dir = this.matches(":dir(rtl)") ? -1 : 1;
    const next: Partial<Hsva> | undefined = {
      ArrowRight: { s: s + dir * step }, ArrowLeft: { s: s - dir * step }, ArrowUp: { v: v + step }, ArrowDown: { v: v - step },
      PageUp: { v: v + 0.1 }, PageDown: { v: v - 0.1 }, Home: { s: 0 }, End: { s: 1 },
    }[e.key];
    if (!next) return;
    e.preventDefault();
    // Snap to whole percent, so the keys land on the values aria-valuetext reads.
    const snap = (n: number) => Math.round(n * 100) / 100;
    const color = { ...this.color, ...next };
    if (this.setColor({ ...color, s: snap(color.s), v: snap(color.v) })) emit(this, "change");
  }

  private onAreaPointerdown(e: PointerEvent) {
    if (e.button !== 0 || this.disabled || this.dragging) return;
    const area = e.currentTarget as HTMLElement;
    e.preventDefault(); // no text selection
    area.querySelector<HTMLElement>(".thumb")?.focus({ preventScroll: true });
    const box = area.getBoundingClientRect();
    const rtl = this.matches(":dir(rtl)");
    const at = (x: number, y: number) => {
      this.setColor({ ...this.color, s: (rtl ? box.right - x : x - box.left) / Math.max(1, box.width), v: 1 - (y - box.top) / Math.max(1, box.height) });
    };
    const before = { ...this.color };
    const beforeValue = this.value;
    this.dragging = true;
    at(e.clientX, e.clientY);
    followPointer(e, area, at, (cancelled) => {
      this.dragging = false;
      if (cancelled) {
        this.color = before;
        if (this.value !== beforeValue) {
          this.written = beforeValue;
          this.value = beforeValue;
          emit(this, "input");
        }
      } else if (this.value !== beforeValue) emit(this, "change");
    });
  }

  /* ---------- sliders, field, swatches, eyedropper ---------- */

  /** Keeps the events of the inner controls inside: the panel fires its own. */
  private onSlider(e: Event, key: "h" | "a") {
    e.stopPropagation();
    if (this.disabled) return;
    const n = (e.target as HTMLElement & { value: number }).value;
    if (e.type === "input") {
      this.sliderStart ??= this.value;
      this.setColor({ ...this.color, [key]: key === "a" ? n / 100 : n });
      return;
    }
    // A change that only moved the hue of a grey (same value) commits nothing.
    if (this.sliderStart !== undefined && this.sliderStart !== this.value) emit(this, "change");
    this.sliderStart = undefined;
  }

  private onFieldChange(e: Event) {
    e.stopPropagation();
    const field = e.target as HTMLElement & { value: string };
    const c = parseCssColor(field.value);
    if (c && this.setRgba(c)) emit(this, "change");
    // Text that is not a colour, or a new spelling of the same colour, shows the value again.
    field.value = this.value;
  }

  private pickSwatch(s: ColorSwatch) {
    const c = parseCssColor(swatchColor(s));
    if (c && this.setRgba(c)) emit(this, "change");
  }

  private onSwatchKeydown(e: KeyboardEvent, i: number) {
    const n = this.swatches.length;
    const rtl = this.matches(":dir(rtl)");
    const to = ({
      ArrowRight: i + (rtl ? -1 : 1), ArrowDown: i + 1, ArrowLeft: i + (rtl ? 1 : -1), ArrowUp: i - 1, Home: 0, End: n - 1,
    } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = (to + n) % n;
    this.pickSwatch(this.swatches[next]);
    this.updateComplete.then(() => this.renderRoot.querySelectorAll<HTMLElement>(".swatch")[next]?.focus());
  }

  private async pickFromScreen() {
    type Dropper = { open(): Promise<{ sRGBHex: string }> };
    const Ctor = (window as unknown as { EyeDropper: new () => Dropper }).EyeDropper;
    try {
      const { sRGBHex } = await new Ctor().open();
      const c = parseCssColor(sRGBHex);
      if (c && this.setRgba([c[0], c[1], c[2], this.color.a])) emit(this, "change");
    } catch {
      // The user cancelled with Escape.
    }
  }

  render() {
    const t = (k: MessageKey, p?: Record<string, string | number>) => this.i18n.t(k, p);
    const { h, s, v, a } = this.color;
    const [r, g, b] = hsvaToRgb(this.color).map(byte);
    const pct = (n: number) => new Intl.NumberFormat(this.i18n.locale, { style: "percent" }).format(Math.round(n * 100) / 100);
    const current = this.value ? formatColor(hsvaToRgb(this.color), "hex") : "";
    const checked = this.swatches.findIndex((sw) => {
      const c = parseCssColor(swatchColor(sw));
      return !!c && formatColor(this.alpha ? c : [c[0], c[1], c[2], 1], "hex") === current;
    });
    return html`<div class="area" part="area" style="--_h: ${h}; --_s: ${s}; --_v: ${v}; --_rgb: rgb(${r} ${g} ${b})"
        @pointerdown=${this.onAreaPointerdown}>
        <div class="thumb ${this.dragging ? "dragging" : ""}" part="area-thumb" role="slider" tabindex=${this.disabled ? "-1" : "0"}
          aria-roledescription=${t("colorArea2d")} aria-label=${t("colorArea")}
          aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(s * 100)}
          aria-valuetext=${t("colorAreaValue", { saturation: pct(s), brightness: pct(v) })}
          aria-disabled=${this.disabled ? "true" : "false"} @keydown=${this.onAreaKeydown}><span class="knob"></span></div>
      </div>
      <div class="sliders" style="--_h: ${h}; --_rgb: rgb(${r} ${g} ${b}); --_rgba: rgb(${r} ${g} ${b} / ${a})">
        <div class="tracks">
          <bk-slider class="hue" part="hue" size="sm" min="0" max="360" step="1" .value=${Math.round(h)} aria-label=${t("hue")}
            .formatOptions=${{ style: "unit", unit: "degree", maximumFractionDigits: 0 }} ?disabled=${this.disabled}
            @input=${(e: Event) => this.onSlider(e, "h")} @change=${(e: Event) => this.onSlider(e, "h")}></bk-slider>
          ${this.alpha ? html`<bk-slider class="alpha" part="alpha" size="sm" min="0" max="100" step="1" .value=${Math.round(a * 100)}
            aria-label=${t("alpha")} .formatOptions=${{ style: "unit", unit: "percent", maximumFractionDigits: 0 }} ?disabled=${this.disabled}
            @input=${(e: Event) => this.onSlider(e, "a")} @change=${(e: Event) => this.onSlider(e, "a")}></bk-slider>` : nothing}
        </div>
        ${this.eyedropper ? html`<bk-icon-button part="eyedropper" icon="eyedropper" size="sm" label=${t("eyedropper")}
          ?disabled=${this.disabled} @click=${this.pickFromScreen}></bk-icon-button>` : nothing}
      </div>
      <bk-input part="input" size="sm" mono autocomplete="off" aria-label=${t("colorValue")} .value=${live(this.value)}
        ?disabled=${this.disabled} @input=${(e: Event) => e.stopPropagation()} @change=${this.onFieldChange}>
        <bk-swatch slot="start" size="sm" color=${this.value}></bk-swatch>
      </bk-input>
      ${this.swatches.length ? html`<div class="swatches" part="swatches" role="radiogroup" aria-label=${t("colorSwatches")}>
        ${this.swatches.map((sw, i) => {
          const color = swatchColor(sw);
          const label = (typeof sw === "string" ? "" : sw.label) || t("colorSwatch", { value: color });
          const focusable = checked >= 0 ? i === checked : i === 0;
          return html`<button type="button" class="swatch interactive" part="swatch" role="radio" aria-checked=${i === checked ? "true" : "false"}
            aria-label=${label} title=${label} tabindex=${focusable && !this.disabled ? "0" : "-1"} ?disabled=${this.disabled}
            @click=${() => this.pickSwatch(sw)} @keydown=${(e: KeyboardEvent) => this.onSwatchKeydown(e, i)}>
            <bk-swatch size="sm" color=${color}></bk-swatch></button>`;
        })}
      </div>` : nothing}`;
  }
}

define("bk-color-panel", BkColorPanel);

declare global {
  interface HTMLElementTagNameMap { "bk-color-panel": BkColorPanel; }
}
