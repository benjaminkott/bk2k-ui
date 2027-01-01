import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { type PanZoomView } from "../internal/pan-zoom.js";
import "./bk-icon.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import "./bk-button.js";
import "./bk-zoom.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/compare.js";
import "../icons/set/fit-screen.js";
import "../icons/set/group.js";
import "#bk/i18n/parts/en/components/bk-image-compare.js";
import "#bk/i18n/parts/de/components/bk-image-compare.js";
/** How the component shows the two pictures. */
export type ImageCompareVariant = "slider" | "side" | "stacked" | "toggle";
/** One of the two pictures. */
export type ImageCompareSide = "before" | "after";
/** The zoom (1 to 8) and the point of the pictures in the centre, as fractions of their width and height. */
export type ImageCompareView = PanZoomView;
/** Detail of the `load` event: the side of the picture and its natural size in image pixels. */
export interface ImageCompareLoadDetail {
    side: ImageCompareSide;
    naturalWidth: number;
    naturalHeight: number;
}
/**
 * Two pictures of the same subject, for example a photo and its edit, or an image and
 * its upscale. The pictures must have the same shape.
 *
 * ```html
 * <bk-image-compare before-src="photo.jpg" after-src="photo-edit.jpg" before-label="Original" after-label="Retouched"></bk-image-compare>
 * ```
 *
 * - `variant="slider"` (default): the pictures are on top of each other. The user drags a divider, or
 *   moves it with the arrow keys, to show more of one picture. `position` is the part of the before
 *   picture in percent.
 * - `variant="side"`: the pictures are next to each other, each with its caption under it.
 * - `variant="stacked"`: the pictures are one above the other, each with its name on it. Use it in a high, narrow
 *   place, for example on a phone: both pictures have the full width.
 * - `variant="toggle"`: one picture at a time. A segmented control under it chooses the picture (`show`).
 * - Without `before-src` the component shows the after picture alone.
 *
 * With `zoomable` the user can zoom and pan, and both pictures show the same part. Ctrl + wheel or a
 * pinch zooms at the pointer, a double click zooms in or back out, and a drag pans. The keys Plus,
 * Minus and 0, and a compact `<bk-zoom>` with a button that fits the picture, do the same. The arrow keys pan. `view` reads and
 * sets the zoom and the visible part. `resetZoom()` shows the whole picture again.
 *
 * **Immersive.** Set `immersive` together with `zoomable` when the pictures are the main content of the screen or of a
 * dialog. Then the plain wheel always zooms, because there is no page to scroll. A click (mouse or pen) steps the zoom
 * at the pointer: 2×, 4×, then back to the whole picture. A double tap stays the zoom gesture of touch. The zoom keys
 * also work while the focus is anywhere in the surrounding dialog (`<dialog>`, `<bk-dialog>` or `role="dialog"`). A
 * field or a widget that uses the key itself (a text field, the divider, a slider, tabs) keeps it, and so does a key
 * that a handler already used (`preventDefault()`). This is the behaviour of `<bk-image-viewer immersive>`.
 *
 * A zoom key that changes nothing (0 on the whole picture, Minus at the minimum, Plus at the maximum) stays with the
 * page: the element does not use it.
 *
 * The box uses the shape of the after picture when it loads (4 / 3 before the first one). When `after-src` or
 * `before-src` changes, the box keeps the last shape until the new picture has loaded. The pictures are on the
 * dark media backdrop in both themes, as in `<bk-image-viewer>`. `--bk-image-compare-max-height` caps the height
 * of the box. The box then keeps the full width, and the backdrop shows at the sides of the pictures.
 *
 * With `shaped` the box takes the shape of the pictures also under the cap: the width follows the ratio. The box is never
 * wider than its container and a picture never shows larger than its natural size (the after picture gives it). With
 * `side` the two boxes and the gap between them follow the same rules. A 400 × 1200 picture in a 1200 px container
 * with a cap of 600 px gives a box of 200 × 600 px. `shaped` has no effect with content in the slots.
 *
 * The element fires `load` for each picture that loads, with its side and its natural size. Each element that shows the
 * name of a side has the part `label`, in every variant: style the names with `::part(label)`.
 *
 * Content instead of pictures: fill the slot `before` or `after` with any content, for example two cards
 * with the same layout. The slot replaces the picture of its side, and the `*-src` attributes still work
 * for the other side. Both sides lie in one grid cell, so the box takes the size of the larger side (no
 * ratio). The divider cuts the before side as it cuts a picture. Each side has a surface
 * (`--bk-image-compare-content-bg`), because the side below must not show through. Zoom and the tags are off with content: the content shows its own headings.
 * Each side is a `group` with its label as its name. Assistive technology reads both sides in full, also the
 * part that the divider hides. Tab reaches interactive content in both sides, also in the hidden part. So
 * use content that is not interactive, or that stays correct when its hidden part has focus. A side that the
 * divider hides completely (`position` 0 or 100) is `inert`. The pointer works in the content as usual:
 * only the divider and its grip start a drag.
 *
 * i18n keys: `imageCompare` (the name of the group), `compareBefore`, `compareAfter`, `compareDivider`,
 * `compareShown`, `compareShow`, `compareZoomHelp`, and the keys of `<bk-zoom>`.
 *
 * @slot before - Content for the before side. It replaces the before picture.
 * @slot after - Content for the after side. It replaces the after picture.
 * @csspart view - The box of the pictures. It handles the zoom keys with `zoomable` (with `immersive` also the keys of its controls).
 * @csspart stage - The box of the pictures (`side`, `stacked`: the box of one picture).
 * @csspart before - The box of the before side (a picture or the slot), with the corners of the pictures. Style a ring with `outline` and a negative `outline-offset`, or an inset `box-shadow`. With `slider` the divider cuts it.
 * @csspart after - The box of the after side, as `before`.
 * @csspart image - One `<img>`.
 * @csspart label - Each element that shows the name of a side, in every variant: the tags (`slider`, `stacked`), the captions (`side`) and the items of the segmented control (`toggle`).
 * @csspart tag - The label of a picture in a top corner (`slider`).
 * @csspart divider - The area around the line that the user drags (`slider`). It is a `slider` for assistive technology.
 * @csspart line - The divider line. The corners of the pictures cut the line.
 * @csspart handle - The round grip in the middle of the line. At the ends it extends past the edge.
 * @csspart caption - The caption under a picture (`side`).
 * @csspart switch - The segmented control that chooses the picture (`toggle`).
 * @csspart zoom - The zoom control (`zoomable`).
 * @cssprop --bk-image-compare-max-height - Maximum height of the box of the pictures, a length (default none). With `shaped` the width follows the ratio under it.
 * @cssprop --bk-image-compare-ratio - Shape of the pictures, for example `16 / 9` (default: the shape of the after picture, 4 / 3 before it loads).
 * @cssprop --bk-image-compare-color-scheme - Colour scheme of the tags and the zoom control over the pictures (default dark).
 * @cssprop --bk-image-compare-content-bg - Surface of a side with slotted content (default --bk-layer-base-bg).
 * @cssprop --bk-image-compare-bg - Background around a picture that does not fill its box (default --bk-media-backdrop).
 * @cssprop --bk-image-compare-radius - Corner radius of a picture box (default --bk-radius-md).
 * @cssprop --bk-image-compare-gap - Space between the pictures (`side`, `stacked`) and between the pictures and the parts under them (default --bk-space-2).
 * @cssprop --bk-image-compare-padding - Space between the edge of the pictures and the tags and the zoom control (default --bk-space-2).
 * @cssprop --bk-image-compare-divider-color - Colour of the divider line (default --bk-on-media, --bk-accent-solid with content).
 * @cssprop --bk-image-compare-divider-width - Thickness of the divider line (default 2 × --bk-border-width).
 * @cssprop --bk-image-compare-divider-active-width - Thickness of the divider line under the pointer, while the user drags it and with keyboard focus (default 4 × --bk-border-width).
 * @cssprop --bk-image-compare-handle-size - Size of the grip on the divider (default --bk-control-md).
 * @cssprop --bk-image-compare-handle-radius - Corner radius of the grip (default round, scaled by --bk-radius-scale like the thumb of a slider).
 * @cssprop --bk-image-compare-handle-bg - Surface of the grip (default --bk-thumb).
 * @cssprop --bk-image-compare-handle-fg - Icon colour of the grip (default --bk-accent-solid, as the dot of a slider thumb).
 * @cssprop --bk-image-compare-handle-border - Border colour of the grip (default --bk-line).
 * @cssprop --bk-image-compare-handle-shadow - Shadow of the grip (default --bk-shadow-control).
 * @cssprop --bk-image-compare-handle-halo - Width of the halo around the grip under the pointer and while the user drags (default --bk-space-1-5).
 * @cssprop --bk-image-compare-handle-hover - Halo under the pointer (default --bk-accent-soft).
 * @cssprop --bk-image-compare-handle-pressed - Halo while the user drags (default the accent soft colour mixed with the solid accent).
 * @cssprop --bk-image-compare-control-bg - Background of the tags and the zoom control (default --bk-media-control-bg).
 * @cssprop --bk-image-compare-control-fg - Text and icon colour of the tags and the zoom control (default --bk-on-media).
 * @cssprop --bk-image-compare-caption-color - Colour of the captions (default --bk-text-muted).
 * @cssprop --bk-image-compare-label-transform - Text transform of the names of the sides (default none).
 * @cssprop --bk-image-compare-label-tracking - Letter spacing of the names of the sides, a length (default 0em; for uppercase use --bk-tracking-label). The element takes the space after the last letter back, so the name stays centred.
 * @fires {Event} input - The element fires this event while the user moves the divider.
 * @fires {Event} change - The element fires this event when the user moves the divider (on release, on a key) or chooses the other picture (`toggle`).
 * @fires {CustomEvent<ImageCompareLoadDetail>} load - A picture has loaded, also from the cache of the browser. `event.detail` is `{ side, naturalWidth, naturalHeight }` with `side` `before` or `after`. The event bubbles and is composed: the native `load` of the inner `<img>` does not leave the shadow root.
 * @fires {CustomEvent<ImageCompareView>} viewchange - The user zoomed or panned (`zoomable`). `event.detail` is the new `view`. Setting `view` and `resetZoom()` fire no event. Use it to show the same part in another `<bk-image-compare>` or `<bk-image-viewer>`. The event bubbles and is composed.
 *
 * @tag bk-image-compare
 * @keyboard ←, → - On the divider: move it. The arrows follow the writing direction. Shift: larger steps.
 * @keyboard ↑, ↓ - On the divider: move it.
 * @keyboard PageUp, PageDown - On the divider: move it in large steps.
 * @keyboard Home, End - On the divider: show only the after picture or only the before picture.
 * @keyboard Plus, Minus - In the pictures (`zoomable`): zoom in or out. With `immersive`: from anywhere in the surrounding dialog.
 * @keyboard 0 - In the pictures (`zoomable`): show the whole picture. With `immersive`: from anywhere in the surrounding dialog.
 * @keyboard ←, →, ↑, ↓ - In a zoomed picture: pan. With `immersive`: from anywhere in the surrounding dialog.
 * @a11y The component is a named `group`. Each picture has its label as its text alternative. The divider is a `slider` with the part of the before picture as its value. With `zoomable` the box of the pictures can have focus and describes its keys. Every gesture has a key and a button. With `immersive` the keys also work from the other controls of the surrounding dialog, except from fields and widgets that use the key. A zoom key that changes nothing stays with the page.
 */
export declare class BkImageCompare extends BkElement {
    static properties: {
        beforeSrc: {
            attribute: string;
        };
        afterSrc: {
            attribute: string;
        };
        beforeLabel: {
            attribute: string;
        };
        afterLabel: {
            attribute: string;
        };
        label: {};
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        position: {
            type: NumberConstructor;
        };
        show: {
            reflect: boolean;
            useDefault: boolean;
        };
        zoomable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        immersive: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        shaped: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        ratio: {
            state: boolean;
        };
        naturalSize: {
            state: boolean;
        };
        sliding: {
            state: boolean;
        };
    };
    /** The URL of the before picture (the source). Unset: the component shows the after picture alone. */
    beforeSrc: string;
    /** The URL of the after picture (the result). */
    afterSrc: string;
    /** The label and text alternative of the before picture (default: i18n `compareBefore`). */
    beforeLabel: string;
    /** The label and text alternative of the after picture (default: i18n `compareAfter`). */
    afterLabel: string;
    /** The name of the group (default: i18n `imageCompare`). */
    label: string;
    /** `slider` (default): on top of each other with a divider. `side`: next to each other. `stacked`: one above the other. `toggle`: one at a time. */
    variant: ImageCompareVariant;
    /** With `slider`: the part of the before picture in percent, from 0 to 100 (default 50). */
    position: number;
    /** With `toggle`: the picture that shows (default `after`). */
    show: ImageCompareSide;
    /** The user can zoom and pan. Both pictures show the same part. */
    zoomable: boolean;
    /**
     * With `zoomable`: the pictures are the main content of the screen or of a dialog. The plain wheel zooms, a click
     * steps the zoom, and the zoom keys work while the focus is anywhere in the surrounding dialog.
     */
    immersive: boolean;
    /**
     * The box takes the shape of the pictures: under `--bk-image-compare-max-height` the width follows the ratio. The box
     * is never wider than its container and never larger than the natural size of the pictures.
     */
    shaped: boolean;
    /** Width / height of the after picture. It is 0 while the size is unknown. */
    private ratio;
    /** Width of the after picture in image pixels. It is 0 while the size is unknown. */
    private naturalSize;
    private sliding;
    private i18n;
    private pz;
    /** While true, a change of the view is not a change of the user: no `viewchange`. */
    private quiet;
    private viewChanged;
    private internals;
    private slots;
    /** The keys of the surrounding dialog (`immersive`). */
    private dialogKeys;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The zoom and the part that shows: `zoom` from 1 to 8, `x` and `y` are the point in the centre as fractions of the picture. */
    get view(): ImageCompareView;
    /** Setting the view fires no `viewchange`. */
    set view(v: Partial<ImageCompareView>);
    /** Shows the whole picture again. It fires no `viewchange`. */
    resetZoom(): void;
    private silently;
    private onViewChange;
    protected updated(changed: PropertyValues<this>): void;
    protected willUpdate(changed: PropertyValues<this>): void;
    private get content();
    private get single();
    private get mode();
    private labelOf;
    private onLoad;
    private setPosition;
    private slideTo;
    private onDividerDown;
    private onDividerMove;
    private onDividerUp;
    private onDividerKey;
    private onViewKey;
    private onZoomInput;
    private onShow;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-image-compare": BkImageCompare;
    }
}
//# sourceMappingURL=bk-image-compare.d.ts.map