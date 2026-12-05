import { LitElement } from "lit";
/**
 * One event of a `<bk-calendar-week>`: a block in the time grid from `start` to `end`. The text is the title.
 *
 * ```html
 * <bk-calendar-event start="2026-11-24T09:00" end="2026-11-24T09:30" tone="accent">Standup</bk-calendar-event>
 * ```
 *
 * The element is data: it shows nothing itself. The week reads `start`, `end`, `tone` and the text, and draws the block.
 * `start` and `end` are local times, `yyyy-mm-ddThh:mm`. An event that runs past midnight shows in each day that it covers.
 *
 * @slot - The title (text).
 * @tag bk-calendar-event
 */
export declare class BkCalendarEvent extends LitElement {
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
    };
    /** Start, `yyyy-mm-ddThh:mm` (local time). */
    start: string;
    /** End, `yyyy-mm-ddThh:mm` (local time). */
    end: string;
    /** Meaning of the block: `neutral`, `accent` (default), `info`, `success`, `warning`, `danger` or `attention`. */
    tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
    /** The block shows, but a click or Enter on it does nothing. */
    disabled: boolean;
    constructor();
    static styles: import("lit").CSSResult;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-calendar-event": BkCalendarEvent;
    }
}
//# sourceMappingURL=bk-calendar-event.d.ts.map