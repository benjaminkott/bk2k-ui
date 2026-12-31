import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { live } from "lit/directives/live.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
import { parseColor, srgbToOklch, type Rgba } from "../internal/color/oklch.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { followPointer } from "../internal/slider.js";
import { base, interactive } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-input-text.js";
import "./bk-input-slider.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import { swatchRow, swatchRowStyles, type ColorSwatch } from "../internal/swatches.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/eyedropper.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-color-panel.js";
import "#bk/i18n/parts/de/components/bk-color-panel.js";
import "#bk/i18n/parts/load/components/bk-color-panel.js";
// end of texts

/** Output format of a colour value. */
export type ColorFormat = "hex" | "rgb" | "hsl" | "oklch";
/** Every format, in the order the format switch shows them. */
export const COLOR_FORMATS: readonly ColorFormat[] = ["hex", "rgb", "hsl", "oklch"];
const FORMAT_NAMES: Record<ColorFormat, string> = { hex: "HEX", rgb: "RGB", hsl: "HSL", oklch: "OKLCH" };

/** Reads a `formats` attribute: the known formats in it, or every format when it has none. */
export function allowedFormats(formats: string | undefined): ColorFormat[] {
  const set = new Set((formats ?? "").toLowerCase().split(/[\s,]+/));
  const list = COLOR_FORMATS.filter((f) => set.has(f));
  return list.length ? list : [...COLOR_FORMATS];
}
export type { ColorSwatch } from "../internal/swatches.js";
/** A colour in the HSV model of the area: hue 0–360, saturation, value (brightness) and alpha 0–1. */
export interface Hsva { h: number; s: number; v: number; a: number }

const KEYWORDS = new Set(["currentcolor", "inherit", "initial", "unset", "revert", "revert-layer"]);
let ctx: CanvasRenderingContext2D | null | undefined;
const clip = (n: number) => Math.min(1, Math.max(0, n));
const valid = (c: Rgba | null): c is Rgba => !!c && c.every((n) => Number.isFinite(n));
const clipped = (c: Rgba): Rgba => [clip(c[0]), clip(c[1]), clip(c[2]), clip(c[3])];

/**
 * Parses any CSS colour the browser knows (hex, `rgb()`, `hsl()`, `hwb()`, `oklch()`, `lab()`,
 * named colours, ...) to sRGB channels 0–1 and alpha. The function clips out-of-gamut colours. Returns
 * null for text that is not a colour.
 */
export function parseCssColor(text: string): Rgba | null {
  const t = text.trim().toLowerCase();
  if (!t || KEYWORDS.has(t)) return null;
  const direct = parseColor(t);
  // A server has no CSS and no canvas. It reads only the formats of parseColor: hex, rgb(), oklch(), color(srgb …).
  if (typeof CSS === "undefined") return valid(direct) ? clipped(direct) : null;
  if (!CSS.supports("color", t)) return null;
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
  if (format === "hsl") {
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
    const sat = d < 1e-6 ? 0 : d / (1 - Math.abs(2 * l - 1));
    const h = d < 1e-6 ? 0 : rgbToHsva([r, g, b, 1]).h;
    return `hsl(${round(h, 1)} ${round(sat * 100, 1)}% ${round(l * 100, 1)}%${alpha ? ` / ${alpha}` : ""})`;
  }
  if (format === "oklch") {
    const { l, c, h } = srgbToOklch([r, g, b, 1]);
    return `oklch(${round(l, 3)} ${round(c, 3)} ${c < 0.0005 ? "0" : round(h, 1)}${alpha ? ` / ${alpha}` : ""})`;
  }
  const hex = [r, g, b, ...(a < 1 ? [a] : [])].map((n) => byte(n).toString(16).padStart(2, "0")).join("");
  return `#${hex}`;
}

/** sRGB → HSV. Hue and saturation are undefined for greys (and saturation for black): the function uses `prev` for them. */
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
 * colour becomes opaque. Empty or invalid text returns "".
 */
export function normalizeColor(value: string, format: ColorFormat, alpha: boolean): string {
  const c = value ? parseCssColor(value) : null;
  if (!c) return "";
  return formatColor(alpha ? c : [c[0], c[1], c[2], 1], format);
}

const swatchColor = (s: ColorSwatch) => (typeof s === "string" ? s : s.color);

