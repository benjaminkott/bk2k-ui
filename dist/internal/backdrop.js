class BackdropPress {
  dialog;
  pressed = false;
  constructor(dialog) {
    this.dialog = dialog;
  }
  /** True when the point is outside the panel of the dialog. */
  outside(e) {
    const d = this.dialog();
    if (!d || e.target !== d)
      return false;
    const r = d.getBoundingClientRect();
    return !(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom);
  }
  /** Remembers if the press started on the backdrop. */
  press(e) {
    this.pressed = this.outside(e);
  }
  /** True when this click is a click on the backdrop and the press started there too. Resets the press. */
  isBackdropClick(e) {
    const pressed = this.pressed;
    this.pressed = false;
    return pressed && this.outside(e);
  }
}
export {
  BackdropPress
};
//# sourceMappingURL=backdrop.js.map
