import type { BkSequenceClip } from "../components/bk-sequence-clip.js";
import type { BkSequenceTrack } from "../components/bk-sequence-track.js";
import { type Target } from "./sequence-edit.js";
/** One thing that the user brings into a sequence. */
export interface SequenceNewItem {
    /** What it is. It goes to a track that has this kind in `accept`. */
    kind: string;
    /** Its length, in the unit of the sequence. Without it, the place shows five seconds. */
    length?: number;
    /** Its name. */
    label?: string;
    /** The time from its start that snaps, for example the loudest moment of a sound. Without it, its two ends snap. Of several items, the first one counts. */
    anchor?: number;
}
/** Where a new item goes. */
export interface SequencePlace {
    item: SequenceNewItem;
    start: number;
    /** Undefined for an item without a `length`. */
    end: number | undefined;
    /** Undefined for an item that needs a new track. */
    track: BkSequenceTrack | undefined;
}
/** Where a new track belongs: before a track, or after the last one (`null`). */
export interface SequenceNewTrack {
    before: BkSequenceTrack | null;
}
/** The place of all items. `stop` is the index of a track; a half (`1.5`) is the gap after it. */
export interface Arranged {
    places: SequencePlace[];
    start: number;
    end: number;
    /** The gap for the new track. */
    gap: number | undefined;
    /** The target where an end snaps. */
    target?: number;
    /** The item replaces this clip. The times are those of the clip. */
    clip?: BkSequenceClip;
}
/** What the sequence gives and does. */
export interface InsertHost {
    tracks(): BkSequenceTrack[];
    newTracks(): boolean;
    /** The smallest step and one second, in units. */
    step(): number;
    second(): number;
    /** The distance where an end snaps, in units. 0 without snapping. */
    reach(): number;
    targets(): Target[];
    /** The part at each end of a clip where a new item goes beside the clip, in units. */
    border(): number;
    /** The clip shows on its own, not in a group of narrow clips. */
    single(clip: BkSequenceClip): boolean;
    rtl(): boolean;
    show(place: Arranged | undefined, items: readonly SequenceNewItem[], held: boolean): void;
}
export declare class SequenceInsert {
    private host;
    items: readonly SequenceNewItem[];
    by: "drag" | "keys" | undefined;
    /** The place now. Undefined when no track takes the items. */
    place: Arranged | undefined;
    /** The time that the user points at. */
    time: number;
    private stop;
    constructor(host: InsertHost);
    start(items: readonly SequenceNewItem[], by: "drag" | "keys"): void;
    end(): void;
    /** The user points at a time and at a track or a gap. `over`: also at a clip that the item can replace. */
    point(stop: number, time: number, free?: boolean, over?: boolean): void;
    /** Whether the item can replace a clip. Several items replace nothing. */
    private fits;
    /** The clips of a track that the item can replace. */
    private fitting;
    /** A track has a clip that the item can replace. */
    get replaces(): boolean;
    /** The place of a clip that the item replaces. */
    private instead;
    /** The clip under the pointer, if the item can replace it. Of clips that lie over each other, the shortest one. */
    private under;
    /** Goes to the next clip that the item can replace. */
    private toClip;
    /** The app changed the tracks or the clips. */
    refresh(): void;
    private paint;
    private lengthOf;
    private takes;
    /** The track for a kind: the one at the stop, else the nearest one that takes it. */
    private trackFor;
    /** Finds the place of the items at a stop, nearest to a time. Undefined when no track takes one of them. */
    arrange(items: readonly SequenceNewItem[], stop: number, time: number, snap?: boolean): Arranged | undefined;
    /** The next place in a direction. A place that is taken has the next free one behind it. */
    private next;
    /**
     * A key while the items are picked up. `moved`: the place is new, `row`: on another track, `stuck`: no further place there, `clip`: at a clip that the
     * item replaces, `none`: no such clip there, `insert` and `cancel` end the pick-up. Undefined for a key without a meaning here.
     */
    key(e: KeyboardEvent): "moved" | "row" | "stuck" | "clip" | "none" | "insert" | "cancel" | undefined;
    /** Goes to the next track that takes the items, or to the next gap. */
    private row;
    /** The times that snap, for a block that starts at `start`. The first item is at the start of its block. */
    private edges;
    /** The first stop for the items: a track that takes the first one, else a gap below all. */
    firstStop(): number;
}
//# sourceMappingURL=sequence-insert.d.ts.map