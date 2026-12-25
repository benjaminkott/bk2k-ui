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
function hasAutofocus(el) {
  return el.hasAttribute("autofocus") || el.autofocus === true;
}
function usable(el) {
  return el instanceof HTMLElement && !el.matches(":disabled") && !el.closest("[inert]") && el.checkVisibility();
}
function firstFocusTarget(root) {
  let field = null;
  for (const el of flatTree(root)) {
    if (hasAutofocus(el) && usable(el))
      return el;
    if (!field && isFormField(el) && usable(el))
      field = el;
  }
  return field;
}
function pendingElements(root) {
  const found = [];
  for (const el of flatTree(root)) {
    const lit = el;
    if (lit.isUpdatePending)
      found.push(lit);
  }
  return found;
}
export {
  firstFocusTarget,
  hasAutofocus,
  isFormField,
  pendingElements
};
//# sourceMappingURL=first-focus.js.map
