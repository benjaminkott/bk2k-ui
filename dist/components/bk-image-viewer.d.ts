import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "./bk-button.js";
import "./bk-spinner.js";
import "../icons/set/actual-size.js";
import "../icons/set/chevron-down.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/chevron-up.js";
import "../icons/set/error.js";
import "../icons/set/fit-screen.js";
import "../icons/set/group.js";
import "../icons/set/zoom-in.js";
import "../icons/set/zoom-out.js";
/** One image of the viewer. */
export interface ImageViewerItem {
    /**
     * Thumbnail (filmstrip, placeholder while `full` loads). Also the full image if `full` is missing.
     * Any aspect ratio: the viewer crops the placeholder to the shape of the full image.
     */
    src: string;
    /** Alternative text of the image. */
    alt: string;
    /** Visible caption under the image. */
    caption?: string;
    /** Full-size image, loaded only when shown. */
    full?: string;
    /** Width of the full image, if known (with `height`). The placeholder then uses its shape at once. */
    width?: number;
    /** Height of the full image, if known (with `width`). */
    height?: number;
}
export interface ImageViewerChangeDetail {
    /** Index of the image now shown. */
    index: number;
}
/**
 * An image viewer with zoom, pan, swipe, a counter, captions and an optional filmstrip.
 *
 * It renders inline and fills its container (set a height). `<bk-lightbox>` shows it full-screen
 * in a modal `<bk-dialog>`. The viewer is dark in both themes (`--bk-media-backdrop`), so photos
 * look the same in light and dark.
 *
 * ```html
 * <bk-image-viewer style="height: 480px" filmstrip></bk-image-viewer>
 * viewer.items = [{ src: "a-thumb.jpg", full: "a.jpg", alt: "Harbour at dusk", caption: "Hamburg, 2024" }, …];
 * ```
 *
 * The toolbar shows the zoom level in percent of the real pixels of the image (100 % = one image pixel
 * per screen pixel). It has buttons to zoom out and in, to fit the image to the view and to show
 * the image at its actual size. From 3 screen pixels per image pixel, the viewer draws pixels sharp, so text
 * in a zoomed screenshot stays readable. The zoom goes up to 8× the fitted size or 16 screen pixels
 * per image pixel, whichever is more. On narrow screens only the zoom buttons stay visible.
 *
 * Keys (while the viewer has focus; it is a focusable region): ← → go to the previous or next image (they pan when
 * zoomed, and ↑ ↓ pan too). Home/End go to the first or last image. + and − zoom, 0 fits the image, and 1 shows the actual size. Pointer: double-click or
 * double-tap toggles the zoom. Wheel or pinch zooms around the pointer. Drag pans when zoomed. Swipe
 * left or right switches images. The full image loads only when it is shown. The viewer preloads the neighbouring images.
 *
 * **Pan without dragging.** While the image is zoomed, a group of four arrow buttons (`pan` part) at the
 * bottom of the image moves the image in steps (the same step as the arrow keys). A double click or double tap
 * zooms in at that point, and a second one zooms out. The group is hidden when the image is not zoomed.
 *
 * i18n keys: `imageViewer` (region name), `imageCounter`, `zoomIn`, `zoomOut`, `zoomFit`,
 * `zoomActual`, `zoomLevel`, `previousImage`, `nextImage`, `imageError`, `panGroup`, `panLeft`,
 * `panRight`, `panUp`, `panDown`. The `*-label` attributes override per instance.
 *
 * @slot actions - Extra buttons at the end of the toolbar, after the zoom tools in its middle (the lightbox puts its close button here).
 * @csspart base - The viewer region.
 * @csspart toolbar - The top row with counter and buttons.
 * @csspart counter - The "3 / 12" counter.
 * @csspart zoom-level - The zoom level in percent.
 * @csspart stage - The area that contains the image and receives the gestures.
 * @csspart image - The full-size `<img>`.
 * @csspart nav - The previous and next buttons.
 * @csspart pan - The group of pan buttons, shown while the image is zoomed.
 * @csspart caption - The caption under the image.
 * @csspart filmstrip - The row of thumbnails (with `filmstrip`).
 * @csspart thumb - One filmstrip button.
 * @cssprop --bk-image-viewer-color-scheme - Colour scheme inside; global tokens resolve in it (default dark).
 * @cssprop --bk-image-viewer-bg - Background (default --bk-media-backdrop).
 * @cssprop --bk-image-viewer-fg - Text and icon colour (default --bk-on-media).
 * @cssprop --bk-image-viewer-muted - Counter colour (default --bk-on-media-muted).
 * @cssprop --bk-image-viewer-padding - Space around toolbar, image and footer (default --bk-space-3).
 * @cssprop --bk-image-viewer-control-bg - Background of the buttons and of the zoom bar (default --bk-media-control-bg).
 * @cssprop --bk-image-viewer-tools-padding - Space between the edge of the zoom bar and its buttons (default --bk-space-1).
 * @cssprop --bk-image-viewer-tools-gap - Space between the buttons of the zoom bar (default --bk-space-0).
 * @cssprop --bk-image-viewer-control-fg - Icon colour of the buttons (default the viewer fg).
 * @cssprop --bk-image-viewer-control-hover - Hover overlay of the buttons (default --bk-hover).
 * @cssprop --bk-image-viewer-control-size - Size of the buttons (default --bk-control-lg).
 * @cssprop --bk-image-viewer-control-radius - Corner radius of the buttons (default --bk-radius-control, else --bk-radius-md).
 * @cssprop --bk-image-viewer-caption-color - Caption colour (default the viewer fg).
 * @cssprop --bk-image-viewer-caption-size - Caption font size (default --bk-type-body).
 * @cssprop --bk-image-viewer-filmstrip-size - Size of filmstrip thumbnails (default 56px).
 * @cssprop --bk-image-viewer-filmstrip-radius - Corner radius of filmstrip thumbnails (default --bk-radius-sm).
 * @cssprop --bk-image-viewer-filmstrip-active - Border of the current filmstrip thumbnail (default --bk-accent-solid).
 * @cssprop --bk-image-viewer-thumb-bg - Background behind loading thumbnails (default --bk-surface-2).
 * @fires {CustomEvent<ImageViewerChangeDetail>} change - The user moved to another image. `event.detail.index` is the new index. The event bubbles and is composed.
 * @fires {Event} dismiss - A single tap or click beside the (unzoomed) image. `<bk-lightbox>` closes on this event. The event bubbles and is composed.
 *
 * @tag bk-image-viewer
 * @keyboard ←, → - The previous or next image. In a zoomed image: pan.
 * @keyboard ↑, ↓ - In a zoomed image: pan.
 * @keyboard Home, End - The first or last image.
 * @keyboard Plus, Minus - Zoom in or out.
 * @keyboard 0 - Fit the image to the view.
 * @keyboard 1 - Show the image at its actual size.
 * @a11y The viewer is a focusable `region` with a name (`label`, otherwise the text of the library). A polite live region announces the position ("2 of 5"). Every pointer gesture has a button and a key.
 */
