import { html, render } from "lit";
import { localeOf, textsLoaded, translate } from "./i18n.js";
import { LateLoad } from "./internal/late.js";
import { formatKeysText } from "./shortcuts.js";
import { lateParts } from "#bk/internal/late/clipboard.js";
import "#bk/i18n/parts/en/clipboard.js";
import "#bk/i18n/parts/de/clipboard.js";
import "#bk/i18n/parts/load/clipboard.js";
const byHandParts = new LateLoad(lateParts, "bk-dialog", "bk-input-text", "bk-button");
async function copyTextOrThrow(text) {
  let refused;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch (error) {
    refused = error;
  }
  if (copyWithSelection(text))
    return;
  throw refused instanceof Error ? refused : new Error("Cannot copy the text.");
}
async function copyText(text) {
  try {
    await copyTextOrThrow(text);
    return true;
  } catch {
    return false;
  }
}
async function copyTextOrByHand(text, options = {}) {
  if (await copyText(text))
    return true;
  await copyByHand(text, options);
  return false;
}
function instructionText(locale) {
  const touch = typeof matchMedia === "function" && !matchMedia("(any-pointer: fine)").matches;
  if (touch)
    return translate(locale, "copyByHandTouch");
  return translate(locale, "copyByHandKeys", { keys: formatKeysText("Mod+C", { locale }) });
}
function selectAll(e) {
  e.currentTarget.select();
}
function copyByHandContent(text, options = {}) {
  const locale = options.locale ?? (typeof document === "undefined" ? "en" : localeOf(document.body));
  return html`<bk-input-text multiline readonly autogrow rows="2" max-rows="10" spellcheck="false" .value=${text}
    label=${options.label ?? translate(locale, "copyByHandLabel")} hint=${options.instruction ?? instructionText(locale)}
    ?autofocus=${options.autofocus} @focusin=${selectAll}></bk-input-text>`;
}
async function copyByHand(text, options = {}) {
  const locale = options.locale ?? localeOf(document.body);
  translate(locale, "copyByHandHeading");
  await Promise.all([byHandParts.start(), textsLoaded()]);
  const host = document.createElement("div");
  document.body.append(host);
  render(html`<bk-dialog size="sm" heading=${options.heading ?? translate(locale, "copyByHandHeading")}>
      ${copyByHandContent(text, { ...options, locale, autofocus: true })}
      <bk-button slot="footer" data-close value="done" variant="solid" tone="accent">${options.doneLabel ?? translate(locale, "copyByHandDone")}</bk-button>
    </bk-dialog>`, host);
  const dialog = host.firstElementChild;
  const field = host.querySelector("bk-input-text");
  return new Promise((resolve) => {
    dialog.addEventListener("close", () => {
      resolve();
      setTimeout(() => host.remove(), 300);
    }, { once: true });
    dialog.show();
    requestAnimationFrame(() => field?.select());
  });
}
function copyWithSelection(text) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  area.style.pointerEvents = "none";
  const active = document.activeElement;
  document.body.append(area);
  area.select();
  area.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  active?.focus?.({ preventScroll: true });
  return ok;
}
export {
  copyByHand,
  copyByHandContent,
  copyText,
  copyTextOrByHand,
  copyTextOrThrow
};
//# sourceMappingURL=clipboard.js.map
