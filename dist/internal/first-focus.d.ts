/**
 * The first focus of an overlay. The search goes through the content in the order in which it renders: the light
 * DOM, the open shadow root of each element, and the elements that a slot shows at the place of the slot. So it also
 * finds a field in the shadow root of a component of the app (a settings form that renders `bk-input-text`).
 */
/**
 * Whether `el` is a form field: a native `input` (not `hidden`), `select` or `textarea`, or a form-associated custom
 * element that has the constraint validation API (`validity`), as a field does. A form-associated button or group
 * without `validity` is not a field.
 */
export declare function isFormField(el: Element): el is HTMLElement;
/**
 * Whether the app asks for the first focus on `el`: the `autofocus` attribute or the property. The property of a native
 * element writes the attribute. A field of the library has its own property, which does not write it, and React 19 sets
 * the property.
 */
export declare function hasAutofocus(el: Element): boolean;
/**
 * The element that takes the first focus in `root`: the first element with `autofocus`, else the first form field that
 * is enabled and visible. Both searches go through open shadow roots and slots in the order in which the content
 * renders. A form field does not search inside itself.
 */
export declare function firstFocusTarget(root: ParentNode): HTMLElement | null;
/** The elements in `root` (through open shadow roots and slots) that did not render their last change yet. */
export declare function pendingElements(root: ParentNode): (Element & {
    updateComplete: Promise<unknown>;
})[];
//# sourceMappingURL=first-focus.d.ts.map