import { css, html, nothing, type PropertyValues } from "lit";
import { styleMap } from "../internal/style-map.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { FormControl } from "../internal/form-control.js";
import { LocalizeController } from "../i18n.js";
import { base, srOnly } from "../internal/styles.js";
import { CropFrame, cropFrameStyles } from "../internal/crop-frame.js";
import "./bk-zoom.js";
import type { BkZoom } from "./bk-zoom.js";
import { resizeObserver } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-image-crop.js";
import "#bk/i18n/parts/de/components/bk-image-crop.js";
import "#bk/i18n/parts/load/components/bk-image-crop.js";
// end of texts

/** The crop rectangle in pixels of the source image. */
export interface ImageCropRect { x: number; y: number; width: number; height: number }

const MAX_ZOOM = 4;
/** A pointer that moves less than this many pixels between press and release makes a click. */
const CLICK_SLOP = 4;

/**
 * It chooses the part of a picture that shows: an avatar, a cover, a thumbnail. The picture is under a fixed frame with the
 * wanted `ratio`. The user moves and zooms the picture until the frame contains the part that they want.
 *
 * ```html
 * <bk-image-crop name="avatar" src="photo.jpg" ratio="1" shape="circle" label="Profile photo"></bk-image-crop>
 * ```
 *
 * **Free.** `variant="free"` leaves the picture whole and still: a frame with eight grips is over it. Drag in the frame to
 * move it, drag a grip to change its size, or drag outside it to draw a new frame. A click without a drag changes nothing, so a stray click does not lose the frame. With `ratio` the frame keeps that shape.
 * Without `ratio` the frame can have any shape. The arrow keys move the frame. Shift and the arrow keys change its width or height.
 * `+` and `-` and the zoom control zoom the picture behind the frame: the frame keeps its place and size, and the crop becomes
 * smaller around its centre. `0` selects the whole picture. When the frame leaves the part in view, the view moves until the
 * frame is in view again.
 *
 * **Without dragging.** Drag the picture, or use the keyboard: the arrow keys move it (Shift: larger steps), `+` and `-` zoom,
 * `0` resets. Every drag has a single-pointer alternative: a click in the picture moves the centre of the crop to that point
 * (not with `variant="free"`), and two zoom buttons and a zoom slider change its size. The frame
 * is a named group; the component announces changes in a polite live region after a short pause.
 *
 * **The value.** The form value is the crop rectangle in source pixels, `x,y,width,height` (`"120,40,600,600"`): a server crops
 * the original with it. `toBlob()` crops in the browser and returns the image (for a preview or an upload); the source must
 * be same-origin or allow CORS (`crossorigin`). `change` (also `input` while dragging) bubbles; `detail` is the rectangle.
 * `shape="circle"` only draws the mask; the output stays a rectangle (round it with `border-radius`).
 *
 * It works inline and in a dialog. The control does not read or send anything by itself: the picture stays in the browser.
 *
 * i18n keys: `cropFrame`, `cropHelp`, `cropHelpFree`, `cropStatus`, `cropStatusFree`. The zoom
 * buttons and the slider are a `<bk-zoom>` with its own keys (`zoom`, `zoomIn`, `zoomOut`, `zoomLevel`, `zoomAtMax`, `zoomAtMin`).
 *
 * @csspart stage - The element that contains the picture and the frame (the focusable part).
 * @csspart image - The picture.
 * @csspart frame - The frame that marks the crop.
 * @csspart grip - One of the eight grips of the frame (`variant="free"`).
 * @csspart controls - The row under the picture with the `bk-zoom` (zoom buttons and slider).
 * @cssprop --bk-image-crop-mask - Colour of the part outside the frame (default --bk-scrim).
 * @cssprop --bk-image-crop-bg - Background of the stage (default --bk-media-backdrop, dark in both themes).
 * @cssprop --bk-image-crop-stage-ratio - Aspect ratio of the stage (default 4 / 3).
 * @cssprop --bk-image-crop-inset - Space between the stage and the frame (default --bk-space-6).
 * @cssprop --bk-image-crop-handle-size - Smallest width of a zoom button (default --bk-target-min).
 * @cssprop --bk-image-crop-frame-border - Border of the frame (default --bk-focus-width solid --bk-on-media).
 * @cssprop --bk-image-crop-grip-size - Length of the L of a corner grip and of the bar of an edge grip (default 1.5 × --bk-icon-sm). The area that receives the pointer is --bk-target-min.
 * @cssprop --bk-image-crop-grip-width - Thickness of a grip (default 3 × --bk-border-width); --bk-radius-scale rounds its ends.
 * @cssprop --bk-image-crop-grip-bg - Colour of the grips (default --bk-on-media).
 * @cssprop --bk-image-crop-grip-hover - Colour of a grip under the pointer (default --bk-accent-solid).
 * @cssprop --bk-image-crop-grip-pressed - Colour of a grip while the user drags it (default --bk-accent-solid).
 * @fires {CustomEvent<ImageCropRect>} input - While the user drags the picture. `detail` is the rectangle. Bubbles.
 * @fires {CustomEvent<ImageCropRect>} change - After the user moves or zooms the picture. `detail` is the rectangle. Bubbles.
 * @fires {Event} error - Cannot load the picture. Does not bubble.
 *
 * @tag bk-image-crop
 * @keyboard ←, →, ↑, ↓ - Move the image under the frame (with Shift: larger steps). With `variant="free"`: move the frame.
 * @keyboard Shift + ←, Shift + →, Shift + ↑, Shift + ↓ - With `variant="free"`: make the frame narrower, wider, lower or higher.
 * @keyboard Plus, Minus - Zoom in or out (with Shift: larger steps). With `variant="free"`: zoom the picture behind the frame.
 * @keyboard 0 - Centre the image and reset the zoom. With `variant="free"`: select the whole picture and reset the zoom.
 */
