import type { ReactiveController, ReactiveControllerHost } from "lit";
/** A view of a box: the zoom factor and the point of the box in its centre, as fractions of its width and height. */
export interface PanZoomView {
    zoom: number;
    x: number;
    y: number;
}
/** Captures the pointer on the element of the listener. A synthetic pointer (a test) cannot be captured: its events reach the element anyway. */
export declare function capture(e: PointerEvent): void;
/** Options of `PanZoom`. A function is read on each change, so it can follow the size of the picture. */
export interface PanZoomOptions {
    /** The smallest zoom (default 1). A small picture that the box shows larger than its real size can go below 1. */
    min?: number | (() => number);
    /** The largest zoom (default 8). */
    max?: number | (() => number);
    /** The part of the box that the picture covers at zoom 1, as fractions (default the whole box). The pan keeps the picture in view. */
    content?: () => {
        w: number;
        h: number;
    };
    /** Called on each change instead of an update of the host: for a host that draws the transform itself. */
    onChange?: () => void;
}
/**
 * Zoom and pan of a box that shows a picture. The controller keeps the view and changes it on the
 * gestures of the user: Ctrl + wheel or a pinch zooms at the pointer, a drag pans a zoomed box,
 * a double click zooms in at the pointer or back out. Bind the handlers to the element that takes
 * the gestures, and draw each picture with `transform` (origin at the top start corner).
 *
 * A plain wheel zooms only while the box is zoomed: on a box at rest it scrolls the page.
 *
 * With `immersive` (the picture is the main content of the screen or of a dialog) the plain wheel always zooms, and a
 * click (mouse or pen) steps the zoom at the pointer: 2×, 4×, then the whole box. A double tap stays the zoom gesture
 * of touch.
 */
export declare class PanZoom implements ReactiveController {
    /** Takes no gestures and no keys while false. */
    enabled: boolean;
    /** True while a pointer drags or pinches: draw without a transition. */
    instant: boolean;
    /** The plain wheel zooms also on a box at rest, and a click (mouse or pen) steps the zoom. */
    immersive: boolean;
    private view;
    private pointers;
    private drag;
    private pinch;
    /** The press of the pointer: a click if it does not move. `fx` and `fy` are its position in the box. */
    private press;
    private readonly host;
    private readonly options;
    constructor(host: ReactiveControllerHost, options?: PanZoomOptions);
    private clampZoom;
    hostDisconnected(): void;
    /** The zoom factor: 1 shows the whole box. */
    get zoom(): number;
    /** A copy of the view. */
    get(): PanZoomView;
    /**
     * Sets the view. The controller keeps the zoom between the minimum and the maximum, and the
     * picture in view: a picture larger than the box covers it, a smaller one stays in the centre.
     * Call it without a change to apply new limits (a new size of the box or the picture).
     */
    set(next: Partial<PanZoomView>): void;
    /** Zooms to `zoom` and keeps the point at (`fx`, `fy`), fractions of the box, in place. */
    zoomAt(zoom: number, fx?: number, fy?: number): void;
    /** The CSS transform of a picture that fills the box, with the transform origin at its top left corner. */
    transform(): string;
    /** The position of an event in the box (`.closest(selector)` of its target), as fractions. */
    private at;
    /** Handles a wheel event over the box that matches `selector`. */
    wheel(e: WheelEvent, selector: string): void;
    /** Handles a double click: zooms in at the pointer, or back to the whole box. With `immersive` only a double tap does. */
    doubleClick(e: MouseEvent, selector: string): void;
    pointerDown(e: PointerEvent, selector: string): void;
    pointerMove(e: PointerEvent, selector: string): void;
    pointerUp(e: PointerEvent, selector: string): void;
    /**
     * Handles the keys: Plus and Minus zoom, 0 shows the whole box, the arrow keys pan a zoomed box. Returns true for a
     * key that it used. A zoom key that changes nothing (0 on the whole box, Minus at the minimum, Plus at the maximum)
     * stays with the page: the controller does not use it.
     */
    key(e: KeyboardEvent): boolean;
}
//# sourceMappingURL=pan-zoom.d.ts.map