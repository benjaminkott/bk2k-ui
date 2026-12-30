// Implicit submission and the default button of a form.
//
// The browser uses only a native submit button as the default button of a form. A `<bk-button type="submit">` is a
// form-associated custom element, so the browser does not see it: Enter in a field does not click it, and a disabled
// one does not block Enter. The functions here give the element the role of a default button: the first submit
// button of the form in tree order, native or not.

/** The key of the method that tells whether a form-associated element is a submit button, and whether it is disabled. */
export const SUBMIT_BUTTON = Symbol.for("bk.submitButton");

/** A form-associated element that can be the default button of its form (`bk-button type="submit"`). */
export interface CustomSubmitButton extends HTMLElement {
  /** `null`: the element is not a submit button now. `true`: it is a submit button that is disabled. */
  [SUBMIT_BUTTON](): boolean | null;
}

const isCustomSubmit = (el: Element): el is CustomSubmitButton =>
  typeof (el as Partial<CustomSubmitButton>)[SUBMIT_BUTTON] === "function" && (el as CustomSubmitButton)[SUBMIT_BUTTON]() !== null;

const isNativeSubmit = (el: Element): el is HTMLButtonElement | HTMLInputElement =>
  (el instanceof HTMLButtonElement && el.type === "submit") || (el instanceof HTMLInputElement && (el.type === "submit" || el.type === "image"));

/** The default button of the form: its first submit button in tree order, native or a `bk-button type="submit"`. */
export function defaultButton(form: HTMLFormElement): HTMLElement | null {
  for (const el of form.elements) {
    if (isNativeSubmit(el) || isCustomSubmit(el)) return el as HTMLElement;
  }
  return null;
}

/** Whether a native submit button or a custom submit button is disabled (attribute, disabled fieldset, `loading`). */
function disabled(button: HTMLElement): boolean {
  if (isNativeSubmit(button)) return button.matches(":disabled");
  return isCustomSubmit(button) ? button[SUBMIT_BUTTON]() === true : true;
}

/**
 * Implicit submission from a field of the library (Enter in a single-line field), as the browser does it for a native
 * field. A form with a default button clicks it, so the form submits with that button as the submitter. A disabled
 * default button blocks the submission. A form without a submit button submits.
 *
 * Call it after the field fired its own `change` (a task later, as the existing fields do).
 */
export function submitImplicitly(form: HTMLFormElement | null | undefined): void {
  if (!form || !form.isConnected) return;
  const button = defaultButton(form);
  if (!button) { form.requestSubmit(); return; }
  if (!disabled(button)) button.click();
}

/** The Enter keys that wait to submit a form. The value: the field cancelled the default action of the key itself. */
const waiting = new WeakMap<Event, boolean>();

/**
 * Enter in a single-line field of the library: implicit submission a task later, after the browser fired `change`. A
 * container around the field can take the key before (`takeEnter()`). Call it after the field cancelled the key itself.
 */
export function submitOnEnter(e: KeyboardEvent, form: HTMLFormElement | null | undefined): void {
  waiting.set(e, e.defaultPrevented);
  if (form) setTimeout(() => waiting.has(e) && submitImplicitly(form));
}

/**
 * A container takes the Enter key of a field in it, for example `bk-table` to go to the next row: no form submits.
 * False when the key already has a use: a list picked an option, a handler of the app cancelled it.
 */
export function takeEnter(e: KeyboardEvent): boolean {
  if (e.defaultPrevented && !waiting.get(e)) return false;
  waiting.delete(e);
  e.preventDefault();
  return true;
}

/** The types of a native `<input>` where Enter is implicit submission. */
const IMPLICIT = new Set(["text", "search", "url", "tel", "email", "password", "date", "month", "week", "time", "datetime-local", "number"]);

/**
 * Enter in a native field of a form whose default button is a `bk-button`: the browser does not know that button.
 * The listener stops the native implicit submission and does it with the `bk-button`.
 * A native submit button before it in tree order stays the default button, and the browser handles Enter.
 */
function onNativeKeydown(e: KeyboardEvent) {
  if (e.key !== "Enter" || e.defaultPrevented || e.isComposing) return;
  const input = e.composedPath()[0];
  if (!(input instanceof HTMLInputElement) || !IMPLICIT.has(input.type)) return;
  const form = input.form;
  if (!form) return;
  const button = defaultButton(form);
  if (!button || !isCustomSubmit(button)) return;
  e.preventDefault();
  if (!disabled(button)) setTimeout(() => button.isConnected && button.click());
}

let listening = false;

/**
 * Starts the listener for Enter in native fields, once for the document. A `bk-button type="submit"` calls it when it
 * connects. The listener writes nothing into the DOM.
 */
export function listenForImplicitSubmission(): void {
  if (listening || typeof document === "undefined") return;
  listening = true;
  document.addEventListener("keydown", onNativeKeydown);
}
