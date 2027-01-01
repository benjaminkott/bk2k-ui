import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
/**
 * A frame with a fixed ratio, as large as the free space allows: the preview of a film, a slide or a page in an editor.
 * The frame is in the middle, and the stage never squeezes it.
 *
 * ```html
 * <bk-panel heading="Preview">
 *   <bk-stage ratio="16/9" label="Preview">
 *     <canvas width="1920" height="1080"></canvas>
 *     <svg slot="overlay" viewBox="0 0 16 9">…</svg>
 *   </bk-stage>
 * </bk-panel>
 * ```
 *
 * - **Space**: the stage fills the width and the height of its container. In a container without a height, the width
 *   and the ratio give the height.
 * - **Content**: each child fills the frame. A picture or a canvas with another ratio stays whole, with
 *   `--bk-stage-bg` beside it. The frame cuts what is larger than it.
 * - **Layers**: each child in the slot `overlay` is one layer that covers the frame, in the order of the children. The
 *   frame does not cut a layer, so a grip on the edge stays whole. A layer takes the pointer from the layers below it.
 *   Set `pointer-events: none` on a layer that only shows something.
 * - **Points**: `pointAt(clientX, clientY)` gives the place in the frame for a pointer event.
 *
 * No surface: put it into a `bk-panel` or a `bk-pane`. For a picture that the user zooms use `bk-image-viewer`.
 *
 * @slot - The picture, the video or the canvas. It fills the frame.
 * @slot overlay - Layers above the content. Each child covers the frame.
 * @csspart frame - The frame with the ratio.
 * @csspart overlay - The box of the layers. It has the place and the size of the frame.
 * @cssprop --bk-stage-bg - Background of the frame, behind the content (default --bk-media-backdrop).
 * @cssprop --bk-stage-radius - Corner radius of the frame (default --bk-radius-md).
 * @cssprop --bk-stage-padding - Space between the edges of the stage and the frame (default 0; in a `bk-panel` the padding of its body).
 * @a11y With `label`, a `group` with this name. The app gives the content its own text alternative.
 * @tag bk-stage
 */
export declare class BkStage extends BkElement {
    static properties: {
        ratio: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
    };
    /** Width / height of the frame, as a CSS aspect-ratio: `16/9` (default), `1`, `1080/1920`. */
    ratio: string;
    /** Accessible name of the stage. */
    label: string;
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    /**
     * The place of a point of the screen in the frame, as fractions from 0 to 1: `x` from the left, `y` from the top, in
     * each writing direction. A point outside the frame gives the nearest edge.
     */
    pointAt(clientX: number, clientY: number): {
        x: number;
        y: number;
    };
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-stage": BkStage;
    }
}
//# sourceMappingURL=bk-stage.d.ts.map