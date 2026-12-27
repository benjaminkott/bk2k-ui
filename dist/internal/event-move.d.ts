/** The keys that pick up the focused event of a `movable` calendar (⌘X on a Mac). */
export declare const PICK_UP = "Mod+X";
/** The keys of the pick-up, spelled out for the description of an event. */
export declare const pickUpKeys: (locale: string) => string;
/** Whether a keydown picks up the focused event. */
export declare const isPickUp: (e: KeyboardEvent) => boolean;
/** Whether a keydown drops a picked-up event: Enter, Space or Ctrl+V (⌘V). */
export declare const isDrop: (e: KeyboardEvent) => boolean;
/**
 * The step of an arrow key: `x` along the writing direction (+1 to the end of the line, mirrored in right-to-left
 * text), `y` down the page. Null for other keys.
 */
export declare function arrowStep(e: KeyboardEvent, rtl: boolean): {
    x: number;
    y: number;
} | null;
/** What the calendar does in a pointer drag. */
export interface EventDragHost {
    /** The drag starts. `x` and `y` are the point of the press. */
    dragStart(x: number, y: number): void;
    /** One frame of the drag: the pointer is at `x`, `y`. */
    dragMove(x: number, y: number): void;
    /** The drag ends: `commit` drops the event at the last place, else the event stays. */
    dragEnd(commit: boolean): void;
}
/**
 * The pointer drag of an event. A mouse or a pen drags after `DRAG_THRESHOLD`. A finger drags after a press of
 * `LONG_PRESS`; a finger that moves before scrolls the page. Near the edge of a scroll container, the container
 * scrolls. Escape cancels. The release does not click the element under the pointer.
 */
export declare class EventDrag {
    private host;
    private findScrollers;
    private pending;
    private dragging;
    private x;
    private y;
    private raf;
    private scrollers;
    /** `scrollers` gives the scroll containers around the calendar, the innermost first (`scrollParents()`). */
    constructor(host: EventDragHost, findScrollers: () => Element[]);
    /** True while the pointer drags an event. */
    get active(): boolean;
    /** True from the press until the release. */
    get busy(): boolean;
    /**
     * Watches a press on a movable event. The drag starts after the movement or the long press. With `direct`, a finger drags after a short
     * movement too: for a grip with `touch-action: none`, where a finger does not scroll.
     */
    press(e: PointerEvent, direct?: boolean): void;
    /** Stops a drag without a drop (the calendar disconnects, or `movable` goes off). */
    cancel(): void;
    private start;
    private stop;
    private onMove;
    private onUp;
    private onCancel;
    private onContextMenu;
    private onKey;
}
//# sourceMappingURL=event-move.d.ts.map