/**
 * The content of a colour picker, inline. Use it where the choice stays on the page (an editor
 * sidebar, a theme form).
 *
 * It has a saturation/brightness area, a preview of the colour, a hue slider, an optional opacity
 * slider, a format switch, a text field for the value and optional swatches. `<bk-input-color>`
 * shows the same panel in a popup.
 *
 * - **Area**: a 2D slider (one `role="slider"` thumb with `aria-roledescription` "2D slider";
 *   `aria-valuetext` names both values). Saturation grows in the writing direction (to the left in
 *   right-to-left pages). ←/→ change the saturation by 1% and follow the writing direction. ↑/↓ change the brightness by 1%.
 *   With Shift the step is 10%. PageUp/PageDown change the brightness by 10%, Home/End set the saturation
 *   to 0% or 100%. Press anywhere on the area to move the thumb there, then drag. Escape during a drag
 *   restores the colour from before the drag.
 * - **Hue and opacity**: `<bk-input-slider>` elements with the slider keyboard; the tracks show the hue
 *   circle and the opacity ramp.
 * - **Format**: `formats` lists the formats that the user can select (`formats="hex rgb"`). Without
 *   `formats` the user can select every format: `hex`, `rgb`, `hsl` and `oklch`. With one format, for example
 *   `formats="hex"`, the panel shows no switch. The switch sets `format` and writes the value again.
 * - **Text**: type any CSS colour (hex, `rgb()`, `hsl()`, `oklch()`, a colour name) and press
 *   Enter or leave the field. Text that is not a colour stays in the field with an error message
 *   ("Enter a valid colour.") until the user corrects it or the colour changes. Empty text restores
 *   the current value.
 * - **Swatches**: `swatches` shows a radio group of colours (arrow keys move and pick).
 * - **Eyedropper**: a button that picks a colour from the screen, where the browser has the
 *   EyeDropper API.
 *
 * `value` is a CSS colour string in `format` (`hex`, `rgb`, `hsl` or `oklch`), "" for no colour. The panel
 * remembers the hue while the colour is grey, so a drag back to colour does not change the hue to red.
 *
 * @csspart area - The saturation/brightness area.
 * @csspart area-thumb - The thumb of the area (`role="slider"`). It receives focus.
 * @csspart hue - The hue `<bk-input-slider>`.
 * @csspart alpha - The opacity `<bk-input-slider>`.
 * @csspart preview - The preview of the colour, next to the sliders.
 * @csspart formats - The `<bk-segmented>` that selects the format.
 * @csspart input - The `<bk-input-text>` with the value text.
 * @csspart swatches - The group of swatches.
 * @csspart swatch - Each swatch button.
 * @csspart eyedropper - The eyedropper button.
 * @cssprop --bk-color-panel-gap - Space between area, sliders, field and swatches (default --bk-space-3).
 * @cssprop --bk-color-panel-area-height - Height of the area (default 4 × --bk-control-lg).
 * @cssprop --bk-color-panel-area-radius - Corner radius of the area (default --bk-radius-sm).
 * @cssprop --bk-color-panel-thumb-size - Size of the area thumb (default --bk-icon-md).
 * @cssprop --bk-color-panel-thumb-border - Border colour of the area thumb and the slider thumbs (default --bk-thumb).
 * @cssprop --bk-color-panel-thumb-ring - Hairline around the thumbs, so they show on light colours (default --bk-line-strong).
 * @cssprop --bk-color-panel-thumb-hover - Halo around every thumb of the panel on hover (default --bk-input-slider-thumb-hover, else --bk-accent-soft, as a slider).
 * @cssprop --bk-color-panel-thumb-pressed - Halo around every thumb of the panel while the user holds it (default --bk-input-slider-thumb-pressed, else as a slider). Then the thumb grows a little, like a slider knob.
 * @cssprop --bk-color-panel-preview-size - Size of the preview circle (default --bk-control-md).
 * @cssprop --bk-color-panel-track-height - Thickness of the hue and opacity tracks (default --bk-space-3).
 * @cssprop --bk-color-panel-checker - Colour of the checkerboard behind transparent colours (default --bk-line-mid, as `--bk-alpha-pattern`).
 * @cssprop --bk-color-panel-checker-size - Size of one checkerboard square (default --bk-space-1-5).
 * @cssprop --bk-color-panel-swatch-gap - Space between swatches (default --bk-space-1).
 * @cssprop --bk-color-panel-swatch-radius - Corner radius of the swatch buttons (default --bk-radius-sm).
 * @cssprop --bk-input-slider-* - The hue and opacity sliders read the `<bk-input-slider>` tokens for thumb and halo.
 * @fires {Event} input - While the colour changes (drag, keys, a typed value, a swatch, the eyedropper), and when the user selects a format.
 * @fires {Event} change - When the user commits a change: when a drag ends, on each key press, on a typed value, a swatch, the eyedropper or a format.
 *
 * @tag bk-color-panel
 * @keyboard ←, → - On the area: change the saturation by 1% (with Shift: 10%); the arrows follow the writing direction.
 * @keyboard ↑, ↓ - On the area: change the brightness by 1% (with Shift: 10%).
 * @keyboard PageUp, PageDown - On the area: change the brightness by 10%.
 * @keyboard Home, End - On the area: set the saturation to 0% or 100%.
 * @keyboard Escape - During a drag: return to the colour before the drag.
 * @keyboard Enter - In the text: commit the typed colour.
 * @a11y The area is one `role="slider"` thumb with `aria-roledescription` and an `aria-valuetext` that names both values. Hue and opacity are `<bk-input-slider>` elements. The format switch is a `<bk-segmented>` radio group. The swatches are a radio group.
 */
