import type { ReactiveController, ReactiveControllerHost } from "lit";

/**
 * The central state store: one per `<bk-app-state>`, plus a default store for elements outside any
 * `<bk-app-state>`. Library components keep their UI state in it (sidebar, split sizes, tabs, …) and apps
 * their own data; the store persists everything in one place through an exchangeable adapter.
 *
 * Elements only ever get a `StateHandle` (read, write, subscribe). Only the root (`<bk-app-state>`)
 * can use adapters, reset and snapshot.
 */

/**
 * Where an entry lives: `local` persists through the adapter, `session` for the tab's session, `memory` not at all,
 * `url` in the query string of the address (a link, a reload and Back/Forward restore it).
 */
export type StateScope = "local" | "session" | "memory" | "url";
const SCOPES = new Set<string>(["local", "session", "memory", "url"]);

/** What elements below the root may do with the store: read, update, subscribe. */
export interface StateHandle {
  get<T = unknown>(key: string, scope?: StateScope): T | undefined;
  /** Stores a value (`undefined` removes the entry). Equal values (Object.is) change nothing. */
  set(key: string, value: unknown, scope?: StateScope): void;
  update<T = unknown>(key: string, fn: (old: T | undefined) => T | undefined, scope?: StateScope): void;
  /** Called with the new value whenever the entry changes; returns the unsubscribe function. */
  subscribe<T = unknown>(key: string, fn: (value: T | undefined) => void, scope?: StateScope): () => void;
}

/**
 * Persistence backend of one scope. Synchronous backends implement `read`; asynchronous ones (a
 * server, IndexedDB) implement `load` and deliver everything up front. `watch` reports changes made
 * elsewhere (another tab, a server push).
 */
export interface StateAdapter {
  load?(): Record<string, unknown> | Promise<Record<string, unknown>>;
  read?(key: string): unknown;
  /** `undefined` removes the entry. */
  write(key: string, value: unknown): void;
  watch?(notify: (key: string, value: unknown) => void): () => void;
}

/** Detail of the `change` event of `<bk-app-state>`. */
export interface StateChangeDetail {
  key: string;
  value: unknown;
  scope: StateScope;
}

/** Web Storage adapter: every entry is its own item `bk:<namespace>:<key>` (JSON); the adapter ignores errors (private mode, quota). */
export function webStorageAdapter(kind: "local" | "session", namespace = ""): StateAdapter {
  const prefix = namespace ? `bk:${namespace}:` : "bk:";
  const storage = () => (kind === "local" ? localStorage : sessionStorage);
  return {
    read(key) {
      try {
        const raw = storage().getItem(prefix + key);
        return raw === null ? undefined : JSON.parse(raw);
      } catch {
        return undefined;
      }
    },
    write(key, value) {
      try {
        if (value === undefined) storage().removeItem(prefix + key);
        else storage().setItem(prefix + key, JSON.stringify(value));
      } catch { /* storage unavailable */ }
    },
    // Other tabs write localStorage: keep this one in sync.
    watch: kind === "local" ? (notify) => {
      const onStorage = (e: StorageEvent) => {
        if (e.storageArea !== localStorage || !e.key?.startsWith(prefix)) return;
        // Items of other namespaces arrive under keys nobody here subscribes to: harmless.
        const rest = e.key.slice(prefix.length);
        let value: unknown;
        try {
          value = e.newValue === null ? undefined : JSON.parse(e.newValue);
        } catch {
          return;
        }
        notify(rest, value);
      };
      window.addEventListener("storage", onStorage);
      return () => window.removeEventListener("storage", onStorage);
    } : undefined,
  };
}

export interface UrlAdapterOptions {
  /** The query parameters that hold state. Unset: every key of the scope. */
  keys?: string[];
  /** How a change enters the history: `replace` (default: no new history entry) or `push` (Back returns to the old state). */
  history?: "replace" | "push";
  /** The adapter for the keys that are not in the URL. Needed when this adapter replaces `local`: `urlAdapter({ keys, fallback: webStorageAdapter("local", ns) })`. */
  fallback?: StateAdapter;
  /** The query parameter of a key. Default: the key without its `<component>:` prefix (`tabs:main` is `main`). */
  param?: (key: string) => string;
}