export declare class BkImageViewer extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        items: {
            attribute: boolean;
        };
        index: {
            type: NumberConstructor;
        };
        filmstrip: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        prevLabel: {
            attribute: string;
        };
        nextLabel: {
            attribute: string;
        };
        zoomInLabel: {
            attribute: string;
        };
        zoomOutLabel: {
            attribute: string;
        };
        fitLabel: {
            attribute: string;
        };
        actualSizeLabel: {
            attribute: string;
        };
        errorLabel: {
            attribute: string;
        };
        panLabel: {
            attribute: string;
        };
        loading: {
            state: boolean;
        };
        failed: {
            state: boolean;
        };
        zoomed: {
            state: boolean;
        };
        ratio: {
            state: boolean;
        };
    };
    /** The images. */
    items: ImageViewerItem[];
    /** Index of the shown image. */
    index: number;
    /** Shows a row of thumbnails under the image. */
    filmstrip: boolean;
    /** Accessible name of the viewer region (default: i18n `imageViewer`). */
    label: string;
    /** Accessible name of the previous button (default from i18n). */
    prevLabel: string;
    /** Accessible name of the next button (default from i18n). */
    nextLabel: string;
    /** Accessible name of the zoom-in button (default from i18n). */
    zoomInLabel: string;
    /** Accessible name of the zoom-out button (default from i18n). */
    zoomOutLabel: string;
    /** Accessible name of the fit button (default from i18n). */
    fitLabel: string;
    /** Accessible name of the actual-size button (default from i18n). */
    actualSizeLabel: string;
    /** Shown when an image fails to load (default from i18n). */
    errorLabel: string;
    /** Accessible name of the pan button group (default from i18n). */
    panLabel: string;
    private loading;
    private failed;
    private zoomed;
    /** Aspect ratio (width / height) of the full image. It is 0 while unknown. */
    private ratio;
    private pz;
    private swipeX;
    private smooth;
    private raf;
    /** Frame box (centre in client coordinates, size) and the fitted image size inside it. */
    private box;
    private fit;
    /** Natural size of the shown image (0 while unknown). */
    private natural;
    private percent?;
    private sizeWatch;
    private pointers;
    private drag;
    private pinch;
    private lastTap;
    private preloaded;
    private observed;
    private resizer;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    private get frame();
    private get image();
    /** Focuses the viewer region, so its keys work. */
    focus(options?: FocusOptions): void;
    /** Moves to the previous image (wraps around). */
    previous(): void;
    /** Moves to the next image (wraps around). */
    next(): void;
    /** Returns to the fitted size. */
    resetZoom(): void;
    /** Shows the image at its actual size: one image pixel per screen pixel. */
    actualSize(): void;
    /** The image shown now. */
    get current(): ImageViewerItem | undefined;
    /** The scale (relative to the fitted size) at which one image pixel is one screen pixel. */
    private get actualScale();
    disconnectedCallback(): void;
    protected willUpdate(changed: PropertyValues<this>): void;
    protected updated(changed: PropertyValues<this>): void;
    /**
     * Reads the size of the full image as soon as the browser knows it (from the file header, long
     * before the whole image has loaded), so the placeholder can use its shape.
     */
    private watchSize;
    private preloadNeighbours;
    private go;
    /** How far a key or a pan button moves the image, in px. */
    private get panStep();
    private onKey;
    private measure;
    /** The shift of the frame (transform origin in its centre) that moves the centre of the view to the middle. */
    private offset;
    /** Writes the transform once per frame. */
    private apply;
    private formatPercent;
    /** Keeps the image in view after a change of the size of the frame or the image. */
    private clampPan;
    /** Zooms to `s`. The image point under (cx, cy) stays in place. The default point is the centre. */
    private zoomTo;
    /** Moves the image by (dx, dy) screen pixels. */
    private panBy;
    private onWheel;
    private onPointerDown;
    private onPointerMove;
    private onPointerUp;
    /** A double tap or double click toggles the zoom. A single tap beside the image closes the viewer. */
    private onTap;
    private onImageLoad;
    /** Fits the loaded image into the frame. It does not change reactive state. */
    private placeImage;
    private onImageError;
    render(): import("lit-html").TemplateResult<1>;
    private renderViewer;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-image-viewer": BkImageViewer;
    }
}
//# sourceMappingURL=bk-image-viewer.d.ts.map