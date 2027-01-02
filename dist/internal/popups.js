let shown = [];
const open = (ref) => !!ref.deref()?.matches(":popover-open");
function notePopup(popup) {
  shown = [...shown.filter(open), new WeakRef(popup)];
}
function popupOpen() {
  shown = shown.filter(open);
  return shown.some((ref) => ref.deref().popover === "auto");
}
export {
  notePopup,
  popupOpen
};
//# sourceMappingURL=popups.js.map
