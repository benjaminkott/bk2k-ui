/**
 * The loader of the standalone build, for a page without a bundler (a page a server renders):
 *
 * ```html
 * <script type="module" src="/assets/bk/auto.js"></script>
 * <bk-button variant="solid" tone="accent">Sign in</bk-button>
 * ```
 *
 * It loads the file of each `bk-*` element that stands in the page, and of those that come later.
 * The files lie beside this one (`bk-button.js`, …) and hold all they need, `lit` too. An element
 * loads the elements of its own shadow root itself. An element in the shadow root of an element of
 * the page's own is not seen: import its file there.
 *
 * This module is only an entry of the standalone build (`scripts/standalone.mjs`). An app with a
 * bundler imports the elements it uses.
 */
// The folder of this file. Not `new URL(".", import.meta.url)`: a bundler reads that as a file to take along.
const self = import.meta.url;
const here = self.slice(0, self.lastIndexOf("/") + 1);
const asked = new Set();
function ask(el) {
    const tag = el.localName;
    if (!tag.startsWith("bk-") || asked.has(tag) || customElements.get(tag))
        return;
    asked.add(tag);
    import(/* @vite-ignore */ `${here}${tag}.js`).catch(() => console.warn(`@bk2k/ui: there is no file for <${tag}>.`));
}
function load(root) {
    if (root instanceof Element)
        ask(root);
    for (const el of root.querySelectorAll(":not(:defined)"))
        ask(el);
}
load(document);
new MutationObserver((records) => {
    for (const record of records)
        for (const node of record.addedNodes)
            if (node instanceof Element)
                load(node);
}).observe(document.documentElement, { childList: true, subtree: true });
export {};
//# sourceMappingURL=auto.js.map