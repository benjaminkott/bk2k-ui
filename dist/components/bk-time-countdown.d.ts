import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { type DateInput } from "../format.js";
import "#bk/i18n/parts/en/components/bk-time-countdown.js";
import "#bk/i18n/parts/de/components/bk-time-countdown.js";
/**
 * Time that runs down to a moment (`to`) or up from one (`from`): a session that ends, an offer that closes, a code
 * that expires, a job that runs.
 *
 * ```html
 * <p>The code expires in <bk-time-countdown to="2026-11-28T12:05:00Z"></bk-time-countdown></p>
 * <bk-time-countdown from="2026-11-28T12:00:00Z" format="text"></bk-time-countdown>
 * ```
 *
 * It renders a `<time>` element with the duration. The component hides the ticking digits from assistive technology, and no live
 * region speaks every second. The element has the remaining time as text for a screen reader that reads it. A
 * countdown announces "1 minute left" and "10 seconds left" once each, and `timerEnded` at the end, politely.
 * `silent` turns that off, for many countdowns on one page. It reads the clock on every tick, so it does not drift.
 * It pauses while the tab is hidden and shows the right time when the tab is visible again. `end` fires once at zero.
 *
 * `urgent` (a state attribute) marks the last minute of a countdown, for a different colour.
 *
 * i18n keys: `timerLeft`, `timerEnded`.
 *
 * @csspart time - The `<time>` element.
 * @cssprop --bk-time-countdown-fg - Text colour (default the text around it).
 * @cssprop --bk-time-countdown-font-size - Size (default the text around it).
 * @cssprop --bk-time-countdown-urgent-fg - Colour in the last minute (default --bk-warning-text).
 * @fires {Event} end - Fires once when the countdown reaches zero. Bubbles.
 *
 * @tag bk-time-countdown
 */
export declare class BkTimeCountdown extends BkElement {
    static properties: {
        to: {
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        from: {};
        format: {
            reflect: boolean;
            useDefault: boolean;
        };
        silent: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        urgent: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The moment to count down to: an ISO string (attribute), or a Date / epoch ms (property). */
    to: DateInput | undefined;
    /** The moment to count up from. Use `to` or `from`. */
    from: DateInput | undefined;
    /** `clock` (default): `04:12`, `1:04:12`. `text`: "4 min, 12 sec". */
    format: "clock" | "text";
    /** No announcements at 1 minute, 10 seconds and the end. */
    silent: boolean;
    /** The last minute of a countdown (state, set by the element). */
    urgent: boolean;
    private i18n;
    private timer;
    private ended;
    private said;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private onVisibility;
    /** Milliseconds to show: what is left until `to`, or what has passed since `from`. */
    private get ms();
    /** Shows the time now and runs again at the next full second. Checks the end and the announcement steps. */
    private tick;
    private clock;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-time-countdown": BkTimeCountdown;
    }
}
//# sourceMappingURL=bk-time-countdown.d.ts.map