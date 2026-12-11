import { LitElement, css, html, nothing } from "lit";
import { styleMap } from "../internal/style-map.js";
import { live } from "lit/directives/live.js";
import { LocalizeController } from "../i18n.js";
import { parseColor, srgbToOklch } from "../internal/color/oklch.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { followPointer } from "../internal/slider.js";
import { base, interactive } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-input-text.js";
import "./bk-input-slider.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import { swatchRow, swatchRowStyles } from "../internal/swatches.js";
import "../icons/set/eyedropper.js";
import "#bk/i18n/parts/en/components/bk-color-panel.js";
import "#bk/i18n/parts/de/components/bk-color-panel.js";
import "#bk/i18n/parts/load/components/bk-color-panel.js";
const COLOR_FORMATS = ["hex", "rgb", "hsl", "oklch"];
const FORMAT_NAMES = { hex: "HEX", rgb: "RGB", hsl: "HSL", oklch: "OKLCH" };
function allowedFormats(formats) {
  const set = new Set((formats ?? "").toLowerCase().split(/[\s,]+/));
  const list = COLOR_FORMATS.filter((f) => set.has(f));
  return list.length ? list : [...COLOR_FORMATS];
}
const KEYWORDS = /* @__PURE__ */ new Set(["currentcolor", "inherit", "initial", "unset", "revert", "revert-layer"]);
let ctx;
const clip = (n) => Math.min(1, Math.max(0, n));
const valid = (c) => !!c && c.every((n) => Number.isFinite(n));
const clipped = (c) => [clip(c[0]), clip(c[1]), clip(c[2]), clip(c[3])];
function parseCssColor(text) {
  const t = text.trim().toLowerCase();
  if (!t || KEYWORDS.has(t))
    return null;
  const direct = parseColor(t);
  if (typeof CSS === "undefined")
    return valid(direct) ? clipped(direct) : null;
  if (!CSS.supports("color", t))
    return null;
  if (valid(direct))
    return clipped(direct);
  ctx ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!ctx)
    return null;
  ctx.fillStyle = "#000";
  ctx.fillStyle = t;
  const serialised = parseColor(String(ctx.fillStyle));
  if (valid(serialised))
    return clipped(serialised);
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255, a / 255];
}
const round = (n, digits) => String(Number(n.toFixed(digits)));
const byte = (n) => Math.round(clip(n) * 255);
function formatColor([r, g, b, a], format = "hex") {
  const alpha = a < 1 ? round(a, 3) : "";
  if (format === "rgb")
    return `rgb(${byte(r)} ${byte(g)} ${byte(b)}${alpha ? ` / ${alpha}` : ""})`;
  if (format === "hsl") {
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
    const sat = d < 1e-6 ? 0 : d / (1 - Math.abs(2 * l - 1));
    const h = d < 1e-6 ? 0 : rgbToHsva([r, g, b, 1]).h;
    return `hsl(${round(h, 1)} ${round(sat * 100, 1)}% ${round(l * 100, 1)}%${alpha ? ` / ${alpha}` : ""})`;
  }
  if (format === "oklch") {
    const { l, c, h } = srgbToOklch([r, g, b, 1]);
    return `oklch(${round(l, 3)} ${round(c, 3)} ${c < 5e-4 ? "0" : round(h, 1)}${alpha ? ` / ${alpha}` : ""})`;
  }
  const hex = [r, g, b, ...a < 1 ? [a] : []].map((n) => byte(n).toString(16).padStart(2, "0")).join("");
  return `#${hex}`;
}
function rgbToHsva([r, g, b, a], prev) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = prev?.h ?? 0;
  if (d > 1e-6) {
    h = max === r ? (g - b) / d % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  const s = max > 1e-6 ? d / max : prev?.s ?? 0;
  return { h, s, v: max, a };
}
function hsvaToRgb({ h, s, v, a }) {
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [f(5), f(3), f(1), a];
}
function normalizeColor(value, format, alpha) {
  const c = value ? parseCssColor(value) : null;
  if (!c)
    return "";
  return formatColor(alpha ? c : [c[0], c[1], c[2], 1], format);
}
const swatchColor = (s) => typeof s === "string" ? s : s.color;
class BkColorPanel extends LitElement {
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
    draft: { state: true }
  };
  i18n = new LocalizeController(this);
  internals;
  /** The value that this panel wrote last. A value that the app sets differs from it, and the panel parses that value again. */
  written;
  /** The value before the current slider gesture. */
  sliderStart;
  /** No colour: the value is "". */
  empty = true;
  eyedropper = typeof window !== "undefined" && "EyeDropper" in window;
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
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("label"))
      this.internals.ariaLabel = this.label || null;
    if (changed.has("value") && changed.get("value") !== void 0)
      this.draft = void 0;
    if (changed.has("value") && this.value !== this.written) {
      const c = this.value ? parseCssColor(this.value) : null;
      if (c)
        this.color = rgbToHsva(c, this.color);
      this.empty = !c;
    }
    if (changed.has("format") || changed.has("formats")) {
      const allowed = allowedFormats(this.formats);
      if (!allowed.includes(this.format))
        this.format = allowed[0];
    }
    if (changed.has("value") || changed.has("format") || changed.has("formats") || changed.has("alpha")) {
      if (!this.alpha)
        this.color = { ...this.color, a: 1 };
      this.written = this.empty ? "" : formatColor(hsvaToRgb(this.color), this.format);
      this.value = this.written;
    }
  }
  updated(changed) {
    super.updated(changed);
    if (!this.label)
      this.internals.ariaLabel = this.i18n.t("colorPicker");
  }
  /** Focuses the area thumb. */
  focus(options) {
    this.renderRoot?.querySelector(".thumb")?.focus(options);
  }
  /** The current colour as sRGB channels 0–1 and alpha. */
  get rgba() {
    return hsvaToRgb(this.color);
  }
  /** Every focusable part, in order: area, sliders, eyedropper, formats, field, swatches. */
  get tabStops() {
    return [...this.renderRoot?.querySelectorAll('.thumb, bk-input-slider, bk-button, bk-segmented, bk-input-text, .swatch[tabindex="0"]') ?? []];
  }
  /** Sets the colour from user input; fires `input` when the value changed. */
  setColor(next) {
    const color = { ...next, s: clip(next.s), v: clip(next.v), a: this.alpha ? clip(next.a) : 1 };
    const value = formatColor(hsvaToRgb(color), this.format);
    this.color = color;
    this.empty = false;
    if (value === this.value)
      return false;
    this.written = value;
    this.value = value;
    emit(this, "input");
    return true;
  }
  setRgba(c) {
    return this.setColor(rgbToHsva(this.alpha ? c : [c[0], c[1], c[2], 1], this.color));
  }
  /* ---------- area ---------- */
  onAreaKeydown(e) {
    if (this.disabled || this.dragging)
      return;
    const step = e.shiftKey ? 0.1 : 0.01;
    const { s, v } = this.color;
    const dir = this.matches(":dir(rtl)") ? -1 : 1;
    const next = {
      ArrowRight: { s: s + dir * step },
      ArrowLeft: { s: s - dir * step },
      ArrowUp: { v: v + step },
      ArrowDown: { v: v - step },
      PageUp: { v: v + 0.1 },
      PageDown: { v: v - 0.1 },
      Home: { s: 0 },
      End: { s: 1 }
    }[e.key];
    if (!next)
      return;
    e.preventDefault();
    const snap = (n) => Math.round(n * 100) / 100;
    const color = { ...this.color, ...next };
    if (this.setColor({ ...color, s: snap(color.s), v: snap(color.v) }))
      emit(this, "change");
  }
  onAreaPointerdown(e) {
    if (e.button !== 0 || this.disabled || this.dragging)
      return;
    const area = e.currentTarget;
    e.preventDefault();
    area.querySelector(".thumb")?.focus({ preventScroll: true });
    const box = area.getBoundingClientRect();
    const rtl = this.matches(":dir(rtl)");
    const at = (x, y) => {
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
      } else if (this.value !== beforeValue)
        emit(this, "change");
    });
  }
  /* ---------- sliders, field, swatches, eyedropper ---------- */
  /** Stops the events of the inner controls: the panel fires its own. */
  onSlider(e, key) {
    e.stopPropagation();
    if (this.disabled)
      return;
    const n = e.target.value;
    if (e.type === "input") {
      this.sliderStart ??= this.value;
      this.setColor({ ...this.color, [key]: key === "a" ? n / 100 : n });
      return;
    }
    if (this.sliderStart !== void 0 && this.sliderStart !== this.value)
      emit(this, "change");
    this.sliderStart = void 0;
  }
  onFieldChange(e) {
    e.stopPropagation();
    const field = e.target;
    const text = field.value.trim();
    const c = text ? parseCssColor(text) : null;
    if (text && !c) {
      this.draft = field.value;
      return;
    }
    this.draft = void 0;
    if (c && this.setRgba(c))
      emit(this, "change");
    field.value = this.value;
  }
  /** The user selects a format: the panel writes the value again in it. */
  onFormat(e) {
    e.stopPropagation();
    if (e.type !== "change" || this.disabled)
      return;
    const next = e.target.value;
    if (next === this.format || !allowedFormats(this.formats).includes(next))
      return;
    this.format = next;
    if (this.empty)
      return;
    const value = formatColor(hsvaToRgb(this.color), next);
    this.written = value;
    this.value = value;
    emit(this, "input");
    emit(this, "change");
  }
  pickSwatch(s) {
    const c = parseCssColor(swatchColor(s));
    if (c && this.setRgba(c))
      emit(this, "change");
  }
  async pickFromScreen() {
    const Ctor = window.EyeDropper;
    try {
      const { sRGBHex } = await new Ctor().open();
      const c = parseCssColor(sRGBHex);
      if (c && this.setRgba([c[0], c[1], c[2], this.color.a]))
        emit(this, "change");
    } catch {
    }
  }
  render() {
    const t = (k, p) => this.i18n.t(k, p);
    const { h, s, v, a } = this.color;
    const formats = allowedFormats(this.formats);
    const [r, g, b] = hsvaToRgb(this.color).map(byte);
    const pct = (n) => new Intl.NumberFormat(this.i18n.locale, { style: "percent" }).format(Math.round(n * 100) / 100);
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
            @input=${(e) => this.onSlider(e, "h")} @change=${(e) => this.onSlider(e, "h")}></bk-input-slider>
          ${this.alpha ? html`<bk-input-slider class="alpha" part="alpha" size="sm" min="0" max="100" step="1" .value=${Math.round(a * 100)}
            aria-label=${t("alpha")} .formatOptions=${{ style: "unit", unit: "percent", maximumFractionDigits: 0 }} ?disabled=${this.disabled}
            @input=${(e) => this.onSlider(e, "a")} @change=${(e) => this.onSlider(e, "a")}></bk-input-slider>` : nothing}
        </div>
        ${this.eyedropper ? html`<bk-button variant="ghost" part="eyedropper" icon="eyedropper" size="sm" label=${t("eyedropper")}
          ?disabled=${this.disabled} @click=${this.pickFromScreen}></bk-button>` : nothing}
      </div>
      ${formats.length > 1 ? html`<bk-segmented part="formats" size="sm" block aria-label=${t("colorFormat")} .value=${this.format}
        ?disabled=${this.disabled} @input=${this.onFormat} @change=${this.onFormat}>
        ${formats.map((f) => html`<bk-segmented-item value=${f}>${FORMAT_NAMES[f]}</bk-segmented-item>`)}
      </bk-segmented>` : nothing}
      <bk-input-text part="input" size="sm" mono autocomplete="off" aria-label=${t("colorValue")} .value=${live(this.draft ?? this.value)}
        error=${this.draft === void 0 ? "" : t("colorInvalid")} ?disabled=${this.disabled} @input=${(e) => e.stopPropagation()} @change=${this.onFieldChange}></bk-input-text>
      ${this.swatches.length ? swatchRow({
      host: this,
      checked,
      disabled: this.disabled,
      label: t("colorSwatches"),
      items: this.swatches.map((sw) => ({ color: swatchColor(sw), label: (typeof sw === "string" ? "" : sw.label) || t("colorSwatch", { value: swatchColor(sw) }) })),
      pick: (i) => this.pickSwatch(this.swatches[i])
    }) : nothing}`;
  }
}
define("bk-color-panel", BkColorPanel);
export {
  BkColorPanel,
  COLOR_FORMATS,
  allowedFormats,
  formatColor,
  hsvaToRgb,
  normalizeColor,
  parseCssColor,
  rgbToHsva
};
//# sourceMappingURL=bk-color-panel.js.map
