import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-alert.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-error-summary.js";
import "#bk/i18n/parts/de/components/bk-error-summary.js";
import "#bk/i18n/parts/load/components/bk-error-summary.js";
// end of texts

type Field = HTMLElement & {
  validity: ValidityState; validationMessage: string; willValidate: boolean;
  name?: string; label?: unknown; labels?: NodeListOf<HTMLLabelElement> | null; type?: string;
};

/** One invalid field of the form. */
export interface ErrorSummaryEntry {
  /** The field; a click on the entry focuses it. */
  field: HTMLElement;
  /** Name of the field: its `label`, its `<label>`, its `aria-label`, else its `name`. */
  label: string;
  /** The validation message of the field. */
  message: string;
}

/** The visible name of a field, without the required marker. */
/** True when the last input of the user in the document was a key press; false after a pointer press or before any input. */
let keyboardInput = false;
let tracking = false;
/** Starts to follow the last input of the user. The summary shows its focus ring only after a key press. */
function trackInput() {
  if (tracking) return;
  tracking = true;
  document.addEventListener("keydown", () => (keyboardInput = true), true);
  document.addEventListener("pointerdown", () => (keyboardInput = false), true);
}

function labelOf(el: Field): string {
  if (typeof el.label === "string" && el.label) return el.label;
  const label = el.labels?.[0];
  if (label) {
    const copy = label.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("[aria-hidden='true']").forEach((n) => n.remove());
    const text = copy.textContent?.replace(/\s*\*\s*$/, "").trim();
    if (text) return text;
  }
  return el.getAttribute("aria-label") || el.name || "";
}

/**
 * Lists the invalid fields of a form after a failed submit, each as a link to its field.
 *
 * The GOV.UK "error summary" pattern. Place it at the top of the form, or anywhere
 * with `for` set to the form's id.
 *
 * ```html
 * <form id="signup">
 *   <bk-error-summary></bk-error-summary>
 *   <bk-input-text name="email" type="email" label="Email" required></bk-input-text>
 *   <bk-button type="submit">Sign up</bk-button>
 * </form>
 * ```
 *
 * A submit attempt fails when the user clicks a submit button or presses Enter in a field, or when the app calls
 * `requestSubmit()` or `reportValidity()` of the form. (`checkValidity()` only answers, as natively.) Then the
 * summary collects every invalid field, shows itself and takes focus, so screen readers read the heading and
 * the list. It shows the focus ring only when a key press caused the submit (Enter in a field), not after a
 * click. A single field that reports itself (for example `reportValidity()` on blur) does not open the summary
 * and does not move focus. An open summary only updates its list. The summary replaces the browser bubble on
 * native fields. Fields of the library still show their message inline. While the user corrects the fields,
 * the list updates. When every field is valid, the summary hides. A successful submit or a reset clears it.
 *
 * Server-side errors: the app sets them with `setCustomValidity()` on the fields and calls `report()`. The
 * default slot adds content below the list (for example an error that belongs to no field).
 *
 * It renders a `<bk-alert tone="danger">`. Use the `--bk-alert-*` tokens to style it.
 *
 * i18n keys: errorSummaryHeading (default heading), errorSummaryEntry (text of an entry).
 *
 * @slot - More content below the list. The summary also shows when only this slot has content.
 * @csspart alert - The `<bk-alert>`.
 * @csspart list - The list of entries.
 * @csspart link - The link of an entry.
 * @cssprop --bk-error-summary-gap - Space between the entries (default --bk-space-1).
 * @cssprop --bk-error-summary-link-fg - Colour of the links (default --bk-danger-text).
 * @cssprop --bk-alert-* - Look of the box, see `<bk-alert>`.
 *
 * @tag bk-error-summary
 */
export class BkErrorSummary extends BkElement {
  static properties = {
    htmlFor: { attribute: "for" },
    heading: {},
    level: { type: Number },
    entries: { state: true },
  };

