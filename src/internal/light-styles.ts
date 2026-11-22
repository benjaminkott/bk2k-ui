import type { CSSResult } from "lit";

/**
 * Styles for light-DOM content a component wraps but can't reach from its shadow root (the cells
 * of a slotted native `<table>`). One constructed sheet per CSSResult (built here, not taken from
 * Lit's `styleSheet`, which stays empty when a ShadyCSS polyfill is on the page), adopted by the
 * root the element lives in: the document or a shadow root. Rules belong in a `@layer bk.*` so any
 * app CSS beats them, like the tokens.
 */
const sheets = new WeakMap<CSSResult, CSSStyleSheet>();

export function adoptLightStyles(el: Element, styles: CSSResult) {
  const root = el.getRootNode();
  if (!(root instanceof Document || root instanceof ShadowRoot)) return;
  let sheet = sheets.get(styles);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(styles.cssText);
    sheets.set(styles, sheet);
  }
  // Checked on every connect, not remembered: tools may replace a root's sheets.
  if (root.adoptedStyleSheets.includes(sheet)) return;
  root.adoptedStyleSheets = [sheet, ...root.adoptedStyleSheets];
}
