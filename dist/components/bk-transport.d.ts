import { LitElement } from "lit";
import "./bk-button.js";
import "./bk-toolbar.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/pause.js";
import "../icons/set/pause-fill.js";
import "../icons/set/play-arrow-fill.js";
import "../icons/set/skip-next.js";
import "../icons/set/skip-previous.js";
import "#bk/i18n/parts/en/components/bk-transport.js";
import "#bk/i18n/parts/de/components/bk-transport.js";
import "#bk/i18n/parts/load/components/bk-transport.js";
/**
 * The playback buttons for a player that the app has: a film in an editor, a song with several tracks, an animation. It goes to
 * the start and to the end, one step back and forward, plays and pauses, and shows the time.
 *
 * ```html
 * <bk-transport duration="900" rate="30"></bk-transport>
 * ```
 *
 * ```js
 * transport.addEventListener("play", () => { player.play(); transport.playing = true; });
 * transport.addEventListener("pause", () => { player.pause(); transport.playing = false; });
 * transport.addEventListener("seeking", () => player.seek(transport.currentTime));
 * // In each frame while the app plays:
 * transport.currentTime = player.time;
 * ```
 *
 * - **Time**: a time is a number in the unit of the app, with `rate` units in one second. The default is seconds. With `rate="30"`
 *   the times are frames at 30 in a second. `step` is the distance of one step.
 * - **The app plays**: `play` and `pause` are requests. The element does not change `playing` itself.
 * - **The position belongs to the element**, as the value of a slider: a button changes `currentTime`, then `seeking` and `seeked`
 *   fire. The app can set `currentTime` in each frame: the element changes the text of the time without a render.
 * - **At an end** the buttons stay in place and in the tab order. A press that changes nothing fires no event. With a `duration`
 *   between two steps, the last step before it is the end.
 *
 * It has no seek bar. Put a `bk-input-slider` or a `bk-audio-waveform` beside it. For one sound file use `bk-audio-player`.
 *
 * i18n keys: `transport` (name without `label`), `transportStart`, `transportBack`, `play`, `pause`, `transportForward`,
 * `transportEnd`.
 *
 * @slot start - Controls before the buttons.
 * @slot end - Controls at the end of the row: the speed, a loop, the zoom.
 * @csspart controls - The row of the buttons (a `bk-toolbar`).
 * @csspart play - The button to play and to pause.
 * @csspart time - The time and the duration.
 * @cssprop --bk-transport-gap - Space between the slots, the buttons and the time (default --bk-space-cluster).
 * @cssprop --bk-transport-play-radius - Corner radius of the button to play (default --bk-radius-full).
 * @cssprop --bk-transport-time-color - Colour of the time (default --bk-text).
 * @cssprop --bk-transport-duration-color - Colour of the duration (default --bk-text-muted).
 * @cssprop --bk-transport-time-size - Text size of the time (default --bk-type-small).
 * @fires {Event} play - The user presses play. The app starts and sets `playing`. As on the native element, it does not bubble.
 * @fires {Event} pause - The user presses pause. The app stops and removes `playing`. It does not bubble.
 * @fires {Event} seeking - The user changes the position. Read `currentTime`. It does not bubble.
 * @fires {Event} seeked - The change of the position is complete. It does not bubble.
 *
 * @keyboard Tab - Enter the buttons at the one used last, and leave them.
 * @keyboard ←, → - Move to the previous or next button (wrapping). The arrows follow the writing direction.
 * @keyboard Home, End - Move to the first or last button.
 * @keyboard Space, Enter - Press the button. Enter repeats while the user holds it.
 * @a11y The buttons are a `toolbar` with one tab stop. Its name is `label`. The time is a `timer`: it is silent while the app plays. After a button changes the position, a screen reader hears the new time.
 * @tag bk-transport
 */
export declare class BkTransport extends LitElement {
    static properties: {
        playing: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        currentTime: {
            type: NumberConstructor;
            attribute: string;
            noAccessor: boolean;
        };
        duration: {
            type: NumberConstructor;
        };
        rate: {
            type: NumberConstructor;
        };
        step: {
            type: NumberConstructor;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        format: {
            attribute: boolean;
        };
        label: {};
    };
    /** The app plays: the button in the middle pauses. */
    playing: boolean;
    /** Length in units. */
    duration: number;
    /** Units in one second: 1 (default) for seconds, 30 for frames at 30 in a second. */
    rate: number;
    /** Units of one step. Default: 1 with a `rate` above 1, else 0.01. */
    step: number | undefined;
    /** No button works, for example while the app loads. */
    disabled: boolean;
    /** Writes a time. Default: `formatTimecode()` with the `rate` and the language of the page. */
    format: ((time: number) => string) | undefined;
    /** Accessible name of the buttons (default: i18n `transport`). */
    label: string;
    private i18n;
    private slots;
    private time;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The position in units. The app can set it in each frame: the element changes the text without a render. */
    get currentTime(): number;
    set currentTime(value: number);
    /** Focuses the button used last, or the first one. */
    focus(options?: FocusOptions): void;
    private text;
    /** Writes the position into the text node that Lit made. */
    private show;
    protected updated(): void;
    private get unit();
    /** The last step that is not after the duration. */
    private get last();
    private stepBy;
    private seek;
    private renderTime;
    /** As the native media events: not for the parents. */
    private tell;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-transport": BkTransport;
    }
}
//# sourceMappingURL=bk-transport.d.ts.map