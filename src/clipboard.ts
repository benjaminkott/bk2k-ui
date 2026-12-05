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

