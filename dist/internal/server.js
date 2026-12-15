import { adoptStyles, isServer } from "lit";
const idle = { observe() {
}, unobserve() {
}, disconnect() {
}, takeRecords: () => [] };
function resizeObserver(callback) {
  return isServer ? idle : new ResizeObserver(callback);
}
function mutationObserver(callback) {
  return isServer ? idle : new MutationObserver(callback);
}
function lightDom(el) {
  return isServer ? null : el;
}
const hooked = /* @__PURE__ */ new WeakSet();
const INTERNALS = "hydrate-internals-";
function renderOverServerHtml(ctor) {
  const proto = ctor.prototype;
  if (hooked.has(proto))
    return;
  hooked.add(proto);
  const createRenderRoot = proto.createRenderRoot;
  proto.createRenderRoot = function() {
    const root = this.shadowRoot;
    if (!root)
      return createRenderRoot.call(this);
    for (const name of this.getAttributeNames()) {
      if (!name.startsWith(INTERNALS))
        continue;
      this.removeAttribute(name.slice(INTERNALS.length));
      this.removeAttribute(name);
    }
    root.replaceChildren();
    adoptStyles(root, this.constructor.elementStyles);
    return root;
  };
}
export {
  lightDom,
  mutationObserver,
  renderOverServerHtml,
  resizeObserver
};
//# sourceMappingURL=server.js.map
