import type { ReactiveController, ReactiveControllerHost } from "lit";

/** True if a slot has elements or non-whitespace text assigned. */
export function slotHasContent(slot: HTMLSlotElement) {
  return slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || !!n.textContent?.trim());
}

/**
 * Tracks which slots of a component have content, so empty regions can take no space:
 *
 *   private slots = new SlotController(this);
 *   render() { return html`<footer ?hidden=${!this.slots.has("footer")}><slot name="footer"></slot></footer>`; }
 *
 * The default slot is `""`. Listens to `slotchange` on the shadow root (it bubbles there), so
 * templates need no @slotchange bindings. Re-renders the host only when a slot's state flips.
 */
export class SlotController implements ReactiveController {
  private readonly host: ReactiveControllerHost & HTMLElement;
  private filled = new Set<string>();

  constructor(host: ReactiveControllerHost & HTMLElement) {
    this.host = host;
    host.addController(this);
  }

  has(name = "") {
    return this.filled.has(name);
  }

  private onSlotChange = (e: Event) => {
    const slot = e.target as HTMLSlotElement;
    if (!(slot instanceof HTMLSlotElement)) return;
    const had = this.filled.has(slot.name);
    const has = slotHasContent(slot);
    if (had === has) return;
    has ? this.filled.add(slot.name) : this.filled.delete(slot.name);
    this.host.requestUpdate();
  };

  hostConnected() {
    // LitElement creates its shadow root in connectedCallback before controllers connect.
    this.host.shadowRoot?.addEventListener("slotchange", this.onSlotChange);
  }

  hostDisconnected() {
    this.host.shadowRoot?.removeEventListener("slotchange", this.onSlotChange);
  }
}
