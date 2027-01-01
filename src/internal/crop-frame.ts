import { css, html, type ReactiveController, type ReactiveControllerHost } from "lit";
import { styleMap, type StyleInfo } from "./style-map.js";

/** A crop in pixels of the picture. */
export interface CropFrameRect { x: number; y: number; w: number; h: number }

type Size = { w: number; h: number };

/** A pointer that moves less than this many pixels between press and release clicks. */
const CLICK_SLOP = 4;
const GRIPS = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
const cursor = (hx: number, hy: number) => (hx === 0 ? "ns" : hy === 0 ? "ew" : hx === hy ? "nwse" : "nesw");

export interface CropFrameOptions {
  /** The largest zoom of the picture. */
  maxZoom: number;
  /** Called after the user changed the crop: `input` while a pointer drags, `change` when a change is complete. */
  changed: (type: "input" | "change") => void;
  /**
   * The picture fills the stage and does not zoom, and a press outside the frame draws nothing. The frame then has its place
   * in percent, so a new size of the stage needs no render: `natural` and `box` give only the ratio of the picture.
   */
  still?: boolean;
}

/**
 * A crop frame over a whole picture: the frame with eight grips, the zoom of the picture behind it, and the gestures and
 * keys that change them. `bk-image-crop variant="free"` and `bk-image-editor` share it.
 *
 * The host gives the size of the picture (`setImage`) and of the stage (`box`), draws the picture with `transform` from
 * `geometry()` (origin top left), renders `template()` over it and binds the pointer handlers and `key()` to the stage.
 * The geometry counts from the left edge in both writing directions: a picture has no writing direction.
 */
export class CropFrame implements ReactiveController {
  /** The size of the picture in pixels. */
  natural?: Size;
  /** The size of the stage in CSS pixels. */
  box: Size = { w: 0, h: 0 };
  /** The ratio of the frame (width / height), or `undefined` for any shape. */
  lock?: number;
  /** The crop. */
  sel?: CropFrameRect;
  /** The zoom of the picture and the point in the middle of the stage, in pixels of the picture. */
  view = { z: 1, cx: 0, cy: 0 };
  /** A part of the picture that fills the stage instead of the view, for example the crop in a view without editing. */
  fit?: CropFrameRect;
  private drag?: { id: number; kind: "new" | "move" | "resize"; px: number; py: number; x: number; y: number; hx: number; hy: number; start: CropFrameRect; moved: boolean };
  private readonly host: ReactiveControllerHost;
  private readonly options: CropFrameOptions;

  constructor(host: ReactiveControllerHost, options: CropFrameOptions) {
    this.host = host;
    this.options = options;
    host.addController(this);
  }

  hostDisconnected() {
    this.drag = undefined;
  }

  /** True while a pointer drags the frame. */
  get dragging() {
    return !!this.drag?.moved;
  }

  /** A new picture (or none): the frame takes the largest crop and the view shows the whole picture. */
  setImage(n: Size | undefined) {
    this.natural = n;
    this.reset();
  }

  /** A new ratio: the frame takes the largest crop of that shape in the middle. */
  setLock(k: number | undefined) {
    this.lock = k;
    if (this.natural) this.sel = this.full();
    this.host.requestUpdate();
  }

  /** Puts the frame on a crop. */
  setRect(r: CropFrameRect) {
    if (!this.natural) return;
    this.sel = this.clamp(r);
    this.keepInView();
    this.host.requestUpdate();
  }

  /** The largest crop and the whole picture. */
  reset() {
    const n = this.natural;
    this.sel = n ? this.full() : undefined;
    this.view = { z: 1, cx: n ? n.w / 2 : 0, cy: n ? n.h / 2 : 0 };
    this.host.requestUpdate();
  }

  /** The crop in whole pixels. */
  get rect() {
    const b = this.sel;
    return b && this.natural ? { x: Math.round(b.x), y: Math.round(b.y), width: Math.round(b.w), height: Math.round(b.h) } : undefined;
  }

