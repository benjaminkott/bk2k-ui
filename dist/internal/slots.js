import { html, nothing } from "lit";
import { lightDom, mutationObserver } from "./server.js";
function slotHasContent(slot) {
  return slot.assignedNodes().length > 0 && slot.assignedNodes({ flatten: true }).some(shows);
}
const shows = (n) => n.nodeType === Node.ELEMENT_NODE ? !n.hasAttribute("hidden") : !!n.textContent?.trim();
class ChildrenController {
  host;
  known = [];
  constructor(host) {
    this.host = host;
    host.addController(this);
  }
  hostUpdate() {
    this.known = this.read();
  }
  get changed() {
    const now = this.read();
    return now.length !== this.known.length || now.some((x, i) => x !== this.known[i]);
  }
  read() {
    const out = [];
    for (const n of lightDom(this.host)?.childNodes ?? []) {
      if (n.nodeType === Node.TEXT_NODE)
        out.push(n.data);
      else if (n instanceof HTMLSlotElement && n.getRootNode() instanceof ShadowRoot)
        out.push(n, n.slot, ...n.assignedNodes({ flatten: true }));
      else if (n.nodeType === Node.ELEMENT_NODE)
        out.push(n, n.slot);
    }
    return out;
  }
}
class SlotController {
  host;
  /** The state of each slot that the shadow root reported. */
  filled = /* @__PURE__ */ new Map();
  blanks = /* @__PURE__ */ new Map();
  /** The state from the children of the host, before the slots exist: the first render is then already the right one. */
  early = /* @__PURE__ */ new Map();
  seen = /* @__PURE__ */ new Set();
  hiddenObserver = mutationObserver(() => this.refreshAll());
  constructor(host) {
    this.host = host;
    host.addController(this);
  }
  has(name = "") {
    return this.filled.get(name) ?? this.fromChildren(name) === "filled";
  }
  /**
   * True if a slot has nodes assigned, but only text of whitespace. The browser then hides the
   * fallback content of the slot, although the slot shows nothing: `defaultSlot()` shows it.
   */
  blank(name = "") {
    return this.blanks.get(name) ?? this.fromChildren(name) === "blank";
  }
  fromChildren(name) {
    const known = this.early.get(name);
    if (known !== void 0)
      return known;
    const host = this.host.isConnected ? lightDom(this.host) : null;
    if (!host)
      return "";
    let some = false, filled = false;
    for (const n of host.childNodes) {
      const element = n.nodeType === Node.ELEMENT_NODE ? n : void 0;
      if (element ? element.slot !== name : name || n.nodeType !== Node.TEXT_NODE)
        continue;
      some = true;
      if (element instanceof HTMLSlotElement && element.getRootNode() instanceof ShadowRoot ? element.assignedNodes({ flatten: true }).some(shows) : element ? !element.hasAttribute("hidden") : !!n.textContent?.trim()) {
        filled = true;
        break;
      }
    }
    const state = filled ? "filled" : some ? "blank" : "";
    this.early.set(name, state);
    return state;
  }
  updated = false;
  hostUpdated() {
    if (this.updated && !this.early.size)
      return;
    this.updated = true;
    for (const slot of this.host.shadowRoot?.querySelectorAll("slot") ?? []) {
      if (this.filled.has(slot.name))
        continue;
      const known = this.early.get(slot.name);
      if (known === void 0)
        this.read(slot);
      else {
        this.filled.set(slot.name, known === "filled");
        this.blanks.set(slot.name, known === "blank");
        this.update(slot);
      }
    }
    this.early.clear();
  }
  /** Reads the state of a slot, and tells whether it is another one. */
  read(slot) {
    const has = slotHasContent(slot), blank = !has && slot.assignedNodes().length > 0;
    if (!!this.filled.get(slot.name) === has && !!this.blanks.get(slot.name) === blank && this.filled.has(slot.name))
      return false;
    this.filled.set(slot.name, has);
    this.blanks.set(slot.name, blank);
    return true;
  }
  onSlotChange = (e) => {
    const slot = e.target;
    if (!(slot instanceof HTMLSlotElement))
      return;
    if (this.seen.has(slot))
      this.observeAssigned();
    else {
      this.seen.add(slot);
      this.observe(slot);
    }
    this.update(slot);
  };
  /** Observes `hidden` on the elements that are assigned to the slots seen so far. */
  observeAssigned() {
    this.hiddenObserver.disconnect();
    for (const slot of this.seen)
      this.observe(slot);
  }
  observe(slot) {
    for (const n of slot.assignedNodes({ flatten: true }))
      if (n.nodeType === Node.ELEMENT_NODE)
        this.hiddenObserver.observe(n, { attributes: true, attributeFilter: ["hidden"] });
  }
  refreshAll() {
    for (const slot of this.seen)
      this.update(slot);
  }
  update(slot) {
    if (this.read(slot))
      this.host.requestUpdate();
  }
  hostConnected() {
    this.host.shadowRoot?.addEventListener("slotchange", this.onSlotChange);
    if (!this.seen.size)
      return;
    queueMicrotask(() => {
      if (!this.host.isConnected)
        return;
      this.observeAssigned();
      this.refreshAll();
    });
  }
  hostDisconnected() {
    this.host.shadowRoot?.removeEventListener("slotchange", this.onSlotChange);
    this.hiddenObserver.disconnect();
  }
}
function defaultSlot(slots, fallback) {
  return html`<slot>${fallback}</slot>${slots.blank() ? fallback : nothing}`;
}
export {
  ChildrenController,
  SlotController,
  defaultSlot,
  slotHasContent
};
//# sourceMappingURL=slots.js.map
