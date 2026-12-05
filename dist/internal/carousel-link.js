/**
 * The link between a `<bk-carousel>` and the `<bk-carousel-controls>` that point to it with `for`. The carousel
 * registers its state; the controls attach to it and render that state. The link lives in this module, so neither
 * element needs a public member for it.
 */
const carousels = new WeakMap();
const attached = new WeakMap();
const targets = new WeakMap();
/** The carousel registers itself once. */
export function registerCarousel(carousel, link) {
    carousels.set(carousel, link);
    attached.set(carousel, new Set());
}
/** Attaches controls to a carousel (`null` detaches them). */
export function attachControls(controls, carousel) {
    const old = targets.get(controls);
    if (old === carousel)
        return;
    if (old) {
        attached.get(old)?.delete(controls);
        targets.delete(controls);
        carousels.get(old)?.changed();
    }
    if (carousel && carousels.has(carousel)) {
        attached.get(carousel).add(controls);
        targets.set(controls, carousel);
        carousels.get(carousel).changed();
    }
    controls.requestUpdate();
}
/** The carousel of the controls and its link. */
export function carouselOf(controls) {
    const carousel = targets.get(controls);
    const link = carousel && carousels.get(carousel);
    return carousel && link ? { carousel, link } : null;
}
/** The controls that are attached to a carousel. */
export function controlsOf(carousel) {
    return [...(attached.get(carousel) ?? [])];
}
//# sourceMappingURL=carousel-link.js.map