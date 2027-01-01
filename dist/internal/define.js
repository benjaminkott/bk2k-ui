import { isServer } from "lit";
import { adoptTokens } from "../tokens.js";
import { libraryTags } from "./elements.js";
import { renderOverServerHtml } from "./server.js";
function define(tag, ctor) {
  adoptTokens();
  if (!isServer)
    scheduleCheck();
  if (customElements.get(tag))
    return;
  if (!isServer)
    renderOverServerHtml(ctor);
  customElements.define(tag, ctor);
}
const CHECK_DELAY = 2e3;
const warnedTags = /* @__PURE__ */ new Set();
const lateTags = /* @__PURE__ */ new Set();
let known;
let timer;
let queued = false;
function scheduleCheck() {
  if (queued || typeof document === "undefined")
    return;
  clearTimeout(timer);
  timer = setTimeout(queueCheck, CHECK_DELAY);
}
function queueCheck() {
  if (document.readyState !== "complete") {
    timer = setTimeout(queueCheck, CHECK_DELAY);
    return;
  }
  queued = true;
  const run = () => {
    queued = false;
    reportUndefinedElements();
  };
  if (typeof requestIdleCallback === "function")
    requestIdleCallback(run, { timeout: CHECK_DELAY });
  else
    setTimeout(run, 0);
}
function reportUndefinedElements(root = document) {
  known ??= new Set(libraryTags.split(" ").map((name) => `bk-${name}`));
  for (const el of root.querySelectorAll("*")) {
    const tag = el.localName;
    if (!tag.startsWith("bk-") || !known.has(tag))
      continue;
    if (!customElements.get(tag)) {
      if (warnedTags.has(tag) || root !== document && lateTags.has(tag))
        continue;
      warnedTags.add(tag);
      console.warn(`@bk2k/ui: <${tag}> is in the page, but no code defines it. Add: import "@bk2k/ui/${tag}.js";`, el);
    } else if (el.shadowRoot)
      reportUndefinedElements(el.shadowRoot);
  }
}
export {
  define,
  lateTags,
  reportUndefinedElements,
  warnedTags
};
//# sourceMappingURL=define.js.map
