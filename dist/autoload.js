import { lateParts } from "#bk/internal/late/autoload.js";
import { adoptTokens } from "./tokens.js";
const asked = /* @__PURE__ */ new Set();
const watched = /* @__PURE__ */ new WeakSet();
let observer;
function ask(tag) {
  if (asked.has(tag) || !tag.startsWith("bk-") || customElements.get(tag))
    return;
  const load = lateParts[tag];
  if (!load)
    return;
  asked.add(tag);
  load().catch((error) => {
    asked.delete(tag);
    console.error(error);
  });
}
function scan(root) {
  if (root instanceof Element && !customElements.get(root.localName))
    ask(root.localName);
  for (const el of root.querySelectorAll(":not(:defined)"))
    ask(el.localName);
}
function watch(root) {
  if (watched.has(root))
    return;
  watched.add(root);
  observer.observe(root, { childList: true, subtree: true });
  scan(root);
}
function start() {
  if (Object.keys(lateParts).length === 0) {
    console.warn("@bk2k/ui: autoload.js loads nothing in a bundle with the condition bk-static. Import each element.");
    return;
  }
  adoptTokens();
  observer = new MutationObserver((records) => {
    for (const record of records)
      for (const node of record.addedNodes)
        if (node instanceof Element)
          scan(node);
  });
  watch(document);
  for (const el of document.querySelectorAll("*"))
    if (el.shadowRoot && !lateParts[el.localName])
      watch(el.shadowRoot);
  const attach = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function(init) {
    const root = attach.call(this, init);
    if (!lateParts[this.localName])
      watch(root);
    return root;
  };
}
if (typeof document !== "undefined")
  start();
//# sourceMappingURL=autoload.js.map
