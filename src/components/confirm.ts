import { html, nothing, render } from "lit";
import { styleMap } from "../internal/style-map.js";
import { localeOf, translate } from "../i18n.js";
import "./bk-alert.js";
import "./bk-button.js";
import "./bk-icon-tile.js";
import type { BkInputText } from "./bk-input-text.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import type { BkDialog, DialogCloseDetail } from "./bk-dialog.js";
import "./bk-dialog.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/close.js";
import "../icons/set/warning.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/confirm.js";
import "#bk/i18n/parts/de/components/confirm.js";
import "#bk/i18n/parts/load/components/confirm.js";
// end of texts

export interface ConfirmOptions {
  heading: string;
  /** Body text under the heading. A blank line starts a new paragraph, a line break stays one. A word that is longer than the line breaks. */
  message?: string;
  /** Icon before the heading, in a tile (default for `danger`: `warning`). */
  icon?: string;
  /** Confirm button label (default: i18n `confirm`). */
  confirmLabel?: string;
  /** Cancel button label (default: i18n `cancel`). */
  cancelLabel?: string;
  /** Styles the confirm button as destructive and opens an alert dialog (`role="alertdialog"`): focus starts on Cancel and a click on the backdrop does not dismiss it. */
  danger?: boolean;
  /**
   * An async action that the confirm button starts. While it runs, the confirm button shows `loading`, Cancel is disabled,
   * and Esc, the backdrop and the close button do not dismiss the dialog. When the action fulfils, the dialog closes and
   * the promise resolves to true. When it rejects, the dialog stays open and shows the error message in a `bk-alert`
   * (the message "Cannot complete the action." if the error has no message). The user can try again or cancel.
   */
  action?: () => Promise<unknown>;
}

export interface ChooseOptions extends ConfirmOptions {
  /** Further answers, shown between Cancel and the confirm button. */
  choices: { value: string; label: string; icon?: string }[];
}

/** The icon tile before the heading, if any. */
function icon(o: Pick<ConfirmOptions, "icon" | "danger">) {
  const name = o.icon ?? (o.danger ? "warning" : undefined);
  return name ? html`<bk-icon-tile slot="start" icon=${name} tone=${o.danger ? "danger" : "neutral"}></bk-icon-tile>` : nothing;
}

/** The message as paragraphs: a blank line starts a new one, a single line break stays. A word longer than the line (a key, a path) breaks. */
function message(text: string | undefined) {
  if (!text) return nothing;
  const paragraphs = text.trim().split(/\n\s*\n/);
  return html`<bk-stack>${paragraphs.map((p) => html`<p style=${styleMap({ margin: "0", overflowWrap: "anywhere" })}>${p.split("\n").map((line, i) => (i ? html`<br>${line}` : line))}</p>`)}</bk-stack>`;
}

/**
 * Asks a yes/no question in a `<bk-dialog>` and resolves to true when confirmed. Composed from
 * `<bk-dialog>` and `<bk-button>`, so it picks up every token override of those.
 *
 *   if (await confirmDialog({ heading: "Delete project?", message: "This cannot be undone.", danger: true, confirmLabel: "Delete" })) { ... }
 *
 * With `action`, the dialog runs the async action on confirm and stays open until it fulfils (see `ConfirmOptions.action`):
 *
 *   await confirmDialog({ heading: "Delete project?", danger: true, confirmLabel: "Delete", action: () => api.deleteProject(id) });
 *
 * Focus: with `danger`, the focus starts on Cancel (the safe answer); otherwise on the confirm button. The focus does not
 * change the answer: Enter activates the focused button, as in a native dialog.
 */
