import { css, html, nothing, type PropertyValues } from "lit";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { FormControl } from "../internal/form-control.js";
import { LocalizeController } from "../i18n.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-zoom.js";
import type { BkZoom } from "./bk-zoom.js";
import { resizeObserver } from "../internal/server.js";

/** The crop rectangle in pixels of the source image. */
export interface ImageCropRect { x: number; y: number; width: number; height: number }

const MAX_ZOOM = 4;
/** A pointer that moves less than this many pixels between press and release clicks. */
const CLICK_SLOP = 4;

/**
 * Chooses the part of a picture that shows: an avatar, a cover, a thumbnail. The picture lies under a fixed frame of the
 * wanted `ratio`; the user moves the picture and zooms it until the frame holds the part they want.
 *
 * ```html
 * <bk-image-crop name="avatar" src="photo.jpg" ratio="1" shape="circle" label="Profile photo"></bk-image-crop>
 * ```
 *
 * **Free.** `variant="free"` leaves the picture whole and still: a frame with eight grips lies over it. Drag in the frame to
 * move it, drag a grip to change its size, or drag outside it to draw a new frame. A click moves the centre of the frame to that point. With `ratio` the frame keeps that shape;
 * without `ratio` it takes any shape. The arrow keys move the frame, Shift and the arrow keys change its width or height,
 * `+` and `-` and the zoom control zoom the picture behind the frame: the frame keeps its place and size, and the crop becomes
 * smaller around its centre. `0` selects the whole picture. When the frame leaves the part that shows, the view moves until the
 * frame shows again.
 *
 * **Without dragging.** Drag the picture, or use the keyboard: the arrow keys move it (Shift: larger steps), `+` and `-` zoom,
 * `0` resets. Every drag has a single-pointer alternative: a click in the picture moves the centre of the crop to that point,
 * and two zoom buttons and a zoom slider change its size. The frame
 * is a named group; the component announces changes politely after a short pause.
 *
 * **The value.** The form value is the crop rectangle in source pixels, `x,y,width,height` (`"120,40,600,600"`): a server crops
 * the original with it. `toBlob()` crops in the browser and returns the image (for a preview or an upload); the source has to
 * be same-origin or allow CORS (`crossorigin`). `change` (also `input` while dragging) bubbles; `detail` is the rectangle.
 * `shape="circle"` only draws the mask; the output stays a rectangle (round it with `border-radius`).
 *
 * It works inline and in a dialog. The control does not read or send anything by itself: the picture stays in the browser.
 *
 * i18n keys: `cropFrame`, `cropHelp`, `cropHelpFree`, `cropStatus`, `cropStatusFree`. The zoom
 * buttons and the slider are a `<bk-zoom>` with its own keys (`zoom`, `zoomIn`, `zoomOut`, `zoomLevel`, `zoomAtMax`, `zoomAtMin`).
 *
 * @csspart stage - The box with the picture and the frame (the focusable part).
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
 * @cssprop --bk-image-crop-grip-size - Size of the grips of the frame (default --bk-icon-sm). The area that takes the pointer is at least --bk-target-min.
 * @cssprop --bk-image-crop-grip-radius - Corner radius of a grip (default round, scaled by --bk-radius-scale like the thumb of a slider).
 * @cssprop --bk-image-crop-grip-bg - Surface of a grip (default --bk-thumb).
 * @cssprop --bk-image-crop-grip-border - Border colour of a grip (default --bk-line).
 * @cssprop --bk-image-crop-grip-shadow - Shadow of a grip (default --bk-shadow-control).
 * @cssprop --bk-image-crop-grip-halo - Width of the halo around a grip under the pointer and while the user drags it (default --bk-space-1).
 * @cssprop --bk-image-crop-grip-hover - Halo under the pointer (default --bk-accent-soft).
 * @cssprop --bk-image-crop-grip-pressed - Halo while the user drags (default the accent soft colour mixed with the solid accent).
 * @fires input - While the picture is dragged. `detail` is the rectangle. Bubbles.
 * @fires change - After the picture moved or zoomed by the user. `detail` is the rectangle. Bubbles.
 * @fires error - The picture could not be loaded. Does not bubble.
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
    variant: { reflect: true },
    shape: { reflect: true },
    label: {},
    size: { reflect: true },
    crossorigin: {},
    zoom: { type: Number },
    natural: { state: true },
    box: { state: true },
    cx: { state: true },
    cy: { state: true },
    sel: { state: true },
    view: { state: true },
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
  /** The crop of `variant="free"` in source pixels. */
  private declare sel: { x: number; y: number; w: number; h: number } | undefined;
  /** The view of `variant="free"`: the zoom of the picture and the point in the middle of the stage, in source pixels. */
  private declare view: { z: number; cx: number; cy: number };

  private i18n = new LocalizeController(this);
  private sizes = resizeObserver(([entry]) => {
    this.box = { w: entry.contentRect.width, h: entry.contentRect.height };
  });
  private drag?: { id: number; x: number; y: number; cx: number; cy: number; moved: boolean };
  /** A drag of `variant="free"`: a new frame, a move or a resize from a grip (`hx`, `hy` in -1, 0, 1). */
  private freeDrag?: { id: number; kind: "new" | "move" | "resize"; px: number; py: number; x: number; y: number; hx: number; hy: number; start: { x: number; y: number; w: number; h: number }; moved: boolean };
  private announceTimer = 0;
  /** A value (from `restoreValue`) that waits for the picture to load. */
  private pending?: ImageCropRect;

  constructor() {
    super();
    this.ratio = "";
    this.variant = "fixed";
    this.view = { z: 1, cx: 0, cy: 0 };
    this.shape = "square";
    this.size = "md";
    this.zoom = 1;
    this.box = { w: 0, h: 0 };
    this.cx = 0;
    this.cy = 0;
  }

  static styles = [base, srOnly, css`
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
    :host([variant="free"]) .frame { inset: auto; translate: none; pointer-events: auto; cursor: move; }
    /* The grips lie on a box of the same size without a border: each one sits on the line of the frame. */
    .grips { position: absolute; pointer-events: none; }
    .grip {
      pointer-events: auto;
      --_bk-image-crop-grip: var(--bk-image-crop-grip-size, var(--bk-icon-sm));
      position: absolute; inline-size: var(--_bk-image-crop-grip); block-size: var(--_bk-image-crop-grip);
      margin: calc(var(--_bk-image-crop-grip) / -2) 0 0 calc(var(--_bk-image-crop-grip) / -2);
      /* The look of the thumb of a slider, in the colours of the page; the corners follow the radius scale of the theme. */
      border-radius: var(--bk-image-crop-grip-radius, calc(var(--_bk-image-crop-grip) / 2 * min(1, var(--bk-radius-scale))));
      background: var(--bk-image-crop-grip-bg, var(--bk-thumb));
      border: var(--bk-border-width) solid var(--bk-image-crop-grip-border, var(--bk-line));
      box-shadow: 0 0 0 var(--bk-image-crop-grip-halo, var(--bk-space-1)) var(--_bk-image-crop-ring, transparent), var(--bk-image-crop-grip-shadow, var(--bk-shadow-control));
      transition: box-shadow var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) { .grip:hover { --_bk-image-crop-ring: var(--bk-image-crop-grip-hover, var(--bk-accent-soft)); } }
    .grip:active { --_bk-image-crop-ring: var(--bk-image-crop-grip-pressed, color-mix(in oklch, var(--bk-accent-soft), var(--bk-accent-solid) 25%)); }
    @media (prefers-reduced-motion: reduce) { .grip { transition: none; } }
    .grip::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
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

  /**
   * `variant="free"`: the scale and the place of the picture on the stage. At zoom 1 the whole picture shows in the middle;
   * a zoomed picture covers the stage and shows the part around the centre of the view.
   */
  private freeGeometry() {
    const { w, h } = this.box, n = this.natural;
    if (!n || w <= 0 || h <= 0) return undefined;
    const inset = Math.min(w, h) * 0.04;
    const s = Math.min((w - 2 * inset) / n.w, (h - 2 * inset) / n.h) * this.view.z;
    const iw = n.w * s, ih = n.h * s;
    const place = (size: number, room: number, centre: number) => size <= room ? (room - size) / 2 : Math.min(0, Math.max(room - size, room / 2 - centre * s));
    return { s, ox: place(iw, w, this.view.cx), oy: place(ih, h, this.view.cy), w, h };
  }

  /**
   * `variant="free"`: zooms the picture behind the frame. The frame keeps its place and its size on the stage, so the crop
   * becomes smaller as the picture grows, around the same centre.
   */
  private zoomView(z: number) {
    const g = this.freeGeometry(), b = this.sel;
    if (!g || !b) return;
    const nz = Math.min(MAX_ZOOM, Math.max(1, z));
    const f = this.view.z / nz;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    // The centre of the frame on the stage: it stays there.
    const sx = g.ox + cx * g.s, sy = g.oy + cy * g.s;
    const s2 = (g.s * nz) / this.view.z;
    this.sel = this.clampSel({ x: cx - (b.w * f) / 2, y: cy - (b.h * f) / 2, w: b.w * f, h: b.h * f });
    this.view = { z: nz, cx: (g.w / 2 - sx) / s2 + cx, cy: (g.h / 2 - sy) / s2 + cy };
  }

  /** `variant="free"`: moves the view the least way that shows the whole frame again; a frame larger than the view stands in its middle. */
  private keepInView() {
    const g = this.freeGeometry(), b = this.sel;
    if (!g || !b) return;
    const shift = (start: number, size: number, room: number) =>
      size >= room ? start + size / 2 - room / 2 : start < 0 ? start : start + size > room ? start + size - room : 0;
    const dx = shift(g.ox + b.x * g.s, b.w * g.s, g.w), dy = shift(g.oy + b.y * g.s, b.h * g.s, g.h);
    if (!dx && !dy) return;
    // The centre that the view shows now (after the clamp), moved by the shift.
    this.view = { ...this.view, cx: (g.w / 2 - g.ox + dx) / g.s, cy: (g.h / 2 - g.oy + dy) / g.s };
  }

  /** The largest frame of `ratio` in the middle of the picture, or the whole picture without `ratio`. */
  private fullSel() {
    const n = this.natural!;
    const k = this.lock;
    if (!k) return { x: 0, y: 0, w: n.w, h: n.h };
    const w = Math.min(n.w, n.h * k), h = w / k;
    return { x: (n.w - w) / 2, y: (n.h - h) / 2, w, h };
  }

  /** The smallest side of a free frame, in source pixels. */
  private get minSide() {
    const n = this.natural!;
    return Math.max(1, Math.min(n.w, n.h) * 0.02);
  }

  /** Keeps a free frame inside the picture, at least `minSide`, and in the shape of `ratio`. */
  private clampSel(b: { x: number; y: number; w: number; h: number }) {
    const n = this.natural!;
    const k = this.lock;
    let w = Math.min(Math.max(b.w, this.minSide), n.w), h = Math.min(Math.max(b.h, this.minSide), n.h);
    if (k) {
      w = Math.min(w, n.w, n.h * k);
      h = w / k;
    }
    return { x: Math.min(Math.max(b.x, 0), n.w - w), y: Math.min(Math.max(b.y, 0), n.h - h), w, h };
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
    if (this.free) {
      const b = this.sel;
      return b && this.natural ? { x: Math.round(b.x), y: Math.round(b.y), width: Math.round(b.w), height: Math.round(b.h) } : undefined;
    }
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

  /** Puts the crop on a rectangle (source pixels). Before the picture is there it waits for it. */
  setRect(rect: ImageCropRect) {
    if (!this.natural) { this.pending = rect; return; }
    if (this.free) { this.sel = this.clampSel({ x: rect.x, y: rect.y, w: rect.width, h: rect.height }); return; }
    const g = this.geometry();
    if (!g) { this.pending = rect; return; }
    this.zoom = Math.min(MAX_ZOOM, Math.max(1, g.fw / (rect.width * g.cover)));
    this.cx = rect.x + rect.width / 2;
    this.cy = rect.y + rect.height / 2;
  }

  private center(zoom: number) {
    const n = this.natural;
    if (this.free) {
      this.sel = n ? this.fullSel() : undefined;
      this.view = { z: 1, cx: n ? n.w / 2 : 0, cy: n ? n.h / 2 : 0 };
      return;
    }
    this.zoom = zoom;
    this.cx = n ? n.w / 2 : 0;
    this.cy = n ? n.h / 2 : 0;
  }

  /** Crops in the browser: the part inside the frame as an image. `width` is the output width (default the crop's own, at most 2048). */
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
      this.sel = undefined;
    }
    // A new ratio or variant starts again from the largest frame.
    if ((changed.has("ratio") || changed.has("variant")) && this.natural && this.free) this.sel = this.fullSel();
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
    if (!this.pending) this.center(this.zoom);
    else if (this.free) {
      this.view = { z: 1, cx: this.natural.w / 2, cy: this.natural.h / 2 };
      this.sel = this.clampSel({ x: this.pending.x, y: this.pending.y, w: this.pending.width, h: this.pending.height });
      this.pending = undefined;
    }
  }

  private onError() {
    this.natural = undefined;
    this.dispatchEvent(new Event("error"));
  }

  private commit(type: "input" | "change") {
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
    if (this.free) { this.zoomView(zoom); this.commit("change"); return; }
    this.zoom = Math.min(MAX_ZOOM, Math.max(1, zoom));
    this.commit("change");
  }

  /** The events of the zoom control stop here; the crop sends its own, with the rectangle as detail. */
  private onZoom(e: Event, type: "input" | "change") {
    e.stopPropagation();
    if (this.isDisabled) return;
    if (this.free) this.zoomView((e.target as BkZoom).value);
    else this.zoom = (e.target as BkZoom).value;
    this.commit(type);
  }

  private onKeydown(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || this.isDisabled) return;
    if (this.free) { this.onFreeKey(e); return; }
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

  private onFreeKey(e: KeyboardEvent) {
    const b = this.sel, n = this.natural;
    if (!b || !n) return;
    const dir = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
    const step = 0.02;
    let next: typeof b | undefined;
    if (dir && !e.shiftKey) next = { ...b, x: b.x + dir[0] * step * n.w, y: b.y + dir[1] * step * n.h };
    else if (dir) {
      // Shift: the end or the bottom edge follows the key; with a ratio both sides follow.
      const k = this.lock;
      const w = b.w + dir[0] * step * n.w, h = b.h + dir[1] * step * n.h;
      next = k ? { ...b, w: dir[0] ? w : h * k, h: (dir[0] ? w : h * k) / k } : { ...b, w, h };
    } else if (e.key === "+" || e.key === "=") { e.preventDefault(); this.setZoom(this.view.z * 1.25); return; }
    else if (e.key === "-") { e.preventDefault(); this.setZoom(this.view.z / 1.25); return; }
    else if (e.key === "0") { e.preventDefault(); this.center(1); this.commit("change"); return; }
    if (!next) return;
    e.preventDefault();
    this.sel = this.clampSel(next);
    this.keepInView();
    this.commit("change");
  }

  /** The point of a pointer event in source pixels of the picture. */
  private sourcePoint(e: PointerEvent) {
    const g = this.freeGeometry()!, n = this.natural!;
    const r = this.renderRoot.querySelector(".stage")!.getBoundingClientRect();
    return { x: Math.min(n.w, Math.max(0, (e.clientX - r.left - g.ox) / g.s)), y: Math.min(n.h, Math.max(0, (e.clientY - r.top - g.oy) / g.s)) };
  }

  private onFreeDown(e: PointerEvent) {
    const b = this.sel;
    if (!b || !this.freeGeometry()) return;
    e.preventDefault();
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* the pointer is gone */ }
    (e.currentTarget as HTMLElement).focus({ preventScroll: true });
    const p = this.sourcePoint(e);
    const grip = (e.composedPath()[0] as Element).closest?.(".grip") as HTMLElement | null;
    const inside = p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h;
    this.freeDrag = { id: e.pointerId, kind: grip ? "resize" : inside ? "move" : "new", px: p.x, py: p.y, x: e.clientX, y: e.clientY,
      hx: Number(grip?.dataset.hx ?? 0), hy: Number(grip?.dataset.hy ?? 0), start: b, moved: false };
    this.requestUpdate();
  }

  private onFreeMove(e: PointerEvent) {
    const d = this.freeDrag;
    if (!d || e.pointerId !== d.id) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < CLICK_SLOP) return;
    d.moved = true;
    const p = this.sourcePoint(e), s = d.start, k = this.lock;
    if (d.kind === "move") this.sel = this.clampSel({ ...s, x: s.x + p.x - d.px, y: s.y + p.y - d.py });
    else if (d.kind === "new") {
      let w = Math.abs(p.x - d.px), h = Math.abs(p.y - d.py);
      if (k) { if (w / k <= h) h = w / k; else w = h * k; }
      this.sel = this.clampSel({ x: p.x < d.px ? d.px - w : d.px, y: p.y < d.py ? d.py - h : d.py, w, h });
    } else this.sel = this.resizeSel(d, p);
    this.commit("input");
  }

  /** The frame after a drag of a grip: the opposite side stays; with a ratio the frame keeps its shape. */
  private resizeSel(d: NonNullable<BkImageCrop["freeDrag"]>, p: { x: number; y: number }) {
    const s = d.start, n = this.natural!, k = this.lock, min = this.minSide;
    let x0 = s.x, x1 = s.x + s.w, y0 = s.y, y1 = s.y + s.h;
    if (!k) {
      if (d.hx < 0) x0 = Math.min(p.x, x1 - min);
      if (d.hx > 0) x1 = Math.max(p.x, x0 + min);
      if (d.hy < 0) y0 = Math.min(p.y, y1 - min);
      if (d.hy > 0) y1 = Math.max(p.y, y0 + min);
      return this.clampSel({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    }
    const ax = d.hx > 0 ? x0 : x1, ay = d.hy > 0 ? y0 : y1;
    const roomX = d.hx > 0 ? n.w - ax : d.hx < 0 ? ax : n.w, roomY = d.hy > 0 ? n.h - ay : d.hy < 0 ? ay : n.h;
    let w = d.hx && d.hy ? Math.max(d.hx > 0 ? p.x - ax : ax - p.x, (d.hy > 0 ? p.y - ay : ay - p.y) * k)
      : d.hx ? (d.hx > 0 ? p.x - ax : ax - p.x) : (d.hy > 0 ? p.y - ay : ay - p.y) * k;
    w = Math.min(Math.max(w, Math.max(min, min * k)), roomX, roomY * k);
    const h = w / k;
    const x = d.hx > 0 ? ax : d.hx < 0 ? ax - w : s.x + s.w / 2 - w / 2;
    const y = d.hy > 0 ? ay : d.hy < 0 ? ay - h : s.y + s.h / 2 - h / 2;
    return this.clampSel({ x, y, w, h });
  }

  private onFreeUp(e: PointerEvent) {
    const d = this.freeDrag;
    if (!d || e.pointerId !== d.id) return;
    this.freeDrag = undefined;
    // A click without a drag moves the centre of the frame to the point; a grip only resizes.
    if (!d.moved && d.kind !== "resize" && e.type === "pointerup") {
      const s = d.start;
      this.sel = this.clampSel({ ...s, x: d.px - s.w / 2, y: d.py - s.h / 2 });
      this.commit("change");
    }
    // The view follows the frame after the drag, not during it: the frame stays under the pointer.
    this.keepInView();
    if (d.moved) this.commit("change");
    this.requestUpdate();
  }

  private onPointerDown(e: PointerEvent) {
    if (this.free) { if (!this.isDisabled && !(e.pointerType === "mouse" && e.button !== 0)) this.onFreeDown(e); return; }
    if (this.isDisabled || (e.pointerType === "mouse" && e.button !== 0) || !this.natural) return;
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* the pointer is gone */ }
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: this.cx, cy: this.cy, moved: false };
    this.requestUpdate();
  }

  private onPointerMove(e: PointerEvent) {
    if (this.free) { this.onFreeMove(e); return; }
    const d = this.drag, g = this.geometry();
    if (!d || e.pointerId !== d.id || !g) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < CLICK_SLOP) return;
    d.moved = true;
    this.cx = d.cx - (e.clientX - d.x) / g.scale;
    this.cy = d.cy - (e.clientY - d.y) / g.scale;
    this.commit("input");
  }

  private onPointerUp(e: PointerEvent) {
    if (this.free) { this.onFreeUp(e); return; }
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
    const g = this.freeGeometry(), b = this.sel;
    const t = (k: Parameters<LocalizeController["t"]>[0]) => this.i18n.t(k);
    const disabled = this.isDisabled;
    const grips = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
    const cursor = (hx: number, hy: number) => (hx === 0 ? "ns" : hy === 0 ? "ew" : hx === hy ? "nwse" : "nesw");
    const frame = g && b ? `left:${g.ox + b.x * g.s}px;top:${g.oy + b.y * g.s}px;width:${b.w * g.s}px;height:${b.h * g.s}px` : "display:none";
    return html`<div class="wrap">
      <div class="stage ${this.freeDrag ? "dragging" : ""}" part="stage" tabindex=${disabled ? "-1" : "0"} role="group"
        aria-label=${this.label || t("cropFrame")} aria-describedby="help" aria-disabled=${disabled ? "true" : nothing}
        @keydown=${this.onKeydown} @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}>
        ${this.src ? html`<img class="image" part="image" alt="" src=${this.src} crossorigin=${this.crossorigin ?? nothing} draggable="false"
          style=${this.natural && g ? `width:${this.natural.w}px;height:${this.natural.h}px;transform:translate(${g.ox}px,${g.oy}px) scale(${g.s})` : "visibility:hidden"}
          @load=${this.onLoad} @error=${this.onError} />` : nothing}
        <div class="frame" part="frame" style=${frame}></div>
        <div class="grips" style=${frame}>
          ${grips.map(([hx, hy]) => html`<span class="grip" part="grip" data-hx=${hx} data-hy=${hy}
            style="left:${(hx + 1) * 50}%;top:${(hy + 1) * 50}%;cursor:${cursor(hx, hy)}-resize"></span>`)}
        </div>
        <span class="sr-only" id="help">${t("cropHelpFree")}</span>
      </div>
      <div class="controls" part="controls">
        <bk-zoom size=${this.size} min="1" max=${MAX_ZOOM} step="0.05" increment="0.25" .value=${this.view.z} ?disabled=${disabled || !b}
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
        style=${g ? `--_bk-image-crop-fw:${g.fw}px;--_bk-image-crop-fh:${g.fh}px` : ""}
        @keydown=${this.onKeydown} @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}>
        ${this.src ? html`<img class="image" part="image" alt="" src=${this.src} crossorigin=${this.crossorigin ?? nothing} draggable="false"
          style=${this.natural ? `width:${this.natural.w}px;height:${this.natural.h}px;transform:translate(${tx}px,${ty}px) scale(${g?.scale ?? 1})` : "visibility:hidden"}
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
