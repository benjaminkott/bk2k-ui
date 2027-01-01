import { BkElement } from "../internal/element.js";
import { type DateInput } from "../format.js";
/**
 * A date that updates itself: "3 minutes ago", "in 2 days", "yesterday", in the locale the
 * element renders in (closest `lang`). Hover shows the absolute date and time with the zone.
 *
 * ```html
 * <bk-time-relative datetime="2026-11-01T09:30:00Z"></bk-time-relative>
 * <bk-time-relative datetime=${startedAt} format="duration"></bk-time-relative>  "4 min, 12 sec"
 * ```
 *
 * The element renders a `<time datetime>`. All instances share one timer. It runs only when some text
 * changes (every second near "now", then every few seconds, minutes or hours) and pauses
 * while the page is hidden. Content in the default slot shows while `datetime` is missing or invalid.
 *
 * `time-zone` (an IANA zone such as `Europe/Berlin`) shows the absolute date and time (the tooltip and
 * `format="datetime"`) in that zone, with its name ("CET"). A relative text does not depend on a zone.
 *
 * `bk-time` shows an absolute date or time in other formats: only the date, only the time, with seconds, with the zone.
 *
 * `src/format.ts` has the same formatting as pure functions (`formatRelative`,
 * `formatDuration`, `formatDateTime`).
 *
 * @slot - Fallback text for a missing or invalid date.
 * @csspart time - The `<time>` element.
 *
 * @tag bk-time-relative
 */
export declare class BkTimeRelative extends BkElement {
    static properties: {
        datetime: {
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        format: {
            reflect: boolean;
            useDefault: boolean;
        };
        numeric: {};
        timeZone: {
            attribute: string;
        };
    };
    /** The date: an ISO string (attribute), or a Date / epoch ms (property). */
    datetime: DateInput | undefined;
    /** `relative` (default): "3 minutes ago"; `duration`: time elapsed since (or left until) it, "4 min, 12 sec"; `datetime`: the absolute date and time. */
    format: "relative" | "duration" | "datetime";
    /** `auto` (default): "yesterday", "now"; `always`: "1 day ago". */
    numeric: "auto" | "always";
    /** IANA time zone of the absolute date and time (`Europe/Berlin`, `UTC`). Default: the zone of the browser. */
    timeZone: string | undefined;
    /**
     * The time of the next update of this instance (ms since the epoch). The shared timer of the module reads it.
     * @internal
     */
    nextUpdate: number;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Re-renders with the current time. */
    refresh(): void;
    protected updated(): void;
    /** How long the current text stays right. */
    private interval;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-time-relative": BkTimeRelative;
    }
}
//# sourceMappingURL=bk-time-relative.d.ts.map