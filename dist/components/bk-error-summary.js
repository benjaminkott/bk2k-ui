import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-alert.js";
import "#bk/i18n/parts/en/components/bk-error-summary.js";
import "#bk/i18n/parts/de/components/bk-error-summary.js";
import "#bk/i18n/parts/load/components/bk-error-summary.js";
let keyboardInput = false;
let tracking = false;
function trackInput() {
  if (tracking)
    return;
  tracking = true;
  document.addEventListener("keydown", () => keyboardInput = true, true);
  document.addEventListener("pointerdown", () => keyboardInput = false, true);
}
function labelOf(el) {
  if (typeof el.label === "string" && el.label)
    return el.label;
  const label = el.labels?.[0];
  if (label) {
    const copy = label.cloneNode(true);
    copy.querySelectorAll("[aria-hidden='true']").forEach((n) => n.remove());
    const text = copy.textContent?.replace(/\s*\*\s*$/, "").trim();
    if (text)
      return text;
  }
  return el.getAttribute("aria-label") || el.name || "";
}
class BkErrorSummary extends LitElement {
  static properties = {
    htmlFor: { attribute: "for" },
    heading: {},
    level: { type: Number },
    entries: { state: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  internals;
  watched = null;
  pending = 0;
  focusPending = false;
  /** Set while a submit attempt of the watched form runs: only then do `invalid` events open the summary. */
  attempt = false;
  attemptTimer = 0;
  /** Form methods this summary wrapped on the watched form instance (removed on unwatch). */
  wrapped = [];
  constructor() {
    super();
    this.internals = this.attachInternals();
    this.internals.role = "group";
    this.htmlFor = "";
    this.heading = "";
    this.level = 2;
    this.entries = [];
  }
  static styles = [base, css`
    :host { display: block; outline: none; }
    :host(:state(empty)) { display: none; }
    :host(:focus-visible:state(key-focus)) bk-alert::part(base) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    ul { display: grid; gap: var(--bk-error-summary-gap, var(--bk-space-1)); margin: 0; padding-inline-start: var(--bk-space-4); }
    ul:empty { display: none; }
    a {
      color: var(--bk-error-summary-link-fg, var(--bk-danger-text));
      text-decoration: underline; text-underline-offset: 0.15em; border-radius: var(--bk-radius-xs);
    }
    @media (hover: hover) { a:hover { text-decoration-thickness: 2px; } }
    a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `];
  /** The form whose fields the summary lists. */
  get form() {
    if (this.htmlFor) {
      const el = this.getRootNode().getElementById?.(this.htmlFor);
      return el instanceof HTMLFormElement ? el : null;
    }
    return this.closest("form");
  }
  connectedCallback() {
    super.connectedCallback();
    trackInput();
    this.watch();
    if (!this.watched && document.readyState === "loading")
      document.addEventListener("DOMContentLoaded", () => this.watch(), { once: true });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.unwatch();
  }
  /**
   * Lists the invalid fields of the form now, without a submit (for example after server-side validation
   * with `setCustomValidity()`). Fires no `invalid` events. Returns the number of entries.
   */
  report() {
    this.entries = this.collect();
    return this.entries.length;
  }
  /** Empties and hides the summary. */
  clear() {
    this.entries = [];
  }
  willUpdate(changed) {
    if (changed.has("htmlFor") && this.isConnected)
      this.watch();
    const heading = this.heading || this.i18n.t("errorSummaryHeading");
    this.internals.ariaLabel = heading;
    const empty = !this.entries.length && !this.slots.has("");
    empty ? this.internals.states.add("empty") : this.internals.states.delete("empty");
  }
  /**
   * Focuses the summary. The summary gets `tabindex="-1"` only for this focus and removes it when the focus leaves:
   * the element has no attribute that the app did not write until the summary opens.
   */
  focus(options) {
    if (!this.hasAttribute("tabindex")) {
      this.setAttribute("tabindex", "-1");
      this.addEventListener("blur", () => this.removeAttribute("tabindex"), { once: true });
    }
    super.focus(options);
  }
  updated() {
    if (this.focusPending) {
      this.focusPending = false;
      if (this.entries.length) {
        keyboardInput ? this.internals.states.add("key-focus") : this.internals.states.delete("key-focus");
        this.focus({ preventScroll: true, focusVisible: keyboardInput });
        this.scrollIntoView({ block: "nearest" });
      }
    }
  }
  watch() {
    const form = this.form;
    if (form === this.watched)
      return;
    this.unwatch();
    this.watched = form;
    if (!form)
      return;
    form.addEventListener("invalid", this.onInvalid, true);
    form.addEventListener("click", this.onClick, true);
    form.addEventListener("keydown", this.onKeydown, true);
    form.addEventListener("input", this.onEdit);
    form.addEventListener("change", this.onEdit);
    form.addEventListener("submit", this.onSubmit);
    form.addEventListener("reset", this.onReset);
    for (const key of ["requestSubmit", "reportValidity"]) {
      if (Object.prototype.hasOwnProperty.call(form, key))
        continue;
      const original = HTMLFormElement.prototype[key];
      Object.defineProperty(form, key, {
        configurable: true,
        writable: true,
        value: (...args) => {
          const before = this.attempt;
          this.attempt = true;
          try {
            return original.apply(form, args);
          } finally {
            this.attempt = before;
          }
        }
      });
      this.wrapped.push(key);
    }
  }
  unwatch() {
    const form = this.watched;
    if (!form)
      return;
    form.removeEventListener("invalid", this.onInvalid, true);
    form.removeEventListener("click", this.onClick, true);
    form.removeEventListener("keydown", this.onKeydown, true);
    form.removeEventListener("input", this.onEdit);
    form.removeEventListener("change", this.onEdit);
    form.removeEventListener("submit", this.onSubmit);
    form.removeEventListener("reset", this.onReset);
    for (const key of this.wrapped)
      delete form[key];
    this.wrapped = [];
    this.watched = null;
  }
  /** The invalid fields of the form, in document order; radios of one name count once. */
  collect() {
    const form = this.watched ?? this.form;
    if (!form)
      return [];
    const names = /* @__PURE__ */ new Set();
    const entries = [];
    for (const el of form.elements) {
      if (!el.willValidate || el.validity?.valid !== false)
        continue;
      if (el.type === "radio" && el.name) {
        if (names.has(el.name))
          continue;
        names.add(el.name);
      }
      entries.push({ field: el, label: labelOf(el), message: el.validationMessage });
    }
    return entries;
  }
  /** Runs `fn` once after the current task: the fields have updated their validity by then. */
  later(fn) {
    clearTimeout(this.pending);
    this.pending = window.setTimeout(fn);
  }
  /** Marks a submit attempt until the end of the current task (the `invalid` events fire in it). */
  markAttempt() {
    this.attempt = true;
    clearTimeout(this.attemptTimer);
    this.attemptTimer = window.setTimeout(() => this.attempt = false);
  }
  /** A click on a submit button (native `<button>`, `<input type=submit|image>`, `<bk-button type=submit>`). */
  onClick = (e) => {
    for (const el of e.composedPath()) {
      if (el === this.watched || !(el instanceof HTMLElement))
        break;
      const type = el instanceof HTMLInputElement || el instanceof HTMLButtonElement ? el.type : el.getAttribute("type");
      if (type === "submit" || type === "image" && el instanceof HTMLInputElement) {
        this.markAttempt();
        return;
      }
    }
  };
  /** Enter in a field submits the form (implicit submission); not in a text area or editable content. */
  onKeydown = (e) => {
    if (e.key !== "Enter" || e.isComposing)
      return;
    const origin = e.composedPath()[0];
    if (origin instanceof HTMLTextAreaElement || origin instanceof HTMLElement && origin.isContentEditable)
      return;
    this.markAttempt();
  };
  onInvalid = (e) => {
    if (!this.attempt) {
      this.onEdit();
      return;
    }
    e.preventDefault();
    this.later(() => {
      this.entries = this.collect();
      this.focusPending = true;
    });
  };
  onEdit = () => {
    if (this.entries.length)
      this.later(() => this.entries = this.collect());
  };
  onSubmit = () => {
    clearTimeout(this.pending);
    this.entries = [];
  };
  onReset = () => {
    clearTimeout(this.pending);
    this.entries = [];
  };
  go(e, field) {
    e.preventDefault();
    field.focus();
  }
  render() {
    const heading = this.heading || this.i18n.t("errorSummaryHeading");
    return html`<bk-alert part="alert" tone="danger" heading=${heading} level=${this.level}>
      <ul part="list">${this.entries.map((x) => html`<li><a part="link" href=${x.field.id ? `#${x.field.id}` : "#"}
        @click=${(e) => this.go(e, x.field)}>${x.label ? this.i18n.t("errorSummaryEntry", { label: x.label, message: x.message }) : x.message}</a></li>`)}</ul>
      <slot></slot>
    </bk-alert>`;
  }
}
define("bk-error-summary", BkErrorSummary);
export {
  BkErrorSummary
};
//# sourceMappingURL=bk-error-summary.js.map
