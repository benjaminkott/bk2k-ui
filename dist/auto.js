const self = import.meta.url;
const here = self.slice(0, self.lastIndexOf("/") + 1);
const asked = /* @__PURE__ */ new Set();
function ask(el) {
  const tag = el.localName;
  if (!tag.startsWith("bk-") || asked.has(tag) || customElements.get(tag))
    return;
  asked.add(tag);
  import(
    /* @vite-ignore */
    `${here}${tag}.js`
  ).catch(() => console.warn(`@bk2k/ui: there is no file for <${tag}>.`));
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
//# sourceMappingURL=auto.js.map
