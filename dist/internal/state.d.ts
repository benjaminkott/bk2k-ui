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
export declare function webStorageAdapter(kind: "local" | "session", namespace?: string): StateAdapter;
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
export declare function urlAdapter(options?: UrlAdapterOptions): StateAdapter;
export declare class StateStore {
    readonly namespace: string;
    private onChange?;
    /** Values of backends that the store can't read back synchronously (memory, `load()`); it always reads readable ones. */
    private values;
    /** Every key read, written or loaded per scope: what `snapshot()` and `reset()` cover. */
    private seen;
    private listeners;
    private adapters;
    private unwatch;
    /** Who uses the store now. Without a user it does not listen to the page, so the page does not keep an app that left it. */
    private users;
    private loads;
    /** Read-only view handed to elements. */
    readonly handle: StateHandle;
    constructor(namespace: string, onChange?: ((detail: StateChangeDetail) => void) | undefined);
    /** Resolves once every asynchronous `load()` started so far has finished. */
    get ready(): Promise<void>;
    get<T>(key: string, scope?: StateScope): T | undefined;
    set(key: string, value: unknown, scope?: StateScope): void;
    update<T>(key: string, fn: (old: T | undefined) => T | undefined, scope?: StateScope): void;
    subscribe<T>(key: string, fn: (value: T | undefined) => void, scope?: StateScope): () => void;
    /** Follows the changes from elsewhere (another tab, Back) until the returned function runs. */
    hold(): () => void;
    private watch;
    /** Replaces the backend of a scope; an adapter with `load()` fills the store when it resolves (subscribers hear about every loaded entry). */
    useAdapter(adapter: StateAdapter, scope?: StateScope): void;
    /** Removes one entry, or every entry of the scope this store has seen. */
    reset(key?: string, scope?: StateScope): void;
    /** The entries of a scope this store has seen (read, written or loaded), with their current values. */
    snapshot(scope?: StateScope): Record<string, unknown>;
    private see;
    /** A change from the backend (another tab, a load): tell subscribers, don't write it back. */
    private external;
    private notify;
}
/**
 * The store of an `<bk-app-state>` element, created on first use from its `storage-key`, so lookups work
 * even before the element is upgraded. Exposed for `<bk-app-state>`; elements use `stateFor()`.
 */
export declare function storeOf(app: Element): StateStore;
/** The default store for elements outside any `<bk-app-state>`: entries under `bk:<key>`. */
export declare function defaultStore(): StateStore;
/** Read/write access to the state of the `<bk-app-state>` an element is in (the default store outside one). */
export declare function stateFor(el: Element): StateHandle;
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
export declare class StateController<T = unknown> implements ReactiveController {
    private host;
    private keyOf;
    private opts;
    private state?;
    private key?;
    private off?;
    private own;
    private bound?;
    constructor(host: ReactiveControllerHost & HTMLElement, keyOf: string | (() => string | undefined | null | false), opts?: StateControllerOptions<T>);
    get value(): T | undefined;
    set(value: T | undefined): void;
    update(fn: (old: T | undefined) => T | undefined): void;
    /** The scope: the option, else the `persist-scope` attribute of the host. */
    private get scope();
    hostConnected(): void;
    hostDisconnected(): void;
    hostUpdate(): void;
    /** Follows the key and the store; reports the value of a newly bound entry. */
    private sync;
}
//# sourceMappingURL=state.d.ts.map