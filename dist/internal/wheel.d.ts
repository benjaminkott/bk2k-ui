/**
 * The steps of a mouse wheel or a touchpad on a control that changes a value. The wheel belongs to the control that the user points
 * at or that has the focus. A control that the page scrolls below a resting pointer leaves the wheel to the page.
 */
export declare class WheelSteps {
    /** The user moved the pointer on the control. The browser sends no such move when the page scrolls below the pointer. */
    private aimed;
    /** The way of a touchpad that is not a whole step yet, in px. */
    private rolled;
    readonly move: (e: PointerEvent) => void;
    readonly leave: () => void;
    /** The steps of this event: up and to the end are positive. 0 means no whole step yet, or that the page keeps the wheel. */
    take(e: WheelEvent): number;
}
//# sourceMappingURL=wheel.d.ts.map