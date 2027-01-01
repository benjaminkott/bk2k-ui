import type { ImageCropRect } from "./components/bk-image-crop.js";
import type { CropFrameRect } from "./internal/crop-frame.js";
import { adjustmentKeys, adjustPixels, noAdjustments, type ImageAdjustments } from "./internal/image-adjust.js";

// The edits of <bk-image-editor> without the editor: their type, and the function that applies them to a picture.

/** A point of the picture, in fractions of its width and height (0 to 1). */
export interface ImageFocus { x: number; y: number }

/** The edits of a picture. The editor applies them in this order: turn and mirror, straighten, crop, adjust. */
export interface ImageEdits extends ImageAdjustments {
  /** Quarter turns clockwise, in degrees. */
  rotate: 0 | 90 | 180 | 270;
  /** Mirrors the picture from left to right, before the turn. */
  flipX: boolean;
  /** Mirrors the picture from top to bottom, before the turn. */
  flipY: boolean;
  /** Straightens the picture by this angle in degrees (-45 to 45, clockwise). The editor cuts the empty corners off. */
  angle: number;
  /** The format of the crop: a ratio such as `1` or `16/9`, `original` for the shape of the picture, or `""` for any shape. */
  ratio: string;
  /** The crop in pixels of the turned and straightened picture at full size; `null` for the whole picture. */
  crop: ImageCropRect | null;
  /** The point that every crop contains, in fractions of the turned and straightened picture; `null` for its centre. */
  focus: ImageFocus | null;
  /**
   * The crops of the viewports of the attribute `viewports`, by name, in pixels of the turned and straightened picture.
   * A viewport without a crop (missing or `null`) uses the largest crop of its ratio around the focus.
   */
  viewports: Record<string, ImageCropRect | null>;
}

/** The edits of an untouched picture. */
export const noImageEdits: ImageEdits = { rotate: 0, flipX: false, flipY: false, angle: 0, ratio: "", crop: null, focus: null, viewports: {}, ...noAdjustments };

/** What `renderImageEdits()` makes. */
export interface ImageEditsOptions {
  /** The width of the result in pixels (default: the width of the crop at full size). */
  width?: number;
}

/**
 * Applies edits to a picture and returns the result on a canvas, with the computation of `<bk-image-editor>`. Use it for
 * a thumbnail that shows the edits, or to give the edits of one picture to many. The picture is loaded, and it is from the
 * same origin or allows CORS. Edits that `edits` leaves out change nothing.
 *
 * ```js
 * const small = renderImageEdits(photo, editor.edits, { width: 320 });
 * small.toBlob((blob) => …, "image/webp");
 * ```
 */
export function renderImageEdits(picture: HTMLImageElement | HTMLCanvasElement | ImageBitmap, edits: Partial<ImageEdits>, options: ImageEditsOptions = {}): HTMLCanvasElement {
  const e = { ...noImageEdits, ...edits };
  const [w, h] = "naturalWidth" in picture ? [picture.naturalWidth, picture.naturalHeight] : [picture.width, picture.height];
  const full = turnedSize(w, h, e), around = cropAround(full.w, full.h, ratioOf(e.ratio, full), null);
  const r = e.crop ?? { x: Math.round(around.x), y: Math.round(around.y), width: Math.round(around.w), height: Math.round(around.h) };
  const width = Math.max(1, Math.round(options.width ?? r.width)), height = Math.max(1, Math.round(width * (r.height / r.width)));
  // A small result needs no turn at full size.
  const scale = Math.min(1, (2 * width) / r.width), turned = drawTurned(document.createElement("canvas"), picture, w, h, e, scale);
  const out = Object.assign(document.createElement("canvas"), { width, height });
  const ctx = out.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(turned, r.x * scale, r.y * scale, r.width * scale, r.height * scale, 0, 0, width, height);
  const data = ctx.getImageData(0, 0, width, height);
  adjustPixels(data, adjustmentsOf(e));
  ctx.putImageData(data, 0, 0);
  return out;
}

const rad = (deg: number) => (deg * Math.PI) / 180;

/** @internal The adjustments among the edits. */
export const adjustmentsOf = (e: ImageEdits): ImageAdjustments => Object.fromEntries(adjustmentKeys.map((k) => [k, e[k]])) as unknown as ImageAdjustments;

/** @internal The ratio of a format (width / height): `original` uses the shape of the picture; `undefined` for any shape. */
export function ratioOf(r: string, picture?: { w: number; h: number }) {
  if (r === "original") return picture ? picture.w / picture.h : undefined;
  const [a, b] = r.split("/").map(Number);
  const k = b ? a / b : a;
  return Number.isFinite(k) && k > 0 ? k : undefined;
}

/** @internal The size of a picture after the turn and the cut of the straightening: the largest rectangle of its shape without empty corners. */
export function turnedSize(w: number, h: number, e: ImageEdits) {
  const [rw, rh] = e.rotate % 180 ? [h, w] : [w, h];
  const c = Math.abs(Math.cos(rad(e.angle))), s = Math.abs(Math.sin(rad(e.angle)));
  const k = Math.min(rw / (rw * c + rh * s), rh / (rw * s + rh * c));
  return { w: rw * k, h: rh * k };
}

/** @internal The largest crop of ratio `k` in a picture of `w` × `h`, as close to the middle of `focus` as the picture allows. */
export function cropAround(w: number, h: number, k: number | undefined, focus: ImageFocus | null): CropFrameRect {
  if (!k) return { x: 0, y: 0, w, h };
  const cw = Math.min(w, h * k), ch = cw / k;
  const f = focus ?? { x: 0.5, y: 0.5 };
  return { x: Math.min(w - cw, Math.max(0, f.x * w - cw / 2)), y: Math.min(h - ch, Math.max(0, f.y * h - ch / 2)), w: cw, h: ch };
}

/** @internal Draws the picture turned, mirrored and straightened into `canvas` at `scale` of its full size. */
export function drawTurned(canvas: HTMLCanvasElement, img: CanvasImageSource, w: number, h: number, e: ImageEdits, scale: number) {
  const size = turnedSize(w, h, e);
  canvas.width = Math.max(1, Math.round(size.w * scale));
  canvas.height = Math.max(1, Math.round(size.h * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(scale, scale);
  ctx.rotate(rad(e.rotate + e.angle));
  ctx.scale(e.flipX ? -1 : 1, e.flipY ? -1 : 1);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  return canvas;
}