/**
 * The state in the URL: each key is a query parameter, written with `history.replaceState` (or `pushState`).
 * `popstate` (Back, Forward) reports the changed parameters to the store, so the components follow. Other
 * parameters of the address stay as they are. The store writes a string as it is and any other value as JSON.
 *
 * ```html
 * <bk-tabs persist-key="tab" persist-scope="url">…</bk-tabs>
 * ```
 * ```js
 * app.useAdapter(urlAdapter({ keys: ["tab", "page"], fallback: webStorageAdapter("local", "studio") }));
 * ```
 */
export function urlAdapter(options: UrlAdapterOptions = {}): StateAdapter {
  const param = options.param ?? ((key: string) => key.slice(key.indexOf(":") + 1));
  const mine = (key: string) => !options.keys || options.keys.includes(param(key));
  const known = new Map<string, string>(); // parameter → store key, for popstate
  const read = (key: string): unknown => {
    if (!mine(key)) return options.fallback?.read?.(key);
    if (typeof location === "undefined") return undefined;
    const name = param(key);
    known.set(name, key);
    const raw = new URLSearchParams(location.search).get(name);
    if (raw === null) return undefined;
    try {
      return JSON.parse(raw);
    } catch {
      return raw; // a plain string
    }
  };
  return {
    read,
    write(key, value) {
      if (!mine(key)) return options.fallback?.write(key, value);
      if (typeof location === "undefined") return;
      const name = param(key);
      known.set(name, key);
      const url = new URL(location.href);
      if (value === undefined) url.searchParams.delete(name);
      else {
        // The store quotes a string that would read back as JSON ("2", "true").
        const plain = typeof value === "string" && (() => { try { JSON.parse(value); return false; } catch { return true; } })();
        url.searchParams.set(name, plain ? value : JSON.stringify(value));
      }
      if (url.href === location.href) return;
      history[options.history === "push" ? "pushState" : "replaceState"](history.state, "", url);
    },
    watch(notify) {
      const onPop = () => { for (const key of known.values()) notify(key, read(key)); };
      window.addEventListener("popstate", onPop);
      const stopFallback = options.fallback?.watch?.(notify);
      return () => { window.removeEventListener("popstate", onPop); stopFallback?.(); };
    },
  };
}

const memoryAdapter = (): StateAdapter => ({ write() {} });
type Listener = (value: unknown) => void;
const id = (key: string, scope: StateScope) => `${scope}\u0000${key}`;

/** Same value? Persisted values compare by content (they come back as new objects from JSON). */
const equal = (a: unknown, b: unknown) => {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
};

export class StateStore {
  /** Values of backends that the store can't read back synchronously (memory, `load()`); it always reads readable ones. */
  private values = new Map<string, unknown>();
  /** Every key read, written or loaded per scope: what `snapshot()` and `reset()` cover. */
  private seen = new Map<StateScope, Set<string>>();
  private listeners = new Map<string, Set<Listener>>();
  private adapters = new Map<StateScope, StateAdapter>();
  private unwatch = new Map<StateScope, () => void>();
  /** Who uses the store now. Without a user it does not listen to the page, so the page does not keep an app that left it. */
  private users = 0;
  private loads = new Set<Promise<void>>();
  /** Read-only view handed to elements. */
  readonly handle: StateHandle;

  constructor(readonly namespace: string, private onChange?: (detail: StateChangeDetail) => void) {
    this.handle = Object.freeze({
      get: this.get.bind(this),
      set: this.set.bind(this),
      update: this.update.bind(this),
      subscribe: this.subscribe.bind(this),
    }) as StateHandle;
    this.useAdapter(webStorageAdapter("local", namespace), "local");
    this.useAdapter(webStorageAdapter("session", namespace), "session");
    this.useAdapter(memoryAdapter(), "memory");
    this.useAdapter(urlAdapter(), "url");
  }

  /** Resolves once every asynchronous `load()` started so far has finished. */
  get ready(): Promise<void> {
    return Promise.all([...this.loads]).then(() => undefined);
  }

  get<T>(key: string, scope: StateScope = "local"): T | undefined {
    this.see(key, scope);
    const k = id(key, scope);
    if (this.values.has(k)) return this.values.get(k) as T | undefined;
    const read = this.adapters.get(scope)?.read;
    return read ? (read(key) as T | undefined) : undefined;
  }