export class BkImageCrop extends FormControl {
  static properties = {
    ...FormControl.properties,
    src: {},
    ratio: {},
    variant: { reflect: true, useDefault: true },
    shape: { reflect: true, useDefault: true },
    label: {},
    size: { reflect: true, useDefault: true },
    crossorigin: {},
    zoom: { type: Number },
    natural: { state: true },
    box: { state: true },
    cx: { state: true },
    cy: { state: true },
  };

  /** Address of the picture. */
  declare src: string | undefined;
  /** Width to height of the frame: `1`, `16/9`, `0.75`. Unset: `1`, and any shape with `variant="free"`. */
  declare ratio: string;
  /** `fixed` (default): the picture moves under a fixed frame. `free`: the picture stays whole, the frame moves and changes its size over it. */
  declare variant: "fixed" | "free";
  /** `square` (default) or `circle`: the shape of the mask. The output is always a rectangle. */
  declare shape: "square" | "circle";
  /** Accessible name of the frame (default: i18n `cropFrame`). */
  declare label: string | undefined;
  /** `sm`, `md` (default), `lg`: the size of the buttons and the slider. */
  declare size: "sm" | "md" | "lg";
  /** CORS mode of the picture (`anonymous`): needed for `toBlob()` with a picture of another origin. */
  declare crossorigin: string | undefined;
  /** The zoom: 1 (the picture covers the frame, default) to 4. */
  declare zoom: number;
  private declare natural: { w: number; h: number } | undefined;
  private declare box: { w: number; h: number };
  /** The centre of the frame in the picture, in source pixels. */
  private declare cx: number;
  private declare cy: number;

  private i18n = new LocalizeController(this);
  private sizes = resizeObserver(([entry]) => {
    this.box = { w: entry.contentRect.width, h: entry.contentRect.height };
  });
  private drag?: { id: number; x: number; y: number; cx: number; cy: number; moved: boolean };
  /** The frame of `variant="free"` over the whole picture. */
  private frame = new CropFrame(this, { maxZoom: MAX_ZOOM, changed: (type) => this.commit(type) });
  private announceTimer = 0;
  /** A value (from `restoreValue`) that waits for the picture to load. */
  private pending?: ImageCropRect;

  constructor() {
    super();
    this.ratio = "";
    this.variant = "fixed";
    this.shape = "square";
    this.size = "md";
    this.zoom = 1;
    this.box = { w: 0, h: 0 };
    this.cx = 0;
    this.cy = 0;
  }

