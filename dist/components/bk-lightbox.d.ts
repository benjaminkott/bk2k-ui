import { LitElement, type PropertyValues } from "lit";
import type { BkImageViewer, ImageViewerChangeDetail, ImageViewerItem, ImageViewerPageDetail } from "./bk-image-viewer.js";
import "./bk-dialog.js";
import "./bk-button.js";
import "./bk-image-viewer.js";
import "../icons/set/close.js";
import "#bk/i18n/parts/en/components/bk-lightbox.js";
import "#bk/i18n/parts/de/components/bk-lightbox.js";
import "#bk/i18n/parts/load/components/bk-lightbox.js";
/** One image of the viewer. */
export type LightboxItem = ImageViewerItem;
export type LightboxChangeDetail = ImageViewerChangeDetail;
export type LightboxPageDetail = ImageViewerPageDetail;
/**
 * A gallery that opens a full-screen `<bk-image-viewer>` (zoom, pan, swipe, counter, captions,
 * optional filmstrip) in a bare, modal `<bk-dialog>` (top layer, inert background, focus trap, Esc
 * closes). The lightbox is the behaviour. The viewer is the content, and you can use it inline.
 *
 * Composable: the children are the gallery. A click on a child opens the viewer at that image. When the viewer closes, the focus
 * returns to the child. A child is an `<img>`, or any element that contains one (`<a href>`,
 * `<button>`, `<figure>`):
 *
 * ```html
 * <bk-lightbox filmstrip>
 *   <img src="a-thumb.jpg" alt="Harbour at dusk" data-full="a.jpg" data-caption="Hamburg, 2024">
 *   <a href="b.jpg"><img src="b-thumb.jpg" alt="Old town"></a>
 *   <figure><img src="c.jpg" alt="Market"><figcaption>Saturday market</figcaption></figure>
 * </bk-lightbox>
 * ```
 *
 * The full image comes from `data-full` (on the child or the img), else the `href` of the link, else the
 * own source of the img. The caption comes from `data-caption`, else a `<figcaption>`. `data-width` and
 * `data-height` give the size of the full image, if known. The placeholder then has its shape at once. Bare `<img>`
 * children (and the image of a `<figure>` child) get `tabindex="0"`, `role="button"` and
 * `aria-haspopup="dialog"`, so the keyboard can reach them. Links get `aria-haspopup="dialog"` and still
 * work without JavaScript. The default gallery is a grid of square thumbnails. Style it with
 * the `--bk-lightbox-thumb-*` tokens or the `gallery` part.
 *
 * `variant="strip"` shows the thumbnails in a wrapping row at one height
 * (`--bk-lightbox-thumb-height`). The width of a thumbnail follows its aspect (`--bk-lightbox-thumb-aspect`, default the
 * aspect of the image). Use it for images in a chat message or the screenshots of a step.
 *
 * Without children, set `items` or call `openLightbox(items, index)` from this module. With
 * `items` and children, the children are thumbnails of the first images. A child with
 * `data-index` opens the viewer at that image, for example a "+5" button after the first three thumbnails.
 * It looks like a thumbnail. Give it a name that starts with its text ("+5: view all 8 images").
 *
 * An installed app can have window controls over the page (a PWA with the window controls
 * overlay, `titleBarOverlay` of Electron). Then the top of the viewer is the title bar of the window. The
 * toolbar stays clear of the controls (`env(titlebar-area-*)`), a band in `--bk-lightbox-titlebar-bg`
 * is under the title bar area, and the image starts below it. Give the band the colour of the
 * window controls (the header of the app), so the controls are on a bar and not over the image. In a browser tab
 * the title bar area has no height, so there is no band.
 *
 * For the keys and gestures of the viewer, see `<bk-image-viewer>`. The lightbox sets `immersive` on it: the plain
 * wheel zooms, a click steps the zoom, and the keys work from the close button and the actions too. Previous and
 * next stop at the ends; `loop` lets them wrap around. Esc or a tap beside the image closes the viewer. The
 * `--bk-image-viewer-*` tokens style the viewer (they inherit into it). The close button looks
 * like the controls of the viewer.
 *
 * Put further buttons for the toolbar of the viewer in the `actions` slot, before the close button. Use
 * `current` to act on the image that shows (open the original, download it):
 *
 * ```js
 * const box = openLightbox(items, 2);
 * const open = Object.assign(document.createElement("bk-button"), { variant: "ghost", icon: "external", label: "Open in a new tab", target: "_blank" });
 * const sync = () => (open.href = box.current?.full ?? box.current?.src);
 * open.slot = "actions";
 * box.append(open);
 * box.addEventListener("change", sync);
 * sync();
 * ```
 *
 * `openLightbox(items, index, { actions: [open] })` does the same appending in one step.
 *
 * When the app has the list of pictures and shows one at a time, set `pageable` (and `first` or `last` at the ends of
 * the list). The viewer then shows the previous and next buttons and fires `page`. Set `items` to the other picture in
 * the handler. While it loads, the last picture stays in view. Set `position` (from 1) and `total` to show the place of
 * the picture in the list of the app in the counter.
 *
 * **Details.** Put the details of the shown picture in the `details` slot: its description, its data and the actions
 * of the app. The viewer shows them beside the picture, or under it on a phone, as a part of its dark surface (see
 * `<bk-image-viewer>`). The close button stays in the corner of the whole viewer, over the details. Set the
 * content in `open` and in `change` (with `pageable` also in `page`). `current` is then the shown picture:
 *
 * ```js
 * const sync = () => (details.textContent = box.current?.caption ?? "");
 * box.addEventListener("open", sync);
 * box.addEventListener("change", (e) => e.target === box && sync());
 * ```
 *
 * A field in the details fires its own `change`, which bubbles to the lightbox: compare `event.target` with the
 * lightbox. `openLightbox(items, index, { details })` appends one element to the slot.
 *
 * **The size of the image.** The lightbox fires `load` for the image that shows, as `<bk-image-viewer>` does: once for the first
 * image of each opening and once for each change. `naturalWidth` and `naturalHeight` then give its size in pixels. A `load` of
 * your content in the details can bubble to the lightbox, for example of a `<bk-picture>`: compare `event.target` with the lightbox.
 *
 * ```js
 * box.addEventListener("load", (e) => e.target === box && (badge.textContent = `${box.naturalWidth} × ${box.naturalHeight}`));
 * ```
 *
 * @slot - The gallery: images, or links, buttons or figures that contain an image.
 * @slot actions - Extra buttons in the toolbar of the viewer, before the close button. They get the look of the controls of the viewer.
 * @slot details - Details of the shown picture, beside or under it in the viewer.
 * @csspart details - The scrolling region around the `details` slot.
 * @csspart gallery - The grid around the slotted thumbnails.
 * @csspart dialog - The native `<dialog>` of the viewer.
 * @csspart viewer - The `<bk-image-viewer>`.
 * @csspart toolbar - The top row with counter and buttons.
 * @csspart counter - The "3 / 12" counter.
 * @csspart zoom-level - The zoom level in percent.
 * @csspart close - The close button.
 * @csspart stage - The area that contains the image and receives the gestures.
 * @csspart image - The full-size `<img>`.
 * @csspart nav - The previous and next buttons.
 * @csspart caption - The caption under the image.
 * @csspart filmstrip - The row of thumbnails (with `filmstrip`).
 * @csspart thumb - One filmstrip button.
 * @cssprop --bk-lightbox-titlebar-bg - Band under the title bar area of an installed app, in the colour of its window controls (default --bk-media-backdrop).
 * @cssprop --bk-lightbox-thumb-size - Minimum width of a gallery column (default 160px).
 * @cssprop --bk-lightbox-thumb-height - Height of the thumbnails of `variant="strip"` (default 72px).
 * @cssprop --bk-lightbox-thumb-aspect - Aspect ratio of gallery thumbnails (default 1; `strip`: the image's own).
 * @cssprop --bk-lightbox-thumb-radius - Corner radius of gallery thumbnails (default --bk-radius-md).
 * @cssprop --bk-lightbox-thumb-bg - Background behind loading thumbnails (default --bk-surface-2).
 * @cssprop --bk-lightbox-gap - Gap between gallery thumbnails (default --bk-space-2).
 * @cssprop --bk-lightbox-caption-gap - Gap between the image and the `<figcaption>` of a figure child (default --bk-space-1).
 * @cssprop --bk-lightbox-blur - Backdrop filter for the page behind the viewer (default --bk-glass).
 * @cssprop --bk-image-viewer-* - The viewer tokens apply to the full-screen viewer (colours, padding, controls, caption, filmstrip). See `<bk-image-viewer>`.
 * @fires {Event} open - Fires after the viewer opens. Does not bubble.
 * @fires {Event} close - Fires after the viewer closes (Esc, close button, tap beside the image, `close()`). Does not bubble.
 * @fires {Event} load - The image that shows has loaded: once for the first image of each opening and once for each change. `naturalWidth` and `naturalHeight` are known. Does not bubble.
 * @fires {CustomEvent<LightboxChangeDetail>} change - The user moves to another image. `event.detail.index` is the new index. The event bubbles (from the viewer).
 * @fires {CustomEvent<LightboxPageDetail>} page - With `pageable`: the user asks for the previous or the next picture of the list of the app. `event.detail.direction` is `previous` or `next`. The event bubbles, is composed and is cancelable (from the viewer). See `<bk-image-viewer>`.
 *
 * @tag bk-lightbox
 * @keyboard Enter, Space - On an image of the gallery: open the image in the lightbox.
 * @a11y The viewer is a modal `<bk-dialog>` with a focus trap. An image of the gallery is a `button` in the tab order with `aria-haspopup="dialog"`; a link keeps its role. When the viewer closes, the focus returns to the image that opened it.
 */
