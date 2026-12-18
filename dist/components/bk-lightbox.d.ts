import { LitElement, type PropertyValues } from "lit";
import type { BkImageViewer, ImageViewerChangeDetail, ImageViewerItem, ImageViewerPageDetail } from "./bk-image-viewer.js";
import "./bk-dialog.js";
import "./bk-button.js";
import "./bk-image-viewer.js";
import "../icons/set/close.js";
import "../icons/set/grid.js";
import "#bk/i18n/parts/en/components/bk-lightbox.js";
import "#bk/i18n/parts/de/components/bk-lightbox.js";
import "#bk/i18n/parts/load/components/bk-lightbox.js";
/** One image of the viewer. */
export type LightboxItem = ImageViewerItem;
export type LightboxChangeDetail = ImageViewerChangeDetail;
export type LightboxPageDetail = ImageViewerPageDetail;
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
    private view;
    private opener;
    private i18n;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    private get dialogEl();
    /** The image that shows now. */
    get current(): LightboxItem | undefined;
    /** The inner viewer. */
    get viewer(): BkImageViewer | null;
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
 * Opens a viewer for `items` at `startIndex` without any markup. The function adds a temporary `<bk-lightbox>` to
 * `<body>` and removes it after it closes. It returns the element, for example to listen for `change`.
 * `actions` are elements for the toolbar of the viewer (they go in the `actions` slot).
 */
export declare function openLightbox(items: LightboxItem[], startIndex?: number, options?: {
    filmstrip?: boolean;
    loop?: boolean;
    actions?: HTMLElement[];
}): BkLightbox;
//# sourceMappingURL=bk-lightbox.d.ts.map