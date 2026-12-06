/** Distance (px) that a mouse or pen moves before a press becomes a drag. A shorter movement stays a click. */
export declare const DRAG_THRESHOLD = 4;
/** Fields where a press selects text instead of starting a drag. */
export declare const EDITABLE = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";
/** Controls that keep their own press and click inside a drag handle (a button in the header of a pane). */
export declare const INTERACTIVE = "a[href], button, summary, label, input, textarea, select, [contenteditable]:not([contenteditable='false']), [role=button], [role=link], [role=menuitem], [role=checkbox], [role=switch], [role=tab], [role=slider], [role=textbox]";
/** Calls `preventDefault()`. A listener for events that a drag stops (text selection, touch scrolling). */
export declare function preventEvent(e: Event): void;
/** Stops the click that follows the release of a drag: the release must not click the element under the pointer. */
export declare function suppressClick(): void;
//# sourceMappingURL=drag.d.ts.map