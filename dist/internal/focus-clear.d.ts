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
export declare class FocusClear {
    private cover;
    private area;
    private item;
    private focused;
    /** `cover` gives the sticky element, or null while it covers nothing. */
    constructor(cover: () => StickyCover | null);
    /** Watches the focus in `area`; null stops. */
    observe(area: HTMLElement | null): void;
    private onFocus;
    /** The viewport helper writes the height of the keyboard in the next frame: check in the one after it. */
    private onViewport;
    private check;
}
//# sourceMappingURL=focus-clear.d.ts.map