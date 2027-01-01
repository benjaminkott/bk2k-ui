import { type ReactiveController, type ReactiveControllerHost } from "lit";
import { type StyleInfo } from "./style-map.js";
/** A crop in pixels of the picture. */
export interface CropFrameRect {
    x: number;
    y: number;
    w: number;
    h: number;
}
type Size = {
    w: number;
    h: number;
};
export interface CropFrameOptions {
    /** The largest zoom of the picture. */
    maxZoom: number;
    /** Called after the user changed the crop: `input` while a pointer drags, `change` when a change is complete. */
    changed: (type: "input" | "change") => void;
    /**
     * The picture fills the stage and does not zoom, and a press outside the frame draws nothing. The frame then has its place
     * in percent, so a new size of the stage needs no render: `natural` and `box` give only the ratio of the picture.
     */
    still?: boolean;
}
/**
 * A crop frame over a whole picture: the frame with eight grips, the zoom of the picture behind it, and the gestures and
 * keys that change them. `bk-image-crop variant="free"` and `bk-image-editor` share it.
 *
 * The host gives the size of the picture (`setImage`) and of the stage (`box`), draws the picture with `transform` from
 * `geometry()` (origin top left), renders `template()` over it and binds the pointer handlers and `key()` to the stage.
 * The geometry counts from the left edge in both writing directions: a picture has no writing direction.
 */
export declare class CropFrame implements ReactiveController {
    /** The size of the picture in pixels. */
    natural?: Size;
    /** The size of the stage in CSS pixels. */
    box: Size;
    /** The ratio of the frame (width / height), or `undefined` for any shape. */
    lock?: number;
    /** The crop. */
    sel?: CropFrameRect;
    /** The zoom of the picture and the point in the middle of the stage, in pixels of the picture. */
    view: {
        z: number;
        cx: number;
        cy: number;
    };
    /** A part of the picture that fills the stage instead of the view, for example the crop in a view without editing. */
    fit?: CropFrameRect;
    private drag?;
    private readonly host;
    private readonly options;
    constructor(host: ReactiveControllerHost, options: CropFrameOptions);
    hostDisconnected(): void;
    /** True while a pointer drags the frame. */
    get dragging(): boolean;
    /** A new picture (or none): the frame takes the largest crop and the view shows the whole picture. */
    setImage(n: Size | undefined): void;
    /** A new ratio: the frame takes the largest crop of that shape in the middle. */
    setLock(k: number | undefined): void;
    /** Puts the frame on a crop. */
    setRect(r: CropFrameRect): void;
    /** The largest crop and the whole picture. */
    reset(): void;
    /** The crop in whole pixels. */
    get rect(): {
        x: number;
        y: number;
        width: number;
        height: number;
    } | undefined;
    /**
     * The scale and the place of the picture on the stage. At zoom 1 the whole picture shows in the middle; a zoomed
     * picture covers the stage and shows the part around the centre of the view.
     */
    geometry(): {
        s: number;
        ox: number;
        oy: number;
        w: number;
        h: number;
    } | undefined;
    /** The largest frame of the ratio in the middle of the picture, or the whole picture without a ratio. */
    full(): CropFrameRect;
    /** The smallest side of a frame, in pixels of the picture. */
    private get minSide();
    /** Keeps a frame inside the picture, at least `minSide`, and in the shape of the ratio. */
    clamp(b: CropFrameRect): CropFrameRect;
    /** Zooms the picture behind the frame. The frame keeps its place and size on the stage; the crop becomes smaller around the same centre. */
    zoomTo(z: number): void;
    /** Moves the view the least way that shows the whole frame again; a frame larger than the view stands in its middle. */
    keepInView(): void;
    /** The point of a pointer event in pixels of the picture. */
    private point;
    /** A press on the stage: on a grip it resizes, in the frame it moves, outside it draws a new frame. */
    pointerDown(e: PointerEvent, stage: HTMLElement): void;
    pointerMove(e: PointerEvent, stage: HTMLElement): void;
    /** The frame after a drag of a grip: the opposite side stays; with a ratio the frame keeps its shape. */
    private resize;
    /** The end of a press. A click without a drag changes nothing: the frame moves only on a drag. */
    pointerUp(e: PointerEvent): void;
    /**
     * The keys: the arrows move the frame, Shift and the arrows change its width or height, Plus and Minus zoom the
     * picture behind it, 0 resets. Returns true for a key that it used.
     */
    key(e: KeyboardEvent): boolean;
    /** The style of the frame on the stage. */
    private frameStyle;
    /** The style of the picture on the stage (origin top left), for `styleMap`. */
    imageStyle(): StyleInfo;
    /** Ends a press without a change, for example when a second finger starts a pinch. */
    cancel(): void;
    /**
     * The frame and its grips. `grips` false hides the grips (a view without editing). `fine` shows a fine grid (while the
     * picture turns). `size` is a text that shows on the frame while the user drags it (its size in pixels).
     */
    template(grips?: boolean, options?: {
        fine?: boolean;
        size?: string;
    }): import("lit-html").TemplateResult<1>;
}
/**
 * The styles of the frame and the grips. The component sets the private variables from its tokens:
 * `--_bk-crop-frame-mask`, `--_bk-crop-frame-border`, `--_bk-crop-frame-grip-size` (the length of an L or a bar),
 * `--_bk-crop-frame-grip-width` (its thickness), `--_bk-crop-frame-grip-bg` (its colour), `--_bk-crop-frame-grip-hover`
 * and `--_bk-crop-frame-grip-pressed` (its colour under the pointer and while the user drags it).
 */
export declare const cropFrameStyles: import("lit").CSSResult;
export {};
//# sourceMappingURL=crop-frame.d.ts.map