import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { storeOf, type StateAdapter, type StateHandle, type StateScope } from "../internal/state.js";

export type { StateChangeDetail } from "../internal/state.js";

/**
 * The root of an app: holds its state. Invisible (`display: contents`); put it around everything,
 * usually around the `<bk-shell-app>`.
 *
 * ```html
 * <bk-app-state storage-key="studio">
 *   <bk-shell-app persist-key="shell">…</bk-shell-app>
 * </bk-app-state>
 * ```
 *
 * **One place for state.** Library components below keep their UI state here: the shell's sidebar
 * and aside, `<bk-split>` sizes, the chosen tab, collapsed panels and nav groups (each under its
 * `persist-key`), `<bk-columns>` scroll positions (`scroll-key`, session) and command-menu recents.
 * The app keeps its own data in the same store: `app.state.set("filters", …)` from anywhere, or a
 * `StateController` in a Lit element. Elements below get read/write access only; adapters, reset
 * and snapshot belong to the root.
 *
 * **Entries.** Keys of library components are `<component>:<persist-key>` (`app-shell:shell`,
 * `app-shell:shell.aside`, `split:ide`, `tabs:…`, `panel:…`, `nav-group:…`, `columns:…`,
 * `command-menu:…`). Each entry has a scope: `local` (persisted, the default), `session`, `memory` or `url`.
 *
 * **Persistence.** By default `local` entries go to localStorage and `session` entries to
 * sessionStorage, each as its own item `bk:<storage-key>:<key>`; other tabs stay in sync.
 * `useAdapter()` plugs in another backend (a server, IndexedDB): synchronous `read`, or `load()`
 * that delivers everything up front (`ready` resolves after it; components show their defaults
 * until then). Elements outside any `<bk-app-state>` use a default store under `bk:<key>`.
 *
 * **State in the URL.** `persist-scope="url"` on an element with `persist-key` (a tab, a split, a panel) keeps its entry in the
 * query string: `<bk-tabs persist-key="tab" persist-scope="url">` writes `?tab=paid`. A shared link or a reload restores it, and Back
 * and Forward step through it. The parameter is the `persist-key` (without the component prefix). `useAdapter(urlAdapter({ keys: […] }))`
 * puts chosen keys of another scope (for example your own `page` and `filters`) into the URL; `history: "push"` makes each change a
 * history entry. Other parameters of the address stay.
 *
 * Nested `<bk-app-state>`s each have their own store; an element uses the closest one.
 *
 * @slot - The app.
 * @fires {CustomEvent<StateChangeDetail>} change - After an entry changed, whoever changed it (an element, the app, another tab, a load); `detail` is `{ key, value, scope }`. Bubbles.
 *
 * @tag bk-app-state
 */
export class BkAppState extends LitElement {
  static properties = {
    storageKey: { attribute: "storage-key", reflect: true },
  };

  /** Namespace of the persisted entries (`bk:<storage-key>:<key>`). Read when the store is first used; set it in the markup. */
  declare storageKey: string | undefined;

  static styles = css`:host { display: contents; }`;

  /** Read and write entries: `get`, `set`, `update`, `subscribe`. */
  get state(): StateHandle {
    return storeOf(this).handle;
  }

  /** Resolves once the entries of an asynchronous adapter (`load()`) are in. */
  get ready(): Promise<void> {
    return storeOf(this).ready;
  }

  /** Persists `scope` (default `local`) through another backend from now on. */
  useAdapter(adapter: StateAdapter, scope: StateScope = "local") {
    storeOf(this).useAdapter(adapter, scope);
  }

  /** Removes one entry, or every entry of the scope this app has seen (`change` fires for each). */
  reset(key?: string, scope: StateScope = "local") {
    storeOf(this).reset(key, scope);
  }

  /** The entries of a scope that are in the store right now, for example to send them to a server. */
  snapshot(scope: StateScope = "local"): Record<string, unknown> {
    return storeOf(this).snapshot(scope);
  }

  render() {
    return html`<slot></slot>`;
  }
}

define("bk-app-state", BkAppState);

declare global {
  interface HTMLElementTagNameMap { "bk-app-state": BkAppState; }
}
