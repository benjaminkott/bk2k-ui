import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { storeOf, type StateAdapter, type StateHandle, type StateScope } from "../internal/state.js";

export type { StateChangeDetail } from "../internal/state.js";

/**
 * The root of an app. It stores the state of the app. It is invisible (`display: contents`).
 * Put it around everything, usually around the `<bk-shell-app>`.
 *
 * ```html
 * <bk-app-state storage-key="studio">
 *   <bk-shell-app persist-key="shell">…</bk-shell-app>
 * </bk-app-state>
 * ```
 *
 * **One place for state.** Library components below it store their UI state here: the sidebar and aside of the shell, the sizes of `<bk-split>`, the chosen tab,
 * collapsed panels and nav groups (each under its `persist-key`), the scroll positions of `<bk-columns>` (`scroll-key`, session) and the recent entries of the command menu.
 * The app stores its own data in the same store: `app.state.set("filters", …)` from anywhere, or a `StateController` in a Lit element.
 * Elements below it get read and write access only. Only the root has adapters, reset and snapshot.
 *
 * **Entries.** Keys of library components are `<component>:<persist-key>` (`app-shell:shell`,
 * `app-shell:shell.aside`, `split:ide`, `tabs:…`, `panel:…`, `nav-group:…`, `columns:…`,
 * `command-menu:…`). Each entry has a scope: `local` (persisted, the default), `session`, `memory` or `url`.
 *
 * **Persistence.** By default, `local` entries go to localStorage and `session` entries to sessionStorage, each as its own item `bk:<storage-key>:<key>`. Other tabs stay in sync.
 * `useAdapter()` connects another backend (a server, IndexedDB): a synchronous `read`, or `load()`, which delivers everything up front
 * (`ready` resolves after it; components show their defaults until then). Elements outside any `<bk-app-state>` use a default store under `bk:<key>`.
 *
 * **State in the URL.** `persist-scope="url"` on an element with `persist-key` (a tab, a split, a panel) stores its entry in the query string:
 * `<bk-tabs persist-key="tab" persist-scope="url">` writes `?tab=paid`. A shared link or a reload restores it, and Back and Forward step through it.
 * The parameter is the `persist-key` (without the component prefix). `useAdapter(urlAdapter({ keys: […] }))` puts chosen keys of another scope
 * (for example your own `page` and `filters`) into the URL. `history: "push"` makes each change a history entry. The other parameters of the address stay.
 *
 * Nested `<bk-app-state>`s each have their own store. An element uses the closest one.
 *
 * @slot - The app.
 * @fires {CustomEvent<StateChangeDetail>} change - After an entry changes, whoever changes it (an element, the app, another tab, a load). `detail` is `{ key, value, scope }`. Bubbles.
 *
 * @tag bk-app-state
 */
export class BkAppState extends BkElement {
  static properties = {
    storageKey: { attribute: "storage-key", reflect: true },
  };

  /** The namespace of the persisted entries (`bk:<storage-key>:<key>`). The store reads it when it is first used. Set it in the markup. */
  declare storageKey: string | undefined;

  static styles = css`:host { display: contents; }`;

  private release?: () => void;

  connectedCallback() {
    super.connectedCallback();
    this.release = storeOf(this).hold();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.release?.();
  }

  /** Read and write entries: `get`, `set`, `update`, `subscribe`. */
  get state(): StateHandle {
    return storeOf(this).handle;
  }

  /** Resolves when the entries of an asynchronous adapter (`load()`) are loaded. */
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
