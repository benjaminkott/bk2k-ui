import { html, render, type TemplateResult } from "lit";
import { localeOf, textsLoaded, translate } from "./i18n.js";
import { LateLoad } from "./internal/late.js";
import { formatKeysText } from "./shortcuts.js";
import type { BkDialog } from "./components/bk-dialog.js";
import type { BkInputText } from "./components/bk-input-text.js";
import { lateParts } from "#bk/internal/late/clipboard.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/clipboard.js";
import "#bk/i18n/parts/de/clipboard.js";
import "#bk/i18n/parts/load/clipboard.js";
// end of texts

/** The elements of the dialog of `copyByHand()`. They load when the first copy by hand starts. */
const byHandParts = new LateLoad(lateParts, "bk-dialog", "bk-input-text", "bk-button");

/**
 * Writes `text` to the clipboard and throws an `Error` when it cannot. Uses the async Clipboard API;
 * where it is missing or refused (an insecure context, an old browser), it falls back to a hidden
 * `<textarea>` and `document.execCommand("copy")`.
 */
export async function copyTextOrThrow(text: string): Promise<void> {
  let refused: unknown;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch (error) {
    // Refused (no permission, no focus): try the fallback.
    refused = error;
  }
  if (copyWithSelection(text)) return;
  throw refused instanceof Error ? refused : new Error("Cannot copy the text.");
}

/** Writes `text` to the clipboard (see `copyTextOrThrow`). Resolves `true` when it copied the text, `false` when it could not. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await copyTextOrThrow(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Writes `text` to the clipboard (see `copyTextOrThrow`). When the browser refuses the copy, it opens the dialog of
 * `copyByHand()`, so the user can copy the text with the keyboard. Resolves `true` when it copied the text. Resolves
 * `false` after the user closes the dialog.
 */
export async function copyTextOrByHand(text: string, options: CopyByHandOptions = {}): Promise<boolean> {
  if (await copyText(text)) return true;
  await copyByHand(text, options);
  return false;
}

/** The detail of `copyfailed`: the reason that the browser gave, and the text that the element did not copy. */
export interface CopyFailedDetail {
  error: Error;
  text: string;
}

export interface CopyByHandOptions {
  /** The heading of the dialog (default: i18n `copyByHandHeading`). */
  heading?: string;
  /** The label of the field (default: i18n `copyByHandLabel`). */
  label?: string;
  /** The instruction under the field (default: i18n `copyByHandKeys` with the copy shortcut of the platform, `copyByHandTouch` on a touch screen). */
  instruction?: string;
  /** The label of the button that closes the dialog (default: i18n `copyByHandDone`). */
  doneLabel?: string;
  /** The language of the texts (default: the language of the page). */
  locale?: string;
}

/** The instruction for the copy gesture of this device: the shortcut of the platform, or touch and hold on a touch screen. */
function instructionText(locale: string) {
  const touch = typeof matchMedia === "function" && !matchMedia("(any-pointer: fine)").matches;
  if (touch) return translate(locale, "copyByHandTouch");
  return translate(locale, "copyByHandKeys", { keys: formatKeysText("Mod+C", { locale }) });
}

/** Selects the whole text when the field gets the focus, so that the copy shortcut copies all of it. */
function selectAll(e: Event) {
  (e.currentTarget as BkInputText).select();
}

/**
 * The content of the dialog of `copyByHand()`: a read-only field with `text`, and the instruction as its hint. The field
 * selects the whole text when it gets the focus. Use it inline where a page shows the text to copy itself. It needs
 * `bk-input-text` (`import "@bk2k/ui/bk-input-text.js"`).
 */
export function copyByHandContent(text: string, options: CopyByHandOptions & { autofocus?: boolean } = {}): TemplateResult {
  const locale = options.locale ?? (typeof document === "undefined" ? "en" : localeOf(document.body));
  return html`<bk-input-text multiline readonly autogrow rows="2" max-rows="10" spellcheck="false" .value=${text}
    label=${options.label ?? translate(locale, "copyByHandLabel")} hint=${options.instruction ?? instructionText(locale)}
    ?autofocus=${options.autofocus} @focusin=${selectAll}></bk-input-text>`;
}

/**
 * Shows `text` in a dialog for a copy by hand. Use it where the browser refuses every copy (an insecure context, a
 * refused permission, an embedded web view). The text is in a read-only field. The field has the focus, and its text is
 * selected. The instruction names the copy shortcut of the platform (Ctrl+C, ⌘C). A button closes the dialog. The
 * promise resolves when the dialog closes.
 *
 *   if (!(await copyText(url))) await copyByHand(url);
 *
 * The dialog is a `<bk-dialog>` with `copyByHandContent()` and a `<bk-button>`, so it uses their tokens. The function
 * loads these elements on its first call. With the condition `bk-static`, the app imports them.
 */
export async function copyByHand(text: string, options: CopyByHandOptions = {}): Promise<void> {
  const locale = options.locale ?? localeOf(document.body);
  // The texts of the language and the elements load before the dialog renders.
  translate(locale, "copyByHandHeading");
  await Promise.all([byHandParts.start(), textsLoaded()]);
  const host = document.createElement("div");
  document.body.append(host);
  render(html`<bk-dialog size="sm" heading=${options.heading ?? translate(locale, "copyByHandHeading")}>
      ${copyByHandContent(text, { ...options, locale, autofocus: true })}
      <bk-button slot="footer" data-close value="done" variant="solid" tone="accent">${options.doneLabel ?? translate(locale, "copyByHandDone")}</bk-button>
    </bk-dialog>`, host);
  const dialog = host.firstElementChild as BkDialog;
  const field = host.querySelector<BkInputText>("bk-input-text");
  return new Promise((resolve) => {
    dialog.addEventListener("close", () => {
      resolve();
      setTimeout(() => host.remove(), 300); // let the close transition finish
    }, { once: true });
    dialog.show();
    // The dialog focuses the field. Its whole text is selected, so the copy shortcut copies it.
    requestAnimationFrame(() => field?.select());
  });
}

function copyWithSelection(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  area.style.pointerEvents = "none";
  const active = document.activeElement as HTMLElement | null;
  document.body.append(area);
  area.select();
  // iOS Safari ignores select() on a read-only field, but it accepts a selection range.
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
