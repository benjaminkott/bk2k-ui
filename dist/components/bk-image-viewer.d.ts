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
 * The zoom and the visible part of the image: `zoom` is a factor of the fitted size (1 shows the whole image).
 * `x` and `y` are the point in the centre of the view, as fractions of the width and the height of the image.
 * The values do not depend on the resolution: two viewers with the same picture at different sizes show the same part.
 */
export interface ImageViewerView {
    zoom: number;
    x: number;
    y: number;
}
/**
 * An image viewer with zoom, pan, swipe, a counter, captions and an optional filmstrip.
 *
 * It renders inline. With a height (on the viewer or its container) it fills that height. Without a height, the
 * viewer is as high as the image at its width: the shape comes from `width` and `height` of the item, else from the
 * full image as soon as the browser knows its size, else from the thumbnail. Cap the height with `max-height`
 * (or `--bk-image-viewer-max-height`). `<bk-lightbox>` shows the viewer full-screen in a modal `<bk-dialog>`. The
 * viewer is dark in both themes (`--bk-media-backdrop`), so photos look the same in light and dark.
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
 * double-tap toggles the zoom. Ctrl + wheel or a pinch zooms around the pointer. The plain wheel scrolls the page
 * while the image is fitted, and zooms while it is zoomed. Drag pans when zoomed. Swipe
 * left or right switches images. The full image loads only when it is shown. The viewer preloads the neighbouring images.
 * Previous and next stop at the first and the last image. With `loop` they wrap around.
 *
 * **Immersive.** Set `immersive` when the viewer is the main content of the screen or of a dialog
 * (`<bk-lightbox>` sets it). Then the plain wheel always zooms, because there is no page to scroll. A click
 * (mouse or pen) steps the zoom at the pointer: 2×, 4×, then back to the fitted size. A double tap stays the zoom
 * gesture of touch. The keys of the viewer also work while the focus is anywhere in the surrounding dialog (`<dialog>`,
 * `<bk-dialog>` or `role="dialog"`). A field or a widget that uses the key itself (a text field, a slider, a listbox,
 * tabs) keeps it, and so does a key that a handler already used (`preventDefault()`).
 *
 * **Mirror two viewers.** `view` is the zoom and the visible part in fractions of the image, so it does not depend on
 * the resolution. The viewer fires `viewchange` when the user changes the view. Set `view` of the other viewer in
 * the handler. Setting `view` fires no event, so two viewers can mirror each other:
 *
 * ```js
 * a.addEventListener("viewchange", () => (b.view = a.view));
 * b.addEventListener("viewchange", () => (a.view = b.view));
 * ```
 *
 * **The size of the image.** `naturalWidth` and `naturalHeight` give the size of the shown image in pixels, as on an
 * `<img>`. The viewer fires `load` when the shown image has loaded. Put a badge with the size in the `actions` slot,
 * and format the numbers with `Intl.NumberFormat`.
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
 * @cssprop --bk-image-viewer-max-height - Maximum height of the viewer, for a viewer without a height that takes the shape of the image (default none).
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
 * @fires {CustomEvent<ImageViewerView>} viewchange - The user changed the zoom or the visible part (at most once per frame). `event.detail` is the new `view`. Setting `view`, `resetZoom()`, `actualSize()` and a change of the image fire no event. The event bubbles and is composed.
 * @fires {Event} load - The shown image has loaded (once for each image, also from the cache of the browser). `naturalWidth` and `naturalHeight` are known. The event does not bubble, as the `load` of an `<img>`.
 *
 * @tag bk-image-viewer
 * @keyboard ←, → - The previous or next image (they stop at the ends without `loop`). In a zoomed image: pan.
 * @keyboard ↑, ↓ - In a zoomed image: pan.
 * @keyboard Home, End - The first or last image.
 * @keyboard Plus, Minus - Zoom in or out.
 * @keyboard 0 - Fit the image to the view.
 * @keyboard 1 - Show the image at its actual size.
 * @a11y The viewer is a focusable `region` with a name (`label`, otherwise the text of the library). A polite live region announces the position ("2 of 5"). Every pointer gesture has a button and a key. Without `loop`, the previous button is off on the first image and the next button on the last; the region gets the focus of an off button. With `immersive` the keys also work from the other controls of the surrounding dialog, except from fields and widgets that use the key.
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
        loop: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        immersive: {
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
        thumbRatio: {
            state: boolean;
        };
    };
    /** The images. */
    items: ImageViewerItem[];
    /** Index of the shown image. */
    index: number;
    /** Shows a row of thumbnails under the image. */
    filmstrip: boolean;
    /** Previous and next wrap around: after the last image comes the first. Without it, they stop at the ends. */
    loop: boolean;
    /**
     * The viewer is the main content of the screen or of its dialog (`<bk-lightbox>` sets it). The plain wheel zooms,
     * a click steps the zoom, and the keys of the viewer work while the focus is anywhere in the surrounding dialog.
     */
    immersive: boolean;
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
    /** Aspect ratio of the thumbnail. It gives the height of the viewer until the shape of the full image is known. */
    private thumbRatio;
    private pz;
    /** While true, a change of the view is not a change of the user: no `viewchange`. */
    private quiet;
    private viewChanged;
    /** A view that the app set before the image had its shape. The viewer applies it again when the shape is known. */
    private pendingView;
    /** The image of the last `load` event (index and URL). */
    private loadedKey;
    /** The surrounding dialog whose keys the viewer handles (`immersive`). */
    private keyScope;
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
    /** Moves to the previous image. It wraps around with `loop`, else it stops at the first image. */
    previous(): void;
    /** Moves to the next image. It wraps around with `loop`, else it stops at the last image. */
    next(): void;
    /** Returns to the fitted size. It fires no `viewchange`. */
    resetZoom(): void;
    /**
     * The zoom and the visible part of the image (`ImageViewerView`). Set it to show the same part as another
     * viewer, for example in `viewchange` of that viewer. Setting it fires no `viewchange`. A view that you set
     * before the image has its shape applies again when the shape is known.
     */
    get view(): ImageViewerView;
    set view(v: Partial<ImageViewerView>);
    /** The width of the shown image in image pixels, as `naturalWidth` of an `<img>`. It is 0 while unknown. */
    get naturalWidth(): number;
    /** The height of the shown image in image pixels, as `naturalHeight` of an `<img>`. It is 0 while unknown. */
    get naturalHeight(): number;
    /** Shows the image at its actual size: one image pixel per screen pixel. It fires no `viewchange`. */
    actualSize(): void;
    private zoomFit;
    private zoomActual;
    /** The image shown now. */
    get current(): ImageViewerItem | undefined;
    /** The scale (relative to the fitted size) at which one image pixel is one screen pixel. */
    private get actualScale();
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected willUpdate(changed: PropertyValues<this>): void;
    protected updated(changed: PropertyValues<this>): void;
    /** Runs `fn` without a `viewchange`: a change that the app or the viewer makes, not the user. */
    private silently;
    private onViewChange;
    /** The factors from fractions of the frame to fractions of the fitted image. */
    private pictureScale;
    private applyPendingView;
    private bindKeyScope;
    private unbindKeyScope;
    /** A key in the dialog outside the viewer. A field or a widget that uses the key itself keeps it. */
    private onScopeKey;
    /**
     * Reads the size of the full image as soon as the browser knows it (from the file header, long
     * before the whole image has loaded), so the placeholder can use its shape.
     */
    private watchSize;
    private preloadNeighbours;
    /** Moves to image `i`. It wraps around with `loop`, else it stops at the ends. Returns false when the image stays. */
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
    /**
     * A double tap or double click toggles the zoom. A single tap beside the image closes the viewer.
     * In an `immersive` viewer a click (mouse or pen) steps the zoom: 2×, 4×, then the fitted size.
     */
    private onTap;
    private onImageLoad;
    /** Fits the loaded image into the frame. It does not change reactive state. */
    private placeImage;
    /** The thumbnail gives the height of the viewer until the shape of the full image is known. */
    private onThumbLoad;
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