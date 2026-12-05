const ATTRIBUTE = "data-bk-scroll-locked";
const holders = /* @__PURE__ */ new Set();
function lockScroll(holder) {
  holders.add(holder);
  document.documentElement.setAttribute(ATTRIBUTE, "");
}
function unlockScroll(holder) {
  holders.delete(holder);
  if (!holders.size)
    document.documentElement.removeAttribute(ATTRIBUTE);
}
export {
  lockScroll,
  unlockScroll
};
//# sourceMappingURL=scroll-lock.js.map