  /**
   * The scale and the place of the picture on the stage. At zoom 1 the whole picture shows in the middle; a zoomed
   * picture covers the stage and shows the part around the centre of the view.
   */
  geometry() {
    const { w, h } = this.box, n = this.natural;
    if (!n || w <= 0 || h <= 0) return undefined;
    const inset = this.options.still ? 0 : Math.min(w, h) * 0.04;
    const f = this.fit;
    if (f) {
      // A view that shows only a part: the part fills the stage in its middle.
      const s = Math.min((w - 2 * inset) / f.w, (h - 2 * inset) / f.h);
      return { s, ox: w / 2 - (f.x + f.w / 2) * s, oy: h / 2 - (f.y + f.h / 2) * s, w, h };
    }
    const s = Math.min((w - 2 * inset) / n.w, (h - 2 * inset) / n.h) * this.view.z;
    const place = (size: number, room: number, centre: number) => size <= room ? (room - size) / 2 : Math.min(0, Math.max(room - size, room / 2 - centre * s));
    return { s, ox: place(n.w * s, w, this.view.cx), oy: place(n.h * s, h, this.view.cy), w, h };
  }

  /** The largest frame of the ratio in the middle of the picture, or the whole picture without a ratio. */
  full(): CropFrameRect {
    const n = this.natural!, k = this.lock;
    if (!k) return { x: 0, y: 0, w: n.w, h: n.h };
    const w = Math.min(n.w, n.h * k), h = w / k;
    return { x: (n.w - w) / 2, y: (n.h - h) / 2, w, h };
  }

  /** The smallest side of a frame, in pixels of the picture. */
  private get minSide() {
    const n = this.natural!;
    return Math.max(1, Math.min(n.w, n.h) * 0.02);
  }

  /** Keeps a frame inside the picture, at least `minSide`, and in the shape of the ratio. */
  clamp(b: CropFrameRect): CropFrameRect {
    const n = this.natural!, k = this.lock;
    let w = Math.min(Math.max(b.w, this.minSide), n.w), h = Math.min(Math.max(b.h, this.minSide), n.h);
    if (k) {
      w = Math.min(w, n.w, n.h * k);
      h = w / k;
    }
    return { x: Math.min(Math.max(b.x, 0), n.w - w), y: Math.min(Math.max(b.y, 0), n.h - h), w, h };
  }

  /** Zooms the picture behind the frame. The frame keeps its place and size on the stage; the crop becomes smaller around the same centre. */
  zoomTo(z: number) {
    const g = this.geometry(), b = this.sel;
    if (!g || !b) return;
    const nz = Math.min(this.options.maxZoom, Math.max(1, z));
    const f = this.view.z / nz;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const sx = g.ox + cx * g.s, sy = g.oy + cy * g.s;
    const s2 = (g.s * nz) / this.view.z;
    this.sel = this.clamp({ x: cx - (b.w * f) / 2, y: cy - (b.h * f) / 2, w: b.w * f, h: b.h * f });
    this.view = { z: nz, cx: (g.w / 2 - sx) / s2 + cx, cy: (g.h / 2 - sy) / s2 + cy };
    this.host.requestUpdate();
  }

  /** Moves the view the least way that shows the whole frame again; a frame larger than the view stands in its middle. */
  keepInView() {
    const g = this.geometry(), b = this.sel;
    if (!g || !b) return;
    const shift = (start: number, size: number, room: number) =>
      size >= room ? start + size / 2 - room / 2 : start < 0 ? start : start + size > room ? start + size - room : 0;
    const dx = shift(g.ox + b.x * g.s, b.w * g.s, g.w), dy = shift(g.oy + b.y * g.s, b.h * g.s, g.h);
    if (!dx && !dy) return;
    this.view = { ...this.view, cx: (g.w / 2 - g.ox + dx) / g.s, cy: (g.h / 2 - g.oy + dy) / g.s };
  }

  /** The point of a pointer event in pixels of the picture. */
  private point(e: PointerEvent, stage: Element) {
    const g = this.geometry()!, n = this.natural!;
    const r = stage.getBoundingClientRect();
    return { x: Math.min(n.w, Math.max(0, (e.clientX - r.left - g.ox) / g.s)), y: Math.min(n.h, Math.max(0, (e.clientY - r.top - g.oy) / g.s)) };
  }

