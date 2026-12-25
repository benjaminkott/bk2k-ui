/**
 * The first focus of an overlay. The search goes through the content in the order in which it renders: the light
 * DOM, the open shadow root of each element, and the elements that a slot shows at the place of the slot. So it also
 * finds a field in the shadow root of a component of the app (a settings form that renders `bk-input-text`).
 */

/** The elements under `node` in the order in which they render (the flat tree), across open shadow roots and slots. */
function* flatTree(node: ParentNode): Generator<Element> {
  for (const child of node.children) yield* visit(child);
}

function* visit(el: Element): Generator<Element> {
  yield el;
  // A field is one stop: its own parts (the inner input of a custom field) are not further candidates.
  if (isFormField(el)) return;
  if (el instanceof HTMLSlotElement) {
    // `flatten` also gives the fallback content of a slot that has no assigned elements.
    for (const assigned of el.assignedElements({ flatten: true })) yield* visit(assigned);
  } else if (el.shadowRoot) {
    // The light DOM of a host shows only where its shadow root has a slot for it: the slots above reach it.
    yield* flatTree(el.shadowRoot);
  } else {
    yield* flatTree(el);
  }
}

/**
 * Whether `el` is a form field: a native `input` (not `hidden`), `select` or `textarea`, or a form-associated custom
 * element that has the constraint validation API (`validity`), as a field does. A form-associated button or group
 * without `validity` is not a field.
 */
export function isFormField(el: Element): el is HTMLElement {
  if (el instanceof HTMLInputElement) return el.type !== "hidden";
  if (el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) return true;
  return (el.constructor as { formAssociated?: boolean }).formAssociated === true && "validity" in el;
}

/**
 * Whether the app asks for the first focus on `el`: the `autofocus` attribute or the property. The property of a native
 * element writes the attribute. A field of the library has its own property, which does not write it, and React 19 sets
 * the property.
 */
export function hasAutofocus(el: Element): boolean {
  return el.hasAttribute("autofocus") || (el as HTMLElement).autofocus === true;
}

/** Whether the user can focus `el` now: it is not disabled, not inert and it shows. */
function usable(el: Element): el is HTMLElement {
  return el instanceof HTMLElement && !el.matches(":disabled") && !el.closest("[inert]") && el.checkVisibility();
}

/**
 * The element that takes the first focus in `root`: the first element with `autofocus`, else the first form field that
 * is enabled and visible. Both searches go through open shadow roots and slots in the order in which the content
 * renders. A form field does not search inside itself.
 */
export function firstFocusTarget(root: ParentNode): HTMLElement | null {
  let field: HTMLElement | null = null;
  for (const el of flatTree(root)) {
    if (hasAutofocus(el) && usable(el)) return el;
    if (!field && isFormField(el) && usable(el)) field = el;
  }
  return field;
}

/** The elements in `root` (through open shadow roots and slots) that did not render their last change yet. */
export function pendingElements(root: ParentNode) {
  const found: (Element & { updateComplete: Promise<unknown> })[] = [];
  for (const el of flatTree(root)) {
    const lit = el as Element & { isUpdatePending?: boolean; updateComplete: Promise<unknown> };
    if (lit.isUpdatePending) found.push(lit);
  }
  return found;
}
