import type { ReactiveController, ReactiveControllerHost } from "lit";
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
    constructor(host: ReactiveControllerHost & HTMLElement);
    has(name?: string): boolean;
    private onSlotChange;
    hostConnected(): void;
    hostDisconnected(): void;
}
//# sourceMappingURL=slots.d.ts.map