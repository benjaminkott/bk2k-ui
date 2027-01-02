import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "../icons/set/info.js";
export type TimelineTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
/**
 * One event of a `<bk-timeline>`: a marker on the line, a title with the time at its end, a
 * description and any content below (a card, a quote, buttons).
 *
 * ```html
 * <bk-timeline-item tone="success" current heading="Revision 3 published" time="2026-11-14T09:30">
 *   <bk-avatar slot="marker" name="Ada Lindholm" size="xs" decorative></bk-avatar>
 *   Three files changed.
 * </bk-timeline-item>
 * ```
 *
 * The time stays at the end of the line of the title, and a long title wraps. When the item has no room for
 * --bk-timeline-title-min beside the time, the time goes under the title. All items of a timeline have the same
 * width, so they all keep the time in the same place.
 *
 * `time` is an ISO date or date-time. The element shows it in the page locale (`Intl`) in a `<time>`
 * element. The `end` slot replaces it, for example with a `<bk-time-relative>`. The marker is a dot in
 * the colour of `tone`. The `marker` slot replaces it with an avatar, an icon or an icon tile
 * (make them the size of --bk-timeline-marker-size so the line stays straight). `current` marks
 * the item that is live now: the dot has a halo and the item has `aria-current`.
 *
 * `time-zone` (an IANA zone such as `Europe/Berlin`) shows a date-time in that zone, with its name
 * ("CET"). A date without a time stays a calendar day.
 *
 * For a card per event, leave out `heading`, `description` and `time`, and put a `<bk-card>` in the
 * default slot. The card then starts at the top of the marker. The card of the `current`
 * item uses the colour of the tone as its border (--bk-timeline-card-border).
 *
 * ```html
 * <bk-timeline-item tone="success" current>
 *   <bk-card heading="Revision 3">Sharpen the headline</bk-card>
 * </bk-timeline-item>
 * ```
 *
 * @slot - Content below the title and description.
 * @slot heading - Rich title instead of `heading`.
 * @slot description - Rich secondary line instead of `description`.
 * @slot end - Trailing meta instead of the formatted `time`.
 * @slot marker - Marker instead of the dot.
 * @csspart base - The item.
 * @csspart marker - The marker wrapper.
 * @csspart line - The line to the next item.
 * @csspart title - The title.
 * @csspart description - The secondary line.
 * @csspart end - The trailing wrapper (time or `end` slot).
 * @csspart body - The wrapper of the default slot.
 * @cssprop --bk-timeline-marker-size - Width of the marker column and height of the title row (default --bk-icon-lg; compact: --bk-icon-md).
 * @cssprop --bk-timeline-dot-size - Diameter of the dot (default --bk-space-2-5; compact: --bk-space-2).
 * @cssprop --bk-timeline-dot-color - Dot colour, overriding `tone`.
 * @cssprop --bk-timeline-{tone} - Dot colour per tone (neutral: --bk-line-strong, others: --bk-X-solid).
 * @cssprop --bk-timeline-halo - Halo around the dot of the `current` item (default --bk-space-1 wide, the soft tint of the tone).
 * @cssprop --bk-timeline-gap - Space between the marker and the text (default --bk-space-3).
 * @cssprop --bk-timeline-spacing - Space to the next item (default --bk-space-flow).
 * @cssprop --bk-timeline-body-gap - Space above the content of the default slot, below a title (default --bk-space-2).
 * @cssprop --bk-timeline-card-border - Border colour of a `<bk-card>` in the `current` item (default the dot colour).
 * @cssprop --bk-timeline-line-color - Colour of the connecting line (default --bk-line).
 * @cssprop --bk-timeline-line-width - Thickness of the connecting line (default --bk-indicator-width).
 * @cssprop --bk-timeline-line-gap - Space between the line and the markers (default --bk-space-1).
 * @cssprop --bk-timeline-title-min - Minimum width of the title beside the time. A narrower item puts the time under the title (default --bk-width-xs).
 * @cssprop --bk-timeline-title-fg - Title colour (default --bk-text).
 * @cssprop --bk-timeline-title-size - Title size (default --bk-type-body; compact: --bk-type-small).
 * @cssprop --bk-timeline-title-weight - Title weight (default --bk-weight-medium).
 * @cssprop --bk-timeline-description-fg - Description colour (default --bk-text-muted).
 * @cssprop --bk-timeline-description-size - Description and time size (default --bk-type-small).
 *
 * @tag bk-timeline-item
 */
export declare class BkTimelineItem extends BkElement {
    static properties: {
        heading: {};
        description: {};
        time: {
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        timeZone: {
            attribute: string;
        };
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        current: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        level: {
            type: NumberConstructor;
        };
    };
    /** The title (for rich markup, use the `heading` slot). */
    heading: string;
    /** Secondary line under the title. */
    description: string;
    /** ISO date or date-time of the event, shown in the page locale. */
    time: string;
    /** IANA time zone for the date-time (`Europe/Berlin`, `UTC`). Default: the zone of the browser. */
    timeZone: string | undefined;
    /** Colour of the dot: `neutral` (default), `accent`, `info`, `success`, `warning`, `danger`, `attention`. */
    tone: TimelineTone;
    /** Marks the item that is live or current now. */
    current: boolean;
    /** Makes the title a heading of this level. Unset: plain text. */
    level: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
    private i18n;
    private slots;
    private internals;
    /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
    get headingText(): string;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    /** `time` in the page locale: a day for a date, a day and a time for a date-time. */
    private formattedTime;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-timeline-item": BkTimelineItem;
    }
}
//# sourceMappingURL=bk-timeline-item.d.ts.map