export function confirmDialog(o: ConfirmOptions): Promise<boolean> {
  const host = document.createElement("div");
  const locale = localeOf(document.body);
  document.body.append(host);
  let pending = false;
  let error = "";
  const view = () => html`<bk-dialog size="sm" heading=${o.heading} ?alert=${o.danger} .dismissible=${!pending}>
      ${icon(o)}${message(o.message)}
      ${error ? html`<bk-alert tone="danger" variant="soft">${error}</bk-alert>` : nothing}
      <bk-button slot="footer" data-close value="cancel" ?disabled=${pending} ?autofocus=${o.danger}>${o.cancelLabel ?? translate(locale, "cancel")}</bk-button>
      <bk-button slot="footer" ?data-close=${!o.action} value="confirm" ?loading=${pending} @click=${o.action ? run : undefined} ?autofocus=${!o.danger} variant="solid" tone=${o.danger ? "danger" : "accent"}>${o.confirmLabel ?? translate(locale, "confirm")}</bk-button>
    </bk-dialog>`;
  const update = () => render(view(), host);
  const run = async () => {
    if (pending) return;
    pending = true;
    error = "";
    update();
    try {
      await o.action!();
      pending = false;
      update();
      dialog.close("confirm");
    } catch (e) {
      pending = false;
      error = (e instanceof Error && e.message) || (typeof e === "string" && e) || translate(locale, "actionFailed");
      update();
    }
  };
  update();
  const dialog = host.firstElementChild as BkDialog;
  return new Promise((resolve) => {
    dialog.addEventListener("close", (e) => {
      resolve((e as CustomEvent<DialogCloseDetail>).detail.returnValue === "confirm");
      setTimeout(() => host.remove(), 300); // let the close transition finish
    }, { once: true });
    dialog.show();
  });
}

/**
 * Asks a question with more answers than yes and no: the `choices` stand between Cancel and the
 * confirm button. Resolves to the chosen answer's `value`, `"confirm"` for the confirm button, or
 * `null` for Cancel (also Esc).
 *
 *   const choice = await chooseDialog({ heading: "Start fresh?", confirmLabel: "Start fresh",
 *     choices: [{ value: "handoff", label: "Hand off first", icon: "description" }] });
 */
export function chooseDialog(o: ChooseOptions): Promise<string | null> {
  const host = document.createElement("div");
  const locale = localeOf(document.body);
  document.body.append(host);
  render(html`<bk-dialog size="md" heading=${o.heading} ?alert=${o.danger}>
      ${icon(o)}${message(o.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${o.danger}>${o.cancelLabel ?? translate(locale, "cancel")}</bk-button>
      ${o.choices.map((c) => html`<bk-button slot="footer" data-close value=${`choice:${c.value}`} icon=${c.icon ?? nothing}>${c.label}</bk-button>`)}
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!o.danger} variant="solid" tone=${o.danger ? "danger" : "accent"}>${o.confirmLabel ?? translate(locale, "confirm")}</bk-button>
    </bk-dialog>`, host);
  const dialog = host.firstElementChild as BkDialog;
  return new Promise((resolve) => {
    dialog.addEventListener("close", (e) => {
      const value = (e as CustomEvent<DialogCloseDetail>).detail.returnValue ?? "";
      resolve(value === "confirm" ? "confirm" : value.startsWith("choice:") ? value.slice(7) : null);
      setTimeout(() => host.remove(), 300); // let the close transition finish
    }, { once: true });
    dialog.show();
  });
}


export interface PromptOptions extends Omit<ConfirmOptions, "danger" | "action"> {
  /** The label of the field. */
  label: string;
  /** The text in the field when the dialog opens, for example the current name. */
  value?: string;
  /** A hint under the field. */
  hint?: string;
  /** Placeholder of the empty field. */
  placeholder?: string;
  /** The answer may not be empty (default true). An answer of only spaces counts as empty. */
  required?: boolean;
  /** Removes the spaces at the start and the end of the answer (default true). */
  trim?: boolean;
  /** Checks the answer (after `trim`) when the user confirms: a message keeps the dialog open and shows in the field; null accepts. */
  validate?: (value: string) => string | null | undefined;
  /**
   * An async action that the confirm button starts with the answer, after `validate` accepts it. While it runs, the confirm
   * button shows `loading`, Cancel is disabled, the field is read-only, and Esc, the backdrop and the close button do not
   * dismiss the dialog. When the action fulfils, the dialog closes and the promise resolves to the answer. When it rejects,
   * the dialog stays open and shows the error message in a `bk-alert` (the message "Cannot complete the action." if the
   * error has no message). The user can change the answer and try again, or cancel.
   */
  action?: (value: string) => Promise<unknown>;
}