  static styles = [base, srOnly, cropFrameStyles, css`
    :host { display: block; min-width: 0; }
    :host([hidden]) { display: none; }
    .wrap { display: grid; gap: var(--bk-space-3); }
    .stage {
      position: relative; overflow: hidden; aspect-ratio: var(--bk-image-crop-stage-ratio, 4 / 3); background: var(--bk-image-crop-bg, var(--bk-media-backdrop));
      border-radius: var(--bk-radius-md); cursor: grab; touch-action: none; user-select: none; contain: paint;
    }
    .stage.dragging { cursor: grabbing; }
    :host([disabled]) .stage { cursor: not-allowed; opacity: var(--bk-disabled-opacity); }
    .stage:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .image { position: absolute; inset-block-start: 0; inset-inline-start: 0; max-width: none; transform-origin: 0 0; pointer-events: none; -webkit-user-drag: none; }
    /* The frame: its shadow darkens everything outside it. */
    .frame {
      position: absolute; inset-block-start: 50%; inset-inline-start: 50%; inline-size: var(--_bk-image-crop-fw); block-size: var(--_bk-image-crop-fh); translate: -50% -50%;
      box-shadow: 0 0 0 100vmax var(--bk-image-crop-mask, var(--bk-scrim)); border: var(--bk-image-crop-frame-border, var(--bk-focus-width) solid var(--bk-on-media)); pointer-events: none;
    }
    :host(:dir(rtl)) .frame { translate: 50% -50%; }
    :host([shape="circle"]) .frame { border-radius: var(--bk-radius-full); }
    /* Free: the frame lies over the picture at its own place and takes the pointer. */
    :host([variant="free"]) .stage { cursor: crosshair; }
    /* The geometry of the free variant counts from the left edge, in both writing directions. */
    :host([variant="free"]) .image { inset-inline-start: auto; left: 0; }
    :host {
      --_bk-crop-frame-mask: var(--bk-image-crop-mask); --_bk-crop-frame-border: var(--bk-image-crop-frame-border);
      --_bk-crop-frame-grip-size: var(--bk-image-crop-grip-size); --_bk-crop-frame-grip-width: var(--bk-image-crop-grip-width);
      --_bk-crop-frame-grip-bg: var(--bk-image-crop-grip-bg);
      --_bk-crop-frame-grip-hover: var(--bk-image-crop-grip-hover); --_bk-crop-frame-grip-pressed: var(--bk-image-crop-grip-pressed);
    }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
    bk-zoom { display: block; flex: 1 1 10rem; min-width: 0; }
    bk-zoom::part(zoom-in), bk-zoom::part(zoom-out) { min-inline-size: var(--bk-image-crop-handle-size, var(--bk-target-min)); }
    @media (forced-colors: active) { .frame { border-color: Highlight; box-shadow: none; } .stage { border: var(--bk-border-width) solid CanvasText; } }
  `];

  /* ---- geometry ----------------------------------------------------------------------------------------------- */

  /** The ratio of `ratio`, or `undefined` without one. */
  private get lock() {
    const [a, b] = String(this.ratio || "").split("/").map(Number);
    const r = b ? a / b : a;
    return Number.isFinite(r) && r > 0 ? r : undefined;
  }

  private get ratioValue() {
    return this.lock ?? 1;
  }

  private get free() {
    return this.variant === "free";
  }

  /** Frame size on the stage (px), the scale of the picture at zoom 1 and now, and the crop in source pixels. */
  private geometry() {
    const { w, h } = this.box, n = this.natural;
    if (!n || w <= 0 || h <= 0) return undefined;
    const inset = Math.min(w, h) * 0.08;
    const ratio = this.ratioValue;
    const fh = Math.max(8, Math.min(h - 2 * inset, (w - 2 * inset) / ratio));
    const fw = fh * ratio;
    const cover = Math.max(fw / n.w, fh / n.h);
    const zoom = Math.min(MAX_ZOOM, Math.max(1, this.zoom || 1));
    const scale = cover * zoom;
    const cw = fw / scale, ch = fh / scale;
    const cx = Math.min(n.w - cw / 2, Math.max(cw / 2, this.cx));
    const cy = Math.min(n.h - ch / 2, Math.max(ch / 2, this.cy));
    return { fw, fh, cover, zoom, scale, w, h, rect: { x: cx - cw / 2, y: cy - ch / 2, width: cw, height: ch }, cx, cy };
  }

