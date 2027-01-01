const SCOPES = /* @__PURE__ */ new Set(["local", "session", "memory", "url"]);
function webStorageAdapter(kind, namespace = "") {
  const prefix = namespace ? `bk:${namespace}:` : "bk:";
  const storage = () => kind === "local" ? localStorage : sessionStorage;
  return {
    read(key) {
      try {
        const raw = storage().getItem(prefix + key);
        return raw === null ? void 0 : JSON.parse(raw);
      } catch {
        return void 0;
      }
    },
    write(key, value) {
      try {
        if (value === void 0)
          storage().removeItem(prefix + key);
        else
          storage().setItem(prefix + key, JSON.stringify(value));
      } catch {
      }
    },
    // Other tabs write localStorage: keep this one in sync.
    watch: kind === "local" ? (notify) => {
      const onStorage = (e) => {
        if (e.storageArea !== localStorage || !e.key?.startsWith(prefix))
          return;
        const rest = e.key.slice(prefix.length);
        let value;
        try {
          value = e.newValue === null ? void 0 : JSON.parse(e.newValue);
        } catch {
          return;
        }
        notify(rest, value);
      };
      window.addEventListener("storage", onStorage);
      return () => window.removeEventListener("storage", onStorage);
    } : void 0
  };
}
function urlAdapter(options = {}) {
  const param = options.param ?? ((key) => key.slice(key.indexOf(":") + 1));
  const mine = (key) => !options.keys || options.keys.includes(param(key));
  const known = /* @__PURE__ */ new Map();
  const read = (key) => {
    if (!mine(key))
      return options.fallback?.read?.(key);
    if (typeof location === "undefined")
      return void 0;
    const name = param(key);
    known.set(name, key);
    const raw = new URLSearchParams(location.search).get(name);
    if (raw === null)
      return void 0;
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  };
  return {
    read,
    write(key, value) {
      if (!mine(key))
        return options.fallback?.write(key, value);
      if (typeof location === "undefined")
        return;
      const name = param(key);
      known.set(name, key);
      const url = new URL(location.href);
      if (value === void 0)
        url.searchParams.delete(name);
      else {
        const plain = typeof value === "string" && (() => {
          try {
            JSON.parse(value);
            return false;
          } catch {
            return true;
          }
        })();
        url.searchParams.set(name, plain ? value : JSON.stringify(value));
      }
      if (url.href === location.href)
        return;
      history[options.history === "push" ? "pushState" : "replaceState"](history.state, "", url);
    },
    watch(notify) {
      const onPop = () => {
        for (const key of known.values())
          notify(key, read(key));
      };
      window.addEventListener("popstate", onPop);
      const stopFallback = options.fallback?.watch?.(notify);
      return () => {
        window.removeEventListener("popstate", onPop);
        stopFallback?.();
      };
    }
  };
}
const memoryAdapter = () => ({ write() {
} });
const id = (key, scope) => `${scope}\0${key}`;
const equal = (a, b) => {
  if (Object.is(a, b))
    return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null)
    return false;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
};
class StateStore {
  namespace;
  onChange;
  /** Values of backends that the store can't read back synchronously (memory, `load()`); it always reads readable ones. */
  values = /* @__PURE__ */ new Map();
  /** Every key read, written or loaded per scope: what `snapshot()` and `reset()` cover. */
  seen = /* @__PURE__ */ new Map();
  listeners = /* @__PURE__ */ new Map();
  adapters = /* @__PURE__ */ new Map();
  unwatch = /* @__PURE__ */ new Map();
  /** Who uses the store now. Without a user it does not listen to the page, so the page does not keep an app that left it. */
  users = 0;
  loads = /* @__PURE__ */ new Set();
  /** Read-only view handed to elements. */
  handle;
  constructor(namespace, onChange) {
    this.namespace = namespace;
    this.onChange = onChange;
    this.handle = Object.freeze({
      get: this.get.bind(this),
      set: this.set.bind(this),
      update: this.update.bind(this),
      subscribe: this.subscribe.bind(this)
    });
    this.useAdapter(webStorageAdapter("local", namespace), "local");
    this.useAdapter(webStorageAdapter("session", namespace), "session");
    this.useAdapter(memoryAdapter(), "memory");
    this.useAdapter(urlAdapter(), "url");
  }
  /** Resolves once every asynchronous `load()` started so far has finished. */
  get ready() {
    return Promise.all([...this.loads]).then(() => void 0);
  }
  get(key, scope = "local") {
    this.see(key, scope);
    const k = id(key, scope);
    if (this.values.has(k))
      return this.values.get(k);
    const read = this.adapters.get(scope)?.read;
    return read ? read(key) : void 0;
  }
  set(key, value, scope = "local") {
    if (equal(this.get(key, scope), value))
      return;
    const adapter = this.adapters.get(scope);
    if (!adapter?.read)
      this.values.set(id(key, scope), value);
    adapter?.write(key, value);
    this.notify(key, value, scope);
  }
  update(key, fn, scope = "local") {
    this.set(key, fn(this.get(key, scope)), scope);
  }
  subscribe(key, fn, scope = "local") {
    this.see(key, scope);
    const k = id(key, scope);
    let set = this.listeners.get(k);
    if (!set)
      this.listeners.set(k, set = /* @__PURE__ */ new Set());
    set.add(fn);
    const release = this.hold();
    return () => {
      release();
      set.delete(fn);
      if (!set.size)
        this.listeners.delete(k);
    };
  }
  /** Follows the changes from elsewhere (another tab, Back) until the returned function runs. */
  hold() {
    if (!this.users++)
      for (const scope of this.adapters.keys())
        this.watch(scope);
    let held = true;
    return () => {
      if (!held)
        return;
      held = false;
      if (--this.users)
        return;
      for (const stop of this.unwatch.values())
        stop();
      this.unwatch.clear();
    };
  }
  watch(scope) {
    this.unwatch.get(scope)?.();
    const stop = this.users ? this.adapters.get(scope)?.watch?.((key, value) => this.external(key, value, scope)) : void 0;
    if (stop)
      this.unwatch.set(scope, stop);
    else
      this.unwatch.delete(scope);
  }
  /** Replaces the backend of a scope; an adapter with `load()` fills the store when it resolves (subscribers hear about every loaded entry). */
  useAdapter(adapter, scope = "local") {
    this.adapters.set(scope, adapter);
    this.watch(scope);
    for (const k of [...this.values.keys()])
      if (k.startsWith(`${scope}\0`))
        this.values.delete(k);
    if (!adapter.load)
      return;
    const loading = Promise.resolve(adapter.load()).then((entries) => {
      if (this.adapters.get(scope) !== adapter)
        return;
      for (const [key, value] of Object.entries(entries ?? {}))
        this.external(key, value, scope);
    }).catch(() => {
    }).finally(() => this.loads.delete(loading));
    this.loads.add(loading);
  }
  /** Removes one entry, or every entry of the scope this store has seen. */
  reset(key, scope = "local") {
    for (const k of key !== void 0 ? [key] : [...this.seen.get(scope) ?? []])
      this.set(k, void 0, scope);
  }
  /** The entries of a scope this store has seen (read, written or loaded), with their current values. */
  snapshot(scope = "local") {
    const out = {};
    for (const key of this.seen.get(scope) ?? []) {
      const value = this.get(key, scope);
      if (value !== void 0)
        out[key] = value;
    }
    return out;
  }
  see(key, scope) {
    let keys = this.seen.get(scope);
    if (!keys)
      this.seen.set(scope, keys = /* @__PURE__ */ new Set());
    keys.add(key);
  }
  /** A change from the backend (another tab, a load): tell subscribers, don't write it back. */
  external(key, value, scope) {
    this.see(key, scope);
    const k = id(key, scope);
    if (!this.adapters.get(scope)?.read) {
      if (this.values.has(k) && equal(this.values.get(k), value))
        return;
      this.values.set(k, value);
    }
    this.notify(key, value, scope);
  }
  notify(key, value, scope) {
    for (const fn of [...this.listeners.get(id(key, scope)) ?? []])
      fn(value);
    this.onChange?.({ key, value, scope });
  }
}
const stores = /* @__PURE__ */ new WeakMap();
let fallback;
function appOf(el) {
  let node = el;
  while (node) {
    if (node instanceof Element && node.localName === "bk-app-state")
      return node;
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return null;
}
function storeOf(app) {
  let store = stores.get(app);
  if (!store) {
    store = new StateStore(app.getAttribute("storage-key") ?? "", (detail) => app.dispatchEvent(new CustomEvent("change", { bubbles: true, detail })));
    stores.set(app, store);
  }
  return store;
}
function defaultStore() {
  return fallback ??= new StateStore("");
}
function stateFor(el) {
  const app = appOf(el);
  return (app ? storeOf(app) : defaultStore()).handle;
}
class StateController {
  host;
  keyOf;
  opts;
  state;
  key;
  off;
  own = false;
  bound;
  constructor(host, keyOf, opts = {}) {
    this.host = host;
    this.keyOf = keyOf;
    this.opts = opts;
    host.addController(this);
  }
  get value() {
    this.sync();
    if (!this.key || !this.state)
      return this.opts.fallback;
    return this.state.get(this.key, this.scope) ?? this.opts.fallback;
  }
  set(value) {
    this.sync();
    if (!this.key || !this.state)
      return;
    this.own = true;
    try {
      this.state.set(this.key, value, this.scope);
    } finally {
      this.own = false;
    }
    this.host.requestUpdate();
  }
  update(fn) {
    this.set(fn(this.value));
  }
  /** The scope: the option, else the `persist-scope` attribute of the host. */
  get scope() {
    if (this.opts.scope)
      return this.opts.scope;
    const attr = this.host.getAttribute("persist-scope");
    return attr && SCOPES.has(attr) ? attr : void 0;
  }
  hostConnected() {
    this.state = void 0;
    this.key = void 0;
    this.sync();
  }
  hostDisconnected() {
    this.off?.();
    this.off = void 0;
  }
  hostUpdate() {
    this.sync();
  }
  /** Follows the key and the store; reports the value of a newly bound entry. */
  sync() {
    if (!this.host.isConnected)
      return;
    const state = this.state ??= stateFor(this.host);
    const key = (typeof this.keyOf === "function" ? this.keyOf() : this.keyOf) || void 0;
    const scope = this.scope;
    if (key === this.key && scope === this.bound && this.off)
      return;
    this.off?.();
    this.off = void 0;
    this.key = key;
    this.bound = scope;
    if (!key)
      return;
    this.off = state.subscribe(key, (value) => {
      if (this.own)
        return;
      this.opts.onChange?.(value);
      this.host.requestUpdate();
    }, scope);
    this.opts.onChange?.(state.get(key, scope));
  }
}
export {
  StateController,
  StateStore,
  defaultStore,
  stateFor,
  storeOf,
  urlAdapter,
  webStorageAdapter
};
//# sourceMappingURL=state.js.map
