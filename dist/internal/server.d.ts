/**
 * A `ResizeObserver` in a browser; an observer that does nothing during server rendering. Use it
 * for an observer in a class field: the field exists as soon as the element exists.
 * A callback that reads the layout returns a function that writes: the writes run after the reads of all elements.
 */
export declare function resizeObserver(callback: ResizeRead): ResizeObserver;
/** Reads the layout, and returns what to write if something changed. */
export type ResizeRead = (entries: ResizeObserverEntry[], observer: ResizeObserver) => void | (() => void);
/**
 * A `MutationObserver` in a browser; an observer that does nothing during server rendering. Use
 * it for an observer in a class field: the field exists as soon as the element exists.
 */
export declare function mutationObserver(callback: MutationCallback): MutationObserver;
/**
 * A `mutationObserver()` for the children of `host`: a child that comes or goes, an attribute of a child, a text of the host. A
 * change deeper in the page does not call it: a container can hold a whole page, and something in it changes all the time.
 * `depth` 2 also takes the children of the children (the regions of the cards in a grid).
 */
export declare function childrenObserver(host: Element, callback: (records: MutationRecord[]) => void, depth?: number): MutationObserver;
/**
 * The element, to read its light DOM (`children`, `querySelector`, `textContent`); null during
 * server rendering, where the element has no light DOM.
 */
export declare function lightDom<T extends Element>(el: T): T | null;
/**
 * Lets the elements of a class render over the HTML of the server. The element empties the shadow
 * root that came with the page and renders it again, with the styles of its class. It also removes
 * the ARIA attributes that the server wrote for ElementInternals. This holds also when the page
 * loads the hydrate support of @lit-labs/ssr-client for other elements. `define()` calls it for
 * each component of the library.
 */
export declare function renderOverServerHtml(ctor: CustomElementConstructor): void;
//# sourceMappingURL=server.d.ts.map