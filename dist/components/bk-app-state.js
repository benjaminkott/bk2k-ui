import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { storeOf } from "../internal/state.js";
class BkAppState extends BkElement {
  static properties = {
    storageKey: { attribute: "storage-key", reflect: true }
  };
  static styles = css`:host { display: contents; }`;
  release;
  connectedCallback() {
    super.connectedCallback();
    this.release = storeOf(this).hold();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.release?.();
  }
  /** Read and write entries: `get`, `set`, `update`, `subscribe`. */
  get state() {
    return storeOf(this).handle;
  }
  /** Resolves when the entries of an asynchronous adapter (`load()`) are loaded. */
  get ready() {
    return storeOf(this).ready;
  }
  /** Persists `scope` (default `local`) through another backend from now on. */
  useAdapter(adapter, scope = "local") {
    storeOf(this).useAdapter(adapter, scope);
  }
  /** Removes one entry, or every entry of the scope this app has seen (`change` fires for each). */
  reset(key, scope = "local") {
    storeOf(this).reset(key, scope);
  }
  /** The entries of a scope that are in the store right now, for example to send them to a server. */
  snapshot(scope = "local") {
    return storeOf(this).snapshot(scope);
  }
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-app-state", BkAppState);
export {
  BkAppState
};
//# sourceMappingURL=bk-app-state.js.map
