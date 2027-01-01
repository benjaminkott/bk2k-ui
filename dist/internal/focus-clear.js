import { revealAbove, revealBelow, scrollPort } from "./scroll.js";
class FocusClear {
  cover;
  area = null;
  item = null;
  focused = null;
  /** `cover` gives the sticky element, or null while it covers nothing. */
  constructor(cover) {
    this.cover = cover;
  }
  /** Watches the focus in `area`; null stops. */
  observe(area) {
    if (area === this.area)
      return;
    this.area?.removeEventListener("focusin", this.onFocus);
    this.area = area;
    this.item = this.focused = null;
    area?.addEventListener("focusin", this.onFocus);
    window.visualViewport?.[area ? "addEventListener" : "removeEventListener"]("resize", this.onViewport);
  }
  onFocus = (e) => {
    const item = e.target;
    const focused = e.composedPath()[0];
    if (!(item instanceof Element) || !(focused instanceof Element) || !focused.matches(":focus-visible"))
      return;
    this.item = item;
    this.focused = focused;
    this.check();
  };
  /** The viewport helper writes the height of the keyboard in the next frame: check in the one after it. */
  onViewport = () => {
    if (this.focused)
      requestAnimationFrame(this.check);
  };
  check = () => {
    requestAnimationFrame(() => {
      const { item, focused } = this;
      const cover = this.cover();
      if (!cover || !item?.isConnected || !focused?.matches(":focus") || cover.element.contains(item))
        return;
      const { element, edge, gap } = cover;
      const box = element.getBoundingClientRect();
      const port = scrollPort(item);
      const limit = edge === "bottom" ? box.top - gap : box.bottom + gap;
      const room = edge === "bottom" ? limit - port.top : port.bottom - limit;
      const target = item.getBoundingClientRect().height <= room ? item : focused;
      const r = target.getBoundingClientRect();
      const before = element.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_PRECEDING;
      if (edge === "bottom" && r.bottom > limit && (before || r.top < box.bottom))
        revealAbove(target, limit);
      if (edge === "top" && r.top < limit && r.bottom > box.top)
        revealBelow(target, limit);
    });
  };
}
export {
  FocusClear
};
//# sourceMappingURL=focus-clear.js.map
