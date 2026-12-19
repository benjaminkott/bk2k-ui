const ATTRIBUTE = "data-bk-scroll-locked";
const holders = /* @__PURE__ */ new Set();
function lockScroll(holder) {
  const first = !holders.size;
  holders.add(holder);
  if (!first)
    return;
  const root = document.documentElement;
  const gutter = window.innerWidth - root.clientWidth > 0;
  root.setAttribute(ATTRIBUTE, gutter ? "gutter" : "");
}
function unlockScroll(holder) {
  const had = holders.delete(holder);
  if (!had || holders.size)
    return;
  const root = document.documentElement;
  if (!root.hasAttribute(ATTRIBUTE))
    return;
  const { scrollX: x, scrollY: y } = window;
  root.removeAttribute(ATTRIBUTE);
  root.getBoundingClientRect();
  if (window.scrollX !== x || window.scrollY !== y)
    window.scrollTo({ left: x, top: y, behavior: "instant" });
}
export {
  lockScroll,
  unlockScroll
};
//# sourceMappingURL=scroll-lock.js.map
