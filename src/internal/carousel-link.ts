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

type Controls = HTMLElement & { requestUpdate(): void };

const carousels = new WeakMap<HTMLElement, CarouselLink>();
const attached = new WeakMap<HTMLElement, Set<Controls>>();
const targets = new WeakMap<Controls, HTMLElement>();

/** The carousel registers itself once. */
export function registerCarousel(carousel: HTMLElement, link: CarouselLink) {
  carousels.set(carousel, link);
  attached.set(carousel, new Set());
}

/** Attaches controls to a carousel (`null` detaches them). */
export function attachControls(controls: Controls, carousel: HTMLElement | null) {
  const old = targets.get(controls);
  if (old === carousel) return;
  if (old) {
    attached.get(old)?.delete(controls);
    targets.delete(controls);
    carousels.get(old)?.changed();
  }
  if (carousel && carousels.has(carousel)) {
    attached.get(carousel)!.add(controls);
    targets.set(controls, carousel);
    carousels.get(carousel)!.changed();
  }
  controls.requestUpdate();
}

/** The carousel of the controls and its link. */
export function carouselOf(controls: Controls): { carousel: HTMLElement; link: CarouselLink } | null {
  const carousel = targets.get(controls);
  const link = carousel && carousels.get(carousel);
  return carousel && link ? { carousel, link } : null;
}

/** The controls that are attached to a carousel. */
export function controlsOf(carousel: HTMLElement): Controls[] {
  return [...(attached.get(carousel) ?? [])];
}