  set(key: string, value: unknown, scope: StateScope = "local") {
    if (equal(this.get(key, scope), value)) return;
    const adapter = this.adapters.get(scope);
    if (!adapter?.read) this.values.set(id(key, scope), value);
    adapter?.write(key, value);
    this.notify(key, value, scope);
  }

  update<T>(key: string, fn: (old: T | undefined) => T | undefined, scope: StateScope = "local") {
    this.set(key, fn(this.get<T>(key, scope)), scope);
  }

  subscribe<T>(key: string, fn: (value: T | undefined) => void, scope: StateScope = "local") {
    this.see(key, scope);
    const k = id(key, scope);
    let set = this.listeners.get(k);
    if (!set) this.listeners.set(k, (set = new Set()));
    set.add(fn as Listener);
    const release = this.hold();
    return () => {
      release();
      set.delete(fn as Listener);
      if (!set.size) this.listeners.delete(k);
    };
  }

  /** Follows the changes from elsewhere (another tab, Back) until the returned function runs. */
  hold(): () => void {
    if (!this.users++) for (const scope of this.adapters.keys()) this.watch(scope);
    let held = true;
    return () => {
      if (!held) return;
      held = false;
      if (--this.users) return;
      for (const stop of this.unwatch.values()) stop();
      this.unwatch.clear();
    };
  }

  private watch(scope: StateScope) {
    this.unwatch.get(scope)?.();
    const stop = this.users ? this.adapters.get(scope)?.watch?.((key, value) => this.external(key, value, scope)) : undefined;
    if (stop) this.unwatch.set(scope, stop);
    else this.unwatch.delete(scope);
  }

  /** Replaces the backend of a scope; an adapter with `load()` fills the store when it resolves (subscribers hear about every loaded entry). */
  useAdapter(adapter: StateAdapter, scope: StateScope = "local") {
    this.adapters.set(scope, adapter);
    this.watch(scope);
    // Buffered values belonged to the old backend; the store asks a readable one directly from now on.
    for (const k of [...this.values.keys()]) if (k.startsWith(`${scope}\u0000`)) this.values.delete(k);
    if (!adapter.load) return;
    const loading = Promise.resolve(adapter.load()).then((entries) => {
      if (this.adapters.get(scope) !== adapter) return;
      for (const [key, value] of Object.entries(entries ?? {})) this.external(key, value, scope);
    }).catch(() => { /* the backend failed: components keep their defaults */ }).finally(() => this.loads.delete(loading));
    this.loads.add(loading);
  }

  /** Removes one entry, or every entry of the scope this store has seen. */
  reset(key?: string, scope: StateScope = "local") {
    for (const k of key !== undefined ? [key] : [...(this.seen.get(scope) ?? [])]) this.set(k, undefined, scope);
  }

  /** The entries of a scope this store has seen (read, written or loaded), with their current values. */
  snapshot(scope: StateScope = "local"): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const key of this.seen.get(scope) ?? []) {
      const value = this.get(key, scope);
      if (value !== undefined) out[key] = value;
    }
    return out;
  }

  private see(key: string, scope: StateScope) {
    let keys = this.seen.get(scope);
    if (!keys) this.seen.set(scope, (keys = new Set()));
    keys.add(key);
  }

  /** A change from the backend (another tab, a load): tell subscribers, don't write it back. */
  private external(key: string, value: unknown, scope: StateScope) {
    this.see(key, scope);
    const k = id(key, scope);
    if (!this.adapters.get(scope)?.read) {
      if (this.values.has(k) && equal(this.values.get(k), value)) return;
      this.values.set(k, value);
    }
    this.notify(key, value, scope);
  }

  private notify(key: string, value: unknown, scope: StateScope) {
    for (const fn of [...(this.listeners.get(id(key, scope)) ?? [])]) fn(value);
    this.onChange?.({ key, value, scope });
  }
}

/* ---- finding the store of an element ---------------------------------------------------------- */

const stores = new WeakMap<Element, StateStore>();
let fallback: StateStore | undefined;

