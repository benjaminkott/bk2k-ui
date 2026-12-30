import { supportsAdoptingStyleSheets } from "lit";
const entries = /* @__PURE__ */ new WeakMap();
function setHostVars(el, vars) {
  const root = el.shadowRoot;
  if (!root || typeof CSSStyleSheet === "undefined")
    return;
  let entry = entries.get(el);
  if (!entry)
    entries.set(el, entry = { vars: /* @__PURE__ */ new Map() });
  let changed = false;
  for (const [name, value] of Object.entries(vars)) {
    if (entry.vars.get(name) === value)
      continue;
    entry.vars.set(name, value);
    changed = true;
  }
  const rule = () => `:host(:not(#_)) { ${[...entry.vars].filter(([, value]) => value).map(([name, value]) => `${name}: ${value};`).join(" ")} }`;
  if (supportsAdoptingStyleSheets) {
    entry.sheet ??= new CSSStyleSheet();
    if (!root.adoptedStyleSheets.includes(entry.sheet))
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, entry.sheet];
    if (changed)
      entry.sheet.replaceSync(rule());
    return;
  }
  if (!entry.style) {
    entry.style = document.createElement("style");
    const nonce = globalThis.litNonce;
    if (nonce !== void 0)
      entry.style.setAttribute("nonce", nonce);
  }
  if (entry.style.parentNode !== root) {
    let next = root.firstChild;
    while (next instanceof HTMLStyleElement)
      next = next.nextSibling;
    root.insertBefore(entry.style, next);
  }
  if (changed || !entry.style.textContent)
    entry.style.textContent = rule();
}
export {
  setHostVars
};
//# sourceMappingURL=host-vars.js.map
