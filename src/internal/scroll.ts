import { readSoon } from "./layout.js";

/**
 * Scrolls an element into view inside the scroll containers of one component, never the page.
 *
 * `el.scrollIntoView()` scrolls every scrolling ancestor, the document too: a listbox that shows
 * its selected option on the first render moves the whole page to it. This helper walks up the
 * flat tree (slots and shadow roots included) from `el` to `stop`, the host of the component, and
 * scrolls only the containers on that way, by the least distance ("nearest"). It keeps the
 * `scroll-padding` of each container free. A list that does not scroll moves nothing.
 */
export function revealInside(el: Element | null | undefined, stop: Element) {
  if (!el) return;
  for (let node = flatParent(el); node && node !== stop; node = flatParent(node)) {
    if (!(node instanceof HTMLElement) || !scrolls(node)) continue;
    const box = node.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    // The scroll port is the padding box: the border does not scroll. The scroll padding (for example the fade of
    // scroll-edges.ts) makes the area where the element shows smaller, as with the native scrollIntoView().
    const pad = getComputedStyle(node);
    const px = (v: string) => Number.parseFloat(v) || 0;
    const top = box.top + node.clientTop + px(pad.scrollPaddingTop), left = box.left + node.clientLeft + px(pad.scrollPaddingLeft);
    const bottom = box.top + node.clientTop + node.clientHeight - px(pad.scrollPaddingBottom);
    const right = box.left + node.clientLeft + node.clientWidth - px(pad.scrollPaddingRight);
    if (r.top < top) node.scrollTop -= top - r.top;
    else if (r.bottom > bottom) node.scrollTop += Math.min(r.bottom - bottom, r.top - top);
    if (r.left < left) node.scrollLeft -= left - r.left;
    else if (r.right > right) node.scrollLeft += Math.min(r.right - right, r.left - left);
  }
}

const reveals = new WeakMap<Element, () => void>();

/**
 * `revealInside()` before the next paint, for a component that calls it in `updated()`: a read there makes the browser
 * calculate the page once for each component. `find` runs then, after all updates of the frame.
 */
export function revealSoon(stop: Element, find: () => Element | null | undefined) {
  reveals.get(stop)?.();
  reveals.set(stop, readSoon(() => () => {
    reveals.delete(stop);
    if (stop.isConnected) revealInside(find(), stop);
  }));
}

/**
 * Scrolls the nearest scrolling ancestor (else the page) so that the bottom of `el` is above `bottom` in the viewport,
 * for an element under a sticky bar. The top of the element stays in view.
 */
export function revealAbove(el: Element, bottom: number) {
  const { scroller, top } = scrollPort(el);
  if (!scroller) return;
  const r = el.getBoundingClientRect();
  const by = Math.min(r.bottom - bottom, r.top - top);
  if (by > 0) scroller.scrollTop += by;
}

/** Scrolls the nearest scrolling ancestor (else the page) so that the top of `el` is below `top` in the viewport. */
export function revealBelow(el: Element, top: number) {
  const { scroller } = scrollPort(el);
  const by = top - el.getBoundingClientRect().top;
  if (scroller && by > 0) scroller.scrollTop -= by;
}

/**
 * The nearest scrolling ancestor of `el` (else the page) and its visible area in the viewport. The scroll padding is not
 * a part of the area: a sticky header is there.
 */
export function scrollPort(el: Element): { scroller: Element | null; top: number; bottom: number } {
  let node = flatParent(el);
  while (node && !(node instanceof HTMLElement && node !== document.body && node !== document.documentElement && scrolls(node))) node = flatParent(node);
  const scroller = node ?? document.scrollingElement;
  if (!scroller) return { scroller, top: 0, bottom: 0 };
  const start = node ? node.getBoundingClientRect().top : 0;
  const style = getComputedStyle(scroller);
  const px = (v: string) => Number.parseFloat(v) || 0;
  return { scroller, top: start + px(style.scrollPaddingTop), bottom: start + scroller.clientHeight - px(style.scrollPaddingBottom) };
}

function flatParent(node: Element): Element | null {
  if (node.assignedSlot) return node.assignedSlot;
  if (node.parentElement) return node.parentElement;
  const root = node.getRootNode();
  return root instanceof ShadowRoot ? root.host : null;
}

function scrolls(el: HTMLElement) {
  if (el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth) return false;
  const style = getComputedStyle(el);
  return /(auto|scroll)/.test(style.overflowY + style.overflowX);
}
