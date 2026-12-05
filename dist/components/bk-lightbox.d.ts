import { LitElement, type PropertyValues } from "lit";
import type { BkImageViewer, ImageViewerChangeDetail, ImageViewerItem } from "./bk-image-viewer.js";
import "./bk-dialog.js";
import "./bk-button.js";
import "./bk-image-viewer.js";
import "../icons/set/close.js";
import "../icons/set/grid.js";
/** One image of the viewer. */
export type LightboxItem = ImageViewerItem;
export type LightboxChangeDetail = ImageViewerChangeDetail;
/**
 * A gallery that opens a full-screen `<bk-image-viewer>` (zoom, pan, swipe, counter, captions,
 * optional filmstrip) in a bare, modal `<bk-dialog>` (top layer, inert background, focus trap, Esc
 * closes). The lightbox is the behaviour; the viewer is the content and can be used inline.
 *
 * Composable: the children are the gallery. Clicking one opens the viewer at that image; focus
 * returns to it on close. A child is an `<img>`, or any element containing one (`<a href>`,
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
 * The full image comes from `data-full` (on the child or the img), else the link's `href`, else the
 * img's own source. The caption comes from `data-caption`, else a `<figcaption>`. `data-width` and
 * `data-height` give the size of the full image, if known: the placeholder then has its shape at once. Bare `<img>`
 * children (and the image of a `<figure>` child) get `tabindex="0"`, `role="button"` and
 * `aria-haspopup="dialog"` so they are reachable by keyboard; links get `aria-haspopup="dialog"` and keep
 * working without JavaScript. The default gallery is a grid of square thumbnails; style it with
 * the `--bk-lightbox-thumb-*` tokens or the `gallery` part.
 *
 * `variant="strip"` puts the thumbnails in a wrapping row at one height
 * (`--bk-lightbox-thumb-height`), as wide as their aspect (`--bk-lightbox-thumb-aspect`, default the
 * image's own): images in a chat message, the screenshots of a step.
 *
 * Without children, set `items` or call `openLightbox(items, index)` from this module. With
 * `items` and children, the children are thumbnails of the first images, and a child with
 * `data-index` opens the viewer at that image: a "+5" button after the first three thumbnails.
 * It looks like a thumbnail; give it a name that starts with its text ("+5: view all 8 images").
 *
 * In an installed app whose window controls sit over the page (a PWA with the window controls
 * overlay, Electron's `titleBarOverlay`) the top of the viewer is the window's title bar: the
 * toolbar keeps clear of the controls (`env(titlebar-area-*)`), a band in `--bk-lightbox-titlebar-bg`
 * lies under the title bar area, and the image starts below it. Give the band the colour of the
 * window controls (the app's header), so they sit on a bar and not over the image. In a browser tab
 * the title bar area has no height: no band.
 *
 * Viewer keys and gestures: see `<bk-image-viewer>`; Esc or a tap beside the image closes. The
 * `--bk-image-viewer-*` tokens style the viewer (they inherit into it); the close button looks
 * like the viewer's controls.
 *
 * Further buttons for the viewer's toolbar go in the `actions` slot, before the close button. Use
 * `current` to act on the image shown (open the original, download it):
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
 * @slot - The gallery: images, or links/buttons/figures containing one.
 * @slot actions - Extra buttons in the viewer's toolbar, before the close button. They get the look of the viewer's controls.
 * @csspart gallery - The grid around the slotted thumbnails.
 * @csspart dialog - The native `<dialog>` of the viewer.
 * @csspart viewer - The `<bk-image-viewer>`.
 * @csspart toolbar - The top row with counter and buttons.
 * @csspart counter - The "3 / 12" counter.
 * @csspart zoom-level - The zoom level in percent.
 * @csspart close - The close button.
 * @csspart stage - The area that holds the image and takes the gestures.
 * @csspart image - The full-size `<img>`.
 * @csspart nav - The previous and next buttons.
 * @csspart caption - The caption under the image.
 * @csspart filmstrip - The row of thumbnails (with `filmstrip`).
 * @csspart thumb - One filmstrip button.
 * @cssprop --bk-lightbox-titlebar-bg - Band under the title bar area of an installed app, the colour of its window controls (default --bk-media-backdrop).
 * @cssprop --bk-lightbox-thumb-size - Minimum gallery column width (default 160px).
 * @cssprop --bk-lightbox-thumb-height - Height of the thumbnails of `variant="strip"` (default 72px).
 * @cssprop --bk-lightbox-thumb-aspect - Aspect ratio of gallery thumbnails (default 1; `strip`: the image's own).
 * @cssprop --bk-lightbox-thumb-radius - Corner radius of gallery thumbnails (default --bk-radius-md).
 * @cssprop --bk-lightbox-thumb-bg - Background behind loading thumbnails (default --bk-surface-2).
 * @cssprop --bk-lightbox-gap - Gap between gallery thumbnails (default --bk-space-2).
 * @cssprop --bk-lightbox-blur - Backdrop filter of the page behind the viewer (default --bk-glass).
 * @cssprop --bk-image-viewer-* - The viewer tokens apply to the full-screen viewer (colours, padding, controls, caption, filmstrip), see `<bk-image-viewer>`.
 * @fires {Event} open - After the viewer opened. Does not bubble.
 * @fires {Event} close - After the viewer closed (Esc, close button, tap beside the image, `close()`). Does not bubble.
 * @fires {CustomEvent<LightboxChangeDetail>} change - The user moved to another image; `event.detail.index` is the new index. Bubbles (from the viewer).
 *
 * @tag bk-lightbox
 * @keyboard Enter, Space - On an image of the gallery: open it in the lightbox.
 * @a11y The viewer is a modal `<bk-dialog>` with a focus trap. An image of the gallery is a `button` in the tab order with `aria-haspopup="dialog"`; a link keeps its role. After the viewer closes the focus returns to the image that opened it.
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
        view: {
            state: boolean;
        };
    };
    /** Whether the viewer is open. Prefer `show()` and `close()`. */
    open: boolean;
    /** Index of the shown image. */
    index: number;
    /** Images to show instead of the slotted gallery, for example from data. */
    items: LightboxItem[];
    /** Show a row of thumbnails under the image. */
    filmstrip: boolean;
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
    /** Shown when an image fails to load (default from i18n). */
    errorLabel: string;
    private view;
    private opener;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    private get dialogEl();
    /** The image shown now. */
    get current(): LightboxItem | undefined;
    /** The inner viewer. */
    get viewer(): BkImageViewer | null;
    /** Opens the viewer at `index` (default: the current one). */
    show(index?: number): void;
    /** Closes the viewer; focus returns to where it was before opening. */
    close(): void;
    /** Moves to the previous image (wraps around). */
    previous(): void;
    /** Moves to the next image (wraps around). */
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
    /** The image a gallery child opens: its `data-index`, else its place. */
    private indexOf;
    private galleryIndexOf;
    private onGalleryClick;
    private onGalleryKey;
    protected willUpdate(changed: PropertyValues<this>): void;
    private onDialogOpen;
    private onDialogClose;
    private onChange;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-lightbox": BkLightbox;
    }
}
/**
 * Opens a viewer for `items` at `startIndex` without any markup. The temporary `<bk-lightbox>` is
 * appended to `<body>` and removed after it closes. Returns it, for example to listen for `change`.
 * `actions` are elements for the viewer's toolbar (they go in the `actions` slot).
 */
export declare function openLightbox(items: LightboxItem[], startIndex?: number, options?: {
    filmstrip?: boolean;
    actions?: HTMLElement[];
}): BkLightbox;
//# sourceMappingURL=bk-lightbox.d.ts.map