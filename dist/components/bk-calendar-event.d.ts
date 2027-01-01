import { BkElement } from "../internal/element.js";
/**
 * One event of a `<bk-calendar-week>` or a `<bk-calendar-month>`: a block in the time grid or a bar in the month, from
 * `start` to `end`. The text is the title.
 *
 * ```html
 * <bk-calendar-event start="2026-11-24T09:00" end="2026-11-24T09:30" tone="accent">Standup</bk-calendar-event>
 * ```
 *
 * The element is data: it shows nothing itself. The calendar reads `start`, `end`, `tone` and the text, and draws the event.
 * `start` and `end` are local times, `yyyy-mm-ddThh:mm`. An event that runs past midnight shows in each day that it covers.
 * The month view also takes whole days: `start="2026-11-25" end="2026-11-27"` (`end` is the last day). The week view
 * shows only events with a time.
 *
 * Move: in a calendar with `movable` the user drags the event to another day or time. `fixed` keeps the event at its
 * time. A `disabled` event does not move either. The calendar draws again when the app sets `start` or `end`.
 *
 * @slot - The title (text).
 * @tag bk-calendar-event
 */
export declare class BkCalendarEvent extends BkElement {
    static properties: {
        start: {};
        end: {};
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        fixed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Start, `yyyy-mm-ddThh:mm` (local time), or a day `yyyy-mm-dd` for a whole-day event in the month view. */
    start: string;
    /** End, `yyyy-mm-ddThh:mm` (local time), or the last day `yyyy-mm-dd` of a whole-day event in the month view. */
    end: string;
    /** Meaning of the block: `neutral`, `accent` (default), `info`, `success`, `warning`, `danger` or `attention`. */
    tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
    /** The block shows, but a click or Enter on it does nothing. */
    disabled: boolean;
    /** In a `movable` calendar, the user cannot move this event. */
    fixed: boolean;
    constructor();
    static styles: import("lit").CSSResult;
    render(): import("lit-html").TemplateResult<1>;
    private drawn;
    /** A changed property (`start`, `end`, `tone`, `disabled`, `fixed`): the calendar draws the event again. */
    protected updated(): void;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-calendar-event": BkCalendarEvent;
    }
}
//# sourceMappingURL=bk-calendar-event.d.ts.map