const SUBMIT_BUTTON = /* @__PURE__ */ Symbol.for("bk.submitButton");
const isCustomSubmit = (el) => typeof el[SUBMIT_BUTTON] === "function" && el[SUBMIT_BUTTON]() !== null;
const isNativeSubmit = (el) => el instanceof HTMLButtonElement && el.type === "submit" || el instanceof HTMLInputElement && (el.type === "submit" || el.type === "image");
function defaultButton(form) {
  for (const el of form.elements) {
    if (isNativeSubmit(el) || isCustomSubmit(el))
      return el;
  }
  return null;
}
function disabled(button) {
  if (isNativeSubmit(button))
    return button.matches(":disabled");
  return isCustomSubmit(button) ? button[SUBMIT_BUTTON]() === true : true;
}
function submitImplicitly(form) {
  if (!form || !form.isConnected)
    return;
  const button = defaultButton(form);
  if (!button) {
    form.requestSubmit();
    return;
  }
  if (!disabled(button))
    button.click();
}
const waiting = /* @__PURE__ */ new WeakMap();
function submitOnEnter(e, form) {
  waiting.set(e, e.defaultPrevented);
  if (form)
    setTimeout(() => waiting.has(e) && submitImplicitly(form));
}
function takeEnter(e) {
  if (e.defaultPrevented && !waiting.get(e))
    return false;
  waiting.delete(e);
  e.preventDefault();
  return true;
}
const IMPLICIT = /* @__PURE__ */ new Set(["text", "search", "url", "tel", "email", "password", "date", "month", "week", "time", "datetime-local", "number"]);
function onNativeKeydown(e) {
  if (e.key !== "Enter" || e.defaultPrevented || e.isComposing)
    return;
  const input = e.composedPath()[0];
  if (!(input instanceof HTMLInputElement) || !IMPLICIT.has(input.type))
    return;
  const form = input.form;
  if (!form)
    return;
  const button = defaultButton(form);
  if (!button || !isCustomSubmit(button))
    return;
  e.preventDefault();
  if (!disabled(button))
    setTimeout(() => button.isConnected && button.click());
}
let listening = false;
function listenForImplicitSubmission() {
  if (listening || typeof document === "undefined")
    return;
  listening = true;
  document.addEventListener("keydown", onNativeKeydown);
}
export {
  SUBMIT_BUTTON,
  defaultButton,
  listenForImplicitSubmission,
  submitImplicitly,
  submitOnEnter,
  takeEnter
};
//# sourceMappingURL=submit.js.map
