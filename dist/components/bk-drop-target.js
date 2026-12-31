import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
function receivingState(type) {
  return `receiving-${type.toLowerCase().replace(/[^a-z0-9-]/g, "-")}`;
}
const STALE_MS = 1e3;
class BkDropTarget extends BkElement {
  static properties = {
    accept: {},
    effect: {},
    scope: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true }
  };
  internals = this.attachInternals();
  /** Number of enters minus leaves. `dragenter` and `dragleave` also fire for each element inside. */
  depth = 0;
  /** The accepted types of the drag that is over the target now. */
  types = [];
  /** Ends a drag that sends no more `dragover` (it left through a frame, the user pressed Escape). */
  stale;
  constructor() {
    super();
    this.accept = "";
    this.effect = "move";
    this.scope = "self";
    this.disabled = false;
    this.addEventListener("dragenter", this.onEnter);
    this.addEventListener("dragover", this.onOver);
    this.addEventListener("dragleave", this.onLeave);
    this.addEventListener("drop", this.onDrop);
  }
  static styles = [base, css`
    :host { display: block; }
    :host(:state(receiving)) {
      outline: var(--bk-drop-target-width, 2px) dashed var(--bk-drop-target-color, var(--bk-accent-solid));
      outline-offset: var(--bk-drop-target-offset, var(--bk-focus-offset));
      border-radius: var(--bk-drop-target-radius, var(--bk-radius-container, var(--bk-radius-lg)));
    }
    @media (forced-colors: active) { :host(:state(receiving)) { outline-color: Highlight; } }

    /* scope="page": the host takes no space; the overlay lies in the top layer over the whole page. */
    :host([scope="page"]) { display: contents; }
    :host([scope="page"]:state(receiving)) { outline: none; }
    .overlay {
      position: fixed; inset: 0; width: auto; height: auto; max-width: none; max-height: none; margin: 0; border: 0;
      padding: var(--bk-space-section);
      display: grid; place-items: center;
      background: var(--bk-drop-target-overlay-bg, var(--bk-scrim));
      backdrop-filter: var(--bk-drop-target-overlay-blur, var(--bk-blur-scrim));
      color: inherit;
      opacity: 0;
      transition: opacity var(--bk-duration-fast) var(--bk-ease-enter), overlay var(--bk-duration-fast) allow-discrete, display var(--bk-duration-fast) allow-discrete;
    }
    .overlay:not(:popover-open) { display: none; }
    .overlay:popover-open { opacity: 1; }
    @starting-style { .overlay:popover-open { opacity: 0; } }
    .overlay::backdrop { display: none; }
    .panel {
      max-width: var(--bk-measure-md, 40rem);
      padding: var(--bk-drop-target-panel-padding, var(--bk-space-8));
      border: var(--bk-drop-target-width, 2px) dashed var(--bk-drop-target-color, var(--bk-accent-solid));
      border-radius: var(--bk-drop-target-panel-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      background: var(--bk-drop-target-panel-bg, var(--bk-layer-modal-bg));
      color: var(--bk-drop-target-panel-fg, var(--bk-text));
      box-shadow: var(--bk-drop-target-panel-shadow, var(--bk-layer-modal-shadow));
      font-size: var(--bk-drop-target-panel-font-size, var(--bk-text-lg)); font-weight: var(--bk-weight-semibold);
      line-height: var(--bk-line-height-body); text-align: center;
    }
    @media (prefers-reduced-motion: reduce) { .overlay { transition: none; } }
    @media (forced-colors: active) { .overlay { background: Canvas; } .panel { border-color: Highlight; } }
  `];
  get page() {
    return this.scope === "page";
  }
  /** The accepted types of this drag (all its types without `accept`), also while the target is disabled. */
  matched(e) {
    const types = [...e.dataTransfer?.types ?? []];
    const wanted = this.accept.split(/[\s,]+/).filter(Boolean).map((t) => t.toLowerCase());
    return wanted.length ? types.filter((t) => wanted.includes(t.toLowerCase())) : types;
  }
  /** True if this drag has a type that the element accepts, also while it is disabled. */
  acceptsType(e) {
    if (!e.dataTransfer)
      return false;
    return !this.accept.trim() || this.matched(e).length > 0;
  }
  /** True if this drag has a type that the element accepts and the element is enabled. */
  takes(e) {
    return !this.disabled && this.acceptsType(e);
  }
  /** A disabled target refuses an accepted drag, so the browser does not open a dropped file in the tab. */
  refuse(e) {
    if (!this.disabled || !this.acceptsType(e))
      return false;
    e.preventDefault();
    e.dataTransfer.dropEffect = "none";
    return true;
  }
  /** The accepted types of the drag over the target now (empty without a drag). Each one also has a custom state, see `receivingState()`. */
  get receivingTypes() {
    return this.types;
  }
  /** Shows the drag of `types` over the target, or no drag (`null`). */
  receive(types) {
    this.session(!!types);
    const states = this.internals.states;
    const next = types ?? [];
    if (states.has("receiving") === !!types && next.length === this.types.length && next.every((t, i) => t === this.types[i]))
      return;
    for (const t of this.types)
      states.delete(receivingState(t));
    this.types = next;
    for (const t of next)
      states.add(receivingState(t));
    if (types)
      states.add("receiving");
    else
      states.delete("receiving");
    const overlay = this.renderRoot.querySelector(".overlay");
    if (overlay && "showPopover" in overlay) {
      const open = overlay.matches(":popover-open");
      if (types && !open)
        overlay.showPopover();
      else if (!types && open)
        overlay.hidePopover();
    }
  }
  /** Ends the drag: no state, no overlay. */
  end = () => {
    this.depth = 0;
    this.receive(null);
  };
  onKey = (e) => {
    if (e.key === "Escape")
      this.end();
  };
  /** While a drag is over the target: it ends with a drop or a `dragend` anywhere, Escape, or no more `dragover`. */
  session(on) {
    clearTimeout(this.stale);
    this.stale = on ? setTimeout(this.end, STALE_MS) : void 0;
    if (on === this.listening)
      return;
    this.listening = on;
    const listen = on ? document.addEventListener.bind(document) : document.removeEventListener.bind(document);
    listen("drop", this.onAnyDrop, true);
    listen("dragend", this.end, true);
    listen("keydown", this.onKey, true);
  }
  listening = false;
  /** A drop somewhere else ends the drag here. The own drop ends it in `onDrop`, after the app has the event. */
  onAnyDrop = (e) => {
    if (!e.composedPath().includes(this))
      queueMicrotask(this.end);
  };
  onEnter = (e) => {
    if (this.page || !this.takes(e))
      return;
    e.preventDefault();
    this.depth++;
    this.receive(this.matched(e));
  };
  onOver = (e) => {
    if (this.page)
      return;
    if (this.refuse(e) || !this.takes(e))
      return;
    e.preventDefault();
    e.dataTransfer.dropEffect = this.effect;
    this.receive(this.matched(e));
  };
  onLeave = (e) => {
    if (this.page || !this.takes(e))
      return;
    this.depth = Math.max(0, this.depth - 1);
    if (!this.depth)
      this.receive(null);
  };
  onDrop = (e) => {
    if (this.refuse(e)) {
      e.stopImmediatePropagation();
      return;
    }
    if (!this.takes(e))
      return;
    e.preventDefault();
    this.end();
  };
  // scope="page": the document sends every drag. The listeners use the capture phase, so no handler of the page hides an event.
  onPageEnter = (e) => {
    if (!this.takes(e))
      return;
    e.preventDefault();
    this.depth++;
    this.receive(this.matched(e));
  };
  onPageOver = (e) => {
    if (!this.takes(e))
      return;
    e.preventDefault();
    e.dataTransfer.dropEffect = this.effect;
    this.receive(this.matched(e));
  };
  onPageLeave = (e) => {
    if (!this.takes(e))
      return;
    this.depth = Math.max(0, this.depth - 1);
    if (!this.depth)
      this.receive(null);
  };
  /**
   * A drop on the page. The overlay covers the page, so the drop is on the overlay, and the native event reaches the
   * target (`onDrop`). A drop that misses the overlay goes to the target as a new `drop` event with the same data.
   */
  onPageDrop = (e) => {
    if (!this.takes(e) || e.composedPath().includes(this))
      return;
    e.preventDefault();
    e.stopPropagation();
    this.end();
    this.dispatchEvent(new DragEvent("drop", {
      dataTransfer: e.dataTransfer,
      bubbles: true,
      composed: true,
      cancelable: true,
      clientX: e.clientX,
      clientY: e.clientY,
      shiftKey: e.shiftKey,
      ctrlKey: e.ctrlKey,
      altKey: e.altKey,
      metaKey: e.metaKey
    }));
  };
  pageOn = false;
  /** Connects the listeners of the page while `scope="page"` and connected. */
  listenPage(on) {
    if (on === this.pageOn)
      return;
    this.pageOn = on;
    const listen = on ? document.addEventListener.bind(document) : document.removeEventListener.bind(document);
    listen("dragenter", this.onPageEnter, true);
    listen("dragover", this.onPageOver, true);
    listen("dragleave", this.onPageLeave, true);
    listen("drop", this.onPageDrop, true);
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated)
      this.listenPage(this.page);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.listenPage(false);
    this.end();
  }
  updated() {
    this.listenPage(this.page && this.isConnected);
    if (this.disabled)
      this.end();
  }
  render() {
    return this.page ? html`<div class="overlay" part="overlay" popover="manual"><div class="panel" part="panel"><slot></slot></div></div>` : html`<slot></slot>`;
  }
}
define("bk-drop-target", BkDropTarget);
export {
  BkDropTarget,
  receivingState
};
//# sourceMappingURL=bk-drop-target.js.map
