/**
 * Scrolls an element into view inside the scroll containers of one component, never the page.
 *
 * `el.scrollIntoView()` scrolls every scrolling ancestor, the document too: a listbox that shows
 * its selected option on the first render moves the whole page to it. This helper walks up the
 * flat tree (slots and shadow roots included) from `el` to `stop`, the host of the component, and
 * scrolls only the containers on that way, by the least distance ("nearest"). A list that does not
 * scroll moves nothing.
 */
export function revealInside(el, stop) {
    if (!el)
        return;
    for (let node = flatParent(el); node && node !== stop; node = flatParent(node)) {
        if (!(node instanceof HTMLElement) || !scrolls(node))
            continue;
        const box = node.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        // The scroll port is the padding box: the border does not scroll.
        const top = box.top + node.clientTop, left = box.left + node.clientLeft;
        const bottom = top + node.clientHeight, right = left + node.clientWidth;
        if (r.top < top)
            node.scrollTop -= top - r.top;
        else if (r.bottom > bottom)
            node.scrollTop += Math.min(r.bottom - bottom, r.top - top);
        if (r.left < left)
            node.scrollLeft -= left - r.left;
        else if (r.right > right)
            node.scrollLeft += Math.min(r.right - right, r.left - left);
    }
}
function flatParent(node) {
    if (node.assignedSlot)
        return node.assignedSlot;
    if (node.parentElement)
        return node.parentElement;
    const root = node.getRootNode();
    return root instanceof ShadowRoot ? root.host : null;
}
function scrolls(el) {
    if (el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth)
        return false;
    const style = getComputedStyle(el);
    return /(auto|scroll)/.test(style.overflowY + style.overflowX);
}
//# sourceMappingURL=scroll.js.map