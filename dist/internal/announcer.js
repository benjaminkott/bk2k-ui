function topModal() {
  let top;
  const scan = (root) => {
    for (const d of root.querySelectorAll("dialog"))
      if (d.matches(":modal"))
        top = d;
    for (const h of root.querySelectorAll("bk-dialog"))
      if (h.shadowRoot)
        scan(h.shadowRoot);
  };
  scan(document);
  return top;
}
const regions = { polite: {}, assertive: {} };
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
  live.textContent = "";
  clearTimeout(slot.timer);
  slot.timer = setTimeout(() => {
    live.textContent = text;
  }, 50);
}
export {
  announce,
  topModal
};
//# sourceMappingURL=announcer.js.map
