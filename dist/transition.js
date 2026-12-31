function transition(update, { from, to } = {}) {
  const doc = document;
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const changed = (async () => update())();
    return withEnd(changed, changed.catch(() => void 0));
  }
  if (running)
    restoreNames(running);
  const run = running = /* @__PURE__ */ new Map();
  adoptStyles();
  if (from)
    setName(run, from);
  const view = doc.startViewTransition(async () => {
    restoreNames(run);
    await update();
    const target = from && running === run ? to?.() : null;
    if (target)
      setName(run, target);
  });
  view.ready.catch(() => void 0);
  const finished = view.finished.catch(() => void 0).then(() => {
    restoreNames(run);
    if (running !== run)
      return;
    running = void 0;
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== sheet);
  });
  return withEnd(view.updateCallbackDone, finished);
}
function withEnd(changed, finished) {
  return Object.assign(changed.then(() => void 0), { finished });
}
let running;
const NAME = "view-transition-name";
function setName(run, el) {
  run.set(el, el.style.getPropertyValue(NAME));
  el.style.setProperty(NAME, "bk-shared");
}
function restoreNames(run) {
  for (const [el, name] of run)
    name ? el.style.setProperty(NAME, name) : el.style.removeProperty(NAME);
  run.clear();
}
let sheet;
const FRAME = ["banner", "header", "sidebar", "nav-panel", "aside", "statusbar", "footer", "bottom-nav"];
function adoptStyles() {
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(`
      bk-shell-app[transitions]::part(main) { view-transition-name: bk-content; }
      ::view-transition-group(root) { animation-duration: 0s; }
      ::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
      ::view-transition-group(bk-content) { animation-duration: var(--bk-duration); animation-timing-function: var(--bk-ease); }
      ::view-transition-group(bk-shared) { z-index: 1; animation-duration: var(--bk-duration-slow); animation-timing-function: var(--bk-ease-emphasized); }
      ::view-transition-old(bk-shared), ::view-transition-new(bk-shared) { block-size: 100%; object-fit: cover; overflow: clip; }
      ${FRAME.map((part) => `
        bk-shell-app[transitions]::part(${part}) { view-transition-name: bk-frame-${part}; }
        ::view-transition-group(bk-frame-${part}) { z-index: 2; animation-duration: 0s; }
        ::view-transition-old(bk-frame-${part}) { display: none; }
        ::view-transition-new(bk-frame-${part}) { animation: none; }`).join("")}
    `);
  }
  if (!document.adoptedStyleSheets.includes(sheet))
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}
export {
  transition
};
//# sourceMappingURL=transition.js.map
