/** The geometry of a box that the user moves, resizes and turns over a picture. All lengths are in pixels of the picture, `y` goes down. */
/** A box: its centre, its size without the rotation, and the rotation in degrees clockwise. */
export interface TransformBox {
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
}
/** A place where an edge or a middle snaps, on one axis. */
export interface Guides {
    x: number[];
    y: number[];
}
/** The guides that a box reached. */
export interface Reached {
    x?: number;
    y?: number;
}
/** The smallest size that a drag gives a side. */
export declare const MIN_SIZE = 8;
/** The rectangle around a turned box. */
export declare function outerBox({ x, y, width, height, rotation }: TransformBox): {
    left: number;
    right: number;
    top: number;
    bottom: number;
};
/** Whether a point is in a turned box. */
export declare function inBox(box: TransformBox, x: number, y: number): boolean;
/** The edges and the middle of the picture, and of the other boxes. */
export declare function guidesOf(width: number, height: number, others: readonly TransformBox[]): Guides;
/** Moves a box. Without a guide, it moves by whole pixels. */
export declare function moveBox(box: TransformBox, dx: number, dy: number, guides?: Guides, reach?: number): {
    box: TransformBox;
    reached: Reached;
};
/**
 * Drags one grip of a box. `hx` and `hy` name the grip: -1 is left or top, 1 right or bottom, 0 the middle. The opposite side stays. With `keep`, the box keeps its ratio.
 * Only a box without a rotation snaps: the edges of a turned one are not parallel to the guides.
 */
export declare function resizeBox(box: TransformBox, hx: number, hy: number, dx: number, dy: number, keep: boolean, guides?: Guides, reach?: number): {
    box: TransformBox;
    reached: Reached;
};
/** Makes a box larger by a step along its own axes, as a grip does: the opposite side stays. With `keep`, the other length follows. */
export declare function growBox(box: TransformBox, hx: number, hy: number, dw: number, dh: number, keep: boolean): TransformBox;
/**
 * Two fingers on a box: it gets another size and rotation, and the spot of the box that was at `from` is at `to`. The box keeps its ratio.
 * `from` and `to` are the middle between the fingers. The width has whole pixels.
 */
export declare function pinchBox(box: TransformBox, from: {
    x: number;
    y: number;
}, to: {
    x: number;
    y: number;
}, scale: number, rotation: number): TransformBox;
/** An angle from -180 (not part of it) to 180. */
export declare const tidyAngle: (degrees: number) => number;
/** Turns a box to an angle. It snaps to each eighth of a turn, or goes in steps. */
export declare function turnBox(box: TransformBox, degrees: number, step?: number, reach?: number): TransformBox;
//# sourceMappingURL=transform-box.d.ts.map