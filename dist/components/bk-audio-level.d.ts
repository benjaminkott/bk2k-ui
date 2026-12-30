import { LitElement, type PropertyValues } from "lit";
import "#bk/i18n/parts/en/components/bk-audio-level.js";
import "#bk/i18n/parts/de/components/bk-audio-level.js";
import "#bk/i18n/parts/load/components/bk-audio-level.js";
/** Where the level is: under `low`, between the limits, or from `high` on. */
export type AudioZone = "quiet" | "good" | "loud";
/**
 * The loudness of a microphone while it listens. The bar follows each value, a line keeps the peak for a moment, and a
 * text says whether the sound is too quiet, good or too loud.
 *
 * ```html
 * <bk-audio-level label="Microphone" low="0.2" high="0.9"></bk-audio-level>
 * <script type="module">
 *   // For each frame of the sound: the element does not render for it.
 *   document.querySelector("bk-audio-level").level = 0.42;
 * </script>
 * ```
 *
 * - The app measures the level and sets `level` as often as it likes. The element paints at most once for each frame. The bar
 *   rises fast and falls slowly, so it stays calm also with values that jump.
 * - The scale is `min` to `max`, 0 to 1 by default. For decibels set `min="-60" max="0"` and the limits in decibels.
 * - `low` and `high` are the limits of the good range. The zone comes from the kept peak, so it does not change in the short
 *   pauses of speech. `hold` sets how long the peak stays.
 * - Without a level (`undefined`) the element shows an empty track and no text: nothing listens.
 * - `compact` shows only the bar, for a toolbar or a row.
 *
 * For a value that changes slowly (storage, a quota) use `bk-meter`.
 *
 * i18n keys: `audioLevel`, `audioQuiet`, `audioGood`, `audioLoud`.
 *
 * @csspart track - The track (role="meter").
 * @csspart fill - The bar of the level.
 * @csspart peak - The line of the peak.
 * @csspart zone - The text of the zone.
 * @cssprop --bk-audio-level-height - Height of the bar (default --bk-space-3; sm --bk-space-2, lg --bk-space-5).
 * @cssprop --bk-audio-level-bar - Width of one line of the bar (default three quarters of --bk-space-1, as in the waveform).
 * @cssprop --bk-audio-level-gap - Space between two lines of the bar (default --bk-space-0).
 * @cssprop --bk-audio-level-track - Colour of the track (default --bk-track).
 * @cssprop --bk-audio-level-quiet - Colour of the bar while it is too quiet (default --bk-text-muted).
 * @cssprop --bk-audio-level-good - Colour of the bar in the good range (default --bk-accent-solid).
 * @cssprop --bk-audio-level-loud - Colour of the bar while it is too loud (default --bk-danger-solid).
 * @cssprop --bk-audio-level-limit - Colour of the two limits (default --bk-line-strong).
 * @cssprop --bk-audio-level-label-color - Colour of the label (default --bk-text).
 * @a11y The track is a `meter` with a name. Its value text is the zone and changes only with the zone. It is not a live region, so it does not interrupt the speaker. The two limits on the track and the text show the zone without the colour. With reduced motion the bar shows the peak twice in a second.
 * @tag bk-audio-level
 */
export declare class BkAudioLevel extends LitElement {
    static properties: {
        level: {
            type: NumberConstructor;
            noAccessor: boolean;
        };
        min: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
        };
        low: {
            type: NumberConstructor;
        };
        high: {
            type: NumberConstructor;
        };
        hold: {
            type: NumberConstructor;
        };
        label: {};
        compact: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        zone: {
            state: boolean;
        };
    };
    /** Low end of the scale (default 0). */
    min: number;
    /** High end of the scale (default 1). */
    max: number;
    /** Under this level the sound is too quiet. */
    low: number | undefined;
    /** From this level on the sound is too loud. */
    high: number | undefined;
    /** Milliseconds that the peak and the zone stay (default 1500). */
    hold: number;
    /** Visible label and accessible name. */
    label: string;
    /** Shows only the bar. The label is then the name for assistive technology. */
    compact: boolean;
    /** Thickness of the bar: `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** The zone of the kept peak, `undefined` without a level. */
    readonly zone: AudioZone | undefined;
    private i18n;
    private now;
    private peak;
    private peakAt;
    private frame;
    private timer;
    private painted;
    /** What the bar and the line of the peak show now, in percent. They follow the values. */
    private bar;
    private top;
    private drawn;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The level now, on the scale of `min` to `max`. The app can set it on each frame. `undefined`: nothing listens. */
    get level(): number | undefined;
    set level(value: number | undefined);
    /** Keeps a new peak. One timer waits for its end: a later peak only moves the time. */
    private keep;
    private setZone;
    disconnectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(): void;
    private schedule;
    private share;
    private paint;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-audio-level": BkAudioLevel;
    }
}
//# sourceMappingURL=bk-audio-level.d.ts.map