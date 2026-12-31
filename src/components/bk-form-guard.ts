import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController, localeOf, translate } from "../i18n.js";
import { define } from "../internal/define.js";
import { confirmDialog } from "./confirm.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-form-guard.js";
import "#bk/i18n/parts/de/components/bk-form-guard.js";
import "#bk/i18n/parts/load/components/bk-form-guard.js";
// end of texts

/** True when a native control differs from the value it started with. */
function nativeDirty(el: Element): boolean {
  if (el instanceof HTMLInputElement) {
    switch (el.type) {
      case "hidden": case "submit": case "button": case "reset": case "image": return false;
      case "file": return (el.files?.length ?? 0) > 0;
      case "checkbox": case "radio": return el.checked !== el.defaultChecked;
      default: return el.value !== el.defaultValue;
    }
  }
  if (el instanceof HTMLTextAreaElement) return el.value !== el.defaultValue;
  if (el instanceof HTMLSelectElement) return [...el.options].some((o) => o.selected !== o.defaultSelected);
  return false;
}

/**
 * True when the user changed a field of the form. Fields of the library answer with their `dirty` state (the
 * value differs from the start value); native controls differ from their default value.
 */
export function formIsDirty(form: HTMLFormElement): boolean {
  for (const el of form.elements) {
    if (el.localName.includes("-")) {
      if ((el as { dirty?: boolean }).dirty) return true;
    } else if (nativeDirty(el)) return true;
  }
  return false;
}

export interface GuardOptions {
  /** Asks the user, resolves to true to discard. Default: `confirmDialog()` with the texts of the library. */
  confirm?: () => Promise<boolean>;
  /** Called when the dirty state changes. */
  onChange?: (dirty: boolean) => void;
}

/** The handle that `guardUnsaved()` returns. */
export interface FormGuardHandle {
  /** The form has unsaved changes. */
  readonly dirty: boolean;
  /** Counts the form as saved until the next change. */
  markClean(): void;
  /** Removes every listener. */
  destroy(): void;
}

/**
 * Warns before the app loses the changes of a form. Without an element: `const guard = guardUnsaved(form)`.
 * `<bk-form-guard>` does the same as an element. While the form is dirty, the guard
 *
 * - sets `beforeunload` (tab close, reload, a link to another site),
 * - asks with `confirmDialog()` before an in-app navigation (the Navigation API `navigate` event, where it exists),
 * - asks before a `bk-dialog` or `bk-drawer` around the form closes by Esc, the backdrop or the close button (the
 *   cancelable `cancel` event). A discard then resets the form.
 *
 * Submit and reset clear the dirty state; the next change sets it again.
 */
export function guardUnsaved(form: HTMLFormElement, options: GuardOptions = {}): FormGuardHandle {
  let clean = false; // submitted or discarded: not dirty until the next input
  let armed = false;
  let last = false;
  const isDirty = () => !clean && formIsDirty(form);
  const ask = () => {
    if (options.confirm) return options.confirm();
    const locale = localeOf(form);
    return confirmDialog({
      heading: translate(locale, "unsavedHeading"), message: translate(locale, "unsavedMessage"),
      confirmLabel: translate(locale, "discardChanges"), cancelLabel: translate(locale, "keepEditing"), danger: true,
    });
  };

  const onUnload = (e: BeforeUnloadEvent) => {
    if (!isDirty()) return;
    e.preventDefault();
    e.returnValue = "";
  };
  // The listener only stays while the form is dirty: a page with a `beforeunload` listener cannot go into the back/forward cache.
  const sync = () => {
    const dirty = isDirty();
    if (dirty && !armed) window.addEventListener("beforeunload", onUnload);
    else if (!dirty && armed) window.removeEventListener("beforeunload", onUnload);
    armed = dirty;
    if (dirty !== last) {
      last = dirty;
      options.onChange?.(dirty);
    }
  };
  // The fields of the library update their `dirty` state after the event: look again in the next task.
  const later = () => setTimeout(sync, 0);
  const onEdit = () => {
    clean = false;
    if (!armed) { window.addEventListener("beforeunload", onUnload); armed = true; }
    later();
  };
  const onSubmit = () => { clean = true; later(); };

  form.addEventListener("input", onEdit);
  form.addEventListener("change", onEdit);
  form.addEventListener("submit", onSubmit);
  form.addEventListener("reset", later);

  const navigation = (window as unknown as { navigation?: EventTarget & { navigate(url: string, o?: object): unknown } }).navigation;
  const onNavigate = (e: Event) => {
    const n = e as Event & { cancelable: boolean; hashChange: boolean; downloadRequest: string | null; navigationType: string; destination: { url: string } };
    if (!isDirty() || !n.cancelable || n.hashChange || n.downloadRequest !== null || n.navigationType === "traverse" || n.navigationType === "reload") return;
    n.preventDefault();
    const url = n.destination.url;
    const history = n.navigationType === "replace" ? "replace" : "push";
    void ask().then((discard) => {
      if (!discard) return;
      clean = true;
      sync();
      navigation?.navigate(url, { history });
    });
  };
  navigation?.addEventListener("navigate", onNavigate);

  const frame = form.closest<HTMLElement & { close(returnValue?: string): void }>("bk-dialog, bk-drawer");
  const onCancel = (e: Event) => {
    if (e.target !== frame || !isDirty()) return;
    e.preventDefault();
    void ask().then((discard) => {
      if (!discard) return;
      clean = true;
      form.reset();
      sync();
      frame?.close("");
    });
  };
  frame?.addEventListener("cancel", onCancel);

  sync();
  return {
    get dirty() { return isDirty(); },
    markClean() { clean = true; sync(); },
    destroy() {
      window.removeEventListener("beforeunload", onUnload);
      form.removeEventListener("input", onEdit);
      form.removeEventListener("change", onEdit);
      form.removeEventListener("submit", onSubmit);
      form.removeEventListener("reset", later);
      navigation?.removeEventListener("navigate", onNavigate);
      frame?.removeEventListener("cancel", onCancel);
    },
  };
}

