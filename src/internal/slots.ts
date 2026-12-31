import { html, nothing, type ReactiveController, type ReactiveControllerHost } from "lit";
import { lightDom, mutationObserver } from "./server.js";

/**
 * True if a slot has non-whitespace text or an element without the `hidden` attribute assigned. A slot
 * that forwards content (`flatten`) counts the elements that it receives.
 */
export function slotHasContent(slot: HTMLSlotElement) {
  // Without this check, `flatten` would give the fallback content of the slot itself.
  return slot.assignedNodes().length > 0 && slot.assignedNodes({ flatten: true }).some(shows);
}

const shows = (n: Node) => (n.nodeType === Node.ELEMENT_NODE ? !(n as Element).hasAttribute("hidden") : !!n.textContent?.trim());

/**
 * Knows the children of a component as the last update saw them. The first `slotchange` of a slot reports the children that
 * the first render read already: a component that renders for it renders twice.
 *
 *   private children$ = new ChildrenController(this);
 *   private onSlotChange = () => { if (this.children$.changed) this.requestUpdate(); };
 */
export class ChildrenController implements ReactiveController {
  private known: unknown[] = [];
  constructor(private host: ReactiveControllerHost & HTMLElement) { host.addController(this); }

  hostUpdate() { this.known = this.read(); }

  get changed() {
    const now = this.read();
    return now.length !== this.known.length || now.some((x, i) => x !== this.known[i]);
  }

  private read() {
    const out: unknown[] = [];
    for (const n of lightDom(this.host)?.childNodes ?? []) {
      if (n.nodeType === Node.TEXT_NODE) out.push((n as Text).data);
      else if (n instanceof HTMLSlotElement && n.getRootNode() instanceof ShadowRoot) out.push(n, n.slot, ...n.assignedNodes({ flatten: true }));
      else if (n.nodeType === Node.ELEMENT_NODE) out.push(n, (n as Element).slot);
    }
    return out;
  }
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
  /** The state of each slot that the shadow root reported. */
  private filled = new Map<string, boolean>();
  private blanks = new Map<string, boolean>();
  /** The state from the children of the host, before the slots exist: the first render is then already the right one. */
  private early = new Map<string, "filled" | "blank" | "">();
  private seen = new Set<HTMLSlotElement>();
  private hiddenObserver = mutationObserver(() => this.refreshAll());

  constructor(host: ReactiveControllerHost & HTMLElement) {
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

  private fromChildren(name: string) {
    const known = this.early.get(name);
    if (known !== undefined) return known;
    const host = this.host.isConnected ? lightDom(this.host) : null;
    // The parser of the page can add the children later: only an answer of the first render stays.
    if (!host) return "";
    let some = false, filled = false;
    for (const n of host.childNodes) {
      const element = n.nodeType === Node.ELEMENT_NODE ? n as Element : undefined;
      if (element ? element.slot !== name : name || n.nodeType !== Node.TEXT_NODE) continue;
      some = true;
      if (element instanceof HTMLSlotElement && element.getRootNode() instanceof ShadowRoot ? element.assignedNodes({ flatten: true }).some(shows) : element ? !element.hasAttribute("hidden") : !!n.textContent?.trim()) { filled = true; break; }
    }
    const state = filled ? "filled" : some ? "blank" : "";
    this.early.set(name, state);
    return state;
  }

  private updated = false;
  hostUpdated() {
    // The slots exist now. What they contain is compared with what the render knew: their `slotchange` then finds nothing new.
    if (this.updated && !this.early.size) return;
    this.updated = true;
    for (const slot of this.host.shadowRoot?.querySelectorAll("slot") ?? []) {
      if (this.filled.has(slot.name)) continue;
      const known = this.early.get(slot.name);
      if (known === undefined) this.read(slot);
      else {
        this.filled.set(slot.name, known === "filled");
        this.blanks.set(slot.name, known === "blank");
        this.update(slot);
      }
    }
    // A slot that this render left out: the next render asks the children again.
    this.early.clear();
  }

  /** Reads the state of a slot, and tells whether it is another one. */
  private read(slot: HTMLSlotElement) {
    const has = slotHasContent(slot), blank = !has && slot.assignedNodes().length > 0;
    if (!!this.filled.get(slot.name) === has && !!this.blanks.get(slot.name) === blank && this.filled.has(slot.name)) return false;
    this.filled.set(slot.name, has);
    this.blanks.set(slot.name, blank);
    return true;
  }

  private onSlotChange = (e: Event) => {
    const slot = e.target as HTMLSlotElement;
    if (!(slot instanceof HTMLSlotElement)) return;
    // A new slot adds its elements. A slot with other elements starts again: the old ones are free then.
    if (this.seen.has(slot)) this.observeAssigned();
    else { this.seen.add(slot); this.observe(slot); }
    this.update(slot);
  };

  /** Observes `hidden` on the elements that are assigned to the slots seen so far. */
  private observeAssigned() {
    this.hiddenObserver.disconnect();
    for (const slot of this.seen) this.observe(slot);
  }

  private observe(slot: HTMLSlotElement) {
    for (const n of slot.assignedNodes({ flatten: true })) if (n.nodeType === Node.ELEMENT_NODE) this.hiddenObserver.observe(n, { attributes: true, attributeFilter: ["hidden"] });
  }

  private refreshAll() {
    for (const slot of this.seen) this.update(slot);
  }

  private update(slot: HTMLSlotElement) {
    if (this.read(slot)) this.host.requestUpdate();
  }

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
