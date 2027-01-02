import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-button-shutter.js";
import "#bk/i18n/parts/de/components/bk-button-shutter.js";
/** Detail of the `tick` event: the seconds that the self-timer still counts. */
export interface ShutterTickDetail {
    remaining: number;
}
/**
 * The round button of a camera: it takes a picture or records a video. It is the one main action of a camera view, and the user finds it without
 * looking. For every other action use `<bk-button>`.
 *
 * ```html
 * <bk-button-shutter></bk-button-shutter>
 * <bk-button-shutter delay="10"></bk-button-shutter>
 * <bk-button-shutter variant="video"></bk-button-shutter>
 * ```
 *
 * **Video.** `variant="video"` has a red face. Set `recording` when the camera records: the face becomes a square, and the
 * next click stops the recording. The app sets `recording` itself, because only the camera knows when it starts.
 *
 * **Self-timer.** With `delay` a click starts a countdown, and the button shows the seconds. The `click` event comes at the end of
 * the countdown, so the app has one place for the action. A click or Escape during the countdown stops it (`cancel`). The
 * event `tick` gives each second, for a large number that a person in front of the camera can read. A click that stops a
 * recording has no delay.
 *
 * `busy` is for the time in which the camera takes the picture: the button keeps the focus and ignores clicks. To take a
 * picture with a key too, call `pressOnShortcut(id, button)` from `@bk2k/ui/shortcuts.js`.
 *
 * i18n keys: `takePicture`, `recordVideo`, `stopRecording`, `cancelTimer`, `timerStarted`, `timerCancelled`; `label` overrides the name of
 * the button while it does not count.
 *
 * @csspart control - The native button: the ring.
 * @cssprop --bk-button-shutter-size - Diameter (default from `size`: 1.4, 1.75 or 2 × --bk-control-lg).
 * @cssprop --bk-button-shutter-color - Colour of the ring and the face (default --bk-text).
 * @cssprop --bk-button-shutter-video-color - Colour of the face with `variant="video"` (default --bk-danger-solid).
 * @cssprop --bk-button-shutter-count-size - Text size of the countdown (default 0.4 × the diameter).
 * @cssprop --bk-button-shutter-ring - Width of the ring (default --bk-indicator-width + --bk-border-width).
 * @cssprop --bk-button-shutter-gap - Space between the ring and the face (default --bk-space-1).
 * @fires {Event} click - Take the picture, start the recording or stop it: at once, or at the end of the `delay`. No click while `busy`.
 * @fires {CustomEvent<ShutterTickDetail>} tick - During the countdown: at the start, and after each second. `detail.remaining` is 0 at the end and after a cancel.
 * @fires {Event} cancel - The user stops the countdown. It does not bubble.
 * @keyboard Enter, Space - Press the button; during the countdown: cancel it.
 * @keyboard Escape - During the countdown: cancel it.
 * @a11y A native button with the name "Take a picture", "Record a video", "Stop the recording" or "Cancel the timer". A screen reader announces the start and the cancel of the countdown, not each second. `busy` sets `aria-disabled` and `aria-busy`, so the focus stays.
 * @tag bk-button-shutter
 */
export declare class BkButtonShutter extends BkElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        label: {};
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        recording: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        delay: {
            type: NumberConstructor;
        };
        remaining: {
            state: boolean;
        };
        busy: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Accessible name (default: i18n `takePicture`, `recordVideo` or `stopRecording`). */
    label: string | undefined;
    /** `photo` (default) or `video`. */
    variant: "photo" | "video";
    /** The camera records now, and the button stops the recording. */
    recording: boolean;
    /** Seconds of the self-timer between the press and the `click` event (default 0: at once). */
    delay: number;
    /** The seconds that the self-timer still counts; 0 when it does not run. Read-only. */
    remaining: number;
    /** The camera takes a picture now: clicks do nothing. */
    busy: boolean;
    /** Switches the button off, for example without a camera. */
    disabled: boolean;
    /** `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    private i18n;
    constructor();
    private timer;
    /** The click that the end of the countdown fires: it starts no countdown. */
    private due;
    disconnectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    /** Stops the countdown. It fires `tick` with 0, and no `click`. */
    private stop;
    private cancel;
    /** Counts from the start time, so a late timer of a page in the background does not add up. */
    private count;
    static styles: import("lit").CSSResult[];
    /** Clicks the inner button, so a click from a script obeys the same states as a click of the user. */
    click(): void;
    private onClick;
    private onKeydown;
    private get text();
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-button-shutter": BkButtonShutter;
    }
}
//# sourceMappingURL=bk-button-shutter.d.ts.map