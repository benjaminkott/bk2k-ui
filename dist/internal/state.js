/** Web Storage adapter: every entry is its own item `bk:<namespace>:<key>` (JSON); errors (private mode, quota) are ignored. */
export function webStorageAdapter(kind, namespace = "") {
    const prefix = namespace ? `bk:${namespace}:` : "bk:";
    const storage = () => (kind === "local" ? localStorage : sessionStorage);
    return {
        read(key) {
            try {
                const raw = storage().getItem(prefix + key);
                return raw === null ? undefined : JSON.parse(raw);
            }
            catch {
                return undefined;
            }
        },
        write(key, value) {
            try {
                if (value === undefined)
                    storage().removeItem(prefix + key);
                else
                    storage().setItem(prefix + key, JSON.stringify(value));
            }
            catch { /* storage unavailable */ }
        },
        // Other tabs write localStorage: keep this one in sync.
        watch: kind === "local" ? (notify) => {
            const onStorage = (e) => {
                if (e.storageArea !== localStorage || !e.key?.startsWith(prefix))
                    return;
                // Items of other namespaces arrive under keys nobody here subscribes to: harmless.
                const rest = e.key.slice(prefix.length);
                let value;
                try {
                    value = e.newValue === null ? undefined : JSON.parse(e.newValue);
                }
                catch {
                    return;
                }
                notify(rest, value);
            };
            window.addEventListener("storage", onStorage);
            return () => window.removeEventListener("storage", onStorage);
        } : undefined,
    };
}
const memoryAdapter = () => ({ write() { } });
const id = (key, scope) => `${scope}\u0000${key}`;
/** Same value? Persisted values compare by content (they come back as new objects from JSON). */
const equal = (a, b) => {
    if (Object.is(a, b))
        return true;
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null)
        return false;
    try {
        return JSON.stringify(a) === JSON.stringify(b);
    }
    catch {
        return false;
    }
};
export class StateStore {
    namespace;
    onChange;
    /** Values of backends that can't be read back synchronously (memory, `load()`); readable ones are always read. */
    values = new Map();
    /** Every key read, written or loaded per scope: what `snapshot()` and `reset()` cover. */
    seen = new Map();
    listeners = new Map();
    adapters = new Map();
    unwatch = new Map();
    loads = new Set();
    /** Read-only view handed to elements. */
    handle;
    constructor(namespace, onChange) {
        this.namespace = namespace;
        this.onChange = onChange;
        this.handle = Object.freeze({
            get: this.get.bind(this),
            set: this.set.bind(this),
            update: this.update.bind(this),
            subscribe: this.subscribe.bind(this),
        });
        this.useAdapter(webStorageAdapter("local", namespace), "local");
        this.useAdapter(webStorageAdapter("session", namespace), "session");
        this.useAdapter(memoryAdapter(), "memory");
    }
    /** Resolves once every asynchronous `load()` started so far has finished. */
    get ready() {
        return Promise.all([...this.loads]).then(() => undefined);
    }
    get(key, scope = "local") {
        this.see(key, scope);
        const k = id(key, scope);
        if (this.values.has(k))
            return this.values.get(k);
        const read = this.adapters.get(scope)?.read;
        return read ? read(key) : undefined;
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
            this.listeners.set(k, (set = new Set()));
        set.add(fn);
        return () => {
            set.delete(fn);
            if (!set.size)
                this.listeners.delete(k);
        };
    }
    /** Replaces the backend of a scope; an adapter with `load()` fills the store when it resolves (subscribers hear about every loaded entry). */
    useAdapter(adapter, scope = "local") {
        this.unwatch.get(scope)?.();
        this.adapters.set(scope, adapter);
        const stop = adapter.watch?.((key, value) => this.external(key, value, scope));
        if (stop)
            this.unwatch.set(scope, stop);
        else
            this.unwatch.delete(scope);
        // Buffered values belonged to the old backend; a readable one is asked directly from now on.
        for (const k of [...this.values.keys()])
            if (k.startsWith(`${scope}\u0000`))
                this.values.delete(k);
        if (!adapter.load)
            return;
        const loading = Promise.resolve(adapter.load()).then((entries) => {
            if (this.adapters.get(scope) !== adapter)
                return;
            for (const [key, value] of Object.entries(entries ?? {}))
                this.external(key, value, scope);
        }).catch(() => { }).finally(() => this.loads.delete(loading));
        this.loads.add(loading);
    }
    /** Removes one entry, or every entry of the scope this store has seen. */
    reset(key, scope = "local") {
        for (const k of key !== undefined ? [key] : [...(this.seen.get(scope) ?? [])])
            this.set(k, undefined, scope);
    }
    /** The entries of a scope this store has seen (read, written or loaded), with their current values. */
    snapshot(scope = "local") {
        const out = {};
        for (const key of this.seen.get(scope) ?? []) {
            const value = this.get(key, scope);
            if (value !== undefined)
                out[key] = value;
        }
        return out;
    }
    see(key, scope) {
        let keys = this.seen.get(scope);
        if (!keys)
            this.seen.set(scope, (keys = new Set()));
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
        for (const fn of [...(this.listeners.get(id(key, scope)) ?? [])])
            fn(value);
        this.onChange?.({ key, value, scope });
    }
}
/* ---- finding the store of an element ---------------------------------------------------------- */
const stores = new WeakMap();
let fallback;
/** The `<bk-app>` an element belongs to: the closest one, also across shadow roots (itself included). */
function appOf(el) {
    let node = el;
    while (node) {
        if (node instanceof Element && node.localName === "bk-app")
            return node;
        node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
    }
    return null;
}
/**
 * The store of an `<bk-app>` element, created on first use from its `storage-key`, so lookups work
 * even before the element is upgraded. Exposed for `<bk-app>`; elements use `stateFor()`.
 */
