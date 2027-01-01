/** The limits and the snap targets of a change of clips in a sequence. All times are in the unit of the app. */
/** A stretch of time. `end` is not part of it. */
export interface Stretch {
    start: number;
    end: number;
    /** The material that is left before the start and after the end. Without a number there is no limit. */
    roomBefore?: number;
    roomAfter?: number;
    /** The clip stays between these times. Without a number there is no limit. */
    earliest?: number;
    latest?: number;
    /** The clip that this one is in: it stays between its times. */
    outer?: {
        start: number;
        end: number;
    };
    /** From the first start to the last end of the clips in this one: its edges stop there. */
    filled?: {
        start: number;
        end: number;
    };
}
/** How far the clips can go, as distances from their times. `before` and `after` are the neighbours that stop them. Without one, the start or the end of the sequence does. */
export interface Room<T> {
    min: number;
    max: number;
    before?: T;
    after?: T;
    /** The clip has no more material on this side. */
    spentBefore?: boolean;
    spentAfter?: boolean;
}
/** Removes the noise of a double from the sum of two times (0.1 + 0.2 gives 0.3). */
export declare const tidy: (time: number) => number;
/** The room of clips that move by one distance. `rowOf` gives the clips on the track of a clip. */
export declare function moveRoom<T extends Stretch>(moving: readonly T[], rowOf: (clip: T) => readonly T[], duration: number): Room<T>;
/** The room of one edge of clips. A clip keeps the length of at least `step`. The other clips of the change stop it too: their other edge does not move.
 * A clip that `shifts` moves the clips after it: no neighbour and no end of the sequence stops it. It keeps its start with both edges. */
export declare function trimRoom<T extends Stretch>(edge: "start" | "end", clips: readonly T[], rowOf: (clip: T) => readonly T[], duration: number, step: number, shifts?: (clip: T) => boolean): Room<T>;
/**
 * The distance nearest to `by` where clips have a place among the clips of other tracks, at most `reach` away. `rowOf` gives the clips of the track where
 * a clip goes. Undefined without a place.
 */
export declare function placeOn<T extends Stretch>(moving: readonly T[], rowOf: (clip: T) => readonly T[], by: number, duration: number, reach: number): number | undefined;
/** A time where the edges of clips snap: a mark, an edge of another clip, the position. */
export interface Target {
    time: number;
    label?: string;
}
/** The distance that puts an edge on a target. */
export interface Hit {
    by: number;
    /** The time of the edge there: the step nearest to the target. */
    time: number;
    label?: string;
}
/** The target nearest to one of the edges after a move by `by`, inside the `reach` and the room of the clips. */
export declare function snapTo(targets: readonly Target[], edges: readonly number[], by: number, reach: number, room: {
    min: number;
    max: number;
}, step: number): Hit | undefined;
/** The next target after a move by `by`, back (`-1`) or forward (`1`). */
export declare function nextTarget(targets: readonly Target[], edges: readonly number[], by: number, way: -1 | 1, step: number): Hit | undefined;
//# sourceMappingURL=sequence-edit.d.ts.map