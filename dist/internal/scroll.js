import { readSoon } from "./layout.js";
function revealInside(el, stop) {
  if (!el)
    return;
  for (let node = flatParent(el); node && node !== stop; node = flatParent(node)) {
    if (!(node instanceof HTMLElement) || !scrolls(node))
      continue;
    const box = node.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const pad = getComputedStyle(node);
    const px = (v) => Number.parseFloat(v) || 0;
    const top = box.top + node.clientTop + px(pad.scrollPaddingTop), left = box.left + node.clientLeft + px(pad.scrollPaddingLeft);
    const bottom = box.top + node.clientTop + node.clientHeight - px(pad.scrollPaddingBottom);
    const right = box.left + node.clientLeft + node.clientWidth - px(pad.scrollPaddingRight);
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
const reveals = /* @__PURE__ */ new WeakMap();
function revealSoon(stop, find) {
  reveals.get(stop)?.();
  reveals.set(stop, readSoon(() => () => {
    reveals.delete(stop);
    if (stop.isConnected)
      revealInside(find(), stop);
  }));
}
function revealAbove(el, bottom) {
  const { scroller, top } = scrollPort(el);
  if (!scroller)
    return;
  const r = el.getBoundingClientRect();
  const by = Math.min(r.bottom - bottom, r.top - top);
  if (by > 0)
    scroller.scrollTop += by;
}
function revealBelow(el, top) {
  const { scroller } = scrollPort(el);
  const by = top - el.getBoundingClientRect().top;
  if (scroller && by > 0)
    scroller.scrollTop -= by;
}
function scrollPort(el) {
  let node = flatParent(el);
  while (node && !(node instanceof HTMLElement && node !== document.body && node !== document.documentElement && scrolls(node)))
    node = flatParent(node);
  const scroller = node ?? document.scrollingElement;
  if (!scroller)
    return { scroller, top: 0, bottom: 0 };
  const start = node ? node.getBoundingClientRect().top : 0;
  const style = getComputedStyle(scroller);
  const px = (v) => Number.parseFloat(v) || 0;
  return { scroller, top: start + px(style.scrollPaddingTop), bottom: start + scroller.clientHeight - px(style.scrollPaddingBottom) };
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
export {
  revealAbove,
  revealBelow,
  revealInside,
  revealSoon,
  scrollPort
};
//# sourceMappingURL=scroll.js.map
