const DRAG_THRESHOLD = 4;
const TOUCH_SLOP = 8;
const LONG_PRESS = 300;
const EDGE = 48;
const SPEED = 18;
const EDITABLE = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";
const INTERACTIVE = `a[href], button, summary, label, ${EDITABLE}, [role=button], [role=link], [role=menuitem], [role=checkbox], [role=switch], [role=tab], [role=slider], [role=textbox]`;
function preventEvent(e) {
  e.preventDefault();
}
function stopClick(e) {
  e.preventDefault();
  e.stopPropagation();
  window.removeEventListener("click", stopClick, true);
}
function suppressClick() {
  window.addEventListener("click", stopClick, true);
  setTimeout(() => window.removeEventListener("click", stopClick, true), 0);
}
function scrollParents(el) {
  const out = [];
  let n = el;
  while (n) {
    n = n.assignedSlot ?? n.parentNode ?? null;
    if (n instanceof ShadowRoot)
      n = n.host;
    if (!(n instanceof Element) || n === document.documentElement || n === document.body)
      break;
    const s = getComputedStyle(n);
    if (/(auto|scroll|overlay)/.test(s.overflowY + s.overflowX))
      out.push(n);
  }
  if (document.scrollingElement)
    out.push(document.scrollingElement);
  return out;
}
const edgeSpeed = (distance) => distance < EDGE ? Math.ceil(SPEED * (1 - Math.max(distance, 0) / EDGE)) : 0;
function autoScroll(scrollers, x, y) {
  for (const s of scrollers) {
    const page = s === document.scrollingElement;
    const r = page ? { top: 0, left: 0, bottom: innerHeight, right: innerWidth } : s.getBoundingClientRect();
    if (!page && (x < r.left || x > r.right || y < r.top || y > r.bottom))
      continue;
    const dy = edgeSpeed(r.bottom - y) - edgeSpeed(y - r.top);
    const dx = edgeSpeed(r.right - x) - edgeSpeed(x - r.left);
    const canY = dy > 0 && s.scrollTop + s.clientHeight < s.scrollHeight || dy < 0 && s.scrollTop > 0;
    const canX = dx > 0 && s.scrollLeft + s.clientWidth < s.scrollWidth || dx < 0 && s.scrollLeft > 0;
    if (canY || canX) {
      s.scrollBy(canX ? dx : 0, canY ? dy : 0);
      return;
    }
  }
}
export {
  DRAG_THRESHOLD,
  EDITABLE,
  INTERACTIVE,
  LONG_PRESS,
  TOUCH_SLOP,
  autoScroll,
  edgeSpeed,
  preventEvent,
  scrollParents,
  suppressClick
};
//# sourceMappingURL=drag.js.map
