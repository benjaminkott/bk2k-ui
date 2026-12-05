/**
 * Light dismiss like the browser does it: the press (`pointerdown`) and the click must both be on the backdrop.
 * A press on the content that ends on the backdrop (selecting text, panning, drawing a frame) gives a click on the
 * dialog outside the panel. That click does not dismiss.
 *
 * Call `press(e)` from `pointerdown` and `isBackdropClick(e)` from `click`, both on the native `<dialog>`.
 */
export class BackdropPress {
  private pressed = false;

  constructor(private readonly dialog: () => HTMLDialogElement | null | undefined) {}

  /** True when the point is outside the panel of the dialog. */
  private outside(e: MouseEvent): boolean {
    const d = this.dialog();
    if (!d || e.target !== d) return false;
    const r = d.getBoundingClientRect();
    return !(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom);
  }

  /** Remembers if the press started on the backdrop. */
  press(e: PointerEvent): void {
    this.pressed = this.outside(e);
  }

  /** True when this click is a click on the backdrop and the press started there too. Resets the press. */
  isBackdropClick(e: MouseEvent): boolean {
    const pressed = this.pressed;
    this.pressed = false;
    return pressed && this.outside(e);
  }
}