  /** A press on the stage: on a grip it resizes, in the frame it moves, outside it draws a new frame. */
  pointerDown(e: PointerEvent, stage: HTMLElement) {
    const b = this.sel;
    if (!b || !this.geometry() || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    try { stage.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer: its events reach the stage anyway */ }
    stage.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    const p = this.point(e, stage);
    const grip = (e.composedPath()[0] as Element).closest?.("[data-hx]") as HTMLElement | null;
    const inside = p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h;
    if (this.options.still && !grip && !inside) return;
    this.drag = { id: e.pointerId, kind: grip ? "resize" : inside ? "move" : "new", px: p.x, py: p.y, x: e.clientX, y: e.clientY,
      hx: Number(grip?.dataset.hx ?? 0), hy: Number(grip?.dataset.hy ?? 0), start: b, moved: false };
  }

  pointerMove(e: PointerEvent, stage: HTMLElement) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < CLICK_SLOP) return;
    d.moved = true;
    const p = this.point(e, stage), s = d.start, k = this.lock;
    if (d.kind === "move") this.sel = this.clamp({ ...s, x: s.x + p.x - d.px, y: s.y + p.y - d.py });
    else if (d.kind === "new") {
      let w = Math.abs(p.x - d.px), h = Math.abs(p.y - d.py);
      if (k) { if (w / k <= h) h = w / k; else w = h * k; }
      this.sel = this.clamp({ x: p.x < d.px ? d.px - w : d.px, y: p.y < d.py ? d.py - h : d.py, w, h });
    } else this.sel = this.resize(d, p);
    this.host.requestUpdate();
    this.options.changed("input");
  }

  /** The frame after a drag of a grip: the opposite side stays; with a ratio the frame keeps its shape. */
  private resize(d: NonNullable<CropFrame["drag"]>, p: { x: number; y: number }) {
    const s = d.start, n = this.natural!, k = this.lock, min = this.minSide;
    let x0 = s.x, x1 = s.x + s.w, y0 = s.y, y1 = s.y + s.h;
    if (!k) {
      if (d.hx < 0) x0 = Math.min(p.x, x1 - min);
      if (d.hx > 0) x1 = Math.max(p.x, x0 + min);
      if (d.hy < 0) y0 = Math.min(p.y, y1 - min);
      if (d.hy > 0) y1 = Math.max(p.y, y0 + min);
      return this.clamp({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    }
    const ax = d.hx > 0 ? x0 : x1, ay = d.hy > 0 ? y0 : y1;
    const roomX = d.hx > 0 ? n.w - ax : d.hx < 0 ? ax : n.w, roomY = d.hy > 0 ? n.h - ay : d.hy < 0 ? ay : n.h;
    let w = d.hx && d.hy ? Math.max(d.hx > 0 ? p.x - ax : ax - p.x, (d.hy > 0 ? p.y - ay : ay - p.y) * k)
      : d.hx ? (d.hx > 0 ? p.x - ax : ax - p.x) : (d.hy > 0 ? p.y - ay : ay - p.y) * k;
    w = Math.min(Math.max(w, Math.max(min, min * k)), roomX, roomY * k);
    const h = w / k;
    const x = d.hx > 0 ? ax : d.hx < 0 ? ax - w : s.x + s.w / 2 - w / 2;
    const y = d.hy > 0 ? ay : d.hy < 0 ? ay - h : s.y + s.h / 2 - h / 2;
    return this.clamp({ x, y, w, h });
  }

  /** The end of a press. A click without a drag changes nothing: the frame moves only on a drag. */
  pointerUp(e: PointerEvent) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.drag = undefined;
    if (d.moved) {
      // The view follows the frame after the drag, not during it: the frame stays under the pointer.
      this.keepInView();
      this.options.changed("change");
    }
    this.host.requestUpdate();
  }

  /**
   * The keys: the arrows move the frame, Shift and the arrows change its width or height, Plus and Minus zoom the
   * picture behind it, 0 resets. Returns true for a key that it used.
   */
  key(e: KeyboardEvent): boolean {
    const b = this.sel, n = this.natural;
    if (!b || !n || e.altKey || e.ctrlKey || e.metaKey) return false;
    const dir = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
    const step = 0.02;
    if (this.options.still && "+=-".includes(e.key)) return false;
    if (e.key === "+" || e.key === "=") this.zoomTo(this.view.z * 1.25);
    else if (e.key === "-") this.zoomTo(this.view.z / 1.25);
    else if (e.key === "0") this.reset();
    else if (dir && !e.shiftKey) this.sel = this.clamp({ ...b, x: b.x + dir[0] * step * n.w, y: b.y + dir[1] * step * n.h });
    else if (dir) {
      // Shift: the end or the bottom edge follows the key; with a ratio both sides follow.
      const k = this.lock;
      const w = b.w + dir[0] * step * n.w, h = b.h + dir[1] * step * n.h;
      this.sel = this.clamp(k ? { ...b, w: dir[0] ? w : h * k, h: (dir[0] ? w : h * k) / k } : { ...b, w, h });
    } else return false;
    e.preventDefault();
    this.keepInView();
    this.host.requestUpdate();
    this.options.changed("change");
    return true;
  }

  /** The style of the frame on the stage. */
  private frameStyle(): StyleInfo {
    const g = this.geometry(), b = this.sel, n = this.natural;
    if (this.options.still && b && n) return { left: `${(b.x / n.w) * 100}%`, top: `${(b.y / n.h) * 100}%`, width: `${(b.w / n.w) * 100}%`, height: `${(b.h / n.h) * 100}%` };
    return g && b ? { left: `${g.ox + b.x * g.s}px`, top: `${g.oy + b.y * g.s}px`, width: `${b.w * g.s}px`, height: `${b.h * g.s}px` } : { display: "none" };
  }

  /** The style of the picture on the stage (origin top left), for `styleMap`. */
  imageStyle(): StyleInfo {
    const g = this.geometry(), n = this.natural;
    return g && n ? { width: `${n.w}px`, height: `${n.h}px`, transform: `translate(${g.ox}px,${g.oy}px) scale(${g.s})` } : { visibility: "hidden" };
  }

  /** Ends a press without a change, for example when a second finger starts a pinch. */
  cancel() {
    if (!this.drag) return;
    this.sel = this.drag.start;
    this.drag = undefined;
    this.host.requestUpdate();
  }

  /**
   * The frame and its grips. `grips` false hides the grips (a view without editing). `fine` shows a fine grid (while the
   * picture turns). `size` is a text that shows on the frame while the user drags it (its size in pixels).
   */
  template(grips = true, options: { fine?: boolean; size?: string } = {}) {
    const style = this.frameStyle();
    const grid = options.fine ? "fine" : this.dragging ? "dragging" : "";
    return html`<div class="crop-frame ${grid}" part="frame" style=${styleMap(style)}>${this.dragging && options.size
      ? html`<span class="crop-size" part="size">${options.size}</span>` : ""}</div>
      ${grips ? html`<div class="crop-grips" style=${styleMap(style)}>${GRIPS.map(([hx, hy]) => html`<span class="crop-grip" part="grip" data-hx=${hx} data-hy=${hy}
        style=${styleMap({ left: `${(hx + 1) * 50}%`, top: `${(hy + 1) * 50}%`, cursor: `${cursor(hx, hy)}-resize` })}></span>`)}</div>` : ""}`;
  }
}

