import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import "./bk-button.js";
import "./bk-zoom.js";
/** The crop rectangle in pixels of the source image. */
export interface ImageCropRect {
    x: number;
    y: number;
    width: number;
    height: number;
}
/**
 * Chooses the part of a picture that shows: an avatar, a cover, a thumbnail. The picture lies under a fixed frame of the
 * wanted `ratio`; the user moves the picture and zooms it until the frame holds the part they want.
 *
 * ```html
 * <bk-image-crop name="avatar" src="photo.jpg" ratio="1" shape="circle" label="Profile photo"></bk-image-crop>
 * ```
 *
 * **Without dragging.** Drag the picture, or use the keyboard: the arrow keys move it (Shift: larger steps), `+` and `-` zoom,
 * `0` resets. Every drag has a single-pointer alternative: four move buttons, two zoom buttons and a zoom slider. The frame
 * is a named group; the component announces changes politely after a short pause.
 *
 * **The value.** The form value is the crop rectangle in source pixels, `x,y,width,height` (`"120,40,600,600"`): a server crops
 * the original with it. `toBlob()` crops in the browser and returns the image (for a preview or an upload); the source has to
 * be same-origin or allow CORS (`crossorigin`). `change` (also `input` while dragging) bubbles; `detail` is the rectangle.
 * `shape="circle"` only draws the mask; the output stays a rectangle (round it with `border-radius`).
 *
 * It works inline and in a dialog. The control does not read or send anything by itself: the picture stays in the browser.
 *
 * i18n keys: `cropFrame`, `cropHelp`, `cropMove`, `moveLeft`, `moveRight`, `moveUp`, `moveDown`, `cropStatus`, `cropReset`. The zoom
 * buttons and the slider are a `<bk-zoom>` with its own keys (`zoom`, `zoomIn`, `zoomOut`, `zoomLevel`, `zoomAtMax`, `zoomAtMin`).
 *
 * @csspart stage - The box with the picture and the frame (the focusable part).
 * @csspart image - The picture.
 * @csspart frame - The frame that marks the crop.
 * @csspart controls - The row of move buttons and the `bk-zoom` (zoom buttons and slider).
 * @cssprop --bk-image-crop-mask - Colour of the part outside the frame (default --bk-scrim).
 * @cssprop --bk-image-crop-bg - Background of the stage (default --bk-media-backdrop, dark in both themes).
 * @cssprop --bk-image-crop-stage-ratio - Aspect ratio of the stage (default 4 / 3).
 * @cssprop --bk-image-crop-inset - Space between the stage and the frame (default --bk-space-6).
 * @cssprop --bk-image-crop-handle-size - Smallest width of a move button and of a zoom button (default --bk-target-min).
 * @cssprop --bk-image-crop-frame-border - Border of the frame (default --bk-focus-width solid --bk-on-media).
 * @fires input - While the picture is dragged. `detail` is the rectangle. Bubbles.
 * @fires change - After the picture moved or zoomed by the user. `detail` is the rectangle. Bubbles.
 * @fires error - The picture could not be loaded. Does not bubble.
 *
 * @tag bk-image-crop
 * @keyboard ←, →, ↑, ↓ - Move the image under the frame (with Shift: larger steps).
 * @keyboard Plus, Minus - Zoom in or out (with Shift: larger steps).
 * @keyboard 0 - Centre the image and reset the zoom.
 */
export declare class BkImageCrop extends FormControl {
    static properties: {
        name: {
            reflect: boolean;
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
        shape: {
            reflect: boolean;
        };
        label: {};
        size: {
            reflect: boolean;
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
    /** Width to height of the frame: `1` (default), `16/9`, `0.75`. */
    ratio: string;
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
    private announceTimer;
    /** A value (from `restoreValue`) that waits for the picture to load. */
    private pending?;
    constructor();
    static styles: import("lit").CSSResult[];
    private get ratioValue();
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
    /** Puts the crop on a rectangle (source pixels). Before the picture is there it waits for it. */
    setRect(rect: ImageCropRect): void;
    private center;
    /** Crops in the browser: the part inside the frame as an image. `width` is the output width (default the crop's own, at most 2048). */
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
    private commit;
    private queueAnnounce;
    /** Moves the picture by a part of the crop width (`dx`, `dy` as fractions): it follows the key like a drag; the crop moves the other way. */
    private nudge;
    private setZoom;
    /** The events of the zoom control stop here; the crop sends its own, with the rectangle as detail. */
    private onZoom;
    private onKeydown;
    private onPointerDown;
    private onPointerMove;
    private onPointerUp;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-image-crop": BkImageCrop;
    }
}
//# sourceMappingURL=bk-image-crop.d.ts.map