/**
 * Warns before the changes of the form inside are lost. Behaviour, no surface: the element only wraps a `<form>`.
 *
 * ```html
 * <bk-form-guard>
 *   <form>…</form>
 * </bk-form-guard>
 * ```
 *
 * While a field of the form has a change that the user did not save, the element
 *
 * - asks the browser to warn on tab close, reload and a link to another site (`beforeunload`),
 * - asks with a dialog ("Discard changes?") before an in-app navigation (Navigation API),
 * - asks before a `bk-dialog` or `bk-drawer` that holds it closes by Esc, the backdrop or the close button. A
 *   discard resets the form. A footer button with `data-close` closes the dialog at once: it is an explicit action.
 *
 * Submit and reset clear the state. The element reflects it as the attribute `dirty` and the property `dirty`, so a
 * save bar can enable itself: `bk-form-guard[dirty] ~ …`, or listen to `change` on the form. `heading`, `message`,
 * `discard-label` and `keep-label` replace the texts of the question. For an element that is not in the markup (a form
 * that the app builds), call `guardUnsaved(form)`.
 *
 * @slot - The `<form>` to guard (the first form inside).
 * @tag bk-form-guard
 */
export class BkFormGuard extends BkElement {
  static properties = {
    dirty: { type: Boolean, reflect: true },
    heading: {},
    message: {},
    discardLabel: { attribute: "discard-label" },
    keepLabel: { attribute: "keep-label" },
    disabled: { type: Boolean, reflect: true },
  };

  /** The form has unsaved changes (read-only; reflected). */
  declare dirty: boolean;
  /** Heading of the question (default: i18n `unsavedHeading`). */
  declare heading: string;
  /** Text of the question (default: i18n `unsavedMessage`). */
  declare message: string;
  /** Label of the discard button (default: i18n `discardChanges`). */
  declare discardLabel: string;
  /** Label of the button that keeps the user in the form (default: i18n `keepEditing`). */
  declare keepLabel: string;
  /** Switches the guard off. */
  declare disabled: boolean;

  private i18n = new LocalizeController(this);
  private handle?: FormGuardHandle;
  private watched?: HTMLFormElement;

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

  private release() {
    this.handle?.destroy();
    this.handle = undefined;
    this.watched = undefined;
  }

  /** The form can arrive after the element (markup built later): look again after every update and on slot changes. */
  private attach() {
    const form = this.disabled ? null : this.form;
    if (form === this.watched) return;
    this.release();
    if (!form) return;
    this.watched = form;
    this.handle = guardUnsaved(form, {
      onChange: (dirty) => { this.dirty = dirty; },
      confirm: () => confirmDialog({
        heading: this.heading || this.i18n.t("unsavedHeading"), message: this.message || this.i18n.t("unsavedMessage"),
        confirmLabel: this.discardLabel || this.i18n.t("discardChanges"), cancelLabel: this.keepLabel || this.i18n.t("keepEditing"), danger: true,
      }),
    });
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    this.attach();
  }

  render() {
    return html`<slot @slotchange=${() => this.attach()}></slot>`;
  }
}

define("bk-form-guard", BkFormGuard);

declare global {
  interface HTMLElementTagNameMap { "bk-form-guard": BkFormGuard; }
}
