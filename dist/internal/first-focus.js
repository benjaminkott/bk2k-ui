function* flatTree(node) {
  for (const child of node.children)
    yield* visit(child);
}
function* visit(el) {
  yield el;
  if (isFormField(el))
    return;
  if (el instanceof HTMLSlotElement) {
    for (const assigned of el.assignedElements({ flatten: true }))
      yield* visit(assigned);
  } else if (el.shadowRoot) {
    yield* flatTree(el.shadowRoot);
  } else {
    yield* flatTree(el);
  }
}
function isFormField(el) {
  if (el instanceof HTMLInputElement)
    return el.type !== "hidden";
  if (el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement)
    return true;
  return el.constructor.formAssociated === true && "validity" in el;
}
function usable(el) {
  return el instanceof HTMLElement && !el.matches(":disabled") && !el.closest("[inert]") && el.checkVisibility();
}
function firstFocusTarget(root) {
  let field = null;
  for (const el of flatTree(root)) {
    if (el.hasAttribute("autofocus") && usable(el))
      return el;
    if (!field && isFormField(el) && usable(el))
      field = el;
  }
  return field;
}
export {
  firstFocusTarget,
  isFormField
};
//# sourceMappingURL=first-focus.js.map
