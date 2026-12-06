const DRAG_THRESHOLD = 4;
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
export {
  DRAG_THRESHOLD,
  EDITABLE,
  INTERACTIVE,
  preventEvent,
  suppressClick
};
//# sourceMappingURL=drag.js.map
