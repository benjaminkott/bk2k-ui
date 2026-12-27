async function transition(update) {
  const doc = document;
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    await update();
    return;
  }
  adoptStyles();
  const view = doc.startViewTransition(update);
  view.ready.catch(() => void 0);
  view.finished.catch(() => void 0);
  await view.updateCallbackDone;
}
let sheet;
function adoptStyles() {
  if (sheet)
    return;
  sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    ::view-transition-group(root) { animation-duration: 0s; }
    ::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
    ::view-transition-group(bk-content) { animation-duration: var(--bk-duration); animation-timing-function: var(--bk-ease); }
  `);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}
export {
  transition
};
//# sourceMappingURL=transition.js.map
