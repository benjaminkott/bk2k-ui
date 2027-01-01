class WheelSteps {
  /** The user moved the pointer on the control. The browser sends no such move when the page scrolls below the pointer. */
  aimed = false;
  /** The way of a touchpad that is not a whole step yet, in px. */
  rolled = 0;
  move = (e) => {
    if (e.movementX || e.movementY)
      this.aimed = true;
  };
  leave = () => {
    this.aimed = false;
    this.rolled = 0;
  };
  /** The steps of this event: up and to the end are positive. 0 means no whole step yet, or that the page keeps the wheel. */
  take(e) {
    const control = e.currentTarget;
    if (e.ctrlKey || e.metaKey || !(this.aimed || control.getRootNode().activeElement === control))
      return 0;
    e.preventDefault();
    const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    const forward = sideways && !e.shiftKey ? control.matches(":dir(rtl)") ? -e.deltaX : e.deltaX : -(sideways ? e.deltaX : e.deltaY);
    const way = e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? forward : forward * 40;
    if (way * this.rolled < 0)
      this.rolled = 0;
    this.rolled += way;
    if (Math.abs(this.rolled) < 50)
      return 0;
    const steps = Math.sign(this.rolled) * Math.max(1, Math.round(Math.abs(this.rolled) / 100));
    this.rolled = 0;
    return steps;
  }
}
export {
  WheelSteps
};
//# sourceMappingURL=wheel.js.map