export class BkColorPanel extends BkElement {
  static properties = {
    value: {},
    format: { reflect: true, useDefault: true },
    formats: {},
    alpha: { type: Boolean, reflect: true },
    swatches: { attribute: false },
    disabled: { type: Boolean, reflect: true },
    label: {},
    color: { state: true },
    dragging: { state: true },
    draft: { state: true },
  };

  /** The colour as a CSS string in `format`; "" for no colour. */
  declare value: string;
  /** Format of `value`: `hex` (default; `#rrggbb`, `#rrggbbaa` with opacity), `rgb`, `hsl` or `oklch`. */
  declare format: ColorFormat;
  /** The formats that the user can select, separated by spaces (`"hex rgb"`). Empty: every format. One format: no switch. */
  declare formats: string;
  /** Shows the opacity slider; the value then has an alpha channel. */
  declare alpha: boolean;
  /** Colours to pick from: CSS colours, or `{ color, label }` with a name for the button. */
  declare swatches: ColorSwatch[];
  /** Disables the panel: the user cannot change the colour. */
  declare disabled: boolean;
  /** Accessible name of the panel (default: i18n `colorPicker`). */
  declare label: string;
  private declare color: Hsva;
  private declare dragging: boolean;
  /** Text in the value field that is not a colour; it stays there with an error message. */
  private declare draft: string | undefined;

