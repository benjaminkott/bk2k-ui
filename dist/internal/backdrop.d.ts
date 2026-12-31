/**
 * Light dismiss like the browser does it: the press (`pointerdown`) and the click must both be on the backdrop.
 * A press on the content that ends on the backdrop (selecting text, panning, drawing a frame) gives a click on the
 * dialog outside the panel. That click does not dismiss.
 *
 * Call `press(e)` from `pointerdown` and `isBackdropClick(e)` from `click`, both on the native `<dialog>`.
 */
export declare class BackdropPress {
    private readonly dialog;
    private pressed;
    constructor(dialog: () => HTMLDialogElement | null | undefined);
    /** True when the point is outside the panel of the dialog. */
    private outside;
    /** Remembers if the press started on the backdrop. */
    press(e: PointerEvent): void;
    /** True when this click is a click on the backdrop and the press started there too. Resets the press. */
    isBackdropClick(e: MouseEvent): boolean;
}
//# sourceMappingURL=backdrop.d.ts.map