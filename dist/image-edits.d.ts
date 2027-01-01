import type { ImageCropRect } from "./components/bk-image-crop.js";
import type { CropFrameRect } from "./internal/crop-frame.js";
import { type ImageAdjustments } from "./internal/image-adjust.js";
/** A point of the picture, in fractions of its width and height (0 to 1). */
export interface ImageFocus {
    x: number;
    y: number;
}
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
export declare const noImageEdits: ImageEdits;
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
export declare function renderImageEdits(picture: HTMLImageElement | HTMLCanvasElement | ImageBitmap, edits: Partial<ImageEdits>, options?: ImageEditsOptions): HTMLCanvasElement;
/** @internal The adjustments among the edits. */
export declare const adjustmentsOf: (e: ImageEdits) => ImageAdjustments;
/** @internal The ratio of a format (width / height): `original` uses the shape of the picture; `undefined` for any shape. */
export declare function ratioOf(r: string, picture?: {
    w: number;
    h: number;
}): number | undefined;
/** @internal The size of a picture after the turn and the cut of the straightening: the largest rectangle of its shape without empty corners. */
export declare function turnedSize(w: number, h: number, e: ImageEdits): {
    w: number;
    h: number;
};
/** @internal The largest crop of ratio `k` in a picture of `w` × `h`, as close to the middle of `focus` as the picture allows. */
export declare function cropAround(w: number, h: number, k: number | undefined, focus: ImageFocus | null): CropFrameRect;
/** @internal Draws the picture turned, mirrored and straightened into `canvas` at `scale` of its full size. */
export declare function drawTurned(canvas: HTMLCanvasElement, img: CanvasImageSource, w: number, h: number, e: ImageEdits, scale: number): HTMLCanvasElement;
//# sourceMappingURL=image-edits.d.ts.map