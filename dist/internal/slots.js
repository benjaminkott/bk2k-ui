import { html, nothing } from "lit";
import { mutationObserver } from "./server.js";
function slotHasContent(slot) {
  return slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE ? !n.hasAttribute("hidden") : !!n.textContent?.trim());
}
class SlotController {
  host;
  filled = /* @__PURE__ */ new Set();
  blanks = /* @__PURE__ */ new Set();
  seen = /* @__PURE__ */ new Set();
  hiddenObserver = mutationObserver(() => this.refreshAll());
  constructor(host) {
    this.host = host;
    host.addController(this);
  }
  has(name = "") {
    return this.filled.has(name);
  }
  /**
   * True if a slot has nodes assigned, but only text of whitespace. The browser then hides the
   * fallback content of the slot, although the slot shows nothing: `defaultSlot()` shows it.
   */
  blank(name = "") {
    return this.blanks.has(name);
  }
  onSlotChange = (e) => {
    const slot = e.target;
    if (!(slot instanceof HTMLSlotElement))
      return;
    this.seen.add(slot);
    this.observeAssigned();
    this.update(slot);
  };
  /** Observes `hidden` on the elements that are assigned to the slots seen so far. */
  observeAssigned() {
    this.hiddenObserver.disconnect();
    for (const slot of this.seen) {
      for (const n of slot.assignedNodes({ flatten: true })) {
        if (n.nodeType === Node.ELEMENT_NODE)
          this.hiddenObserver.observe(n, { attributes: true, attributeFilter: ["hidden"] });
      }
    }
  }
  refreshAll() {
    for (const slot of this.seen)
      this.update(slot);
  }
  update(slot) {
    const has = slotHasContent(slot);
    const blank = !has && slot.assignedNodes().length > 0;
    if (this.filled.has(slot.name) === has && this.blanks.has(slot.name) === blank)
      return;
    has ? this.filled.add(slot.name) : this.filled.delete(slot.name);
    blank ? this.blanks.add(slot.name) : this.blanks.delete(slot.name);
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
  SlotController,
  defaultSlot,
  slotHasContent
};
//# sourceMappingURL=slots.js.map
