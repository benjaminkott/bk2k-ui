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
  copyText,
  copyTextOrThrow
};
//# sourceMappingURL=clipboard.js.map
