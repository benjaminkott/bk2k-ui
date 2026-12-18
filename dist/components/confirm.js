import { html, nothing, render } from "lit";
import { styleMap } from "../internal/style-map.js";
import { localeOf, translate } from "../i18n.js";
import "./bk-alert.js";
import "./bk-button.js";
import "./bk-icon-tile.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import "./bk-dialog.js";
import "../icons/set/close.js";
import "../icons/set/warning.js";
import "#bk/i18n/parts/en/components/confirm.js";
import "#bk/i18n/parts/de/components/confirm.js";
import "#bk/i18n/parts/load/components/confirm.js";
function icon(o) {
  const name = o.icon ?? (o.danger ? "warning" : void 0);
  return name ? html`<bk-icon-tile slot="start" icon=${name} tone=${o.danger ? "danger" : "neutral"}></bk-icon-tile>` : nothing;
}
function message(text) {
  if (!text)
    return nothing;
  const paragraphs = text.trim().split(/\n\s*\n/);
  return html`<bk-stack>${paragraphs.map((p) => html`<p style=${styleMap({ margin: "0" })}>${p.split("\n").map((line, i) => i ? html`<br>${line}` : line)}</p>`)}</bk-stack>`;
}
function confirmDialog(o) {
  const host = document.createElement("div");
  const locale = localeOf(document.body);
  document.body.append(host);
  let pending = false;
  let error = "";
  const view = () => html`<bk-dialog size="sm" heading=${o.heading} ?alert=${o.danger} .dismissible=${!pending}>
      ${icon(o)}${message(o.message)}
      ${error ? html`<bk-alert tone="danger" variant="soft">${error}</bk-alert>` : nothing}
      <bk-button slot="footer" data-close value="cancel" ?disabled=${pending} ?autofocus=${o.danger}>${o.cancelLabel ?? translate(locale, "cancel")}</bk-button>
      <bk-button slot="footer" ?data-close=${!o.action} value="confirm" ?loading=${pending} @click=${o.action ? run : void 0} ?autofocus=${!o.danger} variant="solid" tone=${o.danger ? "danger" : "accent"}>${o.confirmLabel ?? translate(locale, "confirm")}</bk-button>
    </bk-dialog>`;
  const update = () => render(view(), host);
  const run = async () => {
    if (pending)
      return;
    pending = true;
    error = "";
    update();
    try {
      await o.action();
      pending = false;
      update();
      dialog.close("confirm");
    } catch (e) {
      pending = false;
      error = e instanceof Error && e.message || typeof e === "string" && e || translate(locale, "actionFailed");
      update();
    }
  };
  update();
  const dialog = host.firstElementChild;
  return new Promise((resolve) => {
    dialog.addEventListener("close", (e) => {
      resolve(e.detail.returnValue === "confirm");
      setTimeout(() => host.remove(), 300);
    }, { once: true });
    dialog.show();
  });
}
function chooseDialog(o) {
  const host = document.createElement("div");
  const locale = localeOf(document.body);
  document.body.append(host);
  render(html`<bk-dialog size="md" heading=${o.heading} ?alert=${o.danger}>
      ${icon(o)}${message(o.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${o.danger}>${o.cancelLabel ?? translate(locale, "cancel")}</bk-button>
      ${o.choices.map((c) => html`<bk-button slot="footer" data-close value=${`choice:${c.value}`} icon=${c.icon ?? nothing}>${c.label}</bk-button>`)}
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!o.danger} variant="solid" tone=${o.danger ? "danger" : "accent"}>${o.confirmLabel ?? translate(locale, "confirm")}</bk-button>
    </bk-dialog>`, host);
  const dialog = host.firstElementChild;
  return new Promise((resolve) => {
    dialog.addEventListener("close", (e) => {
      const value = e.detail.returnValue ?? "";
      resolve(value === "confirm" ? "confirm" : value.startsWith("choice:") ? value.slice(7) : null);
      setTimeout(() => host.remove(), 300);
    }, { once: true });
    dialog.show();
  });
}
let promptCount = 0;
function promptDialog(o) {
  const host = document.createElement("div");
  const locale = localeOf(document.body);
  const id = `bk-prompt-${++promptCount}`;
  let field;
  document.body.append(host);
  const answer = () => o.trim === false ? field.value : field.value.trim();
  const submit = (e) => {
    e.preventDefault();
    const text = answer();
    const message2 = o.required !== false && !text.trim() ? translate(localeOf(field), "valueRequired") : o.validate?.(text) || "";
    if (message2) {
      field.setCustomValidity(message2);
      field.reportValidity();
      return;
    }
    host.firstElementChild.close("confirm");
  };
  render(html`<bk-dialog size="sm" heading=${o.heading}>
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
      setTimeout(() => host.remove(), 300);
    }, { once: true });
    dialog.show();
    requestAnimationFrame(() => field.select());
  });
}
export {
  chooseDialog,
  confirmDialog,
  promptDialog
};
//# sourceMappingURL=confirm.js.map
