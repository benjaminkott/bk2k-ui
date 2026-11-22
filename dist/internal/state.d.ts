import type { ReactiveController, ReactiveControllerHost } from "lit";
/**
 * The central state store: one per `<bk-app>`, plus a default store for elements outside any
 * `<bk-app>`. Library components keep their UI state in it (sidebar, split sizes, tabs, …) and apps
 * their own data; everything is persisted in one place through an exchangeable adapter.
 *
 * Elements only ever get a `StateHandle` (read, write, subscribe). Adapters, reset and snapshot are
 * reserved for the root (`<bk-app>`).
 */
/** Where an entry lives: `local` is persisted by the adapter, `session` for the tab's session, `memory` not at all. */
export type StateScope = "local" | "session" | "memory";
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
/** Detail of the `change` event of `<bk-app>`. */
export interface StateChangeDetail {
    key: string;
    value: unknown;
    scope: StateScope;
}
/** Web Storage adapter: every entry is its own item `bk:<namespace>:<key>` (JSON); errors (private mode, quota) are ignored. */
export declare function webStorageAdapter(kind: "local" | "session", namespace?: string): StateAdapter;
export declare class StateStore {
    readonly namespace: string;
    private onChange?;
    /** Values of backends that can't be read back synchronously (memory, `load()`); readable ones are always read. */
    private values;
    /** Every key read, written or loaded per scope: what `snapshot()` and `reset()` cover. */
    private seen;
    private listeners;
    private adapters;
    private unwatch;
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
 * The store of an `<bk-app>` element, created on first use from its `storage-key`, so lookups work
 * even before the element is upgraded. Exposed for `<bk-app>`; elements use `stateFor()`.
 */
export declare function storeOf(app: Element): StateStore;
/** The default store for elements outside any `<bk-app>`: entries under `bk:<key>`. */
export declare function defaultStore(): StateStore;
/** Read/write access to the state of the `<bk-app>` an element is in (the default store outside one). */
export declare function stateFor(el: Element): StateHandle;
export interface StateControllerOptions<T> {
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
 * Binds a Lit element to one entry of its store. `key` may be a function (e.g. from `persist-key`);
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
    constructor(host: ReactiveControllerHost & HTMLElement, keyOf: string | (() => string | undefined | null | false), opts?: StateControllerOptions<T>);
    get value(): T | undefined;
    set(value: T | undefined): void;
    update(fn: (old: T | undefined) => T | undefined): void;
    hostConnected(): void;
    hostDisconnected(): void;
    hostUpdate(): void;
    /** Follows the key and the store; reports the value of a newly bound entry. */
    private sync;
}
//# sourceMappingURL=state.d.ts.map