/**
 * The styles of the frame and the grips. The component sets the private variables from its tokens:
 * `--_bk-crop-frame-mask`, `--_bk-crop-frame-border`, `--_bk-crop-frame-grip-size` (the length of an L or a bar),
 * `--_bk-crop-frame-grip-width` (its thickness), `--_bk-crop-frame-grip-bg` (its colour), `--_bk-crop-frame-grip-hover`
 * and `--_bk-crop-frame-grip-pressed` (its colour under the pointer and while the user drags it).
 */
export const cropFrameStyles = css`
  .crop-frame {
    position: absolute; pointer-events: auto; cursor: move;
    box-shadow: 0 0 0 100vmax var(--_bk-crop-frame-mask, var(--bk-scrim));
    border: var(--_bk-crop-frame-border, var(--bk-focus-width) solid var(--bk-on-media));
  }
  /* While the frame moves, thirds help to place it. */
  .crop-frame.dragging {
    background-image:
      linear-gradient(to right, transparent calc(100% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(100% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(100% / 3 + var(--bk-border-width) / 2), transparent calc(100% / 3 + var(--bk-border-width) / 2), transparent calc(200% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(200% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(200% / 3 + var(--bk-border-width) / 2), transparent calc(200% / 3 + var(--bk-border-width) / 2)),
      linear-gradient(to bottom, transparent calc(100% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(100% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(100% / 3 + var(--bk-border-width) / 2), transparent calc(100% / 3 + var(--bk-border-width) / 2), transparent calc(200% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(200% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(200% / 3 + var(--bk-border-width) / 2), transparent calc(200% / 3 + var(--bk-border-width) / 2));
  }
  /* While the picture turns, a fine grid helps to find a straight line. */
  .crop-frame.fine {
    background-image:
      repeating-linear-gradient(to right, transparent 0 calc(100% / 6 - var(--bk-border-width)), var(--bk-on-media-muted) calc(100% / 6 - var(--bk-border-width)) calc(100% / 6)),
      repeating-linear-gradient(to bottom, transparent 0 calc(100% / 6 - var(--bk-border-width)), var(--bk-on-media-muted) calc(100% / 6 - var(--bk-border-width)) calc(100% / 6));
  }
  /* The size of the crop, on the frame while the user drags it. */
  .crop-size {
    position: absolute; inset-block-start: var(--bk-space-2); inset-inline-start: 50%; translate: -50% 0; white-space: nowrap;
    padding: var(--bk-space-1) var(--bk-space-2); border-radius: var(--bk-radius-full);
    background: var(--bk-media-control-bg); color: var(--bk-on-media); font-size: var(--bk-type-small); font-variant-numeric: tabular-nums;
    pointer-events: none;
  }
  /* The grips lie on a box of the same size without a border: each one sits on the line of the frame. */
  .crop-grips { position: absolute; pointer-events: none; }
  /*
   * A grip is a square of the size of a target, centred on its point of the frame. It draws an L on a corner and a bar
   * on an edge, thicker than the line of the frame and in its colour; the ends round with the radius scale of the theme.
   */
  .crop-grip {
    --_bk-crop-frame-len: var(--_bk-crop-frame-grip-size, calc(1.5 * var(--bk-icon-sm)));
    --_bk-crop-frame-thick: var(--_bk-crop-frame-grip-width, calc(3 * var(--bk-border-width)));
    position: absolute; pointer-events: auto; inline-size: var(--bk-target-min); block-size: var(--bk-target-min);
    margin: calc(var(--bk-target-min) / -2) 0 0 calc(var(--bk-target-min) / -2);
  }
  .crop-grip::after {
    content: ""; position: absolute; box-sizing: border-box;
    border: 0 solid var(--_bk-crop-frame-grip-color, var(--_bk-crop-frame-grip-bg, var(--bk-on-media)));
    border-radius: calc(var(--_bk-crop-frame-thick) / 2 * min(1, var(--bk-radius-scale)));
    filter: drop-shadow(0 0 var(--bk-border-width) var(--bk-media-backdrop));
    transition: border-color var(--bk-duration-fast) var(--bk-ease), background-color var(--bk-duration-fast) var(--bk-ease);
  }
  .crop-grip:is([data-hx="-1"], [data-hx="1"]):is([data-hy="-1"], [data-hy="1"])::after { inline-size: var(--_bk-crop-frame-len); block-size: var(--_bk-crop-frame-len); }
  .crop-grip[data-hx="-1"][data-hy="-1"]::after { left: calc(50% - var(--_bk-crop-frame-thick) / 2); top: calc(50% - var(--_bk-crop-frame-thick) / 2); border-top-width: var(--_bk-crop-frame-thick); border-left-width: var(--_bk-crop-frame-thick); }
  .crop-grip[data-hx="1"][data-hy="-1"]::after { right: calc(50% - var(--_bk-crop-frame-thick) / 2); top: calc(50% - var(--_bk-crop-frame-thick) / 2); border-top-width: var(--_bk-crop-frame-thick); border-right-width: var(--_bk-crop-frame-thick); }
  .crop-grip[data-hx="1"][data-hy="1"]::after { right: calc(50% - var(--_bk-crop-frame-thick) / 2); bottom: calc(50% - var(--_bk-crop-frame-thick) / 2); border-bottom-width: var(--_bk-crop-frame-thick); border-right-width: var(--_bk-crop-frame-thick); }
  .crop-grip[data-hx="-1"][data-hy="1"]::after { left: calc(50% - var(--_bk-crop-frame-thick) / 2); bottom: calc(50% - var(--_bk-crop-frame-thick) / 2); border-bottom-width: var(--_bk-crop-frame-thick); border-left-width: var(--_bk-crop-frame-thick); }
  .crop-grip[data-hx="0"]::after { left: calc(50% - var(--_bk-crop-frame-len) / 2); top: calc(50% - var(--_bk-crop-frame-thick) / 2); inline-size: var(--_bk-crop-frame-len); block-size: var(--_bk-crop-frame-thick); border-top-width: var(--_bk-crop-frame-thick); }
  .crop-grip[data-hy="0"]::after { top: calc(50% - var(--_bk-crop-frame-len) / 2); left: calc(50% - var(--_bk-crop-frame-thick) / 2); block-size: var(--_bk-crop-frame-len); inline-size: var(--_bk-crop-frame-thick); border-left-width: var(--_bk-crop-frame-thick); }
  @media (hover: hover) { .crop-grip:hover { --_bk-crop-frame-grip-color: var(--_bk-crop-frame-grip-hover, var(--bk-accent-solid)); } }
  .crop-grip:active { --_bk-crop-frame-grip-color: var(--_bk-crop-frame-grip-pressed, var(--bk-accent-solid)); }
  @media (prefers-reduced-motion: reduce) { .crop-grip::after { transition: none; } }
  @media (forced-colors: active) { .crop-frame { border-color: Highlight; box-shadow: none; } }
`;