export function storeOf(app) {
    let store = stores.get(app);
    if (!store) {
        store = new StateStore(app.getAttribute("storage-key") ?? "", (detail) => app.dispatchEvent(new CustomEvent("change", { bubbles: true, composed: true, detail })));
        stores.set(app, store);
    }
    return store;
}
/** The default store for elements outside any `<bk-app>`: entries under `bk:<key>`. */
export function defaultStore() {
    return (fallback ??= new StateStore(""));
}
/** Read/write access to the state of the `<bk-app>` an element is in (the default store outside one). */
export function stateFor(el) {
    const app = appOf(el);
    return (app ? storeOf(app) : defaultStore()).handle;
}
/**
 * Binds a Lit element to one entry of its store. `key` may be a function (e.g. from `persist-key`);
 * `undefined` disconnects. The host re-renders when the entry changes.
 *
 * ```ts
 * private filters = new StateController(this, "filters", { fallback: { status: "all" } });
 * render() { return html`${this.filters.value.status}`; }
 * ```
 */
export class StateController {
    host;
    keyOf;
    opts;
    state;
    key;
    off;
    own = false;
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
        return this.state.get(this.key, this.opts.scope) ?? this.opts.fallback;
    }
    set(value) {
        this.sync();
        if (!this.key || !this.state)
            return;
        this.own = true;
        try {
            this.state.set(this.key, value, this.opts.scope);
        }
        finally {
            this.own = false;
        }
        // Its own change: no onChange (the host made it), but the host shows the new value.
        this.host.requestUpdate();
    }
    update(fn) {
        this.set(fn(this.value));
    }
    hostConnected() {
        // The element may have moved into another <bk-app>.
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
    sync() {
        if (!this.host.isConnected)
            return;
        const state = (this.state ??= stateFor(this.host));
        const key = (typeof this.keyOf === "function" ? this.keyOf() : this.keyOf) || undefined;
        if (key === this.key && this.off)
            return;
        this.off?.();
        this.off = undefined;
        this.key = key;
        if (!key)
            return;
        this.off = state.subscribe(key, (value) => {
            if (this.own)
                return;
            this.opts.onChange?.(value);
            this.host.requestUpdate();
        }, this.opts.scope);
        this.opts.onChange?.(state.get(key, this.opts.scope));
    }
}
//# sourceMappingURL=state.js.map