/** The `<bk-app-state>` an element belongs to: the closest one, also across shadow roots (itself included). */
function appOf(el: Element): Element | null {
  let node: Node | null = el;
  while (node) {
    if (node instanceof Element && node.localName === "bk-app-state") return node;
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return null;
}

/**
 * The store of an `<bk-app-state>` element, created on first use from its `storage-key`, so lookups work
 * even before the element is upgraded. Exposed for `<bk-app-state>`; elements use `stateFor()`.
 */
export function storeOf(app: Element): StateStore {
  let store = stores.get(app);
  if (!store) {
    store = new StateStore(app.getAttribute("storage-key") ?? "", (detail) =>
      app.dispatchEvent(new CustomEvent<StateChangeDetail>("change", { bubbles: true, detail })));
    stores.set(app, store);
  }
  return store;
}

/** The default store for elements outside any `<bk-app-state>`: entries under `bk:<key>`. */
export function defaultStore(): StateStore {
  return (fallback ??= new StateStore(""));
}

/** Read/write access to the state of the `<bk-app-state>` an element is in (the default store outside one). */
export function stateFor(el: Element): StateHandle {
  const app = appOf(el);
  return (app ? storeOf(app) : defaultStore()).handle;
}

/* ---- Lit binding -------------------------------------------------------------------------------- */

export interface StateControllerOptions<T> {
  /** Where the entry lives. Default: the `persist-scope` attribute of the host (`local`, `session`, `memory`, `url`), else `local`. */
  scope?: StateScope;
  /** Value while nothing is stored. */
  fallback?: T;
  /**
   * Called when the controller binds to an entry (with `undefined` if nothing is stored) and whenever
   * the entry changes elsewhere (another element, the app, another tab, an async load, a reset); not
   * for its own `set()`. Components mirror the value into a property here and go back to their
   * markup state on `undefined` (the entry was removed).
   */
  onChange?: (value: T | undefined) => void;
}

/**
 * Binds a Lit element to one entry of its store. `key` can be a function (for example from `persist-key`);
 * `undefined` disconnects. The host re-renders when the entry changes.
 *
 * ```ts
 * private filters = new StateController(this, "filters", { fallback: { status: "all" } });
 * render() { return html`${this.filters.value.status}`; }
 * ```
 */
export class StateController<T = unknown> implements ReactiveController {
  private state?: StateHandle;
  private key?: string;
  private off?: () => void;
  private own = false;
  private bound?: StateScope;

  constructor(
    private host: ReactiveControllerHost & HTMLElement,
    private keyOf: string | (() => string | undefined | null | false),
    private opts: StateControllerOptions<T> = {},
  ) {
    host.addController(this);
  }

  get value(): T | undefined {
    this.sync();
    if (!this.key || !this.state) return this.opts.fallback;
    return this.state.get<T>(this.key, this.scope) ?? this.opts.fallback;
  }

  set(value: T | undefined) {
    this.sync();
    if (!this.key || !this.state) return;
    this.own = true;
    try {
      this.state.set(this.key, value, this.scope);
    } finally {
      this.own = false;
    }
    // Its own change: no onChange (the host made it), but the host shows the new value.
    this.host.requestUpdate();
  }

  update(fn: (old: T | undefined) => T | undefined) {
    this.set(fn(this.value));
  }

  /** The scope: the option, else the `persist-scope` attribute of the host. */
  private get scope(): StateScope | undefined {
    if (this.opts.scope) return this.opts.scope;
    const attr = this.host.getAttribute("persist-scope");
    return attr && SCOPES.has(attr) ? (attr as StateScope) : undefined;
  }

  hostConnected() {
    // The element can have moved into another <bk-app-state>.
    this.state = undefined;
    this.key = undefined;
    this.sync();
  }

  hostDisconnected() {
    this.off?.();
    this.off = undefined;
  }

  hostUpdate() {
    this.sync();
  }

  /** Follows the key and the store; reports the value of a newly bound entry. */
  private sync() {
    if (!this.host.isConnected) return;
    const state = (this.state ??= stateFor(this.host));
    const key = (typeof this.keyOf === "function" ? this.keyOf() : this.keyOf) || undefined;
    const scope = this.scope;
    if (key === this.key && scope === this.bound && this.off) return;
    this.off?.();
    this.off = undefined;
    this.key = key;
    this.bound = scope;
    if (!key) return;
    this.off = state.subscribe<T>(key, (value) => {
      if (this.own) return;
      this.opts.onChange?.(value);
      this.host.requestUpdate();
    }, scope);
    this.opts.onChange?.(state.get<T>(key, scope));
  }
}
