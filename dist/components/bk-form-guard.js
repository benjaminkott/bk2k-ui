import { LitElement, css, html } from "lit";
import { LocalizeController, localeOf, translate } from "../i18n.js";
import { define } from "../internal/define.js";
import { confirmDialog } from "./confirm.js";
import "#bk/i18n/parts/en/components/bk-form-guard.js";
import "#bk/i18n/parts/de/components/bk-form-guard.js";
import "#bk/i18n/parts/load/components/bk-form-guard.js";
function nativeDirty(el) {
  if (el instanceof HTMLInputElement) {
    switch (el.type) {
      case "hidden":
      case "submit":
      case "button":
      case "reset":
      case "image":
        return false;
      case "file":
        return (el.files?.length ?? 0) > 0;
      case "checkbox":
      case "radio":
        return el.checked !== el.defaultChecked;
      default:
        return el.value !== el.defaultValue;
    }
  }
  if (el instanceof HTMLTextAreaElement)
    return el.value !== el.defaultValue;
  if (el instanceof HTMLSelectElement)
    return [...el.options].some((o) => o.selected !== o.defaultSelected);
  return false;
}
function formIsDirty(form) {
  for (const el of form.elements) {
    if (el.localName.includes("-")) {
      if (el.dirty)
        return true;
    } else if (nativeDirty(el))
      return true;
  }
  return false;
}
function guardUnsaved(form, options = {}) {
  let clean = false;
  let armed = false;
  let last = false;
  const isDirty = () => !clean && formIsDirty(form);
  const ask = () => {
    if (options.confirm)
      return options.confirm();
    const locale = localeOf(form);
    return confirmDialog({
      heading: translate(locale, "unsavedHeading"),
      message: translate(locale, "unsavedMessage"),
      confirmLabel: translate(locale, "discardChanges"),
      cancelLabel: translate(locale, "keepEditing"),
      danger: true
    });
  };
  const onUnload = (e) => {
    if (!isDirty())
      return;
    e.preventDefault();
    e.returnValue = "";
  };
  const sync = () => {
    const dirty = isDirty();
    if (dirty && !armed)
      window.addEventListener("beforeunload", onUnload);
    else if (!dirty && armed)
      window.removeEventListener("beforeunload", onUnload);
    armed = dirty;
    if (dirty !== last) {
      last = dirty;
      options.onChange?.(dirty);
    }
  };
  const later = () => setTimeout(sync, 0);
  const onEdit = () => {
    clean = false;
    if (!armed) {
      window.addEventListener("beforeunload", onUnload);
      armed = true;
    }
    later();
  };
  const onSubmit = () => {
    clean = true;
    later();
  };
  form.addEventListener("input", onEdit);
  form.addEventListener("change", onEdit);
  form.addEventListener("submit", onSubmit);
  form.addEventListener("reset", later);
  const navigation = window.navigation;
  const onNavigate = (e) => {
    const n = e;
    if (!isDirty() || !n.cancelable || n.hashChange || n.downloadRequest !== null || n.navigationType === "traverse" || n.navigationType === "reload")
      return;
    n.preventDefault();
    const url = n.destination.url;
    const history = n.navigationType === "replace" ? "replace" : "push";
    void ask().then((discard) => {
      if (!discard)
        return;
      clean = true;
      sync();
      navigation?.navigate(url, { history });
    });
  };
  navigation?.addEventListener("navigate", onNavigate);
  const frame = form.closest("bk-dialog, bk-drawer");
  const onCancel = (e) => {
    if (e.target !== frame || !isDirty())
      return;
    e.preventDefault();
    void ask().then((discard) => {
      if (!discard)
        return;
      clean = true;
      form.reset();
      sync();
      frame?.close("");
    });
  };
  frame?.addEventListener("cancel", onCancel);
  sync();
  return {
    get dirty() {
      return isDirty();
    },
    markClean() {
      clean = true;
      sync();
    },
    destroy() {
      window.removeEventListener("beforeunload", onUnload);
      form.removeEventListener("input", onEdit);
      form.removeEventListener("change", onEdit);
      form.removeEventListener("submit", onSubmit);
      form.removeEventListener("reset", later);
      navigation?.removeEventListener("navigate", onNavigate);
      frame?.removeEventListener("cancel", onCancel);
    }
  };
}
class BkFormGuard extends LitElement {
  static properties = {
    dirty: { type: Boolean, reflect: true },
    heading: {},
    message: {},
    discardLabel: { attribute: "discard-label" },
    keepLabel: { attribute: "keep-label" },
    disabled: { type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  handle;
  watched;
  constructor() {
    super();
    this.dirty = false;
    this.heading = "";
    this.message = "";
    this.discardLabel = "";
    this.keepLabel = "";
    this.disabled = false;
  }
  static styles = css`:host { display: contents; } :host([hidden]) { display: none; }`;
  /** The guarded form. */
  get form() {
    return this.querySelector("form");
  }
  /** Counts the form as saved until the next change. */
  markClean() {
    this.handle?.markClean();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.release();
  }
  release() {
    this.handle?.destroy();
    this.handle = void 0;
    this.watched = void 0;
  }
  /** The form can arrive after the element (markup built later): look again after every update and on slot changes. */
  attach() {
    const form = this.disabled ? null : this.form;
    if (form === this.watched)
      return;
    this.release();
    if (!form)
      return;
    this.watched = form;
    this.handle = guardUnsaved(form, {
      onChange: (dirty) => {
        this.dirty = dirty;
      },
      confirm: () => confirmDialog({
        heading: this.heading || this.i18n.t("unsavedHeading"),
        message: this.message || this.i18n.t("unsavedMessage"),
        confirmLabel: this.discardLabel || this.i18n.t("discardChanges"),
        cancelLabel: this.keepLabel || this.i18n.t("keepEditing"),
        danger: true
      })
    });
  }
  updated(changed) {
    super.updated(changed);
    this.attach();
  }
  render() {
    return html`<slot @slotchange=${() => this.attach()}></slot>`;
  }
}
define("bk-form-guard", BkFormGuard);
export {
  BkFormGuard,
  formIsDirty,
  guardUnsaved
};
//# sourceMappingURL=bk-form-guard.js.map
