/**
 * The link between a `<bk-carousel>` and the `<bk-carousel-controls>` that point to it with `for`. The carousel
 * registers its state; the controls attach to it and render that state. The link lives in this module, so neither
 * element needs a public member for it.
 */
/** What the controls of a carousel show. */
export type CarouselLinkState = {
    /** More than one stop: the controls show. */
    multiple: boolean;
    /** The previous button is disabled. */
    atStart: boolean;
    /** The next button is disabled. */
    atEnd: boolean;
};
/** A carousel as the controls see it. */
export type CarouselLink = {
    state(): CarouselLinkState;
    previous(): void;
    next(): void;
    /** The controls attached or detached: the carousel shows or hides its own controls. */
    changed(): void;
};
type Controls = HTMLElement & {
    requestUpdate(): void;
};
/** The carousel registers itself once. */
export declare function registerCarousel(carousel: HTMLElement, link: CarouselLink): void;
/** Attaches controls to a carousel (`null` detaches them). */
export declare function attachControls(controls: Controls, carousel: HTMLElement | null): void;
/** The carousel of the controls and its link. */
export declare function carouselOf(controls: Controls): {
    carousel: HTMLElement;
    link: CarouselLink;
} | null;
/** The controls that are attached to a carousel. */
export declare function controlsOf(carousel: HTMLElement): Controls[];
export {};
//# sourceMappingURL=carousel-link.d.ts.map