  /** The crop in whole source pixels, or `undefined` while there is no picture. */
  get rect(): ImageCropRect | undefined {
    if (this.free) return this.frame.rect;
    const g = this.geometry();
    if (!g) return undefined;
    const r = g.rect;
    return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) };
  }

  /** The form value: `x,y,width,height` in source pixels (empty without a picture). */
  get value() {
    const r = this.rect;
    return r ? `${r.x},${r.y},${r.width},${r.height}` : "";
  }

  /* ---- form control ------------------------------------------------------------------------------------------ */

  protected get control() { return this.renderRoot?.querySelector<HTMLElement>(".stage") ?? null; }
  protected formValue() { return this.value || null; }
  protected resetValue() { this.center(1); }
  protected restoreValue(state: string) {
    const [x, y, width, height] = state.split(",").map(Number);
    if ([x, y, width, height].every(Number.isFinite) && width > 0 && height > 0) this.setRect({ x, y, width, height });
  }
  protected computeValidity() {
    return this.required && !this.value ? { flags: { valueMissing: true }, message: "" } : { flags: {}, message: "" };
  }

  /** Puts the crop on a rectangle (source pixels). Before the picture loads, the crop waits for it. */
  setRect(rect: ImageCropRect) {
    if (!this.natural) { this.pending = rect; return; }
    if (this.free) { this.frame.setRect({ x: rect.x, y: rect.y, w: rect.width, h: rect.height }); return; }
    const g = this.geometry();
    if (!g) { this.pending = rect; return; }
    this.zoom = Math.min(MAX_ZOOM, Math.max(1, g.fw / (rect.width * g.cover)));
    this.cx = rect.x + rect.width / 2;
    this.cy = rect.y + rect.height / 2;
  }

  private center(zoom: number) {
    const n = this.natural;
    if (this.free) { this.frame.reset(); return; }
    this.zoom = zoom;
    this.cx = n ? n.w / 2 : 0;
    this.cy = n ? n.h / 2 : 0;
  }

  /** Crops in the browser: the part inside the frame as an image. `width` is the output width (default: the width of the crop, at most 2048). */
  async toBlob(options: { width?: number; type?: string; quality?: number } = {}): Promise<Blob | null> {
    const img = this.renderRoot.querySelector<HTMLImageElement>(".image");
    const f = this.rect;
    const r = f ? { x: f.x, y: f.y, width: f.width, height: f.height } : undefined;
    if (!img || !r) return null;
    const width = Math.max(1, Math.round(options.width ?? Math.min(r.width, 2048)));
    const height = Math.max(1, Math.round(width * (r.height / r.width)));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(img, r.x, r.y, r.width, r.height, 0, 0, width, height);
    return new Promise((resolve) => canvas.toBlob(resolve, options.type ?? "image/png", options.quality));
  }

  /* ---- interaction -------------------------------------------------------------------------------------------- */

  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes.disconnect();
    clearTimeout(this.announceTimer);
  }

  protected firstUpdated() {
    const stage = this.renderRoot.querySelector(".stage");
    if (stage) this.sizes.observe(stage);
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("src")) {
      this.natural = undefined;
      this.frame.setImage(undefined);
    }
    this.frame.box = this.box;
    // A new ratio or variant starts again from the largest frame.
    if ((changed.has("ratio") || changed.has("variant")) && this.natural && this.free) this.frame.setLock(this.lock);
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (this.pending && this.natural && this.box.w > 0) {
      const rect = this.pending;
      this.pending = undefined;
      this.setRect(rect);
    }
  }

  private onLoad(e: Event) {
    const img = e.target as HTMLImageElement;
    this.natural = { w: img.naturalWidth, h: img.naturalHeight };
    if (this.free) {
      this.frame.lock = this.lock;
      this.frame.setImage(this.natural);
      if (this.pending) this.frame.setRect({ x: this.pending.x, y: this.pending.y, w: this.pending.width, h: this.pending.height });
      this.pending = undefined;
    } else if (!this.pending) this.center(this.zoom);
  }

  private onError() {
    this.natural = undefined;
    this.dispatchEvent(new Event("error"));
  }

  /** The value before the key that the crop handles now: a key that changes nothing fires no `change`. */
  private keyStart?: string;

  private commit(type: "input" | "change") {
    if (type === "change" && this.keyStart !== undefined && this.value === this.keyStart) return;
    const rect = this.rect;
    if (rect) emitDetail(this, type, rect);
    if (type === "change") this.queueAnnounce();
  }

  private queueAnnounce() {
    clearTimeout(this.announceTimer);
    this.announceTimer = window.setTimeout(() => {
      if (this.free) {
        const r = this.rect;
        if (r) announce(this.i18n.t("cropStatusFree", { width: r.width, height: r.height, x: r.x, y: r.y }));
        return;
      }
      const g = this.geometry();
      if (!g || !this.natural) return;
      const pct = (n: number) => Math.round(n * 100);
      announce(this.i18n.t("cropStatus", { zoom: pct(g.zoom), x: pct(g.cx / this.natural.w), y: pct(g.cy / this.natural.h) }));
    }, 400);
  }

  /** Moves the picture by a part of the crop width (`dx`, `dy` as fractions): it follows the key like a drag; the crop moves the other way. */
  private nudge(dx: number, dy: number) {
    const g = this.geometry();
    if (!g || this.isDisabled) return;
    this.cx -= dx * g.rect.width;
    this.cy -= dy * g.rect.width;
    this.commit("change");
  }

  private setZoom(zoom: number) {
    if (this.isDisabled) return;
    if (this.free) { this.frame.zoomTo(zoom); this.commit("change"); return; }
    this.zoom = Math.min(MAX_ZOOM, Math.max(1, zoom));
    this.commit("change");
  }

  /** The events of the zoom control stop here; the crop sends its own, with the rectangle as detail. */
  private onZoom(e: Event, type: "input" | "change") {
    e.stopPropagation();
    if (this.isDisabled) return;
    if (this.free) this.frame.zoomTo((e.target as BkZoom).value);
    else this.zoom = (e.target as BkZoom).value;
    this.commit(type);
  }

  private onKeydown(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || this.isDisabled) return;
    this.keyStart = this.value;
    try {
      this.onKey(e);
    } finally {
      this.keyStart = undefined;
    }
  }

  private onKey(e: KeyboardEvent) {
    if (this.free) { this.frame.key(e); return; }
    const step = e.shiftKey ? 0.2 : 0.02;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => this.nudge(-step, 0),
      ArrowRight: () => this.nudge(step, 0),
      ArrowUp: () => this.nudge(0, -step),
      ArrowDown: () => this.nudge(0, step),
      "+": () => this.setZoom(this.zoom + (e.shiftKey ? 0.5 : 0.1)),
      "=": () => this.setZoom(this.zoom + (e.shiftKey ? 0.5 : 0.1)),
      "-": () => this.setZoom(this.zoom - (e.shiftKey ? 0.5 : 0.1)),
      "0": () => { this.center(1); this.commit("change"); },
    };
    const action = keys[e.key];
    if (!action) return;
    e.preventDefault();
    action();
  }

  private onPointerDown(e: PointerEvent) {
    if (this.free) { if (!this.isDisabled) this.frame.pointerDown(e, e.currentTarget as HTMLElement); return; }
    if (this.isDisabled || (e.pointerType === "mouse" && e.button !== 0) || !this.natural) return;
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* the pointer is gone */ }
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: this.cx, cy: this.cy, moved: false };
    this.requestUpdate();
  }

  private onPointerMove(e: PointerEvent) {
    if (this.free) { this.frame.pointerMove(e, e.currentTarget as HTMLElement); return; }
    const d = this.drag, g = this.geometry();
    if (!d || e.pointerId !== d.id || !g) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < CLICK_SLOP) return;
    d.moved = true;
    this.cx = d.cx - (e.clientX - d.x) / g.scale;
    this.cy = d.cy - (e.clientY - d.y) / g.scale;
    this.commit("input");
  }

  private onPointerUp(e: PointerEvent) {
    if (this.free) { this.frame.pointerUp(e); return; }
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.drag = undefined;
    // The component keeps the clamped centre that the picture moved to.
    const g = this.geometry();
    if (g && !d.moved && e.type === "pointerup") {
      // A click moves the centre of the crop to the point under the pointer.
      const r = this.renderRoot.querySelector(".stage")!.getBoundingClientRect();
      this.cx = g.cx + (e.clientX - r.left - g.w / 2) / g.scale;
      this.cy = g.cy + (e.clientY - r.top - g.h / 2) / g.scale;
      const c = this.geometry();
      if (c) { this.cx = c.cx; this.cy = c.cy; }
      this.commit("change");
    } else if (g) { this.cx = g.cx; this.cy = g.cy; }
    if (d.moved) this.commit("change");
    this.requestUpdate();
  }

  /* ---- render ------------------------------------------------------------------------------------------------ */

  private renderFree() {
    const t = (k: Parameters<LocalizeController["t"]>[0]) => this.i18n.t(k);
    const disabled = this.isDisabled;
    return html`<div class="wrap">
      <div class="stage" part="stage" tabindex=${disabled ? "-1" : "0"} role="group"
        aria-label=${this.label || t("cropFrame")} aria-describedby="help" aria-disabled=${disabled ? "true" : nothing}
        @keydown=${this.onKeydown} @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}>
        ${this.src ? html`<img class="image" part="image" alt="" src=${this.src} crossorigin=${this.crossorigin ?? nothing} draggable="false"
          style=${styleMap(this.frame.imageStyle())} @load=${this.onLoad} @error=${this.onError} />` : nothing}
        ${this.frame.template()}
        <span class="sr-only" id="help">${t("cropHelpFree")}</span>
      </div>
      <div class="controls" part="controls">
        <bk-zoom size=${this.size} min="1" max=${MAX_ZOOM} step="0.05" increment="0.25" .value=${this.frame.view.z} ?disabled=${disabled || !this.frame.sel}
          @input=${(e: Event) => this.onZoom(e, "input")} @change=${(e: Event) => this.onZoom(e, "change")}></bk-zoom>
      </div>
    </div>`;
  }

  render() {
    if (this.free) return this.renderFree();
    const g = this.geometry();
    const t = (k: Parameters<LocalizeController["t"]>[0]) => this.i18n.t(k);
    const disabled = this.isDisabled;
    const tx = g ? g.w / 2 - g.cx * g.scale : 0, ty = g ? g.h / 2 - g.cy * g.scale : 0;
    return html`<div class="wrap">
      <div class="stage ${this.drag ? "dragging" : ""}" part="stage" tabindex=${disabled ? "-1" : "0"} role="group"
        aria-label=${this.label || t("cropFrame")} aria-describedby="help" aria-disabled=${disabled ? "true" : nothing}
        style=${styleMap(g ? { "--_bk-image-crop-fw": `${g.fw}px`, "--_bk-image-crop-fh": `${g.fh}px` } : {})}
        @keydown=${this.onKeydown} @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}>
        ${this.src ? html`<img class="image" part="image" alt="" src=${this.src} crossorigin=${this.crossorigin ?? nothing} draggable="false"
          style=${styleMap(this.natural ? { width: `${this.natural.w}px`, height: `${this.natural.h}px`, transform: `translate(${tx}px,${ty}px) scale(${g?.scale ?? 1})` } : { visibility: "hidden" })}
          @load=${this.onLoad} @error=${this.onError} />` : nothing}
        <div class="frame" part="frame"></div>
        <span class="sr-only" id="help">${t("cropHelp")}</span>
      </div>
      <div class="controls" part="controls">
        <bk-zoom size=${this.size} min="1" max=${MAX_ZOOM} step="0.05" increment="0.25" .value=${g?.zoom ?? 1} ?disabled=${disabled || !g}
          @input=${(e: Event) => this.onZoom(e, "input")} @change=${(e: Event) => this.onZoom(e, "change")}></bk-zoom>
      </div>
    </div>`;
  }
}

define("bk-image-crop", BkImageCrop);

declare global {
  interface HTMLElementTagNameMap { "bk-image-crop": BkImageCrop; }
}
