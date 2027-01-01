import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-timeline-item.js";
/**
 * A vertical list of events in time order: the revisions of a document, the activity of a workspace,
 * the history of an order.
 *
 * Use it for the events of one subject: the line says that each item follows from the item before it. Results that
 * the user made one after the other but that do not depend on each other (generated files, uploads, search results)
 * are not a timeline. Show them as separate boxes: one `<bk-card>` for each in a `<bk-stack>`, or a `<bk-item-group>`.
 *
 * Each `<bk-timeline-item>` has a marker on a line that joins the items. It is content and has no surface.
 * For a frame, put it in a `<bk-card>` or a `<bk-surface>`. An item can contain a card of its own.
 *
 * ```html
 * <bk-timeline label="History">
 *   <bk-timeline-item tone="success" current heading="Revision 3 published" time="2026-11-14T09:30"></bk-timeline-item>
 *   <bk-timeline-item heading="Revision 2" description="Fixed typos" time="2026-11-12T16:05"></bk-timeline-item>
 * </bk-timeline>
 * ```
 *
 * The time stays at the end of the line of the title. In a narrow timeline (less than
 * --bk-timeline-title-min beside the time) the time of each item goes under its title. A title in a truncating
 * `<bk-text slot="heading" overflow="ellipsis">` ends in an ellipsis.
 *
 * Several blocks below the title (a tool call, an error, a link) go into one `<bk-stack>`: the stack gives them the
 * same space. Do not add margins to the blocks.
 *
 * The timeline is a list for assistive technology. Name it with `label` (or `aria-label`).
 *
 * @slot - `<bk-timeline-item>` elements.
 * @csspart base - The list.
 *
 * @tag bk-timeline
 */
export declare class BkTimeline extends BkElement {
    static properties: {
        label: {};
    };
    /** Accessible name of the list (alternative: `aria-label`). */
    label: string;
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-timeline": BkTimeline;
    }
}
//# sourceMappingURL=bk-timeline.d.ts.map