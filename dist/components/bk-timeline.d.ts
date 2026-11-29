import { LitElement, type PropertyValues } from "lit";
import "./bk-timeline-item.js";
/**
 * A vertical list of events in time order: the revisions of a document, the activity of a workspace,
 * the history of an order.
 *
 * Each `<bk-timeline-item>` has a marker on a line that joins the items. Content without a surface:
 * put it in a `<bk-card>` or a `<bk-surface>` for a frame; an item can hold a card of its own.
 *
 * ```html
 * <bk-timeline label="History">
 *   <bk-timeline-item tone="success" current heading="Revision 3 published" time="2026-11-14T09:30"></bk-timeline-item>
 *   <bk-timeline-item heading="Revision 2" description="Fixed typos" time="2026-11-12T16:05"></bk-timeline-item>
 * </bk-timeline>
 * ```
 *
 * `density="compact"` puts the events close together with small markers and titles: an activity
 * feed in a card. The time stays at the end of the title's line; a title in a truncating
 * `<bk-text slot="heading" overflow="ellipsis">` ends in an ellipsis. `comfortable` gives them more room.
 *
 * The timeline is a list for assistive tech; name it with `label` (or `aria-label`).
 *
 * @slot - `<bk-timeline-item>` elements.
 * @csspart base - The list.
 *
 * @tag bk-timeline
 */
export declare class BkTimeline extends LitElement {
    static properties: {
        label: {};
        density: {
            reflect: boolean;
        };
    };
    /** Accessible name of the list (alternative: `aria-label`). */
    label: string;
    /** Spacing and size of the events: `compact`, `default` or `comfortable`. */
    density: "compact" | "default" | "comfortable";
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