/**
 * The steps of a mouse wheel or a touchpad on a control that changes a value. The wheel belongs to the control that the user points
 * at or that has the focus. A control that the page scrolls below a resting pointer leaves the wheel to the page.
 */
export class WheelSteps {
  /** The user moved the pointer on the control. The browser sends no such move when the page scrolls below the pointer. */
  private aimed = false;
  /** The way of a touchpad that is not a whole step yet, in px. */
  private rolled = 0;

  readonly move = (e: PointerEvent) => {
    if (e.movementX || e.movementY) this.aimed = true;
  };

  readonly leave = () => {
    this.aimed = false;
    this.rolled = 0;
  };

  /** The steps of this event: up and to the end are positive. 0 means no whole step yet, or that the page keeps the wheel. */
  take(e: WheelEvent) {
    const control = e.currentTarget as HTMLElement;
    if (e.ctrlKey || e.metaKey || !(this.aimed || (control.getRootNode() as ShadowRoot).activeElement === control)) return 0;
    e.preventDefault();
    const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    // Shift turns the wheel sideways in some browsers: the wheel itself keeps its direction.
    const forward = sideways && !e.shiftKey ? (control.matches(":dir(rtl)") ? -e.deltaX : e.deltaX) : -(sideways ? e.deltaX : e.deltaY);
    const way = e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? forward : forward * 40;
    if (way * this.rolled < 0) this.rolled = 0;
    this.rolled += way;
    // A notch of a mouse is about 100 px and one step. A touchpad sends small parts: they add up.
    if (Math.abs(this.rolled) < 50) return 0;
    const steps = Math.sign(this.rolled) * Math.max(1, Math.round(Math.abs(this.rolled) / 100));
    this.rolled = 0;
    return steps;
  }
}
