import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-image-crops.js";
import "#bk/i18n/parts/de/components/bk-image-crops.js";
/** One crop of a picture. The place and the size are parts of the picture, from 0 to 1. */
export interface ImageCropItem {
    /** Names the crop in `value` and in the events. */
    id: string;
    /** The text of its tag, for example "4:3" or "Cover". */
    label: string;
    /** Width to height in pixels: `"4/3"`, `"1"`. Unset: any shape. */
    ratio?: string;
    /** The left edge. Leave the four numbers out for the largest crop in the middle of the picture. */
    x?: number;
    /** The top edge. */
    y?: number;
    /** The width. */
    width?: number;
    /** The height. */
    height?: number;
}
/**
 * Several crops of one picture: one for a landscape format, one for a portrait format, one in any shape. All of them show. The chosen
 * one has grips, and the picture outside it is dark. Put the element in a positioned box that has the size of the picture
 * (the slot `overlay` of a `<bk-stage>`).
 *
 * ```html
 * <bk-stage ratio="3/2"><img src="photo.jpg" alt="Cups at a window">
 *   <bk-image-crops slot="overlay" value="wide" crops='[{"id":"wide","label":"16:9","ratio":"16/9"},{"id":"tall","label":"4:5","ratio":"4/5"}]'></bk-image-crops>
 * </bk-stage>
 * ```
 *
 * The user presses the tag of a crop, or the crop, to choose it. Drag in the chosen crop to move it and drag a grip to change its size.
 * A crop with a `ratio` keeps its shape. No crop leaves the picture.
 *
 * `x`, `y`, `width` and `height` are parts of the picture from 0 to 1, so they stay right at each size of the picture. Without them the crop
 * is the largest one in the middle. To give a crop another format, set `crops` with the new `ratio` and without the four numbers.
 *
 * The element changes `crops` and `value` itself. Listen to `change` to store them. For one crop that the browser also cuts out, use
 * `<bk-image-crop>`.
 *
 * i18n keys: `cropsLabel`, `cropsHelp`, `cropsStatus`; `label` overrides the name.
 *
 * @csspart stage - The box over the picture.
 * @csspart frame - The frame of the chosen crop.
 * @csspart grip - One of the eight grips of the chosen crop.
 * @csspart other - The frame of a crop that is not chosen.
 * @csspart tag - The button with the name of a crop.
 * @cssprop --bk-image-crops-mask - Colour over the picture outside the chosen crop (default --bk-scrim).
 * @cssprop --bk-image-crops-line - Colour of the frames (default --bk-on-media).
 * @cssprop --bk-image-crops-grip-bg - Colour of the grips (default --bk-on-media).
 * @cssprop --bk-image-crops-grip-hover - Colour of a grip under the pointer (default --bk-accent-solid).
 * @cssprop --bk-image-crops-grip-pressed - Colour of a grip while the user drags it (default --bk-accent-solid).
 * @cssprop --bk-image-crops-tag-bg - Background of a tag (default --bk-media-backdrop).
 * @cssprop --bk-image-crops-tag-fg - Text colour of a tag (default --bk-on-media).
 * @cssprop --bk-image-crops-tag-chosen-bg - Background of the tag of the chosen crop (default --bk-accent-solid).
 * @cssprop --bk-image-crops-tag-chosen-fg - Text colour of the tag of the chosen crop (default --bk-on-accent).
 * @fires {CustomEvent<ImageCropItem>} select - The user chooses a crop. `detail` is the crop. Cancel it to keep the crop of before.
 * @fires {CustomEvent<ImageCropItem>} input - While the user drags the chosen crop. `detail` is the crop.
 * @fires {CustomEvent<ImageCropItem>} change - The user changed the chosen crop. `detail` is the crop.
 * @keyboard Enter, Space - On a tag: choose the crop.
 * @keyboard ←, →, ↑, ↓ - Move the chosen crop.
 * @keyboard Shift + ←, Shift + →, Shift + ↑, Shift + ↓ - Make the chosen crop narrower, wider, lower or higher. With a ratio both sides change.
 * @keyboard 0 - The largest crop in the middle.
 * @keyboard Escape - During a drag: return to the crop before the drag.
 * @a11y The tags are buttons with `aria-pressed`. The chosen crop is a focusable group with the name of the crop. A polite live region announces its place and size after a change.
 * @tag bk-image-crops
 */
export declare class BkImageCrops extends BkElement {
    static properties: {
        crops: {
            type: ArrayConstructor;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        value: {};
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        box: {
            state: boolean;
        };
    };
    /** The crops, in the order of their tags. In HTML, pass the array as JSON. */
    crops: ImageCropItem[];
    /** The `id` of the chosen crop. Empty: all crops show and none has grips. */
    value: string;
    /** The user can choose a crop but not change it. */
    readonly: boolean;
    /** Accessible name (default: i18n `cropsLabel`). */
    label: string | undefined;
    /** The size of the picture on the screen. Only its ratio counts. */
    private box;
    private i18n;
    private frame;
    /** Only a crop without a place needs the ratio of the picture before the user touches it. */
    private sizes;
    private announceTimer;
    private startValue?;
    constructor();
    static styles: import("lit").CSSResult[];
    private get incomplete();
    private get chosen();
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    /** Gives the frame the chosen crop, in the pixels of the box (without a measured box: a square of 1000). */
    private sync;
    /** Reads the size of the picture once, at the start of a gesture or at a key. */
    private measure;
    private largest;
    private parts;
    private choose;
    private commit;
    private queueAnnounce;
    private percent;
    private onKeydown;
    private onPointerdown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-image-crops": BkImageCrops;
    }
}
//# sourceMappingURL=bk-image-crops.d.ts.map