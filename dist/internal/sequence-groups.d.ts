/** Narrow clips side by side in a sequence: they show as one group, on the first clip. */
/** What a group needs from a clip. */
export interface Gathered {
    start: number;
    end: number;
    pictures: readonly string[];
}
/** Clips that show as one. The first clip shows the group, and the others are hidden. */
export interface ClipGroup<T extends Gathered = Gathered> {
    clips: T[];
    start: number;
    end: number;
    /** The first picture of each clip that has one. */
    pictures: string[];
}
/**
 * The groups of a track. `clips` are in the order of the time. A clip shorter than `least` is narrow; clips with a gap of at most `gap` are side by side.
 * Two clips or more make a group.
 */
export declare function gatherClips<T extends Gathered>(clips: readonly T[], least: number, gap: number): ClipGroup<T>[];
/** Whether two groups show the same. */
export declare const sameGroup: (a: ClipGroup, b: ClipGroup) => boolean;
//# sourceMappingURL=sequence-groups.d.ts.map