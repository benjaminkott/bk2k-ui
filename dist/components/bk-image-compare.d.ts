import { LitElement, type PropertyValues } from "lit";
import { type PanZoomView } from "../internal/pan-zoom.js";
import "./bk-icon.js";
import "./bk-segmented.js";
import "./bk-button.js";
import "./bk-zoom.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/compare.js";
import "../icons/set/fit-screen.js";
import "../icons/set/group.js";
/** How the component shows the two pictures. */
export type ImageCompareVariant = "slider" | "side" | "toggle";
/** One of the two pictures. */
export type ImageCompareSide = "before" | "after";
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
 * - `variant="toggle"`: one picture at a time. A segmented control under it chooses the picture (`show`).
 * - Without `before-src` the component shows the after picture alone.
 *
 * With `zoomable` the user can zoom and pan, and both pictures show the same part. Ctrl + wheel or a
 * pinch zooms at the pointer, a double click zooms in or back out, and a drag pans. The keys Plus,
 * Minus and 0, and a compact `<bk-zoom>` with a button that fits the picture, do the same. The arrow keys pan. `view` reads and
 * sets the zoom and the visible part. `resetZoom()` shows the whole picture again.
 *
 * The box uses the shape of the after picture when it loads (4 / 3 before). The pictures are on the
 * dark media backdrop in both themes, as in `<bk-image-viewer>`.
 *
 * i18n keys: `imageCompare` (the name of the group), `compareBefore`, `compareAfter`, `compareDivider`,
 * `compareShown`, `compareShow`, `compareZoomHelp`, and the keys of `<bk-zoom>`.
 *
 * @csspart view - The box of the pictures. It handles the zoom keys with `zoomable`.
 * @csspart stage - The box of one picture.
 * @csspart image - One `<img>`.
 * @csspart tag - The label of a picture in a top corner (`slider`).
 * @csspart divider - The area around the line that the user drags (`slider`). It is a `slider` for assistive technology.
 * @csspart line - The divider line. The corners of the pictures cut the line.
 * @csspart handle - The round grip in the middle of the line. At the ends it extends past the edge.
 * @csspart caption - The caption under a picture (`side`).
 * @csspart switch - The segmented control that chooses the picture (`toggle`).
 * @csspart zoom - The zoom control (`zoomable`).
 * @cssprop --bk-image-compare-ratio - Shape of the pictures, for example `16 / 9` (default: the shape of the after picture, 4 / 3 before it loads).
 * @cssprop --bk-image-compare-color-scheme - Colour scheme of the tags and the zoom control over the pictures (default dark).
 * @cssprop --bk-image-compare-bg - Background around a picture that does not fill its box (default --bk-media-backdrop).
 * @cssprop --bk-image-compare-radius - Corner radius of a picture box (default --bk-radius-md).
 * @cssprop --bk-image-compare-gap - Space between the pictures (`side`) and between the pictures and the parts under them (default --bk-space-2).
 * @cssprop --bk-image-compare-padding - Space between the edge of the pictures and the tags and the zoom control (default --bk-space-2).
 * @cssprop --bk-image-compare-divider-color - Colour of the divider line (default --bk-on-media).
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
 * @fires {Event} input - The element fires this event while the user moves the divider.
 * @fires {Event} change - The element fires this event when the user moves the divider (on release, on a key) or chooses the other picture (`toggle`).
 *
 * @tag bk-image-compare
 * @keyboard ←, → - On the divider: move it. The arrows follow the writing direction. Shift: larger steps.
 * @keyboard ↑, ↓ - On the divider: move it.
 * @keyboard PageUp, PageDown - On the divider: move it in large steps.
 * @keyboard Home, End - On the divider: show only the after picture or only the before picture.
 * @keyboard Plus, Minus - In the pictures (`zoomable`): zoom in or out.
 * @keyboard 0 - In the pictures (`zoomable`): show the whole picture.
 * @keyboard ←, →, ↑, ↓ - In a zoomed picture: pan.
 * @a11y The component is a named `group`. Each picture has its label as its text alternative. The divider is a `slider` with the part of the before picture as its value. With `zoomable` the box of the pictures can have focus and describes its keys. Every gesture has a key and a button.
 */
export declare class BkImageCompare extends LitElement {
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
        ratio: {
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
    /** `slider` (default): on top of each other with a divider. `side`: next to each other. `toggle`: one at a time. */
    variant: ImageCompareVariant;
    /** With `slider`: the part of the before picture in percent, from 0 to 100 (default 50). */
    position: number;
    /** With `toggle`: the picture that shows (default `after`). */
    show: ImageCompareSide;
    /** The user can zoom and pan. Both pictures show the same part. */
    zoomable: boolean;
    /** Width / height of the after picture. It is 0 while the size is unknown. */
    private ratio;
    private sliding;
    private i18n;
    private pz;
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The zoom and the part that shows: `zoom` from 1 to 8, `x` and `y` are the point in the centre as fractions of the picture. */
    get view(): PanZoomView;
    set view(v: Partial<PanZoomView>);
    /** Shows the whole picture again. */
    resetZoom(): void;
    protected willUpdate(changed: PropertyValues<this>): void;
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