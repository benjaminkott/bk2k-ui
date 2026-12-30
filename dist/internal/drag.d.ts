/** Distance (px) that a mouse or pen moves before a press becomes a drag. A shorter movement stays a click. */
export declare const DRAG_THRESHOLD = 4;
/** A touch that moves this far (px) before the long press scrolls the page. */
export declare const TOUCH_SLOP = 8;
/** Time (ms) that a finger presses an item before a touch drag starts. A shorter touch scrolls or clicks. */
export declare const LONG_PRESS = 300;
/** Fields where a press selects text instead of starting a drag. */
export declare const EDITABLE = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";
/** Controls that keep their own press and click inside a drag handle (a button in the header of a pane). */
export declare const INTERACTIVE = "a[href], button, summary, label, input, textarea, select, [contenteditable]:not([contenteditable='false']), [role=button], [role=link], [role=menuitem], [role=checkbox], [role=switch], [role=tab], [role=slider], [role=textbox]";
/** Calls `preventDefault()`. A listener for events that a drag stops (text selection, touch scrolling). */
export declare function preventEvent(e: Event): void;
/** Stops the click that follows the release of a drag: the release must not click the element under the pointer. */
export declare function suppressClick(): void;
/** Scroll containers around `el` (crossing shadow roots), innermost first, then the page. */
export declare function scrollParents(el: Element): Element[];
/** The speed of the auto-scroll (px per frame) at a distance from an edge: faster near the edge, 0 outside the zone. */
export declare const edgeSpeed: (distance: number) => number;
/** Scrolls the innermost container whose edge the pointer is near (and that can still scroll that way). */
export declare function autoScroll(scrollers: Element[], x: number, y: number): void;
//# sourceMappingURL=drag.d.ts.map