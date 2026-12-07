function composes(type) {
  return type !== "change";
}
function emit(el, type) {
  return el.dispatchEvent(new Event(type, { bubbles: true, composed: composes(type) }));
}
function emitDetail(el, type, detail, cancelable = false) {
  return el.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: composes(type), cancelable }));
}
function emitLifecycle(el, type, cancelable = false) {
  return el.dispatchEvent(new Event(type, { cancelable }));
}
function emitToggle(el, open) {
  return el.dispatchEvent(new ToggleEvent("toggle", { oldState: open ? "closed" : "open", newState: open ? "open" : "closed" }));
}
export {
  emit,
  emitDetail,
  emitLifecycle,
  emitToggle
};
//# sourceMappingURL=events.js.map
