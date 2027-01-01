/**
 * The progress of a job with parts: a film of scenes, an upload of files, an import of tables. The app reports what the
 * server says; the tracker computes the whole. Each display (a bar over the page, a tile, a toast) shows the same numbers.
 *
 * ```ts
 * import { trackProgress } from "@bk2k/ui/progress.js";
 *
 * const film = trackProgress(scenes.map((s) => ({ id: s.id, size: s.pictures })));
 * film.follow(document.querySelector("#film"));            // the whole film
 * for (const s of scenes) film.follow(tile(s), s.id);      // one scene
 * // On each answer of the server:
 * film.report({ "scene-3": 80, "scene-4": 12 });
 * ```
 */
export interface ProgressPart {
    id: string;
    /** The work in the part, in one unit for all parts (pictures, bytes, rows). A large part then moves the whole more than a small one. */
    size: number;
}
/** `waiting` has no report yet, `running` works, `done` is complete, `failed` and `stopped` ended before. */
export type ProgressState = "waiting" | "running" | "done" | "failed" | "stopped";
export interface PartProgress {
    readonly id: string;
    readonly size: number;
    readonly value: number;
    readonly state: ProgressState;
}
/** What `follow()` writes to: a `<bk-progress>`, or an object with the same properties. */
export interface ProgressTarget {
    value: number | undefined;
    max: number;
    running: boolean;
}
export declare class ProgressTracker {
    private list;
    private listeners;
    /** The whole at the last reports: the speed comes from here. */
    private marks;
    constructor(parts?: readonly ProgressPart[]);
    /** The parts in their order. */
    get parts(): readonly PartProgress[];
    /** The work that is done in all parts. */
    get value(): number;
    /** The work of all parts. */
    get max(): number;
    /** How many parts are complete. */
    get done(): number;
    /**
     * The state of the whole: `running` while one part runs or waits after another one started, `failed` when all parts ended and one
     * failed, else `stopped` or `done`.
     */
    get state(): ProgressState;
    /** The seconds left at the speed of the last minute. Undefined while nothing runs, or while there is too little to go on. */
    get secondsLeft(): number | undefined;
    /** The progress of one part. */
    part(id: string): PartProgress | undefined;
    /** Adds parts, or gives known parts another size (the server counts again). */
    add(parts: readonly ProgressPart[]): void;
    /**
     * Takes the work that is done in each part, in the unit of `size`. A report that is older than the last one does not move a part
     * back: answers can come in another order than the questions. A part that reaches its size is done.
     */
    report(values: Record<string, number>): void;
    /** Ends a part, or starts it before its first number: a server prepares a job that has no value yet. */
    setState(id: string, state: ProgressState): void;
    /** Starts parts again from 0 (a new try), or all parts without ids. The speed counts again too. */
    restart(...ids: string[]): void;
    /** Runs `listener` after each change. Returns the function that ends it. */
    subscribe(listener: () => void): () => void;
    /**
     * Sets `value`, `max` and `running` of a `<bk-progress>` now and after each change: for the whole, or for the part `id`. A part that
     * started without a number has no value, so its bar shows that the length is not known yet. Returns the function that ends it.
     */
    follow(target: ProgressTarget, id?: string): () => void;
    private sum;
    private changed;
}
/** A tracker for a job with these parts. More parts can come later with `add()`. */
export declare const trackProgress: (parts?: readonly ProgressPart[]) => ProgressTracker;
//# sourceMappingURL=progress.d.ts.map