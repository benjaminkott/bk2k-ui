import { type ReactiveController, type ReactiveControllerHost } from "lit";
/** True if a slot has elements or non-whitespace text assigned. */
export declare function slotHasContent(slot: HTMLSlotElement): boolean;
/**
 * Tracks which slots of a component have content, so empty regions can take no space:
 *
 *   private slots = new SlotController(this);
 *   render() { return html`<footer ?hidden=${!this.slots.has("footer")}><slot name="footer"></slot></footer>`; }
 *
 * The default slot is `""`. Listens to `slotchange` on the shadow root (it bubbles there), so
 * templates need no @slotchange bindings. Re-renders the host only when a slot's state flips.
 */
export declare class SlotController implements ReactiveController {
    private readonly host;
    private filled;
    private blanks;
    constructor(host: ReactiveControllerHost & HTMLElement);
    has(name?: string): boolean;
    /**
     * True if a slot has nodes assigned, but only text of whitespace. The browser then hides the
     * fallback content of the slot, although the slot shows nothing: `defaultSlot()` shows it.
     */
    blank(name?: string): boolean;
    private onSlotChange;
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