let promptCount = 0;

/**
 * Asks for one line of text in a `<bk-dialog>`, for example a new name. Resolves to the text when the user confirms
 * (the button or Enter), or `null` for Cancel and Esc. The field is a `<bk-input-text>`: it starts with `value`
 * selected, and a `required` field (default) does not let an empty answer through. The answer has no spaces at its ends
 * (`trim`, default true). `validate` checks the answer: its message shows in the field, and the dialog stays open.
 *
 *   const name = await promptDialog({ heading: "Rename the project", label: "Name", value: project.name, confirmLabel: "Rename",
 *     validate: (v) => (names.includes(v) ? "A project with this name exists." : null) });
 *
 * With `action`, the dialog runs the async action with the answer and stays open until it fulfils (see `PromptOptions.action`):
 *
 *   await promptDialog({ heading: "New project", label: "Name", confirmLabel: "Create", action: (name) => api.createProject(name) });
 */
export function promptDialog(o: PromptOptions): Promise<string | null> {
  const host = document.createElement("div");
  const locale = localeOf(document.body);
  const id = `bk-prompt-${++promptCount}`;
  let field!: BkInputText;
  let dialog!: BkDialog;
  let pending = false;
  let error = "";
  document.body.append(host);
  const answer = () => (o.trim === false ? field.value : field.value.trim());
  const submit = async (e: Event) => {
    e.preventDefault();
    if (pending) return;
    const text = answer();
    const message = o.required !== false && !text.trim() ? translate(localeOf(field), "valueRequired") : o.validate?.(text) || "";
    if (message) {
      field.setCustomValidity(message);
      field.reportValidity();
      return;
    }
    if (!o.action) return dialog.close("confirm");
    pending = true;
    error = "";
    update();
    try {
      await o.action(text);
      pending = false;
      update();
      dialog.close("confirm");
    } catch (e) {
      pending = false;
      error = (e instanceof Error && e.message) || (typeof e === "string" && e) || translate(locale, "actionFailed");
      update();
    }
  };
  const edit = () => {
    field.setCustomValidity("");
    if (!error) return;
    // The error is about the last answer.
    error = "";
    update();
  };
  const view = () => html`<bk-dialog size="sm" heading=${o.heading} .dismissible=${!pending}>
      ${icon(o)}
      <bk-stack>
        ${message(o.message)}
        <form id=${id} @submit=${submit}>
          <bk-input-text name="value" label=${o.label} hint=${o.hint ?? nothing} placeholder=${o.placeholder ?? nothing}
            ?required=${o.required !== false} ?readonly=${pending} autofocus @input=${edit}></bk-input-text>
        </form>
        ${error ? html`<bk-alert tone="danger" variant="soft">${error}</bk-alert>` : nothing}
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel" ?disabled=${pending}>${o.cancelLabel ?? translate(locale, "cancel")}</bk-button>
      <bk-button slot="footer" type="submit" form=${id} ?loading=${pending} variant="solid" tone="accent">${o.confirmLabel ?? translate(locale, "confirm")}</bk-button>
    </bk-dialog>`;
  const update = () => render(view(), host);
  update();
  dialog = host.firstElementChild as BkDialog;
  field = host.querySelector<BkInputText>("bk-input-text")!;
  // The start text is set once: a later render does not replace what the user typed.
  field.value = o.value ?? "";
  return new Promise((resolve) => {
    dialog.addEventListener("close", (e) => {
      resolve((e as CustomEvent<DialogCloseDetail>).detail.returnValue === "confirm" ? answer() : null);
      setTimeout(() => host.remove(), 300); // let the close transition finish
    }, { once: true });
    dialog.show();
    // The current text is selected, so typing replaces it.
    requestAnimationFrame(() => field.select());
  });
}
