import { html, nothing, type ReactiveController, type ReactiveControllerHost } from "lit";
import { mutationObserver } from "./server.js";

/**
 * True if a slot has non-whitespace text or an element without the `hidden` attribute assigned. A slot
 * that forwards content (`flatten`) counts the elements that it receives.
 */
export function slotHasContent(slot: HTMLSlotElement) {
  return slot
    .assignedNodes({ flatten: true })
    .some((n) => (n.nodeType === Node.ELEMENT_NODE ? !(n as Element).hasAttribute("hidden") : !!n.textContent?.trim()));
}

/**
 * Tracks which slots of a component have content, so empty regions can take no space:
 *
 *   private slots = new SlotController(this);
 *   render() { return html`<footer ?hidden=${!this.slots.has("footer")}><slot name="footer"></slot></footer>`; }
 *
 * The default slot is `""`. Listens to `slotchange` on the shadow root (it bubbles there), so
 * templates need no @slotchange bindings. Re-renders the host only when a slot's state flips.
 * An element with the `hidden` attribute is not content. The controller observes that attribute on the
 * assigned elements, because a change of `hidden` fires no `slotchange`.
 */
export class SlotController implements ReactiveController {
  private readonly host: ReactiveControllerHost & HTMLElement;
  private filled = new Set<string>();
  private blanks = new Set<string>();
  private seen = new Set<HTMLSlotElement>();
  private hiddenObserver = mutationObserver(() => this.refreshAll());

  constructor(host: ReactiveControllerHost & HTMLElement) {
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

  private onSlotChange = (e: Event) => {
    const slot = e.target as HTMLSlotElement;
    if (!(slot instanceof HTMLSlotElement)) return;
    this.seen.add(slot);
    this.observeAssigned();
    this.update(slot);
  };

  /** Observes `hidden` on the elements that are assigned to the slots seen so far. */
  private observeAssigned() {
    this.hiddenObserver.disconnect();
    for (const slot of this.seen) {
      for (const n of slot.assignedNodes({ flatten: true })) {
        if (n.nodeType === Node.ELEMENT_NODE) this.hiddenObserver.observe(n, { attributes: true, attributeFilter: ["hidden"] });
      }
    }
  }

  private refreshAll() {
    for (const slot of this.seen) this.update(slot);
  }

  private update(slot: HTMLSlotElement) {
    const has = slotHasContent(slot);
    const blank = !has && slot.assignedNodes().length > 0;
    if (this.filled.has(slot.name) === has && this.blanks.has(slot.name) === blank) return;
    has ? this.filled.add(slot.name) : this.filled.delete(slot.name);
    blank ? this.blanks.add(slot.name) : this.blanks.delete(slot.name);
    this.host.requestUpdate();
  };

  hostConnected() {
    // LitElement creates its shadow root in connectedCallback before controllers connect.
    this.host.shadowRoot?.addEventListener("slotchange", this.onSlotChange);
    if (!this.seen.size) return;
    // Reconnecting unchanged light DOM fires no slotchange. Restore the observers and also
    // pick up content that changed while the host was disconnected.
    queueMicrotask(() => {
      if (!this.host.isConnected) return;
      this.observeAssigned();
      this.refreshAll();
    });
  }

  hostDisconnected() {
    this.host.shadowRoot?.removeEventListener("slotchange", this.onSlotChange);
    this.hiddenObserver.disconnect();
  }
}

/**
 * The default slot with fallback content (for example the text of a `label` attribute). The
 * fallback shows also when the light DOM holds only whitespace: a template of a framework often
 * puts a line break between the tags. Only the default slot gets text nodes.
 *
 *   html`<span part="label">${defaultSlot(this.slots, this.label)}</span>`
 */
export function defaultSlot(slots: SlotController, fallback: unknown) {
  return html`<slot>${fallback}</slot>${slots.blank() ? fallback : nothing}`;
}
