import { html, nothing, render } from "lit";
import { styleMap } from "../internal/style-map.js";
import { localeOf, translate } from "../i18n.js";
import "./bk-button.js";
import "./bk-icon-tile.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import "./bk-dialog.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/close.js";
import "../icons/set/warning.js";
/** The icon tile before the heading, if any. */
function icon(o) {
    const name = o.icon ?? (o.danger ? "warning" : undefined);
    return name ? html `<bk-icon-tile slot="start" icon=${name} tone=${o.danger ? "danger" : "neutral"}></bk-icon-tile>` : nothing;
}
/** The message as paragraphs: a blank line starts a new one, a single line break stays. */
function message(text) {
    if (!text)
        return nothing;
    const paragraphs = text.trim().split(/\n\s*\n/);
    return html `<bk-stack>${paragraphs.map((p) => html `<p style=${styleMap({ margin: "0" })}>${p.split("\n").map((line, i) => (i ? html `<br>${line}` : line))}</p>`)}</bk-stack>`;
}
/**
 * Asks a yes/no question in a `<bk-dialog>` and resolves to true when confirmed. Composed from
 * `<bk-dialog>` and `<bk-button>`, so it picks up every token override of those.
 *
 *   if (await confirmDialog({ heading: "Delete project?", message: "This cannot be undone.", danger: true, confirmLabel: "Delete" })) { ... }
 */
export function confirmDialog(o) {
    const host = document.createElement("div");
    const locale = localeOf(document.body);
    document.body.append(host);
    render(html `<bk-dialog size="sm" heading=${o.heading} ?alert=${o.danger}>
      ${icon(o)}${message(o.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${o.danger}>${o.cancelLabel ?? translate(locale, "cancel")}</bk-button>
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!o.danger} variant="solid" tone=${o.danger ? "danger" : "accent"}>${o.confirmLabel ?? translate(locale, "confirm")}</bk-button>
    </bk-dialog>`, host);
    const dialog = host.firstElementChild;
    return new Promise((resolve) => {
        dialog.addEventListener("close", (e) => {
            resolve(e.detail.returnValue === "confirm");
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
export function chooseDialog(o) {
    const host = document.createElement("div");
    const locale = localeOf(document.body);
    document.body.append(host);
    render(html `<bk-dialog size="md" heading=${o.heading} ?alert=${o.danger}>
      ${icon(o)}${message(o.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${o.danger}>${o.cancelLabel ?? translate(locale, "cancel")}</bk-button>
      ${o.choices.map((c) => html `<bk-button slot="footer" data-close value=${`choice:${c.value}`} icon=${c.icon ?? nothing}>${c.label}</bk-button>`)}
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!o.danger} variant="solid" tone=${o.danger ? "danger" : "accent"}>${o.confirmLabel ?? translate(locale, "confirm")}</bk-button>
    </bk-dialog>`, host);
    const dialog = host.firstElementChild;
    return new Promise((resolve) => {
        dialog.addEventListener("close", (e) => {
            const value = e.detail.returnValue ?? "";
            resolve(value === "confirm" ? "confirm" : value.startsWith("choice:") ? value.slice(7) : null);
            setTimeout(() => host.remove(), 300); // let the close transition finish
        }, { once: true });
        dialog.show();
    });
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
 */
export function promptDialog(o) {
    const host = document.createElement("div");
    const locale = localeOf(document.body);
    const id = `bk-prompt-${++promptCount}`;
    let field;
    document.body.append(host);
    const answer = () => (o.trim === false ? field.value : field.value.trim());
    const submit = (e) => {
        e.preventDefault();
        const text = answer();
        const message = o.required !== false && !text.trim() ? translate(localeOf(field), "valueRequired") : o.validate?.(text) || "";
        if (message) {
            field.setCustomValidity(message);
            field.reportValidity();
            return;
        }
        host.firstElementChild.close("confirm");
    };
    render(html `<bk-dialog size="sm" heading=${o.heading}>
      ${icon(o)}
      <bk-stack>
        ${message(o.message)}
        <form id=${id} @submit=${submit}>
          <bk-input-text name="value" label=${o.label} hint=${o.hint ?? nothing} placeholder=${o.placeholder ?? nothing}
            .value=${o.value ?? ""} ?required=${o.required !== false} autofocus @input=${() => field.setCustomValidity("")}></bk-input-text>
        </form>
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel">${o.cancelLabel ?? translate(locale, "cancel")}</bk-button>
      <bk-button slot="footer" type="submit" form=${id} variant="solid" tone="accent">${o.confirmLabel ?? translate(locale, "confirm")}</bk-button>
    </bk-dialog>`, host);
    const dialog = host.firstElementChild;
    field = host.querySelector("bk-input-text");
    return new Promise((resolve) => {
        dialog.addEventListener("close", (e) => {
            resolve(e.detail.returnValue === "confirm" ? answer() : null);
            setTimeout(() => host.remove(), 300); // let the close transition finish
        }, { once: true });
        dialog.show();
        // The current text is selected, so typing replaces it.
        requestAnimationFrame(() => field.select());
    });
}
//# sourceMappingURL=confirm.js.map