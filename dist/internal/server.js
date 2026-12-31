import { adoptStyles, isServer } from "lit";
const idle = { observe() {
}, unobserve() {
}, disconnect() {
}, takeRecords: () => [] };
function resizeObserver(callback) {
  return isServer ? idle : new SharedResizeObserver(callback);
}
const watching = /* @__PURE__ */ new WeakMap();
let native;
class SharedResizeObserver {
  callback;
  targets = /* @__PURE__ */ new Set();
  constructor(callback) {
    this.callback = callback;
  }
  observe(target) {
    if (this.targets.has(target))
      return;
    this.targets.add(target);
    native ??= new ResizeObserver(deliver);
    const known = watching.get(target);
    if (known) {
      known.add(this);
      native.unobserve(target);
    } else
      watching.set(target, /* @__PURE__ */ new Set([this]));
    native.observe(target);
  }
  unobserve(target) {
    if (!this.targets.delete(target))
      return;
    const known = watching.get(target);
    if (!known?.delete(this) || known.size)
      return;
    watching.delete(target);
    native?.unobserve(target);
  }
  disconnect() {
    for (const target of [...this.targets])
      this.unobserve(target);
  }
  /** Called by the shared observer. */
  run(entries) {
    const own = entries.filter((entry) => this.targets.has(entry.target));
    return own.length ? this.callback(own, this) : void 0;
  }
}
function deliver(entries) {
  const jobs = /* @__PURE__ */ new Map();
  for (const entry of entries)
    for (const observer of watching.get(entry.target) ?? []) {
      const list = jobs.get(observer);
      if (list)
        list.push(entry);
      else
        jobs.set(observer, [entry]);
    }
  const safely = (run) => {
    try {
      return run();
    } catch (error) {
      reportError(error);
    }
  };
  const writes = [...jobs].map(([observer, list]) => safely(() => observer.run(list)));
  for (const write of writes)
    if (typeof write === "function")
      safely(write);
}
function mutationObserver(callback) {
  return isServer ? idle : new MutationObserver(callback);
}
function childrenObserver(host, callback, depth = 1) {
  const near = (node, levels) => node === host || levels > 0 && !!node && near(node.parentNode, levels - 1);
  return mutationObserver((records) => {
    const own = records.filter((r) => near(r.target, r.type === "childList" ? depth - 1 : depth));
    if (own.length)
      callback(own);
  });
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
  childrenObserver,
  lightDom,
  mutationObserver,
  renderOverServerHtml,
  resizeObserver
};
//# sourceMappingURL=server.js.map
