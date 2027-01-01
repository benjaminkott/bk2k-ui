import { type ReactiveController, type ReactiveControllerHost } from "lit";
/**
 * True if a slot has non-whitespace text or an element without the `hidden` attribute assigned. A slot
 * that forwards content (`flatten`) counts the elements that it receives.
 */
export declare function slotHasContent(slot: HTMLSlotElement): boolean;
/**
 * Knows the children of a component as the last update saw them. The first `slotchange` of a slot reports the children that
 * the first render read already: a component that renders for it renders twice.
 *
 *   private children$ = new ChildrenController(this);
 *   private onSlotChange = () => { if (this.children$.changed) this.requestUpdate(); };
 */
export declare class ChildrenController implements ReactiveController {
    private host;
    private known;
    constructor(host: ReactiveControllerHost & HTMLElement);
    hostUpdate(): void;
    get changed(): boolean;
    private read;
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
export declare class SlotController implements ReactiveController {
    private readonly host;
    /** The state of each slot that the shadow root reported. */
    private filled;
    private blanks;
    /** The state from the children of the host, before the slots exist: the first render is then already the right one. */
    private early;
    private seen;
    private hiddenObserver;
    constructor(host: ReactiveControllerHost & HTMLElement);
    has(name?: string): boolean;
    /**
     * True if a slot has nodes assigned, but only text of whitespace. The browser then hides the
     * fallback content of the slot, although the slot shows nothing: `defaultSlot()` shows it.
     */
    blank(name?: string): boolean;
    private fromChildren;
    private updated;
    hostUpdated(): void;
    /** Reads the state of a slot, and tells whether it is another one. */
    private read;
    private onSlotChange;
    /** Observes `hidden` on the elements that are assigned to the slots seen so far. */
    private observeAssigned;
    private observe;
    private refreshAll;
    private update;
    hostConnected(): void;
    hostDisconnected(): void;
}
/**
 * The default slot with fallback content (for example the text of a `label` attribute). The
 * fallback shows also when the light DOM holds only whitespace: a template of a framework often
 * puts a line break between the tags. Only the default slot gets text nodes.
 *
 *   html`<span part="label">${defaultSlot(this.slots, this.label)}</span>`
 */
export declare function defaultSlot(slots: SlotController, fallback: unknown): import("lit-html").TemplateResult<1>;
//# sourceMappingURL=slots.d.ts.map