export declare class BkLightbox extends LitElement {
    static properties: {
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        index: {
            type: NumberConstructor;
        };
        items: {
            attribute: boolean;
        };
        filmstrip: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        loop: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        pageable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        first: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        last: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        position: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        total: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        closeLabel: {
            attribute: string;
        };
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
        detailsLabel: {
            attribute: string;
        };
        view: {
            state: boolean;
        };
    };
    /** Whether the viewer is open. Use `show()` and `close()` instead of setting it. */
    open: boolean;
    /** Index of the image that shows. */
    index: number;
    /** Images to show instead of the slotted gallery, for example from data. */
    items: LightboxItem[];
    /** Shows a row of thumbnails under the image. */
    filmstrip: boolean;
    /** Previous and next wrap around: after the last image comes the first. Without it, they stop at the ends. */
    loop: boolean;
    /** The app has the list of pictures: the viewer shows previous and next also for one image and fires `page` beyond its own images. */
    pageable: boolean;
    /** With `pageable`: the shown picture is the first of the list of the app. The previous button is off. */
    first: boolean;
    /** With `pageable`: the shown picture is the last of the list of the app. The next button is off. */
    last: boolean;
    /** The place of the shown picture in the list of the app, from 1 (default 0: none). See `<bk-image-viewer>`. */
    position: number;
    /** The number of pictures in the list of the app (default 0: none). See `<bk-image-viewer>`. */
    total: number;
    /** `grid`: square thumbnails that fill the width. `strip`: a wrapping row of thumbnails at one height. */
    variant: "grid" | "strip";
    /** Accessible name of the viewer (default from i18n). */
    label: string;
    /** Accessible name of the close button (default from i18n). */
    closeLabel: string;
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
    /** Text that shows when an image fails to load (default from i18n). */
    errorLabel: string;
    /** Accessible name of the details region (default from i18n). */
    detailsLabel: string;
    private view;
    private opener;
    /** The image of the last `load`, so that each image fires once. */
    private loaded;
    private i18n;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    private get dialogEl();
    /** The image that shows now. */
    get current(): LightboxItem | undefined;
    /** The inner viewer. */
    get viewer(): BkImageViewer | null;
    /** The width of the shown image in image pixels, as on `<bk-image-viewer>`. It is 0 while unknown and while the lightbox is closed. */
    get naturalWidth(): number;
    /** The height of the shown image in image pixels, as on `<bk-image-viewer>`. It is 0 while unknown and while the lightbox is closed. */
    get naturalHeight(): number;
    /** Opens the viewer at `index` (default: the current one). */
    show(index?: number): void;
    /** Closes the viewer. The focus returns to the element that had it before. */
    close(): void;
    /** Moves to the previous image. It wraps around with `loop`, else it stops at the first image. */
    previous(): void;
    /** Moves to the next image. It wraps around with `loop`, else it stops at the last image. */
    next(): void;
    protected getUpdateComplete(): Promise<boolean>;
    /** Direct children that are or contain an image. */
    private galleryElements;
    private readGallery;
    /**
     * Bare `<img>` children (and the image of a child without a link or button, such as a
     * `<figure>`) become keyboard-reachable buttons. Each trigger says that it opens a dialog.
     */
    private onSlotChange;
    /** The image that a gallery child opens: its `data-index`, else its position. */
    private indexOf;
    private galleryIndexOf;
    private onGalleryClick;
    private onGalleryKey;
    protected willUpdate(changed: PropertyValues<this>): void;
    private onDialogOpen;
    /** Fires `load` once for the image that shows, when the viewer has it. */
    private fireLoad;
    private onLoad;
    private onDialogClose;
    private onDismiss;
    private onChange;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-lightbox": BkLightbox;
    }
}
/**
 * Opens a viewer for `items` at `startIndex` without any markup. The function adds a temporary `<bk-lightbox>` to
 * `<body>` and removes it after it closes. It returns the element, for example to listen for `change`.
 * `actions` are elements for the toolbar of the viewer (they go in the `actions` slot). `details` is the element for
 * the `details` slot.
 */
export declare function openLightbox(items: LightboxItem[], startIndex?: number, options?: {
    filmstrip?: boolean;
    loop?: boolean;
    actions?: HTMLElement[];
    details?: HTMLElement;
}): BkLightbox;
//# sourceMappingURL=bk-lightbox.d.ts.map