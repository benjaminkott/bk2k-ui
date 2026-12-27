const sheets = /* @__PURE__ */ new WeakMap();
const elements = /* @__PURE__ */ new WeakMap();
const inStorybook = () => "__STORYBOOK_PREVIEW__" in globalThis;
function adoptLightStyles(el, styles) {
  const root = el.getRootNode();
  if (!(root instanceof Document || root instanceof ShadowRoot))
    return;
  if (inStorybook()) {
    let done = elements.get(styles);
    if (!done)
      elements.set(styles, done = /* @__PURE__ */ new WeakSet());
    const host = root instanceof Document ? root.head : root;
    if (done.has(root) && [...host.querySelectorAll("style[data-bk-light]")].some((s) => s.textContent === styles.cssText))
      return;
    const style = document.createElement("style");
    style.dataset.bkLight = "";
    style.textContent = styles.cssText;
    host.prepend(style);
    done.add(root);
    return;
  }
  let sheet = sheets.get(styles);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(styles.cssText);
    sheets.set(styles, sheet);
  }
  if (root.adoptedStyleSheets.includes(sheet))
    return;
  root.adoptedStyleSheets = [sheet, ...root.adoptedStyleSheets];
}
export {
  adoptLightStyles
};
//# sourceMappingURL=light-styles.js.map
