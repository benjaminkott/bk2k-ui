import { html, nothing, type ReactiveController, type ReactiveControllerHost } from "lit";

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
  private blanks = new Set<string>();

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
  }

  hostDisconnected() {
    this.host.shadowRoot?.removeEventListener("slotchange", this.onSlotChange);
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
