import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import "./bk-zoom.js";
import "#bk/i18n/parts/en/components/bk-image-crop.js";
import "#bk/i18n/parts/de/components/bk-image-crop.js";
import "#bk/i18n/parts/load/components/bk-image-crop.js";
/** The crop rectangle in pixels of the source image. */
export interface ImageCropRect {
    x: number;
    y: number;
    width: number;
    height: number;
}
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
export declare class BkImageCrop extends FormControl {
    static properties: {
        name: {
            reflect: boolean;
            useDefault: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        required: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        invalid: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        validationText: {
            state: boolean;
        };
        externalLabel: {
            state: boolean;
        };
        src: {};
        ratio: {};
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        shape: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        crossorigin: {};
        zoom: {
            type: NumberConstructor;
        };
        natural: {
            state: boolean;
        };
        box: {
            state: boolean;
        };
        cx: {
            state: boolean;
        };
        cy: {
            state: boolean;
        };
    };
    /** Address of the picture. */
    src: string | undefined;
    /** Width to height of the frame: `1`, `16/9`, `0.75`. Unset: `1`, and any shape with `variant="free"`. */
    ratio: string;
    /** `fixed` (default): the picture moves under a fixed frame. `free`: the picture stays whole, the frame moves and changes its size over it. */
    variant: "fixed" | "free";
    /** `square` (default) or `circle`: the shape of the mask. The output is always a rectangle. */
    shape: "square" | "circle";
    /** Accessible name of the frame (default: i18n `cropFrame`). */
    label: string | undefined;
    /** `sm`, `md` (default), `lg`: the size of the buttons and the slider. */
    size: "sm" | "md" | "lg";
    /** CORS mode of the picture (`anonymous`): needed for `toBlob()` with a picture of another origin. */
    crossorigin: string | undefined;
    /** The zoom: 1 (the picture covers the frame, default) to 4. */
    zoom: number;
    private natural;
    private box;
    /** The centre of the frame in the picture, in source pixels. */
    private cx;
    private cy;
    private i18n;
    private sizes;
    private drag?;
    /** The frame of `variant="free"` over the whole picture. */
    private frame;
    private announceTimer;
    /** A value (from `restoreValue`) that waits for the picture to load. */
    private pending?;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The ratio of `ratio`, or `undefined` without one. */
    private get lock();
    private get ratioValue();
    private get free();
    /** Frame size on the stage (px), the scale of the picture at zoom 1 and now, and the crop in source pixels. */
    private geometry;
    /** The crop in whole source pixels, or `undefined` while there is no picture. */
    get rect(): ImageCropRect | undefined;
    /** The form value: `x,y,width,height` in source pixels (empty without a picture). */
    get value(): string;
    protected get control(): HTMLElement | null;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: {
            valueMissing: boolean;
        };
        message: string;
    } | {
        flags: {
            valueMissing?: undefined;
        };
        message: string;
    };
    /** Puts the crop on a rectangle (source pixels). Before the picture loads, the crop waits for it. */
    setRect(rect: ImageCropRect): void;
    private center;
    /** Crops in the browser: the part inside the frame as an image. `width` is the output width (default: the width of the crop, at most 2048). */
    toBlob(options?: {
        width?: number;
        type?: string;
        quality?: number;
    }): Promise<Blob | null>;
    disconnectedCallback(): void;
    protected firstUpdated(): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private onLoad;
    private onError;
    /** The value before the key that the crop handles now: a key that changes nothing fires no `change`. */
    private keyStart?;
    private commit;
    private queueAnnounce;
    /** Moves the picture by a part of the crop width (`dx`, `dy` as fractions): it follows the key like a drag; the crop moves the other way. */
    private nudge;
    private setZoom;
    /** The events of the zoom control stop here; the crop sends its own, with the rectangle as detail. */
    private onZoom;
    private onKeydown;
    private onKey;
    private onPointerDown;
    private onPointerMove;
    private onPointerUp;
    private renderFree;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-image-crop": BkImageCrop;
    }
}
//# sourceMappingURL=bk-image-crop.d.ts.map