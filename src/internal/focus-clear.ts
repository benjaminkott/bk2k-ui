import { revealAbove, revealBelow, scrollPort } from "./scroll.js";

/** A sticky element that covers the content at one edge of the visible area. */
export interface StickyCover {
  element: Element;
  edge: "top" | "bottom";
  /** The distance between the cover and the focused element, in px: room for the focus ring. */
  gap: number;
}

/**
 * Keeps the focus clear of a sticky element (WCAG 2.2 SC 2.4.11). An element in the area that gets the focus under the
 * cover scrolls out from under it. The browser does not do it: for the browser the covered element is in view.
 * The check runs again when the on-screen keyboard changes the visible area.
 */
export class FocusClear {
  private area: HTMLElement | null = null;
  private item: Element | null = null;
  private focused: Element | null = null;

  /** `cover` gives the sticky element, or null while it covers nothing. */
  constructor(private cover: () => StickyCover | null) {}

  /** Watches the focus in `area`; null stops. */
  observe(area: HTMLElement | null) {
    if (area === this.area) return;
    this.area?.removeEventListener("focusin", this.onFocus);
    this.area = area;
    this.item = this.focused = null;
    area?.addEventListener("focusin", this.onFocus);
    window.visualViewport?.[area ? "addEventListener" : "removeEventListener"]("resize", this.onViewport);
  }

  private onFocus = (e: FocusEvent) => {
    const item = e.target;
    const focused = e.composedPath()[0];
    if (!(item instanceof Element) || !(focused instanceof Element) || !focused.matches(":focus-visible")) return;
    this.item = item;
    this.focused = focused;
    this.check();
  };

  /** The viewport helper writes the height of the keyboard in the next frame: check in the one after it. */
  private onViewport = () => { if (this.focused) requestAnimationFrame(this.check); };

  private check = () => {
    // Next frame: the browser scrolled to the element.
    requestAnimationFrame(() => {
      const { item, focused } = this;
      const cover = this.cover();
      if (!cover || !item?.isConnected || !focused?.matches(":focus") || cover.element.contains(item)) return;
      const { element, edge, gap } = cover;
      const box = element.getBoundingClientRect();
      const port = scrollPort(item);
      const limit = edge === "bottom" ? box.top - gap : box.bottom + gap;
      const room = edge === "bottom" ? limit - port.top : port.bottom - limit;
      // A field shows with its label and its message. An item that is higher than the room shows its focused part.
      const target = item.getBoundingClientRect().height <= room ? item : focused;
      const r = target.getBoundingClientRect();
      // An element before a bar at the bottom can also be below the bar, under the on-screen keyboard.
      const before = element.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_PRECEDING;
      if (edge === "bottom" && r.bottom > limit && (before || r.top < box.bottom)) revealAbove(target, limit);
      if (edge === "top" && r.top < limit && r.bottom > box.top) revealBelow(target, limit);
    });
  };
}
