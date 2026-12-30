const modals = [];
const modalWatchers = /* @__PURE__ */ new Set();
function trackModal(dialog, open) {
  const at = modals.indexOf(dialog);
  if (at >= 0)
    modals.splice(at, 1);
  if (open)
    modals.push(dialog);
  for (const watcher of [...modalWatchers])
    watcher();
}
function onNativeDialog(e) {
  if (e.target instanceof HTMLDialogElement)
    for (const watcher of [...modalWatchers])
      watcher();
}
function watchModals(watcher) {
  if (!modalWatchers.size)
    for (const type of ["toggle", "close"])
      document.addEventListener(type, onNativeDialog, true);
  modalWatchers.add(watcher);
  return () => {
    modalWatchers.delete(watcher);
    if (!modalWatchers.size)
      for (const type of ["toggle", "close"])
        document.removeEventListener(type, onNativeDialog, true);
  };
}
function topModal() {
  for (let i = modals.length - 1; i >= 0; i--) {
    const d = modals[i];
    if (d.isConnected && d.matches(":modal"))
      return d;
  }
  let top;
  for (const d of document.querySelectorAll("dialog"))
    if (d.matches(":modal"))
      top = d;
  return top;
}
const regions = { polite: { pending: [] }, assertive: { pending: [] } };
function announce(text, options = {}) {
  if (!text || typeof document === "undefined")
    return;
  const kind = options.assertive ? "assertive" : "polite";
  const slot = regions[kind];
  if (!slot.el) {
    const el = slot.el = document.createElement("div");
    el.setAttribute("aria-live", kind);
    el.setAttribute("aria-atomic", "true");
    el.setAttribute("data-bk-announcer", kind === "polite" ? "" : kind);
    el.style.cssText = "position:fixed;inline-size:1px;block-size:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;";
  }
  const live = slot.el;
  const home = topModal() ?? document.body;
  if (live.parentNode !== home)
    home.append(live);
  const at = slot.pending.findIndex((m) => m.source === options.source);
  if (at >= 0)
    slot.pending.splice(at, 1);
  slot.pending.push({ text, source: options.source });
  live.textContent = "";
  clearTimeout(slot.timer);
  slot.timer = setTimeout(() => {
    live.replaceChildren(...slot.pending.map((m) => Object.assign(document.createElement("div"), { textContent: m.text })));
    slot.pending = [];
  }, 50);
}
export {
  announce,
  topModal,
  trackModal,
  watchModals
};
//# sourceMappingURL=announcer.js.map