  /** Id of the form to watch. Unset: the closest `<form>` around the summary. */
  declare htmlFor: string;
  /** Heading text (default: i18n `errorSummaryHeading`, "There is a problem"). */
  declare heading: string;
  /** Level of the heading (1-6, default 2). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;
  /** The invalid fields shown now. */
  declare entries: ErrorSummaryEntry[];

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private readonly internals: ElementInternals;
  private watched: HTMLFormElement | null = null;
  private pending = 0;
  private focusPending = false;
  /** Set while a submit attempt of the watched form runs: only then do `invalid` events open the summary. */
  private attempt = false;
  private attemptTimer = 0;
  /** Form methods this summary wrapped on the watched form instance (removed on unwatch). */
  private wrapped: string[] = [];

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
  get form(): HTMLFormElement | null {
    if (this.htmlFor) {
      const el = (this.getRootNode() as Document | ShadowRoot).getElementById?.(this.htmlFor);
      return el instanceof HTMLFormElement ? el : null;
    }
    return this.closest("form");
  }

  connectedCallback() {
    super.connectedCallback();
    trackInput();
    this.watch();
    // The parser possibly has not reached a form after the summary yet.
    if (!this.watched && document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => this.watch(), { once: true });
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

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("htmlFor") && this.isConnected) this.watch();
    const heading = this.heading || this.i18n.t("errorSummaryHeading");
    this.internals.ariaLabel = heading;
    const empty = !this.entries.length && !this.slots.has("");
    empty ? this.internals.states.add("empty") : this.internals.states.delete("empty");
  }

  /**
   * Focuses the summary. The summary gets `tabindex="-1"` only for this focus and removes it when the focus leaves:
   * the element has no attribute that the app did not write until the summary opens.
   */
  focus(options?: FocusOptions) {
    if (!this.hasAttribute("tabindex")) {
      this.setAttribute("tabindex", "-1");
      this.addEventListener("blur", () => this.removeAttribute("tabindex"), { once: true });
    }
    super.focus(options);
  }

  protected updated() {
    if (this.focusPending) {
      this.focusPending = false;
      if (this.entries.length) {
        // A key press (Enter in a field) shows the focus ring. A click or a check of the page on load does not:
        // the summary is already the most prominent element of the page.
        keyboardInput ? this.internals.states.add("key-focus") : this.internals.states.delete("key-focus");
        this.focus({ preventScroll: true, focusVisible: keyboardInput } as FocusOptions);
        this.scrollIntoView({ block: "nearest" }); // structure-ok: once, after a submit with errors
      }
    }
  }

  private watch() {
    const form = this.form;
    if (form === this.watched) return;
    this.unwatch();
    this.watched = form;
    if (!form) return;
    form.addEventListener("invalid", this.onInvalid, true);
    form.addEventListener("click", this.onClick, true);
    form.addEventListener("keydown", this.onKeydown, true);
    form.addEventListener("input", this.onEdit);
    form.addEventListener("change", this.onEdit);
    form.addEventListener("submit", this.onSubmit);
    form.addEventListener("reset", this.onReset);
    // requestSubmit() and reportValidity() fire no event before `invalid`: wrap them on this instance.
    for (const key of ["requestSubmit", "reportValidity"] as const) {
      if (Object.prototype.hasOwnProperty.call(form, key)) continue;
      const original = HTMLFormElement.prototype[key] as (...args: unknown[]) => unknown;
      Object.defineProperty(form, key, {
        configurable: true, writable: true,
        value: (...args: unknown[]) => {
          const before = this.attempt;
          this.attempt = true;
          try {
            return original.apply(form, args);
          } finally {
            this.attempt = before;
          }
        },
      });
      this.wrapped.push(key);
    }
  }

  private unwatch() {
    const form = this.watched;
    if (!form) return;
    form.removeEventListener("invalid", this.onInvalid, true);
    form.removeEventListener("click", this.onClick, true);
    form.removeEventListener("keydown", this.onKeydown, true);
    form.removeEventListener("input", this.onEdit);
    form.removeEventListener("change", this.onEdit);
    form.removeEventListener("submit", this.onSubmit);
    form.removeEventListener("reset", this.onReset);
    for (const key of this.wrapped) delete (form as unknown as Record<string, unknown>)[key];
    this.wrapped = [];
    this.watched = null;
  }

  /** The invalid fields of the form, in document order; radios of one name count once. */
  private collect(): ErrorSummaryEntry[] {
    const form = this.watched ?? this.form;
    if (!form) return [];
    const names = new Set<string>();
    const entries: ErrorSummaryEntry[] = [];
    for (const el of form.elements as unknown as Iterable<Field>) {
      if (!el.willValidate || el.validity?.valid !== false) continue;
      if (el.type === "radio" && el.name) {
        if (names.has(el.name)) continue;
        names.add(el.name);
      }
      entries.push({ field: el, label: labelOf(el), message: el.validationMessage });
    }
    return entries;
  }

  /** Runs `fn` once after the current task: the fields have updated their validity by then. */
  private later(fn: () => void) {
    clearTimeout(this.pending);
    this.pending = window.setTimeout(fn);
  }

  /** Marks a submit attempt until the end of the current task (the `invalid` events fire in it). */
  private markAttempt() {
    this.attempt = true;
    clearTimeout(this.attemptTimer);
    this.attemptTimer = window.setTimeout(() => (this.attempt = false));
  }

  /** A click on a submit button (native `<button>`, `<input type=submit|image>`, `<bk-button type=submit>`). */
  private onClick = (e: Event) => {
    for (const el of e.composedPath()) {
      if (el === this.watched || !(el instanceof HTMLElement)) break;
      const type = el instanceof HTMLInputElement || el instanceof HTMLButtonElement ? el.type : el.getAttribute("type");
      if (type === "submit" || (type === "image" && el instanceof HTMLInputElement)) {
        this.markAttempt();
        return;
      }
    }
  };

  /** Enter in a field submits the form (implicit submission); not in a text area or editable content. */
  private onKeydown = (e: KeyboardEvent) => {
    if (e.key !== "Enter" || e.isComposing) return;
    const origin = e.composedPath()[0];
    if (origin instanceof HTMLTextAreaElement || (origin instanceof HTMLElement && origin.isContentEditable)) return;
    this.markAttempt();
  };

  private onInvalid = (e: Event) => {
    if (!this.attempt) {
      // One field reported itself (for example reportValidity() on blur): no summary, no focus move. An open summary updates.
      this.onEdit();
      return;
    }
    // The summary is the message: no browser bubble on native fields.
    e.preventDefault();
    this.later(() => {
      this.entries = this.collect();
      this.focusPending = true;
    });
  };

  private onEdit = () => {
    if (this.entries.length) this.later(() => (this.entries = this.collect()));
  };

  private onSubmit = () => {
    clearTimeout(this.pending);
    this.entries = [];
  };

  private onReset = () => {
    clearTimeout(this.pending);
    this.entries = [];
  };

  private go(e: Event, field: HTMLElement) {
    e.preventDefault();
    field.focus();
  }

  render() {
    const heading = this.heading || this.i18n.t("errorSummaryHeading");
    return html`<bk-alert part="alert" tone="danger" heading=${heading} level=${this.level}>
      <ul part="list">${this.entries.map((x) => html`<li><a part="link" href=${x.field.id ? `#${x.field.id}` : "#"}
        @click=${(e: Event) => this.go(e, x.field)}>${x.label ? this.i18n.t("errorSummaryEntry", { label: x.label, message: x.message }) : x.message}</a></li>`)}</ul>
      <slot></slot>
    </bk-alert>`;
  }
}

define("bk-error-summary", BkErrorSummary);

declare global {
  interface HTMLElementTagNameMap { "bk-error-summary": BkErrorSummary; }
}
