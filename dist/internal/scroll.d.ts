/**
 * Scrolls an element into view inside the scroll containers of one component, never the page.
 *
 * `el.scrollIntoView()` scrolls every scrolling ancestor, the document too: a listbox that shows
 * its selected option on the first render moves the whole page to it. This helper walks up the
 * flat tree (slots and shadow roots included) from `el` to `stop`, the host of the component, and
 * scrolls only the containers on that way, by the least distance ("nearest"). It keeps the
 * `scroll-padding` of each container free. A list that does not scroll moves nothing.
 */
export declare function revealInside(el: Element | null | undefined, stop: Element): void;
//# sourceMappingURL=scroll.d.ts.map