  private i18n = new LocalizeController(this);
  private readonly internals: ElementInternals;
  /** The value that this panel wrote last. A value that the app sets differs from it, and the panel parses that value again. */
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
    this.formats = "";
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
      --_bk-color-panel-thumb: var(--bk-color-panel-thumb-size, var(--bk-icon-md));
      --_bk-color-panel-thumb-border: var(--bk-color-panel-thumb-border, var(--bk-thumb));
      --_bk-color-panel-thumb-ring: var(--bk-color-panel-thumb-ring, var(--bk-line-strong));
      /* Every knob of the panel reacts as the knob of a slider: an accent halo on hover, a stronger one while held. */
      --_bk-color-panel-hover: var(--bk-color-panel-thumb-hover, var(--bk-input-slider-thumb-hover, var(--bk-accent-soft)));
      --_bk-color-panel-pressed: var(--bk-color-panel-thumb-pressed, var(--bk-input-slider-thumb-pressed, color-mix(in oklch, var(--bk-accent-soft), var(--bk-accent-solid) 25%)));
      --_bk-color-panel-checker: repeating-conic-gradient(var(--bk-color-panel-checker, var(--bk-line-mid)) 0 25%, transparent 0 50%)
        0 0 / calc(2 * var(--bk-color-panel-checker-size, var(--bk-space-1-5))) calc(2 * var(--bk-color-panel-checker-size, var(--bk-space-1-5)));
    }
    /* The colour space is the content here: its gradients are model colours, not theme colours. */
    .area {
      position: relative; block-size: var(--bk-color-panel-area-height, calc(4 * var(--bk-control-lg)));
      border-radius: var(--bk-color-panel-area-radius, var(--bk-radius-sm));
      --_bk-color-panel-sat-dir: to right;
      background: linear-gradient(to top, black, transparent), linear-gradient(var(--_bk-color-panel-sat-dir), white, hsl(var(--_bk-color-panel-h) 100% 50%));
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--_bk-color-panel-thumb-ring);
      cursor: crosshair; touch-action: none; user-select: none; -webkit-tap-highlight-color: transparent;
      forced-color-adjust: none;
    }
    .thumb {
      --_bk-color-panel-hit: max(var(--_bk-color-panel-thumb), var(--bk-target-min));
      /* Saturation grows in the writing direction, like the hue and opacity tracks. */
      position: absolute; left: calc(var(--_bk-color-panel-s) * 100%); top: calc((1 - var(--_bk-color-panel-v)) * 100%);
      inline-size: var(--_bk-color-panel-hit); block-size: var(--_bk-color-panel-hit); translate: -50% -50%;
      display: grid; place-items: center; border-radius: var(--bk-radius-full); outline: none;
    }
    :host(:dir(rtl)) .area { --_bk-color-panel-sat-dir: to left; }
    :host(:dir(rtl)) .thumb { left: calc((1 - var(--_bk-color-panel-s)) * 100%); }
    .knob {
      inline-size: var(--_bk-color-panel-thumb); block-size: var(--_bk-color-panel-thumb); border-radius: var(--bk-radius-full);
      background: var(--_bk-color-panel-rgb); border: calc(2 * var(--bk-border-width)) solid var(--_bk-color-panel-thumb-border);
      box-shadow: 0 0 0 var(--bk-border-width) var(--_bk-color-panel-thumb-ring), 0 0 0 var(--bk-input-slider-halo, var(--bk-space-1-5)) var(--_bk-color-panel-ring, transparent), var(--bk-shadow-control);
      transition: box-shadow var(--bk-duration-fast), scale var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) {
      :host(:not([disabled])) .area:hover .knob { --_bk-color-panel-ring: var(--_bk-color-panel-hover); }
    }
    .thumb.dragging .knob, :host(:not([disabled])) .area:active .knob {
      --_bk-color-panel-ring: var(--_bk-color-panel-pressed); scale: var(--bk-input-slider-thumb-grab-scale, 1.15);
    }
    .thumb:focus-visible .knob { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

    .sliders { display: flex; align-items: center; gap: var(--bk-space-inline); }
    .tracks { flex: 1; min-width: 0; display: grid; }
    /*
     * The knob of a hue or opacity slider shows the colour: no accent dot, a neutral halo, no value bubble.
     * The rail runs under the whole track, so the ramps start and end at the thumb centres (half a thumb in).
     */
    bk-input-slider {
      --_bk-color-panel-slider-thumb: var(--bk-icon-sm);
      --_bk-color-panel-ramp-start: calc(var(--_bk-color-panel-slider-thumb) / 2);
      --_bk-color-panel-ramp-end: calc(100% - var(--_bk-color-panel-slider-thumb) / 2);
      --bk-input-slider-thumb-size: var(--_bk-color-panel-slider-thumb);
      --bk-input-slider-thumb-dot: transparent;
      --bk-input-slider-thumb-hover: var(--_bk-color-panel-hover);
      --bk-input-slider-thumb-pressed: var(--_bk-color-panel-pressed);
      --bk-input-slider-fill: transparent;
      --bk-input-slider-track-height: var(--bk-color-panel-track-height, var(--bk-space-3));
      --bk-input-slider-thumb-border: var(--_bk-color-panel-thumb-border);
      /* A white edge of 2 px, as the area thumb: the knob stands out on every colour. */
      --bk-input-slider-thumb-border-width: calc(2 * var(--bk-border-width));
      --bk-input-slider-thumb-shadow: 0 0 0 var(--bk-border-width) var(--_bk-color-panel-thumb-ring), var(--bk-shadow-control);
    }
    bk-input-slider::part(bubble) { display: none; }
    .hue {
      --bk-input-slider-thumb-bg: hsl(var(--_bk-color-panel-h) 100% 50%);
      --_bk-color-panel-hue-ramp: hsl(0 100% 50%) var(--_bk-color-panel-ramp-start), hsl(60 100% 50%), hsl(120 100% 50%), hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%) var(--_bk-color-panel-ramp-end);
      --bk-input-slider-track: linear-gradient(to right, var(--_bk-color-panel-hue-ramp));
    }
    :host(:dir(rtl)) .hue { --bk-input-slider-track: linear-gradient(to left, var(--_bk-color-panel-hue-ramp)); }
    .alpha {
      --bk-input-slider-thumb-bg: linear-gradient(var(--_bk-color-panel-rgba), var(--_bk-color-panel-rgba)), var(--_bk-color-panel-checker), var(--bk-thumb);
      --bk-input-slider-track: linear-gradient(to right, transparent var(--_bk-color-panel-ramp-start), var(--_bk-color-panel-rgb) var(--_bk-color-panel-ramp-end)), var(--_bk-color-panel-checker), var(--bk-thumb);
    }
    :host(:dir(rtl)) .alpha { --bk-input-slider-track: linear-gradient(to left, transparent var(--_bk-color-panel-ramp-start), var(--_bk-color-panel-rgb) var(--_bk-color-panel-ramp-end)), var(--_bk-color-panel-checker), var(--bk-thumb); }
    /* The preview shows the colour over the checkerboard, so an opacity below 100% shows. */
    .preview {
      flex: none; inline-size: var(--bk-color-panel-preview-size, var(--bk-control-md)); block-size: var(--bk-color-panel-preview-size, var(--bk-control-md));
      border-radius: var(--bk-radius-full); forced-color-adjust: none;
      background: linear-gradient(var(--_bk-color-panel-rgba), var(--_bk-color-panel-rgba)), var(--_bk-color-panel-checker), var(--bk-thumb);
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--_bk-color-panel-thumb-ring);
    }
    bk-input-text { font-variant-numeric: tabular-nums; }

    :host([disabled]) .area, :host([disabled]) .swatches { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    @media (forced-colors: active) {
      .knob { border-color: Canvas; box-shadow: 0 0 0 var(--bk-border-width) CanvasText; }
      .thumb:focus-visible .knob { outline-color: Highlight; }
    }
  `, swatchRowStyles("--bk-color-panel-swatch")];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("label")) this.internals.ariaLabel = this.label || null;
    // A new colour replaces the text that was not a colour.
    if (changed.has("value") && changed.get("value") !== undefined) this.draft = undefined;
    if (changed.has("value") && this.value !== this.written) {
      const c = this.value ? parseCssColor(this.value) : null;
      if (c) this.color = rgbToHsva(c, this.color);
      this.empty = !c;
    }
    if (changed.has("format") || changed.has("formats")) {
      const allowed = allowedFormats(this.formats);
      if (!allowed.includes(this.format)) this.format = allowed[0];
    }
    if (changed.has("value") || changed.has("format") || changed.has("formats") || changed.has("alpha")) {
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

  /** Every focusable part, in order: area, sliders, eyedropper, formats, field, swatches. */
  get tabStops(): HTMLElement[] {
    return [...(this.renderRoot?.querySelectorAll<HTMLElement>('.thumb, bk-input-slider, bk-button, bk-segmented, bk-input-text, .swatch[tabindex="0"]') ?? [])];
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

  /** Stops the events of the inner controls: the panel fires its own. */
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
    const text = field.value.trim();
    const c = text ? parseCssColor(text) : null;
    if (text && !c) {
      // Text that is not a colour stays, so the user can correct it.
      this.draft = field.value;
      return;
    }
    this.draft = undefined;
    if (c && this.setRgba(c)) emit(this, "change");
    // Empty text, or a new spelling of the same colour, shows the value again.
    field.value = this.value;
  }

  /** The user selects a format: the panel writes the value again in it. */
  private onFormat(e: Event) {
    e.stopPropagation();
    if (e.type !== "change" || this.disabled) return;
    const next = (e.target as HTMLElement & { value: string }).value as ColorFormat;
    if (next === this.format || !allowedFormats(this.formats).includes(next)) return;
    this.format = next;
    if (this.empty) return;
    const value = formatColor(hsvaToRgb(this.color), next);
    this.written = value;
    this.value = value;
    emit(this, "input");
    emit(this, "change");
  }

  private pickSwatch(s: ColorSwatch) {
    const c = parseCssColor(swatchColor(s));
    if (c && this.setRgba(c)) emit(this, "change");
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
    const formats = allowedFormats(this.formats);
    const [r, g, b] = hsvaToRgb(this.color).map(byte);
    const pct = (n: number) => new Intl.NumberFormat(this.i18n.locale, { style: "percent" }).format(Math.round(n * 100) / 100);
    const current = this.value ? formatColor(hsvaToRgb(this.color), "hex") : "";
    const checked = this.swatches.findIndex((sw) => {
      const c = parseCssColor(swatchColor(sw));
      return !!c && formatColor(this.alpha ? c : [c[0], c[1], c[2], 1], "hex") === current;
    });
    return html`<div class="area" part="area" style=${styleMap({ "--_bk-color-panel-h": String(h), "--_bk-color-panel-s": String(s), "--_bk-color-panel-v": String(v), "--_bk-color-panel-rgb": `rgb(${r} ${g} ${b})` })}
        @pointerdown=${this.onAreaPointerdown}>
        <div class="thumb ${this.dragging ? "dragging" : ""}" part="area-thumb" role="slider" tabindex=${this.disabled ? "-1" : "0"}
          aria-roledescription=${t("colorArea2d")} aria-label=${t("colorArea")}
          aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(s * 100)}
          aria-valuetext=${t("colorAreaValue", { saturation: pct(s), brightness: pct(v) })}
          aria-disabled=${this.disabled ? "true" : "false"} @keydown=${this.onAreaKeydown}><span class="knob"></span></div>
      </div>
      <div class="sliders" style=${styleMap({ "--_bk-color-panel-h": String(h), "--_bk-color-panel-rgb": `rgb(${r} ${g} ${b})`, "--_bk-color-panel-rgba": `rgb(${r} ${g} ${b} / ${a})` })}>
        <span class="preview" part="preview"></span>
        <div class="tracks">
          <bk-input-slider class="hue" part="hue" size="sm" min="0" max="360" step="1" .value=${Math.round(h)} aria-label=${t("hue")}
            .formatOptions=${{ style: "unit", unit: "degree", maximumFractionDigits: 0 }} ?disabled=${this.disabled}
            @input=${(e: Event) => this.onSlider(e, "h")} @change=${(e: Event) => this.onSlider(e, "h")}></bk-input-slider>
          ${this.alpha ? html`<bk-input-slider class="alpha" part="alpha" size="sm" min="0" max="100" step="1" .value=${Math.round(a * 100)}
            aria-label=${t("alpha")} .formatOptions=${{ style: "unit", unit: "percent", maximumFractionDigits: 0 }} ?disabled=${this.disabled}
            @input=${(e: Event) => this.onSlider(e, "a")} @change=${(e: Event) => this.onSlider(e, "a")}></bk-input-slider>` : nothing}
        </div>
        ${this.eyedropper ? html`<bk-button variant="ghost" part="eyedropper" icon="eyedropper" size="sm" label=${t("eyedropper")}
          ?disabled=${this.disabled} @click=${this.pickFromScreen}></bk-button>` : nothing}
      </div>
      ${formats.length > 1 ? html`<bk-segmented part="formats" size="sm" block aria-label=${t("colorFormat")} .value=${this.format}
        ?disabled=${this.disabled} @input=${this.onFormat} @change=${this.onFormat}>
        ${formats.map((f) => html`<bk-segmented-item value=${f}>${FORMAT_NAMES[f]}</bk-segmented-item>`)}
      </bk-segmented>` : nothing}
      <bk-input-text part="input" size="sm" mono autocomplete="off" aria-label=${t("colorValue")} .value=${live(this.draft ?? this.value)}
        error=${this.draft === undefined ? "" : t("colorInvalid")} ?disabled=${this.disabled} @input=${(e: Event) => e.stopPropagation()} @change=${this.onFieldChange}></bk-input-text>
      ${this.swatches.length ? swatchRow({
        host: this, checked, disabled: this.disabled, label: t("colorSwatches"),
        items: this.swatches.map((sw) => ({ color: swatchColor(sw), label: (typeof sw === "string" ? "" : sw.label) || t("colorSwatch", { value: swatchColor(sw) }) })),
        pick: (i) => this.pickSwatch(this.swatches[i]),
      }) : nothing}`;
  }
}

define("bk-color-panel", BkColorPanel);

declare global {
  interface HTMLElementTagNameMap { "bk-color-panel": BkColorPanel; }
}
