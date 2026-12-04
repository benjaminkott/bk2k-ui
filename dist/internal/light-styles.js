/**
 * Styles for light-DOM content a component wraps but can't reach from its shadow root (the cells
 * of a slotted native `<table>`). One constructed sheet per CSSResult (built here, not taken from
 * Lit's `styleSheet`, which stays empty when a ShadyCSS polyfill is on the page), adopted by the
 * root the element lives in: the document or a shadow root. Rules belong in a `@layer bk.*` so any
 * app CSS beats them, like the tokens.
 */
const sheets = new WeakMap();
/** The roots that already hold the `<style>` of a CSSResult (Storybook only). */
const elements = new WeakMap();
/**
 * Storybook's pseudo-states addon rewrites `<style>` elements and the sheets of the document, but not
 * constructed sheets adopted by a root. In Storybook the styles go in a `<style>` element, so the
 * simulated hover and focus states reach them (`.storybook/states.ts`).
 */
const inStorybook = () => "__STORYBOOK_PREVIEW__" in globalThis;
export function adoptLightStyles(el, styles) {
    const root = el.getRootNode();
    if (!(root instanceof Document || root instanceof ShadowRoot))
        return;
    if (inStorybook()) {
        let done = elements.get(styles);
        if (!done)
            elements.set(styles, (done = new WeakSet()));
        const host = root instanceof Document ? root.head : root;
        // Checked on every connect: a story change can clear the head.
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
    // Checked on every connect, not remembered: tools can replace a root's sheets.
    if (root.adoptedStyleSheets.includes(sheet))
        return;
    root.adoptedStyleSheets = [sheet, ...root.adoptedStyleSheets];
}
//# sourceMappingURL